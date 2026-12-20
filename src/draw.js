// Designer. Shared canvas helpers. Everything draws in logical 960x540 pixels; setupCanvas handles DPR.
// Only drawing in here: no game state, no DOM beyond the canvas.
import { TUNING } from './tuning.js';

export const W = TUNING.canvas.w, H = TUNING.canvas.h;
export const PIXEL = '"Press Start 2P", monospace';
export const SANS = 'system-ui, -apple-system, "Segoe UI", sans-serif';
const L = TUNING.look;

export function setupCanvas(canvas) {
  const g = canvas.getContext('2d');
  const fit = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr; canvas.height = H * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  fit();
  addEventListener('resize', fit);
  return g;
}

// Deterministic 0..1 noise for decoration, so backgrounds don't flicker frame to frame.
export const hash = (i, k = 1) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

export function rect(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h); }
export function circle(g, x, y, r, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
export function line(g, x1, y1, x2, y2, c, w = 2) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
export function rrect(g, x, y, w, h, r, c) { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }

export function text(g, s, x, y, o = {}) {
  const { size = 16, color = '#fff', align = 'center', font = PIXEL, outline = L.ink, base = 'middle', alpha = 1 } = o;
  g.save();
  g.globalAlpha = alpha; g.font = `${size}px ${font}`; g.textAlign = align; g.textBaseline = base;
  if (outline) { g.lineWidth = Math.max(2, size / 5); g.strokeStyle = outline; g.lineJoin = 'round'; g.strokeText(s, x, y); }
  g.fillStyle = color; g.fillText(s, x, y);
  g.restore();
}

export function sky(g, [top, bottom]) {
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, top); gr.addColorStop(1, bottom);
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
}
export function stars(g, t, n = 70) {
  for (let i = 0; i < n; i++) {
    const a = 0.3 + 0.7 * Math.abs(Math.sin(t * 1.3 + i * 1.7));
    g.globalAlpha = a; circle(g, hash(i) * W, hash(i, 2) * H * 0.55, 1 + hash(i, 3), '#fff');
  }
  g.globalAlpha = 1;
}
export function moon(g, x, y, r) { circle(g, x, y, r, L.cream); circle(g, x - r * 0.3, y - r * 0.2, r * 0.18, '#e8dcc0'); circle(g, x + r * 0.25, y + r * 0.3, r * 0.12, '#e8dcc0'); }

// A black Sintex water tank: the Indian rooftop's answer to the chimney.
export function waterTank(g, x, y, s = 1) {
  rect(g, x - 14 * s, y - 8 * s, 28 * s, 8 * s, '#3a3a3a');
  rrect(g, x - 16 * s, y - 40 * s, 32 * s, 32 * s, 6 * s, '#151515');
  g.fillStyle = '#2a2a2a'; g.beginPath(); g.ellipse(x, y - 40 * s, 16 * s, 5 * s, 0, 0, Math.PI * 2); g.fill();
}
export function dish(g, x, y) { g.fillStyle = '#cfd4dc'; g.beginPath(); g.ellipse(x, y - 10, 9, 12, -0.5, 0, Math.PI * 2); g.fill(); line(g, x, y, x, y - 10, '#888', 2); }

// y is the ground line; the building rises from it.
export function building(g, x, y, w, h, color, { floors = 4, cols = 3, lit = 0.4, seed = 0, tank = false, antenna = false } = {}) {
  rect(g, x, y - h, w, h, color);
  const cw = (w - 16) / cols, fh = (h - 14) / floors;
  for (let f = 0; f < floors; f++) for (let c = 0; c < cols; c++) {
    const on = hash(seed + f * 7 + c * 13, 5) < lit;
    rect(g, x + 8 + c * cw + 3, y - h + 10 + f * fh + 3, cw - 6, fh - 8, on ? '#ffd98a' : '#141028');
  }
  if (tank) waterTank(g, x + w * 0.3, y - h);
  if (antenna) dish(g, x + w * 0.75, y - h);
}
export function skyline(g, baseY, seed = 0, color = '#2b2550') {
  for (let i = 0; i < 13; i++) {
    const w = 60 + hash(i, seed) * 60, h = 110 + hash(i, seed + 1) * 190;
    building(g, i * 82 - 30, baseY, w, h, color, { seed: seed * 31 + i, lit: 0.35, tank: hash(i, seed + 2) > 0.4, antenna: hash(i, seed + 3) > 0.5, floors: 3 + Math.floor(hash(i, seed + 4) * 4) });
  }
}

// Santa, feet at (x, y), about 100px tall at s = 1. mood: confident | confused | straining | tiptoe | busted | relaxed | sweating
export function santa(g, x, y, mood = 'confident', s = 1, flip = false) {
  g.save(); g.translate(x, y); g.scale(flip ? -s : s, s);
  rect(g, -17, -10, 14, 10, L.ink); rect(g, 3, -10, 14, 10, L.ink);             // boots
  rrect(g, -21, -60, 42, 52, 9, L.red);                                        // coat
  rect(g, -21, -16, 42, 5, L.cream);                                           // hem
  rect(g, -21, -34, 42, 7, L.ink); rect(g, -5, -36, 10, 10, L.gold);           // belt
  rrect(g, -31, -56, 12, 30, 5, L.red); rrect(g, 19, -56, 12, 30, 5, L.red);   // arms
  circle(g, -25, -26, 6, L.cream); circle(g, 25, -26, 6, L.cream);             // mittens
  circle(g, 0, -72, 15, '#f3c9a5');                                            // face
  g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, -60, 15, 11, 0, 0, Math.PI); g.fill(); // beard
  circle(g, 0, -66, 3.5, '#f0a08a');                                           // nose
  g.fillStyle = L.red; g.beginPath(); g.moveTo(-17, -80); g.lineTo(17, -80); g.lineTo(10, -106); g.closePath(); g.fill(); // hat
  rrect(g, -18, -84, 36, 7, 3, '#fff'); circle(g, 11, -106, 5, '#fff');
  // eyes and mouth by mood
  const eye = (dx, dy, r) => circle(g, dx, -74 + dy, r, L.ink);
  g.strokeStyle = L.ink; g.lineWidth = 1.5;
  if (mood === 'relaxed') { g.beginPath(); g.arc(-6, -73, 3, Math.PI, 0); g.arc(6, -73, 3, Math.PI, 0); g.stroke(); }
  else if (mood === 'straining') { line(g, -9, -74, -3, -73, L.ink, 2); line(g, 3, -73, 9, -74, L.ink, 2); rect(g, -5, -66, 10, 3, L.ink); }
  else if (mood === 'busted') { circle(g, -6, -74, 4, '#fff'); circle(g, 6, -74, 4, '#fff'); eye(-6, 0, 2); eye(6, 0, 2); }
  else if (mood === 'tiptoe') { eye(-5, 0, 1.5); eye(7, 0, 1.5); }
  else { eye(-6, 0, 2); eye(6, 0, 2); }
  if (mood === 'confused') { line(g, -10, -82, -3, -80, L.ink, 2); text(g, '?', 24, -96, { size: 14, color: L.gold, outline: null }); }
  if (mood === 'straining' || mood === 'sweating') { circle(g, 18, -82, 2.5, '#8fd3ff'); circle(g, 21, -74, 2, '#8fd3ff'); }
  g.restore();
}

export function gift(g, x, y, s = 1, angle = 0) {
  g.save(); g.translate(x, y); g.rotate(angle); g.scale(s, s);
  rrect(g, -16, -16, 32, 32, 3, L.green);
  rect(g, -16, -4, 32, 8, L.gold); rect(g, -4, -16, 8, 32, L.gold);
  circle(g, -6, -19, 5, L.gold); circle(g, 6, -19, 5, L.gold);
  g.restore();
}

export function sleigh(g, x, y, t = 0) {
  g.save(); g.translate(x, y);
  for (let i = 0; i < 2; i++) {
    const rx = 60 + i * 46, bob = Math.sin(t * 8 + i) * 3;
    rrect(g, rx, -18 + bob, 30, 18, 6, '#8a5a32'); circle(g, rx + 32, -18 + bob, 7, '#8a5a32');
    circle(g, rx + 37, -17 + bob, 2.5, i === 0 ? L.red : L.ink);
    line(g, rx + 30, -28 + bob, rx + 24, -38 + bob, '#d9c3a0', 2); line(g, rx + 34, -28 + bob, rx + 40, -38 + bob, '#d9c3a0', 2);
    rect(g, rx + 4, bob, 3, 10, '#6a4322'); rect(g, rx + 22, bob, 3, 10, '#6a4322');
  }
  line(g, 36, -8, 60, -10, '#d9c3a0', 1.5); line(g, 90, -8, 106, -10, '#d9c3a0', 1.5);
  rrect(g, -30, -22, 66, 24, 8, L.red); rect(g, -30, 2, 72, 4, L.gold);
  santa(g, 2, -6, 'confident', 0.45);
  g.restore();
}

// Speech bubble whose tail points at (x, y). Kept inside the canvas horizontally.
export function bubble(g, s, x, y, { size = 12, color = L.ink, font = SANS } = {}) {
  g.save(); g.font = `bold ${size}px ${font}`;
  const w = g.measureText(s).width + 22, h = size + 18;
  const bx = Math.max(6, Math.min(W - w - 6, x - w / 2)), by = y - h - 14;
  rrect(g, bx, by, w, h, 9, '#fff');
  g.beginPath(); g.moveTo(x - 6, by + h - 1); g.lineTo(x + 6, by + h - 1); g.lineTo(x, y - 3); g.fill();
  g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, bx + w / 2, by + h / 2);
  g.restore();
}
export function zzz(g, x, y, t) {
  for (let i = 0; i < 3; i++) {
    const p = (t * 0.6 + i / 3) % 1;
    text(g, 'z', x + p * 22, y - p * 30, { size: 8 + i * 2, color: '#cfe3ff', outline: null, alpha: 1 - p, font: SANS });
  }
}
