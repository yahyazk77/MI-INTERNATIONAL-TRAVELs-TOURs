/**
 * Screenshot capture for visual review.
 * Usage: node scripts/capture.cjs [width ...]
 */
const { spawn } = require("child_process");
const http = require("http");
const fs = require("fs");
const path = require("path");

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE = process.env.BASE_URL || "http://localhost:3000";
const PORT = 9336;
const PROFILE = path.join(process.env.TEMP || ".", "chrome-shots");
const OUT = path.join(process.cwd(), ".audit", "shots");

const WIDTHS = process.argv.slice(2).map(Number).filter(Boolean).length
  ? process.argv.slice(2).map(Number).filter(Boolean)
  : [320, 768, 1440];

const ROUTES = [
  ["home", "/", null],
  ["about", "/about", null],
  ["gallery", "/gallery", null],
  ["contact", "/contact", null],
  ["login", "/login", null],
  ["signup", "/signup", null],
  ["portal-dashboard", "/portal", "customer"],
  ["portal-packages", "/portal/packages", "customer"],
  ["portal-package-detail", "/portal/packages/pkg-economy", "customer"],
  ["portal-book", "/portal/book/pkg-economy", "customer"],
  ["portal-bookings", "/portal/bookings", "customer"],
  ["portal-profile", "/portal/profile", "customer"],
  ["admin-dashboard", "/admin", "admin"],
  ["admin-packages", "/admin/packages", "admin"],
  ["admin-package-new", "/admin/packages/new", "admin"],
  ["admin-bookings", "/admin/bookings", "admin"],
  ["admin-customers", "/admin/customers", "admin"],
];

const SESSION = {
  customer: { id: "usr_client", name: "Ayesha Siddiqui", email: "client@gmail.com", role: "customer", phone: "+92 300 0000000", createdAt: "2026-01-15T09:00:00Z" },
  admin: { id: "usr_admin", name: "MI Administrator", email: "admin@gmail.com", role: "admin", createdAt: "2026-01-01T00:00:00Z" },
};

function getJSON(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => { let b = ""; res.on("data", (c) => (b += c)); res.on("end", () => { try { resolve(JSON.parse(b)); } catch (e) { reject(e); } }); }).on("error", reject);
  });
}

async function main() {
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
  if (!ws) throw new Error("chrome not up");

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

  for (const width of WIDTHS) {
    await s("Emulation.setDeviceMetricsOverride", {
      width,
      height: width < 768 ? 900 : 1000,
      deviceScaleFactor: 1,
      mobile: width < 768,
    });

    let auth = null;
    for (const [name, route, need] of ROUTES) {
      if (need !== auth) {
        await s("Page.navigate", { url: BASE + "/" });
        await new Promise((r) => setTimeout(r, 600));
        const expr = need
          ? `localStorage.setItem('mi_demo_session_v1', ${JSON.stringify(JSON.stringify(SESSION[need]))});`
          : `localStorage.removeItem('mi_demo_session_v1');`;
        await s("Runtime.evaluate", { expression: expr });
        auth = need;
      }
      await s("Page.navigate", { url: BASE + route });
      await new Promise((r) => setTimeout(r, 1200));

      const { data } = await s("Page.captureScreenshot", {
        format: "jpeg",
        quality: 72,
        captureBeyondViewport: true,
      });
      const file = path.join(OUT, `${width}-${name}.jpg`);
      fs.writeFileSync(file, Buffer.from(data, "base64"));
      console.log(path.relative(process.cwd(), file));
    }
  }

  sock.close();
  chrome.kill();
  setTimeout(() => process.exit(0), 300);
}

main().catch((e) => { console.error(e); process.exit(1); });
