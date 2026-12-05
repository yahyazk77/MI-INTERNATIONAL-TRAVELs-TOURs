/**
 * Captures viewport-sized crops (not full page) so detail is legible.
 * Usage: node scripts/capture-viewport.cjs <width> <route> <auth> <outName> [scrollY]
 */
const { spawn } = require("child_process");
const http = require("http");
const fs = require("fs");
const path = require("path");

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE = process.env.BASE_URL || "http://localhost:3000";
const PORT = 9337;
const PROFILE = path.join(process.env.TEMP || ".", "chrome-vp");
const OUT = path.join(process.cwd(), ".audit", "crops");

const [widthArg, routeArg, authArg, outName, scrollArg] = process.argv.slice(2);
const width = Number(widthArg) || 390;
const route = routeArg || "/";
const auth = authArg && authArg !== "none" ? authArg : null;
const out = outName || `${width}-${route.replace(/[^a-z0-9]+/gi, "_")}`;
const scrollY = Number(scrollArg) || 0;

const SESSION = {
  customer: { id: "usr_client", name: "Ayesha Siddiqui", email: "client@gmail.com", role: "customer", phone: "+92 300 0000000", createdAt: "2026-01-15T09:00:00Z" },
  admin: { id: "usr_admin", name: "MI Administrator", email: "admin@gmail.com", role: "admin", createdAt: "2026-01-01T00:00:00Z" },
};

function getJSON(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => { let b = ""; res.on("data", (c) => (b += c)); res.on("end", () => { try { resolve(JSON.parse(b)); } catch (e) { reject(e); } }); }).on("error", reject);
  });
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const chrome = spawn(CHROME, [
    "--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${PROFILE}`,
    "--no-first-run", "--no-default-browser-check", "--disable-gpu", "--hide-scrollbars", "about:blank",
  ], { stdio: "ignore" });

  let ws;
  for (let i = 0; i < 120; i++) {
    try { const v = await getJSON(`http://127.0.0.1:${PORT}/json/version`); if (v.webSocketDebuggerUrl) { ws = v.webSocketDebuggerUrl; break; } } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  const sock = new WebSocket(ws);
  let id = 0; const pending = new Map();
  await new Promise((res, rej) => {
    sock.onopen = res; sock.onerror = rej;
    sock.onmessage = (m) => {
      const d = JSON.parse(m.data);
      if (d.id && pending.has(d.id)) {
        const { resolve, reject } = pending.get(d.id);
        pending.delete(d.id);
        d.error ? reject(new Error(JSON.stringify(d.error))) : resolve(d.result);
      }
    };
  });
  const send = (m, p = {}, sid) => new Promise((resolve, reject) => {
    const i = ++id;
    pending.set(i, { resolve, reject });
    sock.send(JSON.stringify({ id: i, method: m, params: p, ...(sid ? { sessionId: sid } : {}) }));
  });
  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  const s = (m, p) => send(m, p, sessionId);
  await s("Page.enable");
  await s("Runtime.enable");

  const height = width < 768 ? Math.round(width * 2.05) : 900;
  await s("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 2, mobile: width < 768 });

  await s("Page.navigate", { url: BASE + "/" });
  await new Promise((r) => setTimeout(r, 700));
  const expr = auth
    ? `localStorage.setItem('mi_demo_session_v1', ${JSON.stringify(JSON.stringify(SESSION[auth]))});`
    : `localStorage.removeItem('mi_demo_session_v1');`;
  await s("Runtime.evaluate", { expression: expr });

  await s("Page.navigate", { url: BASE + route });
  await new Promise((r) => setTimeout(r, 1400));

  if (scrollY) {
    await s("Runtime.evaluate", { expression: `window.scrollTo(0, ${scrollY});` });
    await new Promise((r) => setTimeout(r, 500));
  }

  const { data } = await s("Page.captureScreenshot", { format: "jpeg", quality: 88, captureBeyondViewport: false });
  const file = path.join(OUT, `${out}.jpg`);
  fs.writeFileSync(file, Buffer.from(data, "base64"));
  const { result } = await s("Runtime.evaluate", {
    expression: `JSON.stringify({ innerW: window.innerWidth, scrollW: document.documentElement.scrollWidth, clientW: document.documentElement.clientWidth })`,
    returnByValue: true,
  });
  console.log(path.relative(process.cwd(), file), result.value);

  sock.close();
  chrome.kill();
  setTimeout(() => process.exit(0), 200);
})().catch((e) => { console.error(e); process.exit(1); });
