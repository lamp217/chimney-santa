// Screenshot tour of every screen state. Usage: node dev/tour.mjs [port] [outdir]
import { spawn } from 'node:child_process'; import http from 'node:http'; import { writeFileSync } from 'node:fs';
const port = process.argv[2] || 8765, out = process.argv[3] || 'assets/tour', dbg = 9336;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const getJson = (p) => new Promise((res, rej) => http.get({ host: '127.0.0.1', port: dbg, path: p }, (r) => { let d = ''; r.on('data', (c) => (d += c)); r.on('end', () => res(JSON.parse(d))); }).on('error', rej));
const chrome = spawn('/usr/bin/google-chrome', ['--headless=new', `--remote-debugging-port=${dbg}`, '--no-sandbox', '--disable-gpu', '--user-data-dir=/tmp/ncs-chrome-tour', '--disable-extensions', '--hide-scrollbars', '--window-size=960,540', 'about:blank'], { stdio: 'ignore' });
for (let i = 0; i < 50; i++) { try { await getJson('/json/version'); break; } catch { await sleep(200); } }
const tab = (await getJson('/json')).find((t) => t.type === 'page');
const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0, pend = new Map(); ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) pend.get(m.id)?.(m.result || m); };
const send = (m, p = {}) => new Promise((res) => { pend.set(++id, res); ws.send(JSON.stringify({ id, method: m, params: p })); });
const ev = (expression) => send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }).then((r) => r.result?.value);
await send('Emulation.setDeviceMetricsOverride', { width: 960, height: 540, deviceScaleFactor: 1, mobile: false });
const shot = async (name) => { const r = await send('Page.captureScreenshot', { format: 'png' }); writeFileSync(`${out}/${name}.png`, Buffer.from(r.data, 'base64')); console.log('wrote', name); };
const go = async (q) => { await send('Page.navigate', { url: `http://127.0.0.1:${port}/${q}` }); await sleep(1600); };
const press = () => ev(`document.querySelector("button[data-action=play]").click(); 'ok'`);
const mode = () => ev('ncs.state.mode');
const waitMode = async (m, ms) => { for (let i = 0; i < ms / 100; i++) { if ((await mode()) === m) return true; await sleep(100); } return false; };
const PAGE = `
  const cv = document.getElementById('game');
  const toClient = (x, y) => { const r = cv.getBoundingClientRect(); return { clientX: r.left + x / 960 * r.width, clientY: r.top + y / 540 * r.height, button: 0 }; };
  const down = (x, y) => dispatchEvent(new PointerEvent('pointerdown', toClient(x, y)));
  const move = (x, y) => dispatchEvent(new PointerEvent('pointermove', toClient(x, y)));
  const up = (x, y) => dispatchEvent(new PointerEvent('pointerup', toClient(x, y)));
  const T = (await import('/src/tuning.js')).TUNING;
  const pilots = {
    chawl: (lv) => { const d = lv.debug; const want = T.chawl.window.y + T.chawl.window.h / 2 - T.chawl.pivot.y; if (d.L < want - 6) down(480, 270); else up(480, 270); },
    delhi: (lv) => { const st = lv.debug.wm.st; if (st === 'sleep' && lv.debug.wm.left > 0.15) down(480, 270); else up(480, 270); },
    goa: (lv) => { if (lv.debug.st === 'aim' && !window.__thrown) { window.__thrown = true; down(140, 400); setTimeout(() => move(80, 480), 60); setTimeout(() => up(80, 480), 160); } },
    kerala: (lv) => { const d = lv.debug; const ahead = d.clumps.filter((c) => !c.hit && c.x > d.x - 10 && c.x - d.x < 170); let ty = d.y; for (const c of ahead) if (Math.abs(c.y - d.y) < c.r + 40) ty = c.y > d.y ? c.y - c.r - 50 : c.y + c.r + 50; ty = Math.max(T.kerala.laneTop, Math.min(T.kerala.laneBottom, ty)); down(400, ty); },
  };
  window.__pilot = setInterval(() => { const lv = ncs.level(); if (ncs.state.mode !== 'play' || !lv) { window.__thrown = false; return; } pilots[ncs.state.levels[ncs.state.levelIndex].id]?.(lv); }, 40); 'ok'`;

// 1. landing gag + travel card
await go('?seed=7'); await press(); await sleep(2300); await shot('01-landing');
await waitMode('travel', 3000); await sleep(600); await shot('02-travel-card');
// 2. a delivered card (goa) and a spotted card (delhi: keep walking)
await go('?level=goa&skipintro&seed=5'); await press(); await waitMode('play', 5000); await sleep(300);
await ev(`(async () => { ${PAGE} })()`); await waitMode('result', 6000); await sleep(400); await shot('03-delivered-card');
await go('?level=delhi&skipintro&seed=5'); await press(); await waitMode('play', 5000);
await ev(`dispatchEvent(new PointerEvent('pointerdown', {clientX: 480, clientY: 270, button: 0})); 'ok'`);
await waitMode('result', 12000); await sleep(1200); await shot('04-spotted-card');
// 3. full autopilot run -> win screen; capture kerala mid-play along the way
await go('?seed=7&skipintro'); await press(); await ev(`(async () => { ${PAGE} })()`);
let got = false; const t0 = Date.now();
while (Date.now() - t0 < 90000) { const m = await mode(); const i = await ev('ncs.state.levelIndex'); if (m === 'play' && i === 3 && !got) { got = true; await sleep(2500); await shot('05-kerala-midplay'); } if (m === 'win') break; await sleep(150); }
await sleep(1200); await shot('06-win');
// 4. idle run -> caught
await go('?seed=7&skipintro'); await press(); await waitMode('caught', 70000); await sleep(800); await shot('07-caught');
chrome.kill(); process.exit(0);
