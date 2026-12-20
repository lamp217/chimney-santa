// Mumbai chawl. The family's grocery bucket trick: lower the gift on a rope and hold it steady at the kid's window.
// Hold = lower. The rope swings; the gift dwells at the end of each swing, which is when the kid can grab it.
import { W, H, sky, stars, moon, rect, rrect, line, circle, text, santa, gift, zzz, SANS } from '../draw.js';
import { TUNING } from '../tuning.js';
import { emit } from '../state.js';

export const meta = { id: 'chawl', city: 'Mumbai', home: 'Chawl', hint: 'HOLD to lower the gift. Let go and let it settle in front of the kid’s window.', seconds: 10 };

export function create({ rng }) {
  const T = TUNING.chawl, P = TUNING.look;
  let L = T.rope0, phase = rng.range(0, Math.PI * 2), amp = 0, hold = 0, t = 0, th = 0, holding = false;
  const gpos = { x: T.pivot.x, y: T.pivot.y + L };
  const touches = (r) => gpos.x + T.giftR > r.x && gpos.x - T.giftR < r.x + r.w && gpos.y + T.giftR > r.y && gpos.y - T.giftR < r.y + r.h;
  const inside = (r) => gpos.x > r.x && gpos.x < r.x + r.w && gpos.y > r.y && gpos.y < r.y + r.h;

  function windowFrame(g, r, glow) {
    rect(g, r.x - 6, r.y - 6, r.w + 12, r.h + 12, '#5b3a26');
    rect(g, r.x, r.y, r.w, r.h, glow);
    rect(g, r.x, r.y + r.h / 2 - 2, r.w, 4, '#5b3a26'); rect(g, r.x + r.w / 2 - 2, r.y, 4, r.h, '#5b3a26');
  }

  const api = {
    reason: '',
    debug: { get L() { return L; }, get amp() { return amp; }, gpos },
    update(dt, input) {
      t += dt;
      holding = input.down;
      if (holding) L += T.lowerSpeed * dt;
      else if (input.keys.has('ArrowUp') || input.keys.has('KeyW')) L = Math.max(T.rope0, L - T.raiseSpeed * dt);
      // Lowering sets the rope swinging; letting go lets it settle. The win needs a settled gift.
      amp = holding ? Math.min(T.swingAmp, amp + T.swingGrow * dt) : amp * Math.exp(-T.swingDamp * dt);
      phase += dt * 2 * Math.PI * T.swingHz * Math.sqrt(T.rope0 / L);   // longer rope, slower swing
      th = amp * Math.sin(phase);
      gpos.x = T.pivot.x + L * Math.sin(th);
      gpos.y = T.pivot.y + L * Math.cos(th);

      if (touches(T.lungi)) { api.reason = 'Tangled in Sharma-ji’s lungi.'; emit('sfx', { name: 'thud' }); return 'fail'; }
      if (inside(T.aunty)) { api.reason = 'Wrong window. Aunty was awake.'; emit('sfx', { name: 'thud' }); return 'fail'; }
      if (gpos.y + T.giftR > T.floorY) { api.reason = 'Too far. It landed on the chai stall.'; emit('sfx', { name: 'thud' }); return 'fail'; }
      const was = hold;
      hold = inside(T.window) ? hold + dt : 0;
      if (hold > 0 && was === 0) emit('sfx', { name: 'creak' });
      if (hold >= T.holdToWin) return 'win';
      return null;
    },
    draw(g) {
      sky(g, P.night); stars(g, t); moon(g, 120, 80, 28);
      rect(g, 0, 500, W, 40, '#2a2535');
      rect(g, 290, T.pivot.y, 480, H - T.pivot.y, '#b9875b');                    // facade
      rect(g, 280, T.pivot.y - 8, 500, 12, '#7a5236');                           // roof parapet
      for (const fy of [262, 402]) {                                             // verandah slabs + railings
        rect(g, 290, fy, 480, 10, '#7a5236');
        for (let x = 296; x < 770; x += 16) rect(g, x, fy - 36, 4, 36, '#5b3a26');
        rect(g, 290, fy - 38, 480, 4, '#5b3a26');
      }
      windowFrame(g, { x: 318, y: 294, w: 110, h: 74 }, '#141028');             // dark neighbours
      windowFrame(g, { x: 330, y: 160, w: 90, h: 72 }, '#141028');
      windowFrame(g, { x: 660, y: 160, w: 90, h: 72 }, '#141028');
      windowFrame(g, T.aunty, '#ffd98a');                                       // aunty
      circle(g, T.aunty.x + 50, T.aunty.y + 44, 14, '#f3c9a5'); circle(g, T.aunty.x + 50, T.aunty.y + 28, 9, '#222');
      rect(g, T.aunty.x + 30, T.aunty.y + 56, 40, 16, '#b23a8a');
      windowFrame(g, T.window, '#ffe6a8');                                      // the kid
      const kx = T.window.x + 55, ky = T.window.y + 50;
      circle(g, kx, ky, 11, '#f3c9a5'); rect(g, kx - 10, ky + 10, 20, 14, '#3e7cb1');
      line(g, kx + 8, ky + 12, kx + 22, ky - 4 + Math.sin(t * 9) * 6, '#f3c9a5', 4);
      // lungi on a line
      line(g, T.lungi.x - 10, T.lungi.y, T.lungi.x + T.lungi.w + 10, T.lungi.y, '#ddd', 2);
      rect(g, T.lungi.x, T.lungi.y, T.lungi.w, T.lungi.h, '#3e7cb1');
      for (let i = 0; i < 4; i++) rect(g, T.lungi.x, T.lungi.y + i * 18, T.lungi.w, 3, '#2a5a86');
      // chai stall awning
      for (let x = 290; x < 770; x += 30) rect(g, x, T.floorY, 15, 16, P.red);
      rect(g, 290, T.floorY, 480, 6, P.cream);
      text(g, 'CHAI', 330, T.floorY + 50, { size: 12, color: P.gold });
      // rope, gift, Santa
      line(g, T.pivot.x, T.pivot.y, gpos.x, gpos.y, '#f0e0c0', 2);
      gift(g, gpos.x, gpos.y, 1, th);
      santa(g, T.pivot.x - 26, T.pivot.y - 8, holding ? 'straining' : 'confident', 0.85);
      if (hold > 0) text(g, 'HOLD IT…', T.window.x + 55, T.window.y - 22, { size: 10, color: P.gold });
      if (t < 3) text(g, meta.hint, W / 2, 100, { size: 13, font: SANS, outline: TUNING.look.ink, alpha: Math.min(1, 3 - t) });
    },
  };
  return api;
}
