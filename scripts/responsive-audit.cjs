/**
 * Responsive + overflow audit harness.
 *
 * Drives headless Chrome over the DevTools Protocol so real device metrics can
 * be applied (Emulation.setDeviceMetricsOverride) — something a plain browser
 * tab cannot do. For every route and viewport it reports:
 *   - horizontal document overflow
 *   - elements sticking out past the viewport
 *   - nested scroll containers that hide content
 *   - uncaught console errors
 */
const { spawn } = require("child_process");
const http = require("http");
const fs = require("fs");
const path = require("path");

const CHROME =
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE = process.env.BASE_URL || "http://localhost:3000";
const PORT = 9333;
const OUT_DIR = path.join(process.cwd(), ".audit");
const PROFILE = path.join(process.env.TEMP || ".", "chrome-audit-profile");

const VIEWPORTS = [
  { name: "320-mobile", width: 320, height: 800, dpr: 2, mobile: true },
  { name: "375-mobile", width: 375, height: 812, dpr: 2, mobile: true },
  { name: "390-mobile", width: 390, height: 844, dpr: 2, mobile: true },
  { name: "430-mobile", width: 430, height: 932, dpr: 2, mobile: true },
  { name: "768-tablet", width: 768, height: 1024, dpr: 2, mobile: true },
  { name: "1024-tablet", width: 1024, height: 768, dpr: 1, mobile: false },
  { name: "1280-laptop", width: 1280, height: 800, dpr: 1, mobile: false },
  { name: "1440-laptop", width: 1440, height: 900, dpr: 1, mobile: false },
  { name: "1920-desktop", width: 1920, height: 1080, dpr: 1, mobile: false },
];

const ROUTES = [
  { path: "/", name: "home" },
  { path: "/about", name: "about" },
  { path: "/gallery", name: "gallery" },
  { path: "/contact", name: "contact" },
  { path: "/login", name: "login" },
  { path: "/signup", name: "signup" },
  { path: "/portal", name: "portal-dashboard", auth: "customer" },
  { path: "/portal/packages", name: "portal-packages", auth: "customer" },
  { path: "/portal/packages/pkg-economy", name: "portal-package-detail", auth: "customer" },
  { path: "/portal/book/pkg-economy", name: "portal-booking-form", auth: "customer" },
  { path: "/portal/bookings", name: "portal-bookings", auth: "customer" },
  { path: "/portal/profile", name: "portal-profile", auth: "customer" },
  { path: "/admin", name: "admin-dashboard", auth: "admin" },
  { path: "/admin/packages", name: "admin-packages", auth: "admin" },
  { path: "/admin/packages/new", name: "admin-package-new", auth: "admin" },
  { path: "/admin/packages/pkg-economy/edit", name: "admin-package-edit", auth: "admin" },
  { path: "/admin/bookings", name: "admin-bookings", auth: "admin" },
  { path: "/admin/customers", name: "admin-customers", auth: "admin" },
  { path: "/missing-page", name: "not-found" },
];

const SESSION = {
  customer: {
    id: "usr_client",
    name: "Ayesha Siddiqui",
    email: "client@gmail.com",
    role: "customer",
    phone: "+92 300 0000000",
    createdAt: "2026-01-15T09:00:00Z",
  },
  admin: {
    id: "usr_admin",
    name: "MI Administrator",
    email: "admin@gmail.com",
    role: "admin",
    createdAt: "2026-01-01T00:00:00Z",
  },
};

function getJSON(url) {
  return new Promise((resolve, reject) => {
    http
      .get(url, (res) => {
        let body = "";
        res.on("data", (c) => (body += c));
        res.on("end", () => {
          try {
            resolve(JSON.parse(body));
          } catch (e) {
            reject(new Error(`Bad JSON from ${url}: ${body.slice(0, 200)}`));
          }
        });
      })
      .on("error", reject);
  });
}

async function waitForChrome() {
  for (let i = 0; i < 120; i++) {
    try {
      const version = await getJSON(`http://127.0.0.1:${PORT}/json/version`);
      if (version.webSocketDebuggerUrl) return version.webSocketDebuggerUrl;
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error("Chrome did not start");
}

class CDP {
  constructor(url) {
    this.ws = new WebSocket(url);
    this.id = 0;
    this.pending = new Map();
    this.events = [];
    this.ready = new Promise((resolve, reject) => {
      this.ws.onopen = () => resolve();
      this.ws.onerror = (e) => reject(new Error("WS error " + e.message));
      this.ws.onmessage = (msg) => {
        const data = JSON.parse(msg.data);
        if (data.id && this.pending.has(data.id)) {
          const { resolve: res, reject: rej } = this.pending.get(data.id);
          this.pending.delete(data.id);
          if (data.error) rej(new Error(JSON.stringify(data.error)));
          else res(data.result);
        } else if (data.method) {
          this.events.push(data);
        }
      };
    });
  }

  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  drain() {
    const out = this.events.filter((e) => e.method === "Runtime.exceptionThrown");
    this.events = [];
    return out;
  }

  close() {
    try {
      this.ws.close();
    } catch {
      /* ignore */
    }
  }
}

const PAGE_SCRIPT = `
(() => {
  const vw = document.documentElement.clientWidth;
  const doc = document.documentElement;

  function describe(el) {
    if (!el) return "?";
    const tag = el.tagName.toLowerCase();
    const id = el.id ? "#" + el.id : "";
    const cls = typeof el.className === "string" && el.className
      ? "." + el.className.trim().split(/\\s+/).slice(0, 4).join(".")
      : "";
    return tag + id + cls;
  }

  // 1. Document-level horizontal overflow
  const docOverflow = doc.scrollWidth - vw;

  // 2. Elements whose box extends past the viewport
  const offenders = [];
  const all = document.querySelectorAll("body *");
  for (const el of all) {
    const style = getComputedStyle(el);
    if (style.display === "none" || style.visibility === "hidden") continue;
    if (style.position === "fixed") continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    const right = r.right + window.scrollX;
    const left = r.left + window.scrollX;
    const over = Math.max(right - vw, -left);
    if (over > 1.5) {
      // ignore descendants of an intentionally scrollable ancestor
      let p = el.parentElement, scrollable = false;
      while (p && p !== document.body) {
        const ps = getComputedStyle(p);
        if (ps.overflowX === "auto" || ps.overflowX === "scroll") { scrollable = true; break; }
        p = p.parentElement;
      }
      offenders.push({
        el: describe(el),
        over: Math.round(over),
        w: Math.round(r.width),
        left: Math.round(left),
        scrollable,
        text: (el.textContent || "").trim().slice(0, 40),
      });
    }
  }

  // 3. Nested vertical scrollers that actually clip content
  const nested = [];
  for (const el of document.querySelectorAll("body *")) {
    const s = getComputedStyle(el);
    if (!/auto|scroll/.test(s.overflowY)) continue;
    if (el === doc || el === document.body) continue;
    if (el.scrollHeight - el.clientHeight > 4 && el.clientHeight > 0) {
      nested.push({
        el: describe(el),
        scrollH: el.scrollHeight,
        clientH: el.clientHeight,
        overflowX: s.overflowX,
      });
    }
  }

  // 4. Header/nav collisions with content
  const header = document.querySelector("header");
  const headerInfo = header
    ? (() => { const r = header.getBoundingClientRect(); return { h: Math.round(r.height), pos: getComputedStyle(header).position, top: Math.round(r.top) }; })()
    : null;

  return JSON.stringify({ vw, docOverflow, offenders, nested, headerInfo });
})()
`;

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const chrome = spawn(
    CHROME,
    [
      "--headless=new",
      `--remote-debugging-port=${PORT}`,
      `--user-data-dir=${PROFILE}`,
      "--no-first-run",
      "--no-default-browser-check",
      "--disable-gpu",
      "--hide-scrollbars",
      "--force-device-scale-factor=1",
      "about:blank",
    ],
    { stdio: "ignore" },
  );

  const browserWs = await waitForChrome();
  const cdp = new CDP(browserWs);
  await cdp.ready;

  const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });

  const sessionSend = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = ++cdp.id;
      cdp.pending.set(id, { resolve, reject });
      cdp.ws.send(JSON.stringify({ id, method, params, sessionId }));
    });

  const origOnMessage = cdp.ws.onmessage;
  cdp.ws.onmessage = (msg) => {
    const data = JSON.parse(msg.data);
    if (data.id && cdp.pending.has(data.id)) {
      const { resolve, reject } = cdp.pending.get(data.id);
      cdp.pending.delete(data.id);
      if (data.error) reject(new Error(JSON.stringify(data.error)));
      else resolve(data.result);
    } else if (data.method) {
      cdp.events.push(data);
    }
  };
  void origOnMessage;

  await sessionSend("Page.enable");
  await sessionSend("Runtime.enable");
  await sessionSend("Network.enable");

  const results = [];
  let currentAuth = null;

  for (const vp of VIEWPORTS) {
    await sessionSend("Emulation.setDeviceMetricsOverride", {
      width: vp.width,
      height: vp.height,
      deviceScaleFactor: vp.dpr,
      mobile: vp.mobile,
    });

    for (const route of ROUTES) {
      const auth = route.auth || null;
      if (auth !== currentAuth) {
        // Reset and seed the demo session for the required role.
        await sessionSend("Page.navigate", { url: `${BASE}/` });
        await new Promise((r) => setTimeout(r, 700));
        const seed = auth
          ? `localStorage.setItem('mi_demo_session_v1', ${JSON.stringify(JSON.stringify(SESSION[auth]))});`
          : `localStorage.removeItem('mi_demo_session_v1');`;
        await sessionSend("Runtime.evaluate", { expression: seed });
        currentAuth = auth;
      }

      cdp.events = [];
      await sessionSend("Page.navigate", { url: BASE + route.path });
      await new Promise((r) => setTimeout(r, 1400));

      const { result } = await sessionSend("Runtime.evaluate", {
        expression: PAGE_SCRIPT,
        returnByValue: true,
      });
      const exceptionEvents = cdp.events.filter(
        (e) => e.method === "Runtime.exceptionThrown",
      );

      let data = null;
      try {
        data = JSON.parse(result.value);
      } catch {
        data = { error: "script failed", raw: result.value };
      }

      results.push({
        viewport: vp.name,
        width: vp.width,
        route: route.path,
        name: route.name,
        ...data,
        exceptions: exceptionEvents.map(
          (e) => e.params.exceptionDetails?.exception?.description || "exception",
        ),
      });
    }
  }

  fs.writeFileSync(
    path.join(OUT_DIR, "responsive-audit.json"),
    JSON.stringify(results, null, 2),
  );

  // Console summary
  const problems = results.filter(
    (r) => r.docOverflow > 1.5 || (r.offenders && r.offenders.some((o) => !o.scrollable)) || r.exceptions?.length,
  );
  console.log(`\nChecked ${results.length} route/viewport combinations.`);
  console.log(`Problems: ${problems.length}\n`);
  for (const p of problems) {
    const real = (p.offenders || []).filter((o) => !o.scrollable).slice(0, 4);
    console.log(
      `${p.width}px  ${p.route}  docOverflow=${p.docOverflow}${p.exceptions?.length ? `  EXCEPTIONS=${p.exceptions.length}` : ""}`,
    );
    for (const o of real) console.log(`      ${o.el}  over=${o.over}px  "${o.text}"`);
  }

  cdp.close();
  chrome.kill();
  setTimeout(() => process.exit(0), 400);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
