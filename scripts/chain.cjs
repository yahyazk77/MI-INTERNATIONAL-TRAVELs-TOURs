/** Walks the ancestor chain of overflowing elements and reports widths. */
const { spawn } = require("child_process");
const http = require("http");
const path = require("path");

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE = "http://localhost:3000";
const PORT = 9340;
const PROFILE = path.join(process.env.TEMP || ".", "chrome-chain");

const [widthArg, routeArg] = process.argv.slice(2);
const width = Number(widthArg) || 320;
const route = routeArg || "/contact";

const SCRIPT = `
(() => {
  const vw = document.documentElement.clientWidth;
  // widest offender
  let worst = null, worstOver = 0;
  for (const el of document.querySelectorAll("body *")) {
    const s = getComputedStyle(el);
    if (s.display === "none" || s.visibility === "hidden" || s.position === "fixed") continue;
    const r = el.getBoundingClientRect();
    if (!r.width) continue;
    const over = r.right + window.scrollX - vw;
    if (over > worstOver) { worstOver = over; worst = el; }
  }
  if (!worst) return JSON.stringify({ vw, worstOver: 0 });

  const chain = [];
  let el = worst;
  while (el && el !== document.documentElement) {
    const s = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    chain.push({
      tag: el.tagName.toLowerCase(),
      cls: typeof el.className === "string" ? el.className.slice(0, 80) : "",
      w: Math.round(r.width),
      display: s.display,
      minWidth: s.minWidth,
      maxWidth: s.maxWidth,
      gridTemplateColumns: s.gridTemplateColumns,
      padX: s.paddingLeft + "/" + s.paddingRight,
      text: (el.textContent || "").trim().replace(/\\s+/g, " ").slice(0, 30),
    });
    el = el.parentElement;
  }
  return JSON.stringify({ vw, innerW: window.innerWidth, scrollW: document.documentElement.scrollWidth, worstOver: Math.round(worstOver), chain }, null, 1);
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
  await s("Page.navigate", { url: BASE + route });
  await new Promise((r) => setTimeout(r, 1500));
  const { result } = await s("Runtime.evaluate", { expression: SCRIPT, returnByValue: true });
  console.log(width + "px " + route);
  console.log(result.value);
  sock.close(); chrome.kill(); setTimeout(() => process.exit(0), 200);
})().catch((e) => { console.error(e); process.exit(1); });
