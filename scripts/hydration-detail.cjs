/** Captures the full hydration diff for /admin/packages/new. */
const { spawn } = require("child_process");
const http = require("http");
const path = require("path");

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE = "http://localhost:3000";
const PORT = 9335;
const PROFILE = path.join(process.env.TEMP || ".", "chrome-hydro2");

const ADMIN = {
  id: "usr_admin", name: "MI Administrator", email: "admin@gmail.com",
  role: "admin", createdAt: "2026-01-01T00:00:00Z",
};

function getJSON(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => { let b = ""; res.on("data", (c) => (b += c)); res.on("end", () => { try { resolve(JSON.parse(b)); } catch (e) { reject(e); } }); }).on("error", reject);
  });
}

async function main() {
  const chrome = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${PROFILE}`, "--no-first-run", "--disable-gpu", "about:blank"], { stdio: "ignore" });
  let ws;
  for (let i = 0; i < 120; i++) { try { const v = await getJSON(`http://127.0.0.1:${PORT}/json/version`); if (v.webSocketDebuggerUrl) { ws = v.webSocketDebuggerUrl; break; } } catch {} await new Promise((r) => setTimeout(r, 250)); }
  const sock = new WebSocket(ws);
  let id = 0; const pending = new Map(); const events = [];
  await new Promise((res, rej) => { sock.onopen = res; sock.onerror = rej; sock.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { const { resolve, reject } = pending.get(d.id); pending.delete(d.id); d.error ? reject(new Error(JSON.stringify(d.error))) : resolve(d.result); } else if (d.method) events.push(d); }; });
  const send = (m, p = {}, sid) => new Promise((resolve, reject) => { const i = ++id; pending.set(i, { resolve, reject }); sock.send(JSON.stringify({ id: i, method: m, params: p, ...(sid ? { sessionId: sid } : {}) })); });
  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  const s = (m, p) => send(m, p, sessionId);
  await s("Page.enable"); await s("Runtime.enable");
  await s("Page.navigate", { url: BASE + "/" });
  await new Promise((r) => setTimeout(r, 800));
  await s("Runtime.evaluate", { expression: `localStorage.setItem('mi_demo_session_v1', ${JSON.stringify(JSON.stringify(ADMIN))});` });

  events.length = 0;
  await s("Page.navigate", { url: BASE + "/admin/packages/new" });
  await new Promise((r) => setTimeout(r, 2500));

  for (const e of events) {
    if (e.method === "Runtime.exceptionThrown") {
      const d = e.params.exceptionDetails;
      console.log("EXCEPTION:\n", (d.exception?.description || "").slice(0, 6000));
    }
    if (e.method === "Runtime.consoleAPICalled" && ["error", "warning"].includes(e.params.type)) {
      const txt = (e.params.args || []).map((a) => a.value ?? a.description ?? "").join(" ");
      if (/hydrat|mismatch|did not match/i.test(txt)) console.log("CONSOLE:", txt.slice(0, 6000));
    }
  }
  sock.close(); chrome.kill(); setTimeout(() => process.exit(0), 300);
}
main().catch((e) => { console.error(e); process.exit(1); });
