// One screenshot of a level mid-play. Usage: node dev/snap.mjs "<query>" <out.png> [holdMs] [port]
// Presses DELIVER, waits for 'play', holds the pointer at centre for holdMs, captures. Prints console errors.
import { spawn } from 'node:child_process'; import http from 'node:http'; import { writeFileSync } from 'node:fs';
const [q = '?level=chawl&skipintro', out = '/tmp/snap.png', holdMs = '1500', port = '8765'] = process.argv.slice(2);
const dbg = 9341 + Math.floor(Math.random() * 50);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const getJson = (p) => new Promise((res, rej) => http.get({ host: '127.0.0.1', port: dbg, path: p }, (r) => { let d = ''; r.on('data', (c) => (d += c)); r.on('end', () => res(JSON.parse(d))); }).on('error', rej));
const chrome = spawn('/usr/bin/google-chrome', ['--headless=new', `--remote-debugging-port=${dbg}`, '--no-sandbox', `--user-data-dir=/tmp/ncs-snap-${dbg}`, '--disable-extensions', '--hide-scrollbars', '--window-size=960,540', 'about:blank'], { stdio: 'ignore' });
for (let i = 0; i < 50; i++) { try { await getJson('/json/version'); break; } catch { await sleep(200); } }
const tab = (await getJson('/json')).find((t) => t.type === 'page');
const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0, pend = new Map(), errors = [];
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) pend.get(m.id)?.(m.result || m); else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); else if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) errors.push(m.params.args.map((a) => a.value || a.description).join(' ')); };
const send = (m, p = {}) => new Promise((res) => { pend.set(++id, res); ws.send(JSON.stringify({ id, method: m, params: p })); });
const ev = (expression) => send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }).then((r) => r.result?.value);
await send('Runtime.enable'); await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 960, height: 540, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: `http://127.0.0.1:${port}/${q}` }); await sleep(2000);
await ev(`document.querySelector("button[data-action=play]")?.click(); 'ok'`);
for (let i = 0; i < 60; i++) { if ((await ev('globalThis.ncs?.state.mode')) === 'play') break; await sleep(100); }
await sleep(300);
if (+holdMs > 0) { await ev(`dispatchEvent(new PointerEvent('pointerdown', {clientX: 480, clientY: 270, button: 0})); 'ok'`); await sleep(+holdMs); }
const r = await send('Page.captureScreenshot', { format: 'png' }); writeFileSync(out, Buffer.from(r.data, 'base64'));
console.log('wrote', out, '| mode:', await ev('ncs.state.mode'), '| view:', await ev('!!ncs.view'), '| errors:', errors.length ? '\n' + errors.join('\n') : 'none');
chrome.kill(); process.exit(0);
