// Designer / Product. Non-interactive canvas scenes: title backdrop, landing gag, travel flight, win and caught.
// Pure drawing; main.js decides when each is shown and for how long.
import { W, H, sky, stars, moon, rect, rrect, line, circle, text, santa, sleigh, skyline, waterTank, bubble, zzz, SANS } from './draw.js';
import { TUNING } from './tuning.js';

const L = TUNING.look;
const ease = (p) => 1 - (1 - Math.min(1, Math.max(0, p))) ** 3;

export function drawTitle(g, t, overlay = false) {
  if (overlay) return;
  sky(g, L.night); stars(g, t); moon(g, 820, 90, 34);
  skyline(g, H + 20, 7, '#1d1a3a'); skyline(g, H + 50, 3, '#2b2550');
  rect(g, 0, H - 20, W, 20, '#161230');
  const x = ((t * 110) % (W + 400)) - 200;
  sleigh(g, x, 140 + Math.sin(t * 2) * 6, t);
}

// 3.4 s. Sleigh lands on a terrace. Santa looks for a chimney. There is a water tank.
export function drawLanding(g, t, overlay = false) {
  if (overlay) {
    const sx = 300 + ease((t - 1.3) / 1.0) * 180;
    if (t > 1.9 && t < 2.7) bubble(g, '…where\u2019s the chimney?', sx, 236);
    if (t >= 2.7) bubble(g, 'Fine. Jugaad it is.', sx, 236);
    text(g, 'click to skip', W - 12, H - 14, { size: 8, align: 'right', color: '#9a93b5', outline: null });
    return;
  }
  sky(g, L.night); stars(g, t); moon(g, 120, 80, 28);
  skyline(g, 400, 11, '#1d1a3a');
  rect(g, 0, 380, W, H - 380, '#4a4350'); rect(g, 0, 374, W, 10, '#6a6272');  // terrace floor + parapet edge
  for (let x = 0; x < W; x += 48) rect(g, x, 384, 24, 2, '#3b3542');
  waterTank(g, 760, 380, 1.6); rrect(g, 620, 350, 60, 30, 4, '#3b3542'); // tank + stair-head
  for (let i = 0; i < 4; i++) line(g, 280 + i * 70, 300, 280 + i * 70 + 60, 300, '#cfcfcf', 1.5); // clothesline
  rect(g, 300, 300, 26, 40, '#3e7cb1'); rect(g, 420, 300, 30, 46, '#e8b04a');
  const land = ease(t / 1.1);
  sleigh(g, 120 + land * 60, -40 + land * 414, t);
  if (t > 1.3) {
    const walk = ease((t - 1.3) / 1.0);
    const sx = 300 + walk * 180;
    santa(g, sx, 380, t > 1.9 ? 'confused' : 'confident', 1);
    if (t > 1.9 && t < 2.7) bubble(g, '…where’s the chimney?', sx, 272);
    if (t >= 2.7) bubble(g, 'Fine. Jugaad it is.', sx, 272);
  }
  text(g, 'click to skip', W - 12, H - 14, { size: 8, align: 'right', color: '#9a93b5', outline: null });
}

// Between levels: sleigh crosses the sky; the DOM card names the city.
export function drawTravel(g, t, meta, index, overlay = false) {
  if (overlay) return;
  sky(g, index % 2 ? L.dawn : L.dusk); stars(g, t, 30);
  skyline(g, H + 30, 20 + index, '#241c48');
  const p = t / TUNING.run.travelSeconds;
  sleigh(g, -200 + p * (W + 400), 150 + Math.sin(t * 3) * 8, t);
}

// 'win': chai on the water tank. 'caught': the whole colony's lights come on.
export function drawEnd(g, t, kind, overlay = false) {
  if (overlay) return;
  if (kind === 'win') {
    sky(g, L.dawn); stars(g, t, 25); moon(g, 840, 80, 26);
    skyline(g, 420, 9, '#2b2550');
    rect(g, 0, 400, W, H - 400, '#4a4350'); rect(g, 0, 394, W, 10, '#6a6272');
    waterTank(g, 790, 400, 2.6);                          // right of the headline, not under it
    santa(g, 790, 300, 'relaxed', 0.95);
    rrect(g, 826, 258, 12, 14, 2, '#fff'); // chai glass
    for (let i = 0; i < 3; i++) circle(g, 832 + Math.sin(t * 2 + i) * 4, 248 - i * 8 - (t * 10 % 8), 2, 'rgba(255,255,255,0.5)');
    return;
  }
  const flash = Math.sin(t * 6) > 0;
  sky(g, flash ? ['#4a1030', '#2a1a4a'] : ['#101a4a', '#2a1a4a']);
  skyline(g, H + 20, 7, '#1d1a3a');
  g.globalAlpha = 0.25; rect(g, 0, 0, W, H, flash ? '#ff3030' : '#3060ff'); g.globalAlpha = 1;
  santa(g, 780, 500, 'busted', 1.1);                      // right of the screen copy, like the win scene
  // torches from every balcony converge on him
  for (let i = 0; i < 6; i++) {
    const x = 120 + i * 95, on = Math.sin(t * 5 + i) > -0.2;
    if (on) { g.globalAlpha = 0.18; g.fillStyle = L.gold; g.beginPath(); g.moveTo(x, 150 + (i % 2) * 90); g.lineTo(760, 430); g.lineTo(810, 470); g.closePath(); g.fill(); g.globalAlpha = 1; }
  }
}
