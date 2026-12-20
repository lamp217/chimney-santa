// Product. In-game HUD: timer, level label, gift count, strikes and the WhatsApp panel (the fail meter).
// Class names for hud.css: .hud-top .hud-level .hud-timer .hud-timer-fill .hud-timer-num .hud-gifts .hud-strikes .wa .wa-head .wa-msgs .wa-msg .wa-typing
import { on } from '../state.js';
import { TUNING } from '../tuning.js';

const root = document.getElementById('hud');
root.innerHTML = `
  <div class="hud-top">
    <div class="hud-level"></div>
    <div class="hud-timer"><div class="hud-timer-fill"></div><span class="hud-timer-num"></span></div>
    <div class="hud-gifts"></div>
  </div>
  <div class="hud-strikes"></div>
  <div class="wa">
    <div class="wa-head"><span class="wa-avatar">🏠</span><div><b>Sunshine Residency RWA</b><small>212 members, 3 typing…</small></div></div>
    <div class="wa-msgs"></div>
  </div>`;
const el = Object.fromEntries(['hud-level', 'hud-timer-fill', 'hud-timer-num', 'hud-gifts', 'hud-strikes', 'wa-msgs'].map((c) => [c, root.querySelector('.' + c)]));

const clock = () => { const d = new Date(); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
function post({ sender, text }) {
  const m = document.createElement('div');
  m.className = 'wa-msg wa-typing';
  m.innerHTML = `<i>${sender}</i><span class="dots"><b></b><b></b><b></b></span>`;
  el['wa-msgs'].append(m);
  setTimeout(() => { m.className = 'wa-msg'; m.innerHTML = `<i>${sender}</i>${text}<time>${clock()}</time>`; m.scrollIntoView({ block: 'end' }); }, 700);
  wa.classList.add('show');
  clearTimeout(showT); showT = setTimeout(() => wa.classList.remove('show'), TUNING.run.whatsappShowSeconds * 1000);
}
const wa = root.querySelector('.wa');
let showT = 0;

on('start', () => { el['wa-msgs'].innerHTML = ''; });
on('levelStart', ({ index, meta }) => { el['hud-level'].textContent = `${String(index + 1).padStart(2, '0')} · ${meta.city.toUpperCase()} · ${meta.home.toUpperCase()}`; });
on('spotted', ({ message }) => post(message));

export function updateHud(state) {
  root.classList.toggle('on', ['travel', 'play', 'result'].includes(state.mode));
  root.classList.toggle('play', state.mode === 'play' || state.mode === 'result');
  if (state.mode === 'play') {
    const p = Math.max(0, state.timer.left / state.timer.total);
    el['hud-timer-fill'].style.width = `${p * 100}%`;
    el['hud-timer-num'].textContent = Math.ceil(Math.max(0, state.timer.left));
    el['hud-timer-fill'].classList.toggle('urgent', state.timer.left <= TUNING.run.tickFrom);
  }
  el['hud-gifts'].textContent = `🎁 ${state.gifts.delivered}/${state.gifts.total}`;
  el['hud-strikes'].innerHTML = Array.from({ length: TUNING.run.strikes }, (_, i) => `<b class="${i < state.strikes ? 'hit' : ''}"></b>`).join('');
}
