// Kerala backwater diorama, seen from above at an angle. Reads level.debug {clumps, x, y, hits} and TUNING.kerala.
// The sim's y axis (screen down) is laid along world -z (away from the camera) so the lane reads as depth.
import { THREE, stage, wx, setSky, stars, camera, cameraHome, frame } from '../scene.js';
import { box, cyl, ball, plane, group, santa, setMood, boat, palm, water, kid, mat, glow } from '../prims.js';
import { TUNING } from '../../tuning.js';

export function createView(level) {
  const T = TUNING.kerala, P = TUNING.look;
  setSky(P.dusk); stars.visible = true;
  // sim y 120..470 px -> world z. Centre of the lane at z = 0; screen-down = towards the camera (+z).
  const midY = (T.laneTop + T.laneBottom) / 2;
  const wz = (y) => (y - midY) / 40;
  const camPos = new THREE.Vector3(0, 11, 15), camLook = new THREE.Vector3(0, -1.5, -0.5);
  frame(camPos, camLook);
  const g = new THREE.Group(); stage.add(g);

  const W = water(140, 70, '#1c5a63'); W.position.set(0, 0, -8); g.add(W);
  // banks: near (Santa's) on the left, ghat on the right
  g.add(box(6, 0.6, 60, '#6b8f3a', { x: wx(50), y: -0.1, z: -8 }), box(0.6, 0.5, 60, '#8a6a3a', { x: wx(118), y: -0.1, z: -8 }));
  for (let i = 0; i < 4; i++) g.add(box(0.7, 0.25 + i * 0.25, 24, ['#c9b27a', '#b9a26a', '#a9925a', '#99825a'][i], { x: wx(T.ghatX + 14 + i * 24), y: -0.1, z: 0 }));
  g.add(box(10, 0.9, 60, '#99825a', { x: wx(T.ghatX + 200), y: 0.5, z: -8 }));
  // the house: walls, red tiled roof, lit window, door
  g.add(box(4.5, 3.2, 3.5, '#f5e6c8', { x: wx(T.ghatX + 150), y: 1.4, z: -3 }), box(5.4, 0.7, 4.4, '#8a3a2a', { x: wx(T.ghatX + 150), y: 4.6, z: -3 }));
  const win = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), glow('#ffd98a')); win.position.set(wx(T.ghatX + 150) - 2.26, 2.8, -3); win.rotation.y = -Math.PI / 2; g.add(win);
  const K = kid('#e8b04a'); K.position.set(wx(T.ghatX + 24), 0.9, 1.2); K.rotation.y = -Math.PI / 2; g.add(K);
  const lamp = ball(0.14, P.gold, { x: wx(T.ghatX + 24) - 0.4, y: 1.6, z: 1.2, m: glow(P.gold, 2) }); g.add(lamp);
  const lampLight = new THREE.PointLight(0xffd35a, 6, 8); lampLight.position.copy(lamp.position); g.add(lampLight);
  for (const [px, z, h] of [[40, -8, 4], [100, 6, 4.5], [880, -9, 4.2], [940, 7, 3.8]]) { const p = palm(h, (px < 400 ? -1 : 1) * 0.15); p.position.set(wx(px), 0.4, z); g.add(p); }
  // Chinese fishing net silhouette far back
  g.add(box(0.1, 6, 0.1, '#1a1a2a', { x: 2, y: 0, z: -11 }).rotateZ(0.5), box(0.1, 6, 0.1, '#1a1a2a', { x: 2, y: 0, z: -11 }).rotateZ(-0.5), box(5, 0.08, 0.08, '#1a1a2a', { x: 2, y: 5, z: -11 }));
  // hyacinth clumps
  const clumps = level.debug.clumps.map((c) => {
    const r = c.r / 40;
    const cl = group(ball(r, '#2e8b57'), ball(r * 0.55, '#3aa066', { x: -r * 0.4, y: 0.1, z: -r * 0.3 }), ball(r * 0.5, '#27754a', { x: r * 0.3, y: 0.05, z: r * 0.2 }), ball(0.12, '#b48ad6', { y: r * 0.6 }));
    cl.children[0].scale.y = 0.35; cl.children[1].scale.y = 0.35; cl.children[2].scale.y = 0.35;
    cl.position.set(wx(c.x), 0.05, wz(c.y)); g.add(cl); return cl;
  });
  const B = boat(); g.add(B);
  const S = santa(0.8); S.position.set(wx(70), 0.5, 0); S.rotation.y = 1.1; g.add(S);
  const wake = Array.from({ length: 8 }, () => { const w = ball(0.08, '#ffffff', { m: new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 }) }); g.add(w); return w; });

  let t = 0;
  return {
    sync(dt, input) {
      t += dt;
      const d = level.debug;
      W.userData.tick(t);
      B.position.set(wx(d.x), Math.sin(t * 3) * 0.05, wz(d.y));
      B.rotation.z = Math.sin(t * 2.2) * 0.06;
      level.debug.clumps.forEach((c, i) => { clumps[i].visible = true; clumps[i].scale.setScalar(c.hit ? 0.5 : 1); clumps[i].position.y = Math.sin(t * 1.5 + i) * 0.04; });
      wake.forEach((w, i) => { const p = (i + 1) / 8; w.position.set(wx(d.x) - p * 1.6, 0.02, wz(d.y) + Math.sin(t * 6 + i) * 0.08); w.material.opacity = 0.5 * (1 - p); });
      setMood(S, d.hits >= 2 ? 'sweating' : 'confident');
      camera.position.set(camPos.x + wx(d.x) * 0.25, camPos.y, camPos.z); camera.lookAt(camLook.x + wx(d.x) * 0.25, camLook.y, camLook.z);
    },
  };
}
