// Goa villa. Locked gate, sleeping dog. Drag back from the gift and release to lob it over the gate onto the porch mat.
// Hit the gate or land near the dog and the whole street wakes up. Harmless misses just reset: Santa has a sack.
import { W, H, sky, stars, moon, rect, rrect, line, circle, text, santa, gift, zzz, SANS } from '../draw.js';
import { TUNING } from '../tuning.js';
import { emit } from '../state.js';

export const meta = { id: 'goa', city: 'Goa', home: 'Villa, gate, dog', hint: 'DRAG back and RELEASE to toss the gift over the gate onto the porch. Not near the dog.', seconds: 10 };

export function create({ rng }) {
  const T = TUNING.goa, P = TUNING.look;
  const dogX = T.dog.x + rng.range(-T.dog.wander, T.dog.wander);
  let st = 'aim', drag = null, p = { x: T.hand.x, y: T.hand.y, vx: 0, vy: 0 }, t = 0, resetT = 0, msg = '', ang = 0, dogAwake = false;
  const reset = () => { p = { x: T.hand.x, y: T.hand.y, vx: 0, vy: 0 }; st = 'aim'; drag = null; };
  const preview = () => { const pts = []; let q = { ...p }; for (let i = 0; i < 16; i++) { q.vy += T.gravity * 0.07; q.x += q.vx * 0.07; q.y += q.vy * 0.07; pts.push({ x: q.x, y: q.y }); } return pts; };

  const api = {
    reason: '',
    debug: { get st() { return st; }, get p() { return p; }, dogX },
    update(dt, input) {
      t += dt;
      if (st === 'aim') {
        if (input.pressed) drag = { x: input.x, y: input.y };
        if (drag && input.down) {
          let dx = drag.x - input.x, dy = drag.y - input.y;
          const m = Math.hypot(dx, dy);
          if (m > T.maxPull) { dx *= T.maxPull / m; dy *= T.maxPull / m; }
          p.vx = dx * T.power; p.vy = dy * T.power;
        }
        if (drag && input.released) {
          if (Math.hypot(p.vx, p.vy) < 80) { drag = null; p.vx = p.vy = 0; }
          else { st = 'fly'; drag = null; emit('sfx', { name: 'whoosh' }); }
        }
      } else if (st === 'fly') {
        p.vy += T.gravity * dt; p.x += p.vx * dt; p.y += p.vy * dt; ang += dt * 6;
        const r = T.giftR;
        if (p.x + r > T.gate.x && p.x - r < T.gate.x + T.gate.w && p.y + r > T.gate.top) {
          api.reason = 'CLANG. The gate. Then the dog. Then the whole street.'; dogAwake = true; emit('sfx', { name: 'clang' }); return 'fail';
        }
        if (p.y + r >= T.groundY) {
          if (Math.abs(p.x - dogX) < T.dog.r) { api.reason = 'The dog woke up. So did everyone else.'; dogAwake = true; emit('sfx', { name: 'bark' }); return 'fail'; }
          if (p.x >= T.porch.x && p.x <= T.porch.x + T.porch.w) { p.y = T.groundY - r; emit('sfx', { name: 'thud' }); return 'win'; }
          st = 'reset'; resetT = T.resetDelay; msg = p.x < T.gate.x ? 'Short!' : 'Missed the porch!'; emit('sfx', { name: 'thud' });
        }
        if (p.x > W + 40 || p.y > H + 40) { st = 'reset'; resetT = T.resetDelay; msg = 'Gone to the beach.'; }
      } else { resetT -= dt; if (resetT <= 0) reset(); }
      return null;
    },
    draw(g) {
      sky(g, P.dusk); stars(g, t, 30); moon(g, 860, 70, 24);
      rect(g, 0, 300, W, 20, '#1b4f6b');                                         // the sea, far
      rect(g, 0, T.groundY, W, H - T.groundY, '#5a8f3a'); rect(g, 0, T.groundY, T.gate.x, H - T.groundY, '#c9b27a'); // garden + street
      for (const [px, ph] of [[60, 120], [300, 140], [900, 150]]) {                // palms
        line(g, px, T.groundY, px + 10, T.groundY - ph, '#6a4322', 6);
        for (let i = 0; i < 5; i++) line(g, px + 10, T.groundY - ph, px + 10 + Math.cos(i * 1.3) * 50, T.groundY - ph + 14 + Math.sin(i * 1.3) * 22, '#2e8b57', 6);
      }
      // villa + porch
      rect(g, 640, 260, 300, T.groundY - 260, '#f5e6c8'); rect(g, 620, 240, 340, 26, P.red);
      rect(g, 760, 330, 60, 132, '#7a4a2a'); rect(g, 680, 300, 50, 50, '#ffd98a'); rect(g, 850, 300, 50, 50, '#141028');
      rrect(g, T.porch.x, T.groundY - 6, T.porch.w, 12, 3, '#b23a3a'); text(g, 'WELCOME', T.porch.x + T.porch.w / 2, T.groundY, { size: 8, color: P.cream, outline: null });
      // gate
      rect(g, T.gate.x - 14, T.gate.top - 20, 14, T.groundY - T.gate.top + 20, '#d9cdb0'); rect(g, T.gate.x + T.gate.w, T.gate.top - 20, 14, T.groundY - T.gate.top + 20, '#d9cdb0');
      for (let y = T.gate.top; y < T.groundY; y += 14) rect(g, T.gate.x, y, T.gate.w, 4, '#222');
      rect(g, T.gate.x, T.gate.top, T.gate.w, T.groundY - T.gate.top, 'rgba(20,20,20,.6)');
      // dog
      rrect(g, dogX - 30, T.groundY - 26, 60, 26, 12, '#8a5a32'); circle(g, dogX + 32, T.groundY - 22, 14, '#8a5a32'); circle(g, dogX + 40, T.groundY - 26, 3, '#222');
      rrect(g, dogX + 22, T.groundY - 36, 10, 14, 4, '#6a4322');
      if (dogAwake) text(g, 'BHOW!', dogX + 30, T.groundY - 60, { size: 14, color: P.red }); else zzz(g, dogX + 40, T.groundY - 40, t);
      // aim
      if (st === 'aim' && drag) {
        for (const q of preview()) circle(g, q.x, q.y, 3, 'rgba(255,255,255,.6)');
        line(g, T.hand.x, T.hand.y, T.hand.x - p.vx / T.power, T.hand.y - p.vy / T.power, 'rgba(255,255,255,.5)', 3);
      }
      santa(g, T.hand.x - 10, T.groundY, drag ? 'straining' : 'confident', 0.95);
      if (st !== 'reset') gift(g, p.x, p.y, 1, ang);
      else text(g, msg, W / 2, 200, { size: 16, color: P.gold });
      if (t < 3) text(g, meta.hint, W / 2, 100, { size: 13, font: SANS, outline: TUNING.look.ink, alpha: Math.min(1, 3 - t) });
    },
  };
  return api;
}
