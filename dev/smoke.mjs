// Headless smoke test over Chrome DevTools Protocol. No npm. Usage: node dev/smoke.mjs [port]
// 1. Full run: plays every core level with real pointer input and expects 'win'. 2. Idle run: three timeouts must reach 'caught'. Fails on any console error.
import { spawn } from 'node:child_process';
import http from 'node:http';
const port = process.argv[2] || 8765, dbg = 9333;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const getJson = (p) => new Promise((res, rej) => http.get({ host: '127.0.0.1', port: dbg, path: p }, (r) => { let d = ''; r.on('data', (c) => (d += c)); r.on('end', () => res(JSON.parse(d))); }).on('error', rej));
const chrome = spawn('/usr/bin/google-chrome', ['--headless=new', `--remote-debugging-port=${dbg}`, '--no-sandbox', '--disable-gpu', '--user-data-dir=/tmp/ncs-chrome-profile', '--disable-extensions', '--autoplay-policy=no-user-gesture-required', '--window-size=960,540', 'about:blank'], { stdio: 'ignore' });
let errors = [], id = 0, pending = new Map(), ws;
const send = (method, params = {}) => new Promise((res) => { pending.set(++id, res); ws.send(JSON.stringify({ id, method, params })); });
const ev = async (expression) => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.text + ' ' + (r.exceptionDetails.exception?.description || '')); return r.result.value; };
const fail = (m) => { console.error('FAIL', m); chrome.kill(); process.exit(1); };
const snap = () => ev(`({mode: ncs.state.mode, i: ncs.state.levelIndex, score: ncs.state.score, strikes: ncs.state.strikes, left: +ncs.state.timer.left.toFixed(1), reason: ncs.state.lastResult?.reason})`);
const waitMode = async (m, ms) => { for (let i = 0; i < ms / 100; i++) { if ((await snap()).mode === m) return true; await sleep(100); } return false; };

// Installed in the page: logical-pixel pointer helpers + per-level autopilots that use ncs.level().debug.
const PAGE = `
  const cv = document.getElementById('game');
  const toClient = (x, y) => { const r = cv.getBoundingClientRect(); return { clientX: r.left + x / 960 * r.width, clientY: r.top + y / 540 * r.height, button: 0 }; };
  const down = (x, y) => dispatchEvent(new PointerEvent('pointerdown', toClient(x, y)));
  const move = (x, y) => dispatchEvent(new PointerEvent('pointermove', toClient(x, y)));
  const up = (x, y) => dispatchEvent(new PointerEvent('pointerup', toClient(x, y)));
  const T = (await import('/src/tuning.js')).TUNING;
  const pilots = {
    chawl: (lv) => { const d = lv.debug; const want = T.chawl.window.y + T.chawl.window.h / 2 - T.chawl.pivot.y; if (d.L < want - 6) { down(480, 270); } else up(480, 270); },
    delhi: (lv) => { const st = lv.debug.wm.st; if (st === 'sleep' && lv.debug.wm.left > 0.15) down(480, 270); else up(480, 270); },
    goa: (lv) => { if (lv.debug.st === 'aim' && !window.__thrown) { window.__thrown = true; down(140, 400); setTimeout(() => move(80, 480), 60); setTimeout(() => up(80, 480), 160); } },
    kerala: (lv) => { const d = lv.debug; const ahead = d.clumps.filter((c) => !c.hit && c.x > d.x - 10 && c.x - d.x < 170); let ty = d.y; for (const c of ahead) if (Math.abs(c.y - d.y) < c.r + 40) ty = c.y > d.y ? c.y - c.r - 50 : c.y + c.r + 50; ty = Math.max(T.kerala.laneTop, Math.min(T.kerala.laneBottom, ty)); down(400, ty); },
  };
  window.__pilot = setInterval(() => { const lv = ncs.level(); if (ncs.state.mode !== 'play' || !lv) { window.__thrown = false; return; } pilots[ncs.state.levels[ncs.state.levelIndex].id]?.(lv); }, 40);
  'pilot on'`;

try {
  for (let i = 0; i < 50; i++) { try { await getJson('/json/version'); break; } catch { await sleep(200); } }
  const tab = (await getJson('/json')).find((t) => t.type === 'page');
  ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) pending.get(m.id)?.(m.result || m); else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map((a) => a.value || a.description).join(' ')); };
  await send('Runtime.enable'); await send('Page.enable');
  const go = async (q) => { await send('Page.navigate', { url: `http://127.0.0.1:${port}/${q}` }); await sleep(1500); };
  const press = () => ev(`document.querySelector("button[data-action=play]").click(); 'ok'`);

  // 1. Happy path: title -> landing -> every core level won by the autopilot -> win
  await go('?seed=7');
  if (!(await ev(`!!document.querySelector("button[data-action=play]")`))) fail('no DELIVER button');
  await press();
  if (!(await waitMode('landing', 1000))) fail('expected landing after DELIVER');
  console.log('autopilot:', await ev(`(async () => { ${PAGE} })()`));
  const ids = await ev(`ncs.state.levels.filter(l => !l.stretch).map(l => l.id)`);
  console.log('core levels:', ids.join(', '));
  let lastI = -1, started = Date.now();
  while (Date.now() - started < 90000) {
    const s = await snap();
    if (s.mode === 'result' && s.i !== lastI) { lastI = s.i; console.log(`  ${ids[s.i].padEnd(7)} -> ${s.reason ? 'FAIL: ' + s.reason : 'delivered'}  score=${s.score} left=${s.left}`); }
    if (s.mode === 'win' || s.mode === 'caught') { console.log('run ended:', JSON.stringify(s)); if (s.mode !== 'win') fail('happy path did not reach win'); break; }
    await sleep(120);
  }
  const expectedBase = await ev(`ncs.state.score`);
  if (expectedBase < 4 * 100 + 500) fail('score too low for a clean run: ' + expectedBase);

  // 2. Three timeouts -> caught (idle, ?skipintro, short levels first)
  await go('?seed=7&skipintro');
  await press();
  started = Date.now();
  while (Date.now() - started < 60000) { const s = await snap(); if (s.mode === 'caught') { console.log('idle run:', JSON.stringify(s)); break; } if (s.mode === 'win') fail('idle run should be caught'); await sleep(200); }
  if ((await snap()).mode !== 'caught') fail('idle run never reached caught');
  const shot = await ev(`document.querySelectorAll('.wa-shot .wa-msg').length`);
  if (shot !== 4) fail('caught screen should show 3 strikes + police line, got ' + shot);

  // 3. Stretch stubs load and skip
  await go('?all=1&level=jharokha&skipintro');
  await press();
  if (!(await waitMode('play', 4000))) fail('stub did not start');
  await ev(`dispatchEvent(new KeyboardEvent('keydown', {code: 'Space'})); 'ok'`);
  if (!(await waitMode('result', 1000))) fail('stub did not skip');

  if (errors.length) fail('console errors:\n' + errors.join('\n'));
  console.log('PASS: happy path won, idle run caught, stub skipped, no console errors');
} catch (e) { fail(e.stack || e); }
chrome.kill(); process.exit(0);
