// Product. Title, travel card, result card, win and caught screens. All copy lives here.
// Class names for hud.css: .screen .travel .result .tagline .badges .badge .key .stats .new-best .wa-shot
import { state } from '../state.js';

const root = document.getElementById('ui');
let current = null, bestAtStart = 0;

export function showScreen(html, actions = {}, cls = '') {
  current?.remove();
  current = document.createElement('div');
  current.className = `screen ${cls}`;
  current.innerHTML = html;
  for (const btn of current.querySelectorAll('button[data-action]')) btn.addEventListener('click', () => actions[btn.dataset.action]?.());
  root.append(current);
}
export function hideScreen() { current?.remove(); current = null; }

const pad = (n) => String(n).padStart(5, '0');
const badge = (action, keys) => `<div class="badge">${action} <span class="key">${keys}</span></div>`;

export function showTitle(onPlay) {
  showScreen(`
    <p class="kicker">Santa lands in India.</p>
    <h1>NO CHIMNEY,<br>SANTA!</h1>
    <p class="tagline">Nobody has a chimney. Every house is a new problem.</p>
    <div class="badges">
      ${badge('PLAY', 'Mouse / finger / Space')}
      ${badge('RESTART', 'R')}
      ${badge('MUTE', 'M')}
    </div>
    <button data-action="play">DELIVER</button>
    <p class="best">BEST ${pad(state.best)}</p>`, { play: () => { bestAtStart = state.best; onPlay(); } }, 'title');
}

export function showTravel(meta, index, total) {
  showScreen(`
    <div class="card">
      <div class="stop">STOP ${index + 1} / ${total}</div>
      <h2>${meta.city}</h2>
      <p class="home">${meta.home}</p>
      <p class="hint">${meta.hint}</p>
    </div>`, {}, 'travel');
}

// kind: 'win' | 'fail' | 'skip'
export function showResult(kind, { points = 0, reason, message } = {}) {
  const html = kind === 'win'
    ? `<h2 class="good">DELIVERED!</h2><p class="points">+${points}</p>`
    : kind === 'fail'
      ? `<h2 class="bad">SPOTTED!</h2><p class="reason">${reason || 'Someone saw something.'}</p>${message ? `<p class="wa-line"><b>${message.sender}:</b> ${message.text}</p>` : ''}`
      : `<h2>SKIPPED</h2><p class="reason">That house isn’t built yet.</p>`;
  showScreen(`<div class="card result">${html}</div>`, {}, 'result');
}

export function showWin(score, gifts, onPlay) {
  const all = gifts.delivered === gifts.total;
  showScreen(`
    <h1>${all ? 'EVERY GIFT IN.' : 'MORNING.'}</h1>
    <p class="tagline">${all ? 'Zero chimneys. Zero problems. Chai on the water tank.' : `${gifts.delivered} of ${gifts.total} delivered. The rest go by Dunzo.`}</p>
    <div class="stats">
      <div>SCORE ${pad(score)}</div>
      <div>BEST ${pad(Math.max(state.best, score))}</div>
      ${score > bestAtStart && score > 0 ? '<div class="new-best">NEW BEST!</div>' : ''}
    </div>
    <button data-action="play">AGAIN</button>`, { play: onPlay }, 'end');
}

export function showCaught(score, index, onPlay) {
  const msgs = state.whatsapp.map((m) => `<div class="wa-msg"><i>${m.sender}</i>${m.text}</div>`).join('');
  showScreen(`
    <h1 class="bad">CAUGHT.</h1>
    <p class="tagline">House ${index + 1}. The society group has decided.</p>
    <div class="wa-shot"><div class="wa-head"><span class="wa-avatar">🏠</span><b>Sunshine Residency RWA</b></div>${msgs}
      <div class="wa-msg"><i>Secretary Mr. Iyer</i>Who is this red man? Calling police. 🚓</div></div>
    <div class="stats"><div>SCORE ${pad(score)}</div><div>BEST ${pad(Math.max(state.best, score))}</div></div>
    <button data-action="play">TRY AGAIN</button>`, { play: onPlay }, 'end');
}

// The fail meter's copy. Strike 3 is always the police one.
const SENDERS = ['Sharma Aunty (A-304)', 'Pinky, 2nd floor', 'Watchman Ramesh', 'Verma Uncle', 'Mrs. D’Souza (B-12)', 'Bunty’s Mummy'];
const TEXTS = [
  'Red colour uncle on terrace??',
  'Someone’s dog is barking since 2 min, pls check',
  'Is Amazon delivering at 2am now?',
  'Watchman sleeping again 🙄',
  'Who left the gate open. WHO.',
  'Saw a reindeer. Not joking.',
  'Pls do not feed stray Santas',
  'Anyone else hear bells? Just me?',
];
export function nextWhatsapp(strike, rng) {
  if (strike >= 3) return { sender: 'Secretary Mr. Iyer', text: 'Calling police.' };
  return { sender: rng.pick(SENDERS), text: rng.pick(TEXTS) };
}
