/** Measures the home hero geometry at several widths. */
const { spawn } = require("child_process");
const http = require("http");
const path = require("path");

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE = "http://localhost:3000";
const PORT = 9342;
const PROFILE = path.join(process.env.TEMP || ".", "chrome-hero");

const WIDTHS = [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920];

const SCRIPT = `
(() => {
  const heading = document.querySelector("h1");
  const section = heading ? heading.closest("section") : null;
  const quote = [...document.querySelectorAll("div")].find(
    (d) => d.className && typeof d.className === "string" && d.className.includes("self-end") && (d.textContent || "").includes("And proclaim"),
  );
  const r = section ? section.getBoundingClientRect() : null;
  const q = quote ? quote.getBoundingClientRect() : null;
  return JSON.stringify({
    heroH: r ? Math.round(r.height) : null,
    quoteTop: q ? Math.round(q.top) : null,
    quoteBottom: q ? Math.round(q.bottom) : null,
    quoteW: q ? Math.round(q.width) : null,
    sectionBottom: r ? Math.round(r.bottom) : null,
    quoteOverflow: (r && q) ? Math.round(q.bottom - r.bottom) : null,
    hidden: quote ? getComputedStyle(quote).display : null,
  });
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

  for (const width of WIDTHS) {
    await s("Emulation.setDeviceMetricsOverride", { width, height: 900, deviceScaleFactor: 1, mobile: width < 768 });
    await s("Page.navigate", { url: BASE + "/" });
    await new Promise((r) => setTimeout(r, 1300));
    const { result } = await s("Runtime.evaluate", { expression: SCRIPT, returnByValue: true });
    console.log(width + "px", result.value);
  }

  sock.close(); chrome.kill(); setTimeout(() => process.exit(0), 200);
})().catch((e) => { console.error(e); process.exit(1); });
