/** Measures specific layout details at a set of viewports. */
const { spawn } = require("child_process");
const http = require("http");
const path = require("path");

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE = "http://localhost:3000";
const PORT = 9338;
const PROFILE = path.join(process.env.TEMP || ".", "chrome-measure");

const ADMIN = { id: "usr_admin", name: "MI Administrator", email: "admin@gmail.com", role: "admin", createdAt: "2026-01-01T00:00:00Z" };
const CUSTOMER = { id: "usr_client", name: "Ayesha Siddiqui", email: "client@gmail.com", role: "customer", phone: "+92 300 0000000", createdAt: "2026-01-15T09:00:00Z" };

const CASES = [
  { width: 320, route: "/", auth: null },
  { width: 320, route: "/admin", auth: ADMIN },
  { width: 320, route: "/admin/packages", auth: ADMIN },
  { width: 320, route: "/portal/packages", auth: CUSTOMER },
  { width: 320, route: "/portal/bookings", auth: CUSTOMER },
  { width: 320, route: "/admin/bookings", auth: ADMIN },
  { width: 320, route: "/admin/customers", auth: ADMIN },
  { width: 320, route: "/admin/packages/new", auth: ADMIN },
  { width: 375, route: "/admin/packages", auth: ADMIN },
  { width: 768, route: "/admin/packages", auth: ADMIN },
];

const SCRIPT = `
(() => {
  const out = { scrollContainers: [], tight: [], header: null };

  // every element that scrolls horizontally
  for (const el of document.querySelectorAll("body *")) {
    const s = getComputedStyle(el);
    if (!/auto|scroll/.test(s.overflowX)) continue;
    if (el.scrollWidth - el.clientWidth > 2) {
      out.scrollContainers.push({
        el: el.tagName.toLowerCase() + (el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\\s+/).slice(0,3).join(".") : ""),
        scrollW: el.scrollWidth,
        clientW: el.clientWidth,
        hidden: el.scrollWidth - el.clientWidth,
      });
    }
  }

  // header contents tightness
  const header = document.querySelector("header");
  if (header) {
    const kids = [...header.querySelectorAll(":scope > div > *")];
    out.header = {
      width: Math.round(header.getBoundingClientRect().width),
      children: kids.map(k => {
        const r = k.getBoundingClientRect();
        return { el: k.tagName.toLowerCase(), w: Math.round(r.width), right: Math.round(r.right) };
      }),
    };
  }

  // elements whose content is clipped by a hidden overflow
  for (const el of document.querySelectorAll("body *")) {
    const s = getComputedStyle(el);
    if (s.overflowX === "hidden" && el.scrollWidth - el.clientWidth > 8) {
      out.tight.push({
        el: el.tagName.toLowerCase() + (typeof el.className === "string" && el.className ? "." + el.className.trim().split(/\\s+/).slice(0,3).join(".") : ""),
        hidden: el.scrollWidth - el.clientWidth,
        text: (el.textContent || "").trim().slice(0, 40),
      });
    }
  }
  return JSON.stringify(out);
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

  let lastAuth = "init";
  for (const c of CASES) {
    await s("Emulation.setDeviceMetricsOverride", { width: c.width, height: 900, deviceScaleFactor: 1, mobile: c.width < 768 });
    const authKey = c.auth ? c.auth.role : "none";
    if (authKey !== lastAuth) {
      await s("Page.navigate", { url: BASE + "/" });
      await new Promise((r) => setTimeout(r, 600));
      const expr = c.auth ? `localStorage.setItem('mi_demo_session_v1', ${JSON.stringify(JSON.stringify(c.auth))});` : `localStorage.removeItem('mi_demo_session_v1');`;
      await s("Runtime.evaluate", { expression: expr });
      lastAuth = authKey;
    }
    await s("Page.navigate", { url: BASE + c.route });
    await new Promise((r) => setTimeout(r, 1200));
    const { result } = await s("Runtime.evaluate", { expression: SCRIPT, returnByValue: true });
    console.log("\n=====", c.width + "px", c.route);
    const data = JSON.parse(result.value);
    console.log("  horizontal scroll containers:", data.scrollContainers.length);
    for (const sc of data.scrollContainers) console.log("    ", sc.el, `hidden=${sc.hidden}px`);
    if (data.tight.length) {
      console.log("  clipped by overflow-hidden:");
      for (const t of data.tight.slice(0, 8)) console.log("    ", t.el, `hidden=${t.hidden}px`, JSON.stringify(t.text));
    }
    if (data.header) console.log("  header:", JSON.stringify(data.header));
  }

  sock.close(); chrome.kill(); setTimeout(() => process.exit(0), 300);
})().catch((e) => { console.error(e); process.exit(1); });
