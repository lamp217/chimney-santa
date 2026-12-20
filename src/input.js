// Eng A. Pointer + keyboard to intent, in logical canvas pixels. One-frame flags are cleared by endFrame().
// Space mirrors the pointer button so every level is playable on keyboard too.
import { TUNING } from './tuning.js';

export const input = {
  x: 480, y: 270,        // pointer in logical pixels
  down: false,           // pointer (or Space) is held
  pressed: false,        // went down this frame
  released: false,       // went up this frame
  keys: new Set(),       // held key codes
  tapped: new Set(),     // key codes pressed this frame
  restart: false, skip: false, mute: false,
};
export const held = (...codes) => codes.some((c) => input.keys.has(c));
export const justPressed = (...codes) => codes.some((c) => input.tapped.has(c));

const canvas = document.getElementById('game');
function toLogical(e) {
  const r = canvas.getBoundingClientRect();
  input.x = ((e.clientX - r.left) / r.width) * TUNING.canvas.w;
  input.y = ((e.clientY - r.top) / r.height) * TUNING.canvas.h;
}
addEventListener('pointermove', toLogical);
addEventListener('pointerdown', (e) => { toLogical(e); if (e.button !== 0) return; input.down = true; input.pressed = true; });
addEventListener('pointerup', (e) => { toLogical(e); if (e.button !== 0) return; if (input.down) input.released = true; input.down = false; });
addEventListener('pointercancel', () => { input.down = false; });
addEventListener('keydown', (e) => {
  if (e.repeat) return;
  input.keys.add(e.code); input.tapped.add(e.code);
  if (e.code === 'Space') { input.down = true; input.pressed = true; e.preventDefault(); }
  if (e.code === 'KeyR') input.restart = true;
  if (e.code === 'KeyM') input.mute = true;
  if (e.code === 'Enter' || e.code === 'Escape') input.skip = true;
  if (e.code.startsWith('Arrow')) e.preventDefault();
});
addEventListener('keyup', (e) => { input.keys.delete(e.code); if (e.code === 'Space') { input.released = true; input.down = false; } });
addEventListener('blur', () => { input.keys.clear(); input.down = false; });
addEventListener('contextmenu', (e) => e.preventDefault());

export function endFrame() {
  input.pressed = input.released = input.restart = input.skip = input.mute = false;
  input.tapped.clear();
}
