// A placeholder level for stretch ideas that aren't built yet. Click to skip (no points, no strike).
import { W, sky, text, santa, SANS } from '../draw.js';
import { TUNING } from '../tuning.js';

export const makeStub = (meta) => () => ({
  reason: '',
  update(dt, input) { return input.pressed ? 'skip' : null; },
  draw(g) {
    sky(g, TUNING.look.night);
    santa(g, 160, 470, 'confused');
    text(g, `${meta.city.toUpperCase()} · ${meta.home.toUpperCase()}`, W / 2, 190, { size: 16 });
    text(g, 'NOT BUILT YET', W / 2, 240, { size: 13, color: TUNING.look.gold });
    text(g, meta.hint, W / 2, 300, { size: 15, font: SANS, outline: null });
    text(g, 'click to skip', W / 2, 480, { size: 9, color: '#9a93b5' });
  },
});
