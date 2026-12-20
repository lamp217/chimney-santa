// Mumbai chawl diorama. Reads level.debug {L, amp, gpos} and TUNING.chawl; writes nothing.
import { THREE, stage, px2w, wx, wy, setSky, stars, camera, cameraHome, frame } from '../scene.js';
import { box, cyl, ball, plane, group, santa, setMood, gift, windowFrame, waterTank, skyline, kid, mat, glow } from '../prims.js';
import { TUNING } from '../../tuning.js';

export function createView(level) {
  const T = TUNING.chawl, P = TUNING.look;
  setSky(P.night); stars.visible = true;
  const camPos = new THREE.Vector3(0, 3.4, cameraHome.pos.z + 0.6), camLook = new THREE.Vector3(0, 0.9, 0);
  frame(camPos, camLook);
  const D = 3; // facade depth
  const g = new THREE.Group(); stage.add(g);

  // ground + street + skyline behind
  g.add(plane(60, 40, '#2a2535', { y: wy(540), z: -6 }));
  g.add(skyline(-16, 5, '#1d1a3a'));
  // facade block, 290..770 px wide, from roof (pivot y - 8) to the floor
  const left = wx(290), right = wx(770), top = wy(T.pivot.y - 8), bottom = wy(540);
  const fw = right - left, fh = top - bottom;
  g.add(box(fw, fh, D, '#b9875b', { x: (left + right) / 2, y: bottom, z: -D / 2 }));
  g.add(box(fw + 0.4, 0.3, D + 0.4, '#7a5236', { x: (left + right) / 2, y: top - 0.15, z: -D / 2 }));                 // parapet
  for (const fy of [262, 402]) {                                                                                       // verandah slabs + railings
    g.add(box(fw, 0.22, 1.2, '#7a5236', { x: (left + right) / 2, y: wy(fy) - 0.1, z: 0.5 }));
    for (let x = 296; x < 770; x += 16) g.add(box(0.08, 0.9, 0.08, '#5b3a26', { x: wx(x), y: wy(fy), z: 1.05 }));
    g.add(box(fw, 0.08, 0.08, '#5b3a26', { x: (left + right) / 2, y: wy(fy) + 0.9, z: 1.05 }));
  }
  const win = (r, lit) => { const w = windowFrame(r.w / 40, r.h / 40, lit); w.position.set(wx(r.x + r.w / 2), wy(r.y), 0.02); g.add(w); return w; };
  win({ x: 318, y: 294, w: 110, h: 74 }, false); win({ x: 330, y: 160, w: 90, h: 72 }, false); win({ x: 660, y: 160, w: 90, h: 72 }, false);
  win(T.aunty, '#ffd98a'); win(T.window, true);
  // aunty: head + magenta blouse in her window; the kid waving in his
  g.add(ball(0.3, '#f3c9a5', { x: wx(T.aunty.x + 50), y: wy(T.aunty.y + 42), z: 0.25 }), ball(0.22, '#222', { x: wx(T.aunty.x + 50), y: wy(T.aunty.y + 28), z: 0.2 }), box(0.9, 0.45, 0.3, '#b23a8a', { x: wx(T.aunty.x + 50), y: wy(T.aunty.y + 74), z: 0.15 }));
  const k = kid(); k.position.set(wx(T.window.x + 55), wy(T.window.y + 74), 0.25); g.add(k);
  const arm = box(0.1, 0.55, 0.1, '#f3c9a5', { x: wx(T.window.x + 78), y: wy(T.window.y + 60), z: 0.3 }); g.add(arm);
  // lungi on a line
  g.add(cyl(0.015, (T.lungi.w + 20) / 40, '#ddd', { x: wx(T.lungi.x + T.lungi.w / 2), y: wy(T.lungi.y), z: 0.9 }).rotateZ(Math.PI / 2));
  const lungi = new THREE.Mesh(new THREE.PlaneGeometry(T.lungi.w / 40, T.lungi.h / 40), mat('#3e7cb1', { side: THREE.DoubleSide })); lungi.position.set(wx(T.lungi.x + T.lungi.w / 2), wy(T.lungi.y + T.lungi.h / 2), 0.9); lungi.castShadow = true; g.add(lungi);
  // chai stall: awning + counter + sign
  for (let x = 290; x < 770; x += 30) g.add(box(0.38, 0.05, 1.4, P.red, { x: wx(x + 7), y: wy(T.floorY), z: 0.7 }));
  g.add(box(fw, 0.05, 1.5, P.cream, { x: (left + right) / 2, y: wy(T.floorY) + 0.05, z: 0.75 }));
  g.add(box(2.2, 1.0, 0.8, '#5b3a26', { x: wx(340), y: bottom, z: 0.6 }), box(0.8, 0.9, 0.1, P.gold, { x: wx(340), y: wy(T.floorY + 30), z: 0.1, m: glow(P.gold, 0.6) }));
  // roof furniture
  const tank = waterTank(1.1); tank.position.set(wx(700), top, -1.6); g.add(tank);
  g.add(cyl(0.02, 2.0, '#888', { x: wx(330), y: top, z: -1.5 }));
  // Santa on the roof, rope, gift
  const S = santa(0.75); S.position.set(wx(T.pivot.x - 30), top, 0.6); g.add(S);
  const ropeMat = new THREE.LineBasicMaterial({ color: 0xf0e0c0 });
  const ropeGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
  const rope = new THREE.Line(ropeGeo, ropeMat); g.add(rope);
  const G = gift(0.85); g.add(G);
  const pivot = px2w(T.pivot.x, T.pivot.y); pivot.z = 0.6;

  let t = 0;
  return {
    sync(dt, input) {
      t += dt;
      const d = level.debug;
      const gp = px2w(d.gpos.x, d.gpos.y); gp.z = 0.6;
      G.position.copy(gp); G.rotation.z = -Math.asin(Math.max(-1, Math.min(1, (gp.x - pivot.x) / Math.max(0.01, d.L / 40))));
      ropeGeo.setFromPoints([pivot, gp]);
      setMood(S, input?.down ? 'straining' : 'confident');
      arm.rotation.z = Math.sin(t * 9) * 0.5;
      camera.position.set(camPos.x + Math.sin(t * 0.3) * 0.3, camPos.y, camPos.z); camera.lookAt(camLook);
    },
  };
}
