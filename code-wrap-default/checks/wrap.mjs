// Builds a small Docusaurus site (checks/site) with this copy's own packages, serves the static
// build and reads its code blocks in headless Chrome, the way a reader sees them.
//
//   node wrap.mjs wrapped     with themeConfig.prism.wordWrap: true, code blocks are wrapped from the
//                             server-rendered HTML on (no layout shift, no hydration error); the
//                             "Toggle word wrap" button still turns wrapping off and on per block;
//                             `wordWrap=false` / `wordWrap` in a block's metastring override the site
//                             default both ways                                                  (proof)
//   node wrap.mjs unchanged   without the option, the code blocks (server HTML, hydrated HTML,
//                             computed styles, scroll state, the toggle button and two toggle cycles)
//                             are identical to stock v3.10.2 (stock-dom.json)                    (guard)
//   node wrap.mjs record      writes stock-dom.json (run on stock only)
//
// Run from the app's root after the packages are built (the build command does that).
// Chrome is started only through $CHROME.
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = process.cwd();
const mode = process.argv[2];
if (!["wrapped", "unchanged", "record"].includes(mode)) {
  console.error("usage: node wrap.mjs wrapped|unchanged|record");
  process.exit(2);
}
const CLI = path.join(ROOT, "packages/docusaurus/bin/docusaurus.mjs");
if (!fs.existsSync(path.join(ROOT, "packages/docusaurus-theme-classic/lib/index.js")) || !fs.existsSync(CLI)) {
  console.error(`run from the root of a built Docusaurus checkout (no built theme-classic under ${ROOT})`);
  process.exit(2);
}
const CHROME = process.env.CHROME;
if (!CHROME || !fs.existsSync(CHROME)) { console.error("set CHROME to a Chrome or Chromium binary"); process.exit(2); }
const BASELINE = path.join(HERE, "stock-dom.json");

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const cleanups = [];
let done = false;
function cleanup() {
  done = true;
  for (const c of cleanups.splice(0).reverse()) { try { c(); } catch {} }
}
const fail = (msg) => { console.error(`FAIL: ${msg}`); cleanup(); process.exit(1); };
process.on("exit", cleanup);
process.on("unhandledRejection", (e) => fail(String(e?.stack || e)));
process.on("uncaughtException", (e) => fail(String(e?.stack || e)));
setTimeout(() => fail("timed out"), 570_000);

// ---- build the fixture site with this copy's packages -----------------------------------
// The site must live inside the checkout so it resolves @docusaurus/* from the workspace;
// test-website/ is in the app's .gitignore.
function buildSite(config) {
  const site = path.join(ROOT, "test-website", `wrap-check-${process.pid}-${config}`);
  const out = fs.mkdtempSync(path.join(os.tmpdir(), `wrap-out-${config}-`));
  fs.rmSync(site, { recursive: true, force: true });
  fs.cpSync(path.join(HERE, "site"), site, { recursive: true });
  cleanups.push(() => fs.rmSync(site, { recursive: true, force: true }));
  cleanups.push(() => { try { fs.rmdirSync(path.dirname(site)); } catch {} }); // only if empty
  cleanups.push(() => fs.rmSync(out, { recursive: true, force: true }));
  const t = Date.now();
  const r = spawnSync(process.execPath, [CLI, "build", site, "--out-dir", out], {
    cwd: ROOT, encoding: "utf8", maxBuffer: 64 << 20,
    env: { ...process.env, WRAP_CHECK_CONFIG: config, NO_UPDATE_NOTIFIER: "1", DOCUSAURUS_TELEMETRY_DISABLED: "1", NODE_ENV: "production" },
  });
  if (r.status !== 0) fail(`site build (${config}) failed:\n${(r.stdout + r.stderr).slice(-3000)}`);
  console.log(`built the site with prism.wordWrap ${config === "on" ? "true" : "unset"} in ${((Date.now() - t) / 1000).toFixed(0)}s`);
  fs.rmSync(site, { recursive: true, force: true });
  return out;
}

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml" };
async function serve(dir) {
  const server = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    const base = path.join(dir, path.normalize(p));
    const file = [base, base + ".html", path.join(base, "index.html")].find((f) => f.startsWith(dir) && fs.existsSync(f) && fs.statSync(f).isFile());
    if (!file) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream" });
    fs.createReadStream(file).pipe(res);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  cleanups.push(() => server.close());
  return `http://127.0.0.1:${server.address().port}`;
}

// ---- headless Chrome over the DevTools protocol ----------------------------------------
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "wrap-chrome-"));
cleanups.push(() => fs.rmSync(profile, { recursive: true, force: true }));
let chrome, chromeErr = "";
function startChrome() {
  chrome = spawn(CHROME, [
    // --no-sandbox: the check already runs inside the operating-system sandbox
    "--headless=new", "--no-sandbox", "--disable-gpu", "--disable-crash-reporter", "--disable-breakpad",
    "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--disable-background-networking",
    "--disable-sync", "--hide-scrollbars", "--force-device-scale-factor=1", "--window-size=1100,900",
    `--user-data-dir=${profile}`, "--remote-debugging-port=0", "about:blank",
  ], { stdio: ["ignore", "ignore", "pipe"] });
  chrome.stderr.on("data", (d) => (chromeErr += d));
  chrome.on("exit", (code, sig) => { if (!done) fail(`Chrome stopped (${code ?? sig}): ${chromeErr.slice(-800)}`); });
  cleanups.push(() => { try { chrome.kill("SIGKILL"); } catch {} });
}

let send, evaluate;
const consoleErrors = [];
async function connect() {
  let port;
  for (let i = 0; i < 300 && !port; i++) {
    const f = path.join(profile, "DevToolsActivePort");
    if (fs.existsSync(f)) port = fs.readFileSync(f, "utf8").split("\n")[0].trim() || undefined;
    if (!port) await sleep(100);
  }
  if (!port) fail(`Chrome did not start: ${chromeErr.slice(-500)}`);
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const page = targets.find((t) => t.type === "page");
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  cleanups.push(() => ws.close());
  let nextId = 1;
  const pending = new Map();
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
    } else if (msg.method === "Runtime.consoleAPICalled" && msg.params.type === "error") {
      consoleErrors.push(msg.params.args.map((a) => a.value ?? a.description ?? "").join(" ").slice(0, 400));
    } else if (msg.method === "Runtime.exceptionThrown") {
      consoleErrors.push(String(msg.params.exceptionDetails?.exception?.description || msg.params.exceptionDetails?.text).slice(0, 400));
    }
  };
  send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = nextId++;
    const timer = setTimeout(() => { pending.delete(id); reject(new Error(`no answer from Chrome to ${method}`)); }, 20_000);
    pending.set(id, { resolve: (v) => { clearTimeout(timer); resolve(v); }, reject: (e) => { clearTimeout(timer); reject(e); } });
    ws.send(JSON.stringify({ id, method, params }));
  });
  evaluate = async (expr) => {
    const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true, userGesture: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1100, height: 900, deviceScaleFactor: 1, mobile: false });
}

const waitFor = async (expr, what, ms = 30_000) => {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try { if (await evaluate(expr)) return; } catch {}
    await sleep(150);
  }
  fail(`waited ${ms / 1000}s for ${what}`);
};

// What a reader gets from each code block on the page.
const BLOCKS = `[...document.querySelectorAll('.theme-code-block')]`;
const readBlocks = () => evaluate(`${BLOCKS}.map((b) => {
  const pre = b.querySelector('pre'), code = pre.querySelector('code');
  const cc = getComputedStyle(code), pc = getComputedStyle(pre);
  const btn = b.querySelector('button[aria-label="Toggle word wrap"]');
  return {
    html: b.outerHTML,
    codeStyle: code.getAttribute('style'),
    code: { whiteSpace: cc.whiteSpace, overflowWrap: cc.overflowWrap, wordBreak: cc.wordBreak, display: cc.display, minWidth: cc.minWidth, counterReset: cc.counterReset },
    pre: { overflowX: pc.overflowX, whiteSpace: pc.whiteSpace },
    scrollsSideways: pre.scrollWidth > pre.clientWidth,
    lines: Math.round(code.getBoundingClientRect().height),
    button: btn ? (/wordWrapButtonEnabled/.test(btn.className) ? 'pressed' : 'shown') : 'none',
  };
})`);
const wrappedNow = (b) => b.code.whiteSpace === "pre-wrap" && b.code.overflowWrap === "anywhere" && !b.scrollsSideways;
const unwrappedNow = (b) => b.code.whiteSpace !== "pre-wrap" && b.scrollsSideways;

async function open(origin, route, { js = true } = {}) {
  await send("Emulation.setScriptExecutionDisabled", { value: !js });
  await send("Page.navigate", { url: origin + route });
  await waitFor(`document.readyState === 'complete' && ${BLOCKS}.length > 0`, `the code blocks on ${route}`);
  if (js) {
    // hydrated: the browser-only buttons are mounted once React runs
    await waitFor(`${BLOCKS}.every((b) => b.querySelector('button[aria-label="Copy code to clipboard"]'))`, `the hydrated code blocks on ${route}`);
  }
  await sleep(400);
}

// A real mouse click on block i's "Toggle word wrap" button (hover first: the buttons fade in on hover).
async function toggle(i) {
  const box = await evaluate(`(() => { const b = ${BLOCKS}[${i}]; b.scrollIntoView({block: 'center'});
    const r = b.getBoundingClientRect(); return {x: r.x + r.width / 2, y: r.y + r.height / 2}; })()`);
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: box.x, y: box.y });
  await sleep(200);
  const btn = await evaluate(`(() => { const el = ${BLOCKS}[${i}].querySelector('button[aria-label="Toggle word wrap"]');
    if (!el) return null; const r = el.getBoundingClientRect(); const x = r.x + r.width / 2, y = r.y + r.height / 2;
    const hit = document.elementFromPoint(x, y); return {x, y, onTop: !!hit && (hit === el || el.contains(hit))}; })()`);
  if (!btn) fail(`block ${i} has no "Toggle word wrap" button`);
  if (!btn.onTop) fail(`block ${i}'s "Toggle word wrap" button is covered`);
  for (const type of ["mouseMoved", "mousePressed", "mouseReleased"]) {
    await send("Input.dispatchMouseEvent", { type, x: btn.x, y: btn.y, button: "left", clickCount: 1 });
  }
  await sleep(500);
}

const short = (b) => JSON.stringify({ codeStyle: b.codeStyle, code: b.code, scrollsSideways: b.scrollsSideways, button: b.button });

// ---- proof --------------------------------------------------------------------------------
async function proveWrapped() {
  const problems = [];
  const expect = (ok, msg) => { if (!ok) problems.push(msg); };

  const onSite = await serve(buildSite("on"));
  // 1. the server-rendered HTML already wraps (no flash of unwrapped code, no layout shift)
  await open(onSite, "/plain", { js: false });
  const ssr = await readBlocks();
  ssr.forEach((b, i) => expect(wrappedNow(b) || (i === 3 && b.code.whiteSpace === "pre-wrap"),
    `/plain block ${i} in the server-rendered HTML (no JS): ${short(b)}, expected white-space pre-wrap + overflow-wrap anywhere, no sideways scroll`));
  // 2. hydrated page: same, no hydration error, the toggle button shows as pressed
  await open(onSite, "/plain");
  let now = await readBlocks();
  now.forEach((b, i) => expect(wrappedNow(b) || (i === 3 && b.code.whiteSpace === "pre-wrap"),
    `/plain block ${i} after hydration: ${short(b)}, expected wrapped`));
  [0, 1, 2].forEach((i) => expect(now[i].button === "pressed", `/plain block ${i}: toggle button ${now[i].button}, expected pressed (wrap on)`));
  // 3. the existing per-block toggle still works: off, then on again, only for that block
  await toggle(0);
  now = await readBlocks();
  expect(unwrappedNow(now[0]) && now[0].button === "shown", `/plain block 0 after one click on "Toggle word wrap": ${short(now[0])}, expected unwrapped and scrolling sideways`);
  expect(wrappedNow(now[1]) && wrappedNow(now[2]), `/plain blocks 1 and 2 changed when block 0 was toggled: ${short(now[1])} ${short(now[2])}`);
  await toggle(0);
  now = await readBlocks();
  expect(wrappedNow(now[0]) && now[0].button === "pressed", `/plain block 0 after a second click: ${short(now[0])}, expected wrapped again`);
  // 4. per-block overrides against the site default
  await open(onSite, "/meta");
  now = await readBlocks();
  expect(unwrappedNow(now[0]), `/meta block 0 (wordWrap=false) with the site default on: ${short(now[0])}, expected not wrapped`);
  expect(wrappedNow(now[1]), `/meta block 1 (wordWrap) with the site default on: ${short(now[1])}, expected wrapped`);
  expect(wrappedNow(now[2]), `/meta block 2 (no meta) with the site default on: ${short(now[2])}, expected wrapped`);
  await toggle(0);
  now = await readBlocks();
  expect(wrappedNow(now[0]), `/meta block 0 (wordWrap=false) after a click on "Toggle word wrap": ${short(now[0])}, expected wrapped`);
  expect(consoleErrors.length === 0, `console errors with the option on (hydration?): ${consoleErrors.join(" | ")}`);

  const offSite = await serve(buildSite("off"));
  await open(offSite, "/meta");
  now = await readBlocks();
  expect(unwrappedNow(now[0]), `/meta block 0 (wordWrap=false) without the option: ${short(now[0])}, expected not wrapped`);
  expect(wrappedNow(now[1]), `/meta block 1 (wordWrap) without the option: ${short(now[1])}, expected wrapped (per-block opt-in)`);
  expect(unwrappedNow(now[2]), `/meta block 2 (no meta) without the option: ${short(now[2])}, expected not wrapped`);
  expect(consoleErrors.length === 0, `console errors: ${consoleErrors.join(" | ")}`);

  if (problems.length) fail(`${problems.length} problem(s):\n  - ${problems.join("\n  - ")}`);
  console.log("ok: wrapped by default from the server HTML on, per-block toggle and metastring overrides work, no console errors");
}

// ---- guard --------------------------------------------------------------------------------
async function snapshotStock() {
  const site = await serve(buildSite("off"));
  const snap = {};
  const keep = (blocks, pick) => pick.map((i) => blocks[i]);
  await open(site, "/plain", { js: false });
  snap["plain server HTML"] = await readBlocks();
  await open(site, "/plain");
  snap["plain hydrated"] = await readBlocks();
  await toggle(0);
  snap["plain block 0 toggled once"] = keep(await readBlocks(), [0, 1]);
  await toggle(0);
  snap["plain block 0 toggled twice"] = keep(await readBlocks(), [0, 1]);
  await toggle(2);
  snap["plain block 2 (line numbers) toggled once"] = keep(await readBlocks(), [2]);
  await open(site, "/meta", { js: false });
  snap["meta server HTML (wordWrap=false, none)"] = keep(await readBlocks(), [0, 2]);
  await open(site, "/meta");
  snap["meta hydrated (wordWrap=false, none)"] = keep(await readBlocks(), [0, 2]);
  await toggle(0);
  snap["meta block 0 (wordWrap=false) toggled once"] = keep(await readBlocks(), [0]);
  snap["console errors"] = consoleErrors.slice();
  return snap;
}

startChrome();
await connect();
if (mode === "wrapped") {
  await proveWrapped();
} else if (mode === "record") {
  const snap = await snapshotStock();
  fs.writeFileSync(BASELINE, JSON.stringify(snap, null, 1) + "\n");
  console.log(`recorded ${Object.keys(snap).length} snapshots to ${path.basename(BASELINE)}`);
} else {
  const want = JSON.parse(fs.readFileSync(BASELINE, "utf8"));
  const got = await snapshotStock();
  const diffs = [];
  for (const k of Object.keys(want)) {
    const a = JSON.stringify(want[k]), b = JSON.stringify(got[k]);
    if (a === b) continue;
    let at = 0;
    while (at < a.length && a[at] === b?.[at]) at++;
    diffs.push(`${k}: differs from stock at char ${at}:\n      stock: ...${a.slice(Math.max(0, at - 80), at + 160)}\n      now:   ...${(b || "missing").slice(Math.max(0, at - 80), at + 160)}`);
  }
  if (diffs.length) fail(`${diffs.length} of ${Object.keys(want).length} snapshots differ from stock v3.10.2:\n  - ${diffs.join("\n  - ")}`);
  console.log(`ok: ${Object.keys(want).length} snapshots identical to stock v3.10.2`);
}
cleanup();
process.exit(0);
