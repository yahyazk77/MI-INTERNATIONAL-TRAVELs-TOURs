/**
 * Focused overflow inspector.
 * Usage: node scripts/inspect.cjs <width> <route> <none|customer|admin>
 */
const { spawn } = require("child_process");
const http = require("http");
const path = require("path");

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE = "http://localhost:3000";
const PORT = 9339;
const PROFILE = path.join(process.env.TEMP || ".", "chrome-inspect");

const ADMIN = { id: "usr_admin", name: "MI Administrator", email: "admin@gmail.com", role: "admin", createdAt: "2026-01-01T00:00:00Z" };
const CUSTOMER = { id: "usr_client", name: "Ayesha Siddiqui", email: "client@gmail.com", role: "customer", phone: "+92 300 0000000", createdAt: "2026-01-15T09:00:00Z" };

const [widthArg, routeArg, authArg] = process.argv.slice(2);
const width = Number(widthArg) || 320;
const route = routeArg || "/";
const auth = authArg && authArg !== "none" ? (authArg === "admin" ? ADMIN : CUSTOMER) : null;

const SCRIPT = `
(() => {
  const vw = document.documentElement.clientWidth;
  const rows = [];
  for (const el of document.querySelectorAll("body *")) {
    const s = getComputedStyle(el);
    if (s.display === "none" || s.visibility === "hidden") continue;
    if (s.position === "fixed") continue;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    const right = r.right + window.scrollX;
    const left = r.left + window.scrollX;
    const over = Math.max(right - vw, -left);
    if (over > 2) {
      rows.push({
        over: Math.round(over),
        tag: el.tagName.toLowerCase(),
        cls: typeof el.className === "string" ? el.className.slice(0, 90) : "",
        w: Math.round(r.width),
        left: Math.round(left),
        right: Math.round(right),
        text: (el.textContent || "").trim().replace(/\\s+/g, " ").slice(0, 45),
      });
    }
  }
  rows.sort((a, b) => b.over - a.over);
  return JSON.stringify({
    vw,
    innerW: window.innerWidth,
    scrollW: document.documentElement.scrollWidth,
    bodyScrollW: document.body.scrollWidth,
    count: rows.length,
    top: rows.slice(0, 18),
  }, null, 1);
})()
`;

function getJSON(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => { let b = ""; res.on("data", (c) => (b += c)); res.on("end", () => { try { resolve(JSON.parse(b)); } catch (e) { reject(e); } }); }).on("error", reject);
  });
}

(async () => {
  const chrome = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${PROFILE}`, "--no-first-run", "--disable-gpu", "--hide-scrollbars", "about:blank"], { stdio: "ignore" });
  let ws;
  for (let i = 0; i < 120; i++) { try { const v = await getJSON(`http://127.0.0.1:${PORT}/json/version`); if (v.webSocketDebuggerUrl) { ws = v.webSocketDebuggerUrl; break; } } catch {} await new Promise((r) => setTimeout(r, 250)); }
  const sock = new WebSocket(ws);
  let id = 0; const pending = new Map();
  await new Promise((res, rej) => { sock.onopen = res; sock.onerror = rej; sock.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { const { resolve, reject } = pending.get(d.id); pending.delete(d.id); d.error ? reject(new Error(JSON.stringify(d.error))) : resolve(d.result); } }; });
  const send = (m, p = {}, sid) => new Promise((resolve, reject) => { const i = ++id; pending.set(i, { resolve, reject }); sock.send(JSON.stringify({ id: i, method: m, params: p, ...(sid ? { sessionId: sid } : {}) })); });
  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  const s = (m, p) => send(m, p, sessionId);
  await s("Page.enable"); await s("Runtime.enable");
  await s("Emulation.setDeviceMetricsOverride", { width, height: 900, deviceScaleFactor: 1, mobile: width < 768 });

  await s("Page.navigate", { url: BASE + "/" });
  await new Promise((r) => setTimeout(r, 700));
  const expr = auth ? `localStorage.setItem('mi_demo_session_v1', ${JSON.stringify(JSON.stringify(auth))});` : `localStorage.removeItem('mi_demo_session_v1');`;
  await s("Runtime.evaluate", { expression: expr });
  await s("Page.navigate", { url: BASE + route });
  await new Promise((r) => setTimeout(r, 1500));

  const { result } = await s("Runtime.evaluate", { expression: SCRIPT, returnByValue: true });
  console.log(width + "px " + route);
  console.log(result.value);

  sock.close(); chrome.kill(); setTimeout(() => process.exit(0), 200);
})().catch((e) => { console.error(e); process.exit(1); });
