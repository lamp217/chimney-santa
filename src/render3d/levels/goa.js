// Goa villa diorama. Reads level.debug {st, p, dogX} and TUNING.goa.
import { THREE, stage, wx, wy, setSky, stars, camera, cameraHome, frame } from '../scene.js';
import { box, cyl, ball, plane, group, santa, setMood, gift, dog, palm, water, mat, glow } from '../prims.js';
import { TUNING } from '../../tuning.js';

export function createView(level) {
  const T = TUNING.goa, P = TUNING.look;
  setSky(P.dusk); stars.visible = true;
  const camPos = new THREE.Vector3(0, 4.0, cameraHome.pos.z + 1.0), camLook = new THREE.Vector3(0, -0.9, 0);
  frame(camPos, camLook);
  const g = new THREE.Group(); stage.add(g);
  const groundY = wy(T.groundY), gateX = wx(T.gate.x + T.gate.w / 2);

  // sea far back, then sand on the street side and lawn inside the gate
  const sea = water(160, 60, '#1b4f6b'); sea.position.set(0, groundY - 0.05, -38); g.add(sea);
  g.add(plane(80, 24, '#c9b27a', { y: groundY, x: gateX - 40, z: 4 }));
  g.add(plane(80, 24, '#5a8f3a', { y: groundY, x: gateX + 40, z: 4 }));
  for (const [px, h, lean] of [[60, 3.0, 0.2], [300, 3.5, -0.15], [900, 3.8, 0.1]]) { const p = palm(h, lean); p.position.set(wx(px), groundY, -2.5); g.add(p); }
  // villa + porch
  const vx = wx(790), vw = 7.5, vh = wy(260) - groundY;
  g.add(box(vw, vh, 5, '#f5e6c8', { x: vx, y: groundY, z: -3.5 }));
  g.add(box(vw + 1.0, 0.6, 6, P.red, { x: vx, y: groundY + vh, z: -3.5 }));                        // tiled roof
  g.add(box(1.5, 3.3, 0.2, '#7a4a2a', { x: wx(790), y: groundY, z: -0.95 }));                         // door
  const w1 = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.25), glow('#ffd98a')); w1.position.set(wx(705), groundY + 3.5, -0.98); g.add(w1);
  const w2 = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.25), mat('#141028')); w2.position.set(wx(875), groundY + 3.5, -0.98); g.add(w2);
  for (const px of [680, 900]) g.add(cyl(0.12, 3.2, P.cream, { x: wx(px), y: groundY, z: 0.2 }));     // porch pillars
  g.add(box(T.porch.w / 40, 0.06, 1.6, '#b23a3a', { x: wx(T.porch.x + T.porch.w / 2), y: groundY, z: 0.2 })); // mat
  // gate: two pillars and bars
  for (const px of [T.gate.x - 7, T.gate.x + T.gate.w + 7]) g.add(box(0.4, (T.groundY - T.gate.top + 20) / 40, 0.6, '#d9cdb0', { x: wx(px), y: groundY, z: 0 }));
  for (let y = T.gate.top; y < T.groundY; y += 14) g.add(box(T.gate.w / 40 + 0.05, 0.08, 0.06, '#222', { x: gateX, y: wy(y), z: 0 }));
  g.add(box(0.05, (T.groundY - T.gate.top) / 40, 0.05, '#222', { x: gateX - 0.1, y: groundY, z: 0 }), box(0.05, (T.groundY - T.gate.top) / 40, 0.05, '#222', { x: gateX + 0.1, y: groundY, z: 0 }));
  // dog
  const D = dog(); D.position.set(wx(level.debug.dogX), groundY, 0.6); D.rotation.y = -0.4; g.add(D);
  const ring = new THREE.Mesh(new THREE.RingGeometry(T.dog.r / 40 - 0.05, T.dog.r / 40, 32), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.12, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2; ring.position.set(wx(level.debug.dogX), groundY + 0.01, 0.6); g.add(ring);
  // Santa + gift + preview dots
  const S = santa(0.8); S.position.set(wx(T.hand.x - 12), groundY, 0.6); S.rotation.y = 0.5; g.add(S);
  const G = gift(0.8); g.add(G);
  const dots = Array.from({ length: 16 }, () => { const d = ball(0.07, '#ffffff', { m: new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 }) }); d.visible = false; g.add(d); return d; });

  let t = 0, spin = 0;
  return {
    sync(dt, input) {
      t += dt;
      const d = level.debug;
      sea.userData.tick(t);
      G.visible = d.st !== 'reset';
      G.position.set(wx(d.p.x), wy(d.p.y), 0.6);
      if (d.st === 'fly') spin += dt * 6;
      G.rotation.z = -spin; G.rotation.x = spin * 0.5;
      const aiming = d.st === 'aim' && input?.down;
      setMood(S, aiming ? 'straining' : 'confident');
      // preview: same integrator as the level
      let q = { x: d.p.x, y: d.p.y, vx: d.p.vx, vy: d.p.vy };
      for (let i = 0; i < 16; i++) { q.vy += T.gravity * 0.07; q.x += q.vx * 0.07; q.y += q.vy * 0.07; dots[i].visible = aiming; dots[i].position.set(wx(q.x), wy(q.y), 0.6); }
      camera.position.set(camPos.x + Math.sin(t * 0.25) * 0.4, camPos.y, camPos.z); camera.lookAt(camLook);
    },
  };
}
