// Capture one PNG per core level + title into assets/. Usage: node dev/shots.mjs [port]
import { spawn } from 'node:child_process'; import http from 'node:http'; import { writeFileSync } from 'node:fs';
const port = process.argv[2] || 8765, dbg = 9335;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const getJson = (p) => new Promise((res, rej) => http.get({ host: '127.0.0.1', port: dbg, path: p }, (r) => { let d = ''; r.on('data', (c) => (d += c)); r.on('end', () => res(JSON.parse(d))); }).on('error', rej));
const chrome = spawn('/usr/bin/google-chrome', ['--headless=new', `--remote-debugging-port=${dbg}`, '--no-sandbox', '--disable-gpu', '--user-data-dir=/tmp/ncs-chrome-shots', '--disable-extensions', '--hide-scrollbars', '--window-size=960,540', 'about:blank'], { stdio: 'ignore' });
for (let i = 0; i < 50; i++) { try { await getJson('/json/version'); break; } catch { await sleep(200); } }
const tab = (await getJson('/json')).find((t) => t.type === 'page');
const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0, pend = new Map(); ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) pend.get(m.id)?.(m.result || m); };
const send = (m, p = {}) => new Promise((res) => { pend.set(++id, res); ws.send(JSON.stringify({ id, method: m, params: p })); });
const ev = (expression) => send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }).then((r) => r.result?.value);
await send('Emulation.setDeviceMetricsOverride', { width: 960, height: 540, deviceScaleFactor: 1, mobile: false });
const shot = async (name) => { const r = await send('Page.captureScreenshot', { format: 'png' }); writeFileSync(`assets/${name}.png`, Buffer.from(r.data, 'base64')); console.log('wrote assets/' + name + '.png'); };
const go = async (q) => { await send('Page.navigate', { url: `http://127.0.0.1:${port}/${q}` }); await sleep(1800); };
await go('?seed=7'); await shot('title');
for (const [lv, wait] of [['chawl', 1500], ['delhi', 2200], ['goa', 800], ['kerala', 2600]]) {
  await go(`?level=${lv}&seed=5&skipintro`);
  await ev(`document.querySelector("button[data-action=play]").click(); 'ok'`);
  await sleep(2600 + wait);
  if (lv === 'chawl' || lv === 'kerala') await ev(`dispatchEvent(new PointerEvent('pointerdown', {clientX: 480, clientY: 200, button: 0})); 'ok'`), await sleep(900);
  if (lv === 'goa') await ev(`dispatchEvent(new PointerEvent('pointerdown', {clientX: 140, clientY: 400, button: 0})); dispatchEvent(new PointerEvent('pointermove', {clientX: 70, clientY: 470})); 'ok'`), await sleep(200);
  await shot(lv);
}
chrome.kill(); process.exit(0);
