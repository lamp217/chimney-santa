// Copy this file to make a level. A level exports `meta` and `create` and nothing else is required.
// Contract: update(dt, input) returns 'win' | 'fail' | 'skip' | null. Set api.reason before returning 'fail' for the result card.
// A level never touches state.js. It may emit('sfx', {name}) for a sound. All its numbers live in TUNING[meta.id].
import { W, H, sky, text, santa, gift, SANS } from '../draw.js';
import { TUNING } from '../tuning.js';
import { emit } from '../state.js';

export const meta = {
  id: 'template',                   // must match a TUNING block (optional) and the ?level= name
  city: 'Nowhere', home: 'Template house',
  hint: 'Click anywhere to deliver.',
  seconds: 8,
  stretch: true,                    // true = skipped unless ?all=1
};

export function create({ w, h, rng, tuning }) {
  let t = 0;
  const api = {
    reason: '',
    update(dt, input) {
      t += dt;
      if (input.pressed) { emit('sfx', { name: 'jingle' }); return 'win'; }
      return null;
    },
    draw(g) {
      sky(g, TUNING.look.night);
      santa(g, 200, 460, 'confident');
      gift(g, 480, 270, 1.4, Math.sin(t * 3) * 0.2);
      text(g, 'TEMPLATE LEVEL', W / 2, 120, { size: 18 });
      text(g, meta.hint, W / 2, 480, { size: 14, font: SANS, outline: null });
    },
  };
  return api;
}
