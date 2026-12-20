// Kerala backwater. The house is across the water. Float the gift over on a coconut-shell boat;
// hold above or below the boat to paddle; the current drifts you; hyacinth clumps sink you after 3 hits.
import { W, H, sky, stars, rect, rrect, line, circle, text, santa, gift, SANS } from '../draw.js';
import { TUNING } from '../tuning.js';
import { held } from '../input.js';
import { emit } from '../state.js';

export const meta = { id: 'kerala', city: 'Kerala', home: 'Backwater house', hint: 'HOLD above or below the boat to steer. Dodge the water hyacinth.', seconds: 12 };

export function create({ rng }) {
  const T = TUNING.kerala, P = TUNING.look;
  const mid = (T.laneTop + T.laneBottom) / 2;
  let x = T.startX, y = mid, t = 0, hits = 0, flash = 0, lastHit = null;
  const ph = rng.range(0, Math.PI * 2);
  const clumps = Array.from({ length: T.clumps }, (_, i) => ({
    x: 230 + (i * 560) / (T.clumps - 1) + rng.range(-20, 20),
    y: rng.range(T.laneTop + 30, T.laneBottom - 30),
    r: rng.range(T.clumpR[0], T.clumpR[1]), hit: false,
  }));
  const api = {
    reason: '',
    debug: { clumps, get x() { return x; }, get y() { return y; }, get hits() { return hits; } },
    update(dt, input) {
      t += dt; flash = Math.max(0, flash - dt);
      x += T.boatSpeed * dt;
      let dy = 0;
      if (input.down) dy = Math.sign(input.y - y) * Math.min(1, Math.abs(input.y - y) / 24);
      if (held('ArrowUp', 'KeyW')) dy = -1;
      if (held('ArrowDown', 'KeyS')) dy = 1;
      y += dy * T.paddle * dt + Math.sin(t * 2 * Math.PI * T.driftHz + ph) * T.drift * dt;
      y = Math.max(T.laneTop, Math.min(T.laneBottom, y));
      for (const c of clumps) {
        if (!c.hit && Math.hypot(x - c.x, y - c.y) < c.r + T.boatR) {
          c.hit = true; hits++; flash = 0.35; x -= T.pushBack; lastHit = c;
          emit('sfx', { name: 'splash' });
          if (hits >= T.maxHits) { api.reason = 'Glug. The gift sleeps with the karimeen.'; return 'fail'; }
        }
      }
      if (x >= T.ghatX) return 'win';
      return null;
    },
    draw(g) {
      sky(g, P.dusk); stars(g, t, 25);
      for (const [px, ph2] of [[40, 160], [120, 200], [880, 180], [940, 150]]) {   // coconut palms
        line(g, px, 100, px + 14, 100 - ph2 + 100, '#3b2a1a', 7);
        for (let i = 0; i < 6; i++) line(g, px + 14, 200 - ph2, px + 14 + Math.cos(i * 1.1) * 60, 200 - ph2 + 18 + Math.sin(i * 1.1) * 26, '#1f6b45', 6);
      }
      // Chinese fishing net silhouette
      line(g, 700, 100, 560, 10, '#1a1a2a', 4); line(g, 700, 100, 760, 10, '#1a1a2a', 4); line(g, 560, 10, 760, 10, '#1a1a2a', 3);
      rect(g, 0, 100, W, H - 100, '#1c5a63');                                      // water
      for (let i = 0; i < 24; i++) { const rx = ((i * 97 + t * 30) % (W + 100)) - 50, ry = 115 + i * 18; line(g, rx, ry, rx + 34, ry, 'rgba(255,255,255,.12)', 2); }
      rect(g, 0, 100, 130, H - 100, '#6b8f3a'); rect(g, 110, 100, 20, H - 100, '#8a6a3a');          // near bank
      for (let i = 0; i < 4; i++) rect(g, T.ghatX + i * 24, 100 + i * 0, 30, H - 100, ['#c9b27a', '#b9a26a', '#a9925a', '#99825a'][i]); // ghat steps
      rect(g, T.ghatX + 60, 160, 160, 140, '#f5e6c8'); rect(g, T.ghatX + 40, 130, 200, 40, '#8a3a2a');  // house
      rect(g, T.ghatX + 120, 220, 40, 80, '#7a4a2a'); rect(g, T.ghatX + 70, 200, 36, 36, '#ffd98a');
      circle(g, T.ghatX + 24, 330, 10, '#f3c9a5'); rect(g, T.ghatX + 14, 340, 20, 22, '#e8b04a'); circle(g, T.ghatX + 40, 320 + Math.sin(t * 4) * 3, 5, P.gold); // kid with lamp
      for (const c of clumps) {                                                     // hyacinth
        if (c.hit) { g.globalAlpha = 0.35; }
        circle(g, c.x, c.y, c.r, '#2e8b57'); circle(g, c.x - c.r * 0.4, c.y - c.r * 0.3, c.r * 0.5, '#3aa066'); circle(g, c.x + c.r * 0.3, c.y + c.r * 0.2, c.r * 0.45, '#27754a');
        circle(g, c.x, c.y - c.r * 0.5, 5, '#b48ad6');
        g.globalAlpha = 1;
      }
      // boat: coconut shell + gift + tiny sail
      g.fillStyle = '#6a4322'; g.beginPath(); g.arc(x, y, T.boatR + 4, 0, Math.PI); g.fill();
      line(g, x - T.boatR - 4, y, x + T.boatR + 4, y, '#8a5a32', 3);
      line(g, x + 10, y - 2, x + 10, y - 40, '#d9c3a0', 2); g.fillStyle = P.cream; g.beginPath(); g.moveTo(x + 11, y - 40); g.lineTo(x + 36, y - 22); g.lineTo(x + 11, y - 16); g.fill();
      gift(g, x - 4, y - 10, 0.6);
      line(g, x - T.boatR - 8, y + 4, x - T.boatR - 40, y + 6, 'rgba(255,255,255,.4)', 3);
      if (flash > 0) { g.globalAlpha = flash; rect(g, 0, 0, W, H, '#fff'); g.globalAlpha = 1; }
      santa(g, 60, 300, hits >= 2 ? 'sweating' : 'confident', 0.85);
      for (let i = 0; i < T.maxHits; i++) circle(g, 30 + i * 18, 128, 6, i < hits ? P.red : 'rgba(255,255,255,.3)');
      if (t < 3) text(g, meta.hint, W / 2, 100, { size: 13, font: SANS, outline: TUNING.look.ink, alpha: Math.min(1, 3 - t) });
    },
  };
  return api;
}
