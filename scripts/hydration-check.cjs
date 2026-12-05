/** Focused hydration check for admin routes. */
const { spawn } = require("child_process");
const http = require("http");
const path = require("path");

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE = "http://localhost:3000";
const PORT = 9334;
const PROFILE = path.join(process.env.TEMP || ".", "chrome-hydration-profile");

const ADMIN = {
  id: "usr_admin",
  name: "MI Administrator",
  email: "admin@gmail.com",
  role: "admin",
  createdAt: "2026-01-01T00:00:00Z",
};

const ROUTES = [
  "/admin",
  "/admin/packages",
  "/admin/packages/new",
  "/admin/packages/pkg-economy/edit",
  "/admin/bookings",
  "/admin/customers",
  "/portal",
  "/portal/bookings",
  "/portal/profile",
  "/portal/book/pkg-economy",
];

function getJSON(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let b = "";
      res.on("data", (c) => (b += c));
      res.on("end", () => { try { resolve(JSON.parse(b)); } catch (e) { reject(e); } });
    }).on("error", reject);
  });
}

async function main() {
  const chrome = spawn(CHROME, [
    "--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${PROFILE}`,
    "--no-first-run", "--no-default-browser-check", "--disable-gpu", "about:blank",
  ], { stdio: "ignore" });

  let ws = null;
  for (let i = 0; i < 120; i++) {
    try { const v = await getJSON(`http://127.0.0.1:${PORT}/json/version`); if (v.webSocketDebuggerUrl) { ws = v.webSocketDebuggerUrl; break; } } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  if (!ws) throw new Error("chrome not up");

  const sock = new WebSocket(ws);
  let id = 0;
  const pending = new Map();
  const events = [];
  const ready = new Promise((res, rej) => {
    sock.onopen = res;
    sock.onerror = rej;
    sock.onmessage = (m) => {
      const d = JSON.parse(m.data);
      if (d.id && pending.has(d.id)) {
        const { resolve, reject } = pending.get(d.id);
        pending.delete(d.id);
        d.error ? reject(new Error(JSON.stringify(d.error))) : resolve(d.result);
      } else if (d.method) events.push(d);
    };
  });
  await ready;
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const i = ++id;
    pending.set(i, { resolve, reject });
    sock.send(JSON.stringify({ id: i, method, params, ...(sessionId ? { sessionId } : {}) }));
  });

  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  const s = (m, p) => send(m, p, sessionId);

  await s("Page.enable");
  await s("Runtime.enable");
  await s("Emulation.setDeviceMetricsOverride", { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });

  await s("Page.navigate", { url: BASE + "/" });
  await new Promise((r) => setTimeout(r, 800));
  await s("Runtime.evaluate", { expression: `localStorage.setItem('mi_demo_session_v1', ${JSON.stringify(JSON.stringify(ADMIN))});` });

  for (const route of ROUTES) {
    for (let run = 1; run <= 2; run++) {
      events.length = 0;
      await s("Page.navigate", { url: BASE + route });
      await new Promise((r) => setTimeout(r, 1600));
      const hydrateErrors = events.filter((e) => e.method === "Runtime.exceptionThrown");
      const consoleErrors = events.filter((e) => e.method === "Runtime.consoleAPICalled" && e.params.type === "error");
      console.log(`${route} run${run}: exceptions=${hydrateErrors.length} consoleErrors=${consoleErrors.length}`);
      for (const e of hydrateErrors) {
        console.log("   ", (e.params.exceptionDetails?.exception?.description || "").split("\n")[0]);
      }
      for (const e of consoleErrors) {
        const text = (e.params.args || []).map((a) => a.value || a.description || "").join(" ");
        console.log("   console:", text.split("\n")[0].slice(0, 200));
      }
    }
  }

  sock.close();
  chrome.kill();
  setTimeout(() => process.exit(0), 300);
}

main().catch((e) => { console.error(e); process.exit(1); });
