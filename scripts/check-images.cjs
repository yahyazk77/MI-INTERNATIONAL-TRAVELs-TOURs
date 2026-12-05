/** Checks that package card images actually paint after full load. */
const { spawn } = require("child_process");
const http = require("http");
const path = require("path");

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE = "http://localhost:3000";
const PORT = 9341;
const PROFILE = path.join(process.env.TEMP || ".", "chrome-img");

const CUSTOMER = { id: "usr_client", name: "Ayesha Siddiqui", email: "client@gmail.com", role: "customer", phone: "+92 300 0000000", createdAt: "2026-01-15T09:00:00Z" };
const ADMIN = { id: "usr_admin", name: "MI Administrator", email: "admin@gmail.com", role: "admin", createdAt: "2026-01-01T00:00:00Z" };

const CASES = [
  ["/portal/packages", CUSTOMER],
  ["/portal/packages/pkg-economy", CUSTOMER],
  ["/", null],
  ["/gallery", null],
  ["/admin/packages", ADMIN],
  ["/portal", CUSTOMER],
];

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
  await s("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });

  let auth = "init";
  for (const [route, session] of CASES) {
    const key = session ? session.role : "none";
    if (key !== auth) {
      await s("Page.navigate", { url: BASE + "/" });
      await new Promise((r) => setTimeout(r, 600));
      const e = session ? `localStorage.setItem('mi_demo_session_v1', ${JSON.stringify(JSON.stringify(session))});` : `localStorage.removeItem('mi_demo_session_v1');`;
      await s("Runtime.evaluate", { expression: e });
      auth = key;
    }
    await s("Page.navigate", { url: BASE + route });
    await new Promise((r) => setTimeout(r, 1200));
    // scroll through page to trigger lazy loading, then return to top
    await s("Runtime.evaluate", { expression: `window.scrollTo(0, document.body.scrollHeight);` });
    await new Promise((r) => setTimeout(r, 900));
    await s("Runtime.evaluate", { expression: `window.scrollTo(0, 0);` });
    await new Promise((r) => setTimeout(r, 600));

    const { result } = await s("Runtime.evaluate", {
      expression: `JSON.stringify({
        imgs: [...document.querySelectorAll("img")].map(i => ({ src: (i.currentSrc||i.src).split("/").pop(), complete: i.complete, nw: i.naturalWidth, w: Math.round(i.getBoundingClientRect().width), h: Math.round(i.getBoundingClientRect().height) })),
      })`,
      returnByValue: true,
    });
    const d = JSON.parse(result.value);
    const pendingImgs = d.imgs.filter((i) => !i.complete || i.nw === 0);
    const zeroBox = d.imgs.filter((i) => i.w === 0 || i.h === 0);
    console.log(`${route}: imgs=${d.imgs.length} notLoaded=${pendingImgs.length} zeroBox=${zeroBox.length}`);
    if (pendingImgs.length) console.log("   not loaded:", JSON.stringify(pendingImgs.slice(0, 5)));
    if (zeroBox.length) console.log("   zero box:", JSON.stringify(zeroBox.slice(0, 5)));
  }

  sock.close(); chrome.kill(); setTimeout(() => process.exit(0), 200);
})().catch((e) => { console.error(e); process.exit(1); });
