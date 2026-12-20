// Designer. Low-poly toy-diorama kit. Every maker returns a Group positioned at its own base (feet / floor), facing +z (the camera).
// Units are world units (40 px). Colours come from TUNING.look where there's a match.
import * as THREE from 'three';
import { TUNING } from '../tuning.js';

const L = TUNING.look;
const mats = new Map();
export const mat = (color, o = {}) => {
  const k = `${color}|${JSON.stringify(o)}`;
  if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, flatShading: true, ...o }));
  return mats.get(k);
};
export const glow = (color, intensity = 1.2) => mat(color, { emissive: color, emissiveIntensity: intensity, roughness: 1 });
const shadowed = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };

export function box(w, h, d, color, { x = 0, y = 0, z = 0, m } = {}) {
  const b = shadowed(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m || mat(color)));
  b.position.set(x, y + h / 2, z);
  return b;
}
export function cyl(r, h, color, { x = 0, y = 0, z = 0, seg = 10, r2 = r, m } = {}) {
  const c = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(r2, r, h, seg), m || mat(color)));
  c.position.set(x, y + h / 2, z);
  return c;
}
export function ball(r, color, { x = 0, y = 0, z = 0, m } = {}) {
  const s = shadowed(new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), m || mat(color)));
  s.position.set(x, y, z);
  return s;
}
export function cone(r, h, color, { x = 0, y = 0, z = 0, m } = {}) {
  const c = shadowed(new THREE.Mesh(new THREE.ConeGeometry(r, h, 10), m || mat(color)));
  c.position.set(x, y + h / 2, z);
  return c;
}
export function plane(w, h, color, { x = 0, y = 0, z = 0, rx = -Math.PI / 2, m } = {}) {
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m || mat(color));
  p.rotation.x = rx; p.position.set(x, y, z); p.receiveShadow = true;
  return p;
}
export const group = (...kids) => { const g = new THREE.Group(); g.add(...kids); return g; };

// Santa, feet at origin, ~2.5 units tall at s = 1. mood toggles sweat drops and the "?"; arms can be raised via g.userData.arms.
export function santa(s = 1, mood = 'confident') {
  const g = new THREE.Group();
  const red = mat(L.red), cream = mat(L.cream), skin = mat('#f3c9a5'), ink = mat(L.ink);
  g.add(box(0.32, 0.25, 0.4, L.ink, { x: -0.22 }), box(0.32, 0.25, 0.4, L.ink, { x: 0.22 }));                  // boots
  g.add(box(1.0, 1.25, 0.8, L.red, { y: 0.25, m: red }));                                                         // coat
  g.add(box(1.04, 0.12, 0.84, L.cream, { y: 0.3, m: cream }), box(1.04, 0.16, 0.84, L.ink, { y: 0.78, m: ink })); // hem, belt
  g.add(box(0.26, 0.26, 0.06, L.gold, { y: 0.73, z: 0.42 }));                                                     // buckle
  const arms = new THREE.Group(); arms.position.y = 1.35;
  for (const sx of [-1, 1]) { const a = box(0.28, 0.75, 0.28, L.red, { x: sx * 0.64, y: -0.7, m: red }); const mit = ball(0.17, L.cream, { x: sx * 0.64, y: -0.72, m: cream }); arms.add(a, mit); }
  g.add(arms); g.userData.arms = arms;
  g.add(ball(0.38, '#f3c9a5', { y: 1.9, m: skin }));                                                               // head
  const beard = ball(0.36, L.cream, { y: 1.72, z: 0.1, m: cream }); beard.scale.set(1, 0.7, 0.9); g.add(beard);
  g.add(ball(0.08, '#f0a08a', { y: 1.92, z: 0.38 }));                                                              // nose
  g.add(ball(0.05, L.ink, { x: -0.14, y: 2.0, z: 0.34, m: ink }), ball(0.05, L.ink, { x: 0.14, y: 2.0, z: 0.34, m: ink }));
  g.add(cone(0.42, 0.9, L.red, { y: 2.18, m: red }), cyl(0.44, 0.14, L.cream, { y: 2.14, m: cream }), ball(0.12, L.cream, { y: 3.1, m: cream }));
  const sweat = group(ball(0.06, '#8fd3ff', { x: 0.42, y: 2.1 }), ball(0.05, '#8fd3ff', { x: 0.48, y: 1.95 })); g.add(sweat); g.userData.sweat = sweat;
  g.scale.setScalar(s);
  setMood(g, mood);
  return g;
}
export function setMood(g, mood) {
  g.userData.mood = mood;
  g.userData.sweat.visible = mood === 'sweating' || mood === 'straining' || mood === 'busted';
  g.userData.arms.rotation.x = mood === 'straining' ? -1.2 : mood === 'tiptoe' ? -0.4 : mood === 'relaxed' ? 0.2 : 0;
}

export function gift(s = 1) {
  const g = new THREE.Group();
  g.add(box(0.8, 0.8, 0.8, L.green), box(0.84, 0.2, 0.84, L.gold, { y: 0.3 }), box(0.2, 0.84, 0.84, L.gold, { y: -0.02 }), box(0.84, 0.84, 0.2, L.gold, { y: -0.02 }));
  g.add(ball(0.14, L.gold, { x: -0.16, y: 0.9 }), ball(0.14, L.gold, { x: 0.16, y: 0.9 }));
  g.children.forEach((c) => (c.position.y -= 0.4)); // centre the box on the group origin
  g.scale.setScalar(s);
  return g;
}

// Black Sintex tank: the rooftop's answer to the chimney.
export function waterTank(s = 1) {
  const g = group(cyl(0.42, 0.95, '#151515'), cyl(0.44, 0.08, '#2a2a2a', { y: 0.95 }), box(0.9, 0.12, 0.9, '#3a3a3a'));
  g.scale.setScalar(s); return g;
}
export function dish() { const d = cyl(0.3, 0.05, '#cfd4dc', { seg: 12 }); d.rotation.x = -1.0; d.position.y = 0.35; return group(cyl(0.03, 0.35, '#888'), d); }

// Building with its base at y = 0; windows are emissive planes on the +z face. Roof furniture optional.
export function building(w, h, d, color, { floors = 4, cols = 3, lit = 0.4, seed = 0, tank = true, antenna = false, trim } = {}) {
  const g = new THREE.Group();
  g.add(box(w, h, d, color));
  const cw = w / cols, fh = h / (floors + 0.5);
  const hashf = (i) => { const x = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453; return x - Math.floor(x); };
  for (let f = 0; f < floors; f++) for (let c = 0; c < cols; c++) {
    const on = hashf(f * 7 + c * 13 + 1) < lit;
    const win = new THREE.Mesh(new THREE.PlaneGeometry(cw * 0.5, fh * 0.5), on ? glow('#ffd98a') : mat('#141028'));
    win.position.set(-w / 2 + cw * (c + 0.5), fh * (f + 0.8), d / 2 + 0.01);
    g.add(win);
  }
  if (trim) g.add(box(w + 0.1, 0.12, d + 0.1, trim, { y: h }));
  if (tank) { const t = waterTank(0.7); t.position.set(-w * 0.25, h, 0); g.add(t); }
  if (antenna) { const a = dish(); a.position.set(w * 0.3, h, 0); g.add(a); }
  return g;
}
export function skyline(zBase = -14, seed = 0, color = '#2b2550', n = 14, spread = 36) {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const h1 = ((Math.sin(i * 12.9898 + seed) * 43758.5453) % 1 + 1) % 1, h2 = ((Math.sin(i * 78.233 + seed) * 43758.5453) % 1 + 1) % 1;
    const b = building(1.6 + h1 * 1.6, 3 + h2 * 5, 1.6, color, { seed: seed + i, floors: 3 + Math.floor(h1 * 4), tank: h2 > 0.4, antenna: h1 > 0.5, lit: 0.35 });
    b.position.set(-spread / 2 + (i / (n - 1)) * spread, 0, zBase + (h1 - 0.5) * 4);
    g.add(b);
  }
  return g;
}

export function palm(h = 3.5, lean = 0.15) {
  const g = new THREE.Group();
  const trunk = cyl(0.12, h, '#6a4322', { r2: 0.08 }); trunk.rotation.z = lean; g.add(trunk);
  const top = new THREE.Vector3(-Math.sin(lean) * h, Math.cos(lean) * h, 0);
  for (let i = 0; i < 6; i++) { const f = box(1.6, 0.06, 0.35, '#2e8b57', { x: 0.8 }); const fr = new THREE.Group(); fr.add(f); fr.position.copy(top); fr.rotation.y = (i / 6) * Math.PI * 2; fr.rotation.z = -0.5; g.add(fr); }
  g.add(ball(0.16, '#8a5a32', { x: top.x, y: top.y - 0.1 }));
  return g;
}

export function dog() {
  const g = new THREE.Group();
  const body = box(1.3, 0.5, 0.55, '#8a5a32', { y: 0.1 }); g.add(body);
  g.add(ball(0.32, '#8a5a32', { x: 0.75, y: 0.5 }), ball(0.07, '#222', { x: 1.02, y: 0.5 }), box(0.18, 0.3, 0.1, '#6a4322', { x: 0.62, y: 0.62, z: 0.2 }), box(0.18, 0.3, 0.1, '#6a4322', { x: 0.62, y: 0.62, z: -0.2 }));
  g.add(box(0.5, 0.08, 0.08, '#6a4322', { x: -0.85, y: 0.35 }));
  return g;
}

// Coconut-shell boat with a tiny sail; origin at the waterline.
export function boat() {
  const g = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat('#6a4322')); hull.castShadow = true; g.add(hull);
  g.add(cyl(0.03, 1.0, '#d9c3a0', { x: 0.2 }));
  const sail = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.6), mat(L.cream, { side: THREE.DoubleSide })); sail.position.set(0.52, 0.65, 0); g.add(sail);
  const gf = gift(0.5); gf.position.set(-0.1, 0.25, 0); g.add(gf);
  return g;
}

export function sleigh() {
  const g = new THREE.Group();
  g.add(box(1.8, 0.6, 0.9, L.red, { y: 0.2 }), box(0.4, 0.5, 0.9, L.red, { x: -0.9, y: 0.6 }), box(2.0, 0.08, 0.1, L.gold, { y: 0.1, z: 0.45 }), box(2.0, 0.08, 0.1, L.gold, { y: 0.1, z: -0.45 }));
  const s = santa(0.45); s.position.set(-0.2, 0.75, 0); g.add(s);
  for (let i = 0; i < 2; i++) {
    const r = group(box(0.9, 0.5, 0.45, '#8a5a32', { y: 0.45 }), ball(0.22, '#8a5a32', { x: 0.55, y: 0.9 }), ball(0.07, i === 0 ? L.red : L.ink, { x: 0.78, y: 0.9 }),
      box(0.08, 0.45, 0.08, '#6a4322', { x: 0.3 }), box(0.08, 0.45, 0.08, '#6a4322', { x: -0.3 }),
      box(0.04, 0.35, 0.04, '#d9c3a0', { x: 0.5, y: 1.1 }), box(0.04, 0.35, 0.04, '#d9c3a0', { x: 0.62, y: 1.1 }));
    r.position.x = 1.9 + i * 1.4; g.add(r);
  }
  return g;
}

// A window: frame, pane (lit or dark), cross bars. Origin at the pane centre, facing +z.
export function windowFrame(w, h, lit = false) {
  const g = new THREE.Group();
  g.add(box(w + 0.2, h + 0.2, 0.08, '#5b3a26', { y: -(h + 0.2) / 2, z: -0.05 }));
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lit ? glow(lit === true ? '#ffe6a8' : lit) : mat('#141028')); pane.position.z = 0.0; g.add(pane);
  g.add(box(w, 0.06, 0.06, '#5b3a26', { y: -0.03, z: 0.03 }), box(0.06, h, 0.06, '#5b3a26', { y: -h / 2, z: 0.03 }));
  return g;
}

// Animated water: subdivided plane whose vertices bob. Call water.userData.tick(t) each frame.
export function water(w, d, color = '#1c5a63') {
  const geo = new THREE.PlaneGeometry(w, d, 40, 20);
  const m = new THREE.Mesh(geo, mat(color, { roughness: 0.35, metalness: 0.1, flatShading: true }));
  m.rotation.x = -Math.PI / 2; m.receiveShadow = true;
  const base = geo.attributes.position.array.slice();
  m.userData.tick = (t) => { const a = geo.attributes.position.array; for (let i = 0; i < a.length; i += 3) a[i + 2] = Math.sin(t * 1.6 + base[i] * 0.9 + base[i + 1] * 0.6) * 0.07; geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); };
  return m;
}

export function kid(shirt = '#3e7cb1') {
  return group(box(0.5, 0.5, 0.3, shirt), ball(0.26, '#f3c9a5', { y: 0.72 }), ball(0.27, '#222', { y: 0.82 }));
}
