// Delhi society. Red light, green light: tiptoe to the lift; freeze whenever the watchman looks up.
// The snore bubble stops and a "?" appears before he looks: that's the tell.
import { W, H, sky, stars, rect, rrect, line, circle, text, santa, zzz, SANS } from '../draw.js';
import { TUNING } from '../tuning.js';
import { held } from '../input.js';
import { emit } from '../state.js';

export const meta = { id: 'delhi', city: 'Delhi', home: 'Society flat', hint: 'HOLD to tiptoe to the lift. FREEZE when the watchman wakes up.', seconds: 12 };

export function create({ rng }) {
  const T = TUNING.delhi, P = TUNING.look;
  let x = T.startX, t = 0, moving = false, stepT = 0;
  const wm = { st: 'sleep', left: rng.range(T.sleepMin, T.sleepMax) };   // 'sleep' -> 'stir' -> 'look' -> 'sleep'
  const api = {
    reason: '',
    debug: { wm, get x() { return x; } },
    update(dt, input) {
      t += dt;
      wm.left -= dt;
      if (wm.left <= 0) {
        if (wm.st === 'sleep') { wm.st = 'stir'; wm.left = T.stirTime; emit('sfx', { name: 'snore' }); }
        else if (wm.st === 'stir') { wm.st = 'look'; wm.left = T.lookTime; }
        else { wm.st = 'sleep'; wm.left = rng.range(T.sleepMin, T.sleepMax); }
      }
      moving = input.down || held('ArrowRight', 'KeyD');
      if (moving) {
        x += T.walkSpeed * dt;
        stepT += dt;
        if (stepT > 0.28) { stepT = 0; emit('sfx', { name: 'step' }); }
      }
      if (moving && wm.st === 'look' && T.lookTime - wm.left > T.grace) { api.reason = '“Kaun hai?!” — the watchman, fully awake now.'; return 'fail'; }
      if (x >= T.liftX) return 'win';
      return null;
    },
    draw(g) {
      sky(g, P.night); stars(g, t);
      rect(g, 0, 250, W, 190, '#cbb89a');                                        // boundary wall
      for (let i = 0; i < W; i += 60) rect(g, i, 250 + (i / 60 % 2) * 20, 58, 18, 'rgba(0,0,0,.05)');
      text(g, 'SUNSHINE RESIDENCY  ·  TOWER B', W / 2, 285, { size: 11, color: '#6b4f2a', outline: null });
      rect(g, 0, T.groundY, W, H - T.groundY, '#5a5450');                        // driveway
      for (let i = 0; i < W; i += 40) rect(g, i, T.groundY + 30, 20, 3, '#6e6862');
      for (let i = 0; i < 4; i++) { rrect(g, 170 + i * 60, 404, 44, 30, 8, ['#3e7cb1', '#e8b04a', '#8a8a8a', '#b23a8a'][i]); circle(g, 180 + i * 60, 436, 7, '#222'); circle(g, 206 + i * 60, 436, 7, '#222'); } // scooters
      // lift lobby
      rect(g, 836, 300, 110, 140, '#8e8a96'); rect(g, 850, 320, 80, 120, '#2b2550'); rect(g, 888, 320, 4, 120, '#8e8a96');
      text(g, 'LIFT', 890, 310, { size: 9, color: P.gold });
      // booth + watchman
      const b = T.booth;
      rect(g, b.x, b.y - b.h, b.w, b.h, '#7a6b5a'); rect(g, b.x + 10, b.y - b.h + 14, b.w - 20, 50, '#141028');
      rect(g, b.x - 6, b.y - b.h - 8, b.w + 12, 10, '#4a3f33');
      const hy = wm.st === 'sleep' ? b.y - b.h + 52 : wm.st === 'stir' ? b.y - b.h + 44 : b.y - b.h + 36;
      rect(g, b.x + 28, hy + 10, 40, 24, '#3b5a8a');                               // uniform
      circle(g, b.x + 48, hy, 12, '#c58b5a');                                      // head
      rect(g, b.x + 35, hy - 16, 26, 8, '#2b2550');                                // cap
      if (wm.st === 'look') {
        circle(g, b.x + 43, hy - 1, 2.5, '#fff'); circle(g, b.x + 53, hy - 1, 2.5, '#fff');
        circle(g, b.x + 43, hy - 1, 1.2, '#000'); circle(g, b.x + 53, hy - 1, 1.2, '#000');
        g.globalAlpha = 0.22; g.fillStyle = P.gold; g.beginPath(); g.moveTo(b.x + 48, hy); g.lineTo(0, T.groundY + 20); g.lineTo(W, T.groundY + 20); g.closePath(); g.fill(); g.globalAlpha = 1;
        text(g, 'FREEZE!', b.x + 48, b.y - b.h - 30, { size: 12, color: P.red });
      } else if (wm.st === 'stir') {
        line(g, b.x + 44, hy - 1, b.x + 52, hy - 1, '#000', 1.5);
        text(g, '?', b.x + 48, b.y - b.h - 30, { size: 14, color: P.gold });
      } else {
        line(g, b.x + 41, hy, b.x + 46, hy, '#000', 1.5); line(g, b.x + 50, hy, b.x + 55, hy, '#000', 1.5);
        zzz(g, b.x + 60, hy - 14, t);
      }
      santa(g, x, T.groundY, moving ? 'tiptoe' : (wm.st === 'look' ? 'sweating' : 'confident'), 0.9);
      if (t < 3) text(g, meta.hint, W / 2, 100, { size: 13, font: SANS, outline: TUNING.look.ink, alpha: Math.min(1, 3 - t) });
    },
  };
  return api;
}
