// Delhi society diorama. Reads level.debug {x, wm} and TUNING.delhi.
import { THREE, stage, wx, wy, setSky, stars, camera, cameraHome, frame } from '../scene.js';
import { box, cyl, ball, plane, group, santa, setMood, building, skyline, mat, glow, cone } from '../prims.js';
import { TUNING } from '../../tuning.js';

export function createView(level) {
  const T = TUNING.delhi, P = TUNING.look;
  setSky(P.night); stars.visible = true;
  const camPos = new THREE.Vector3(0, 4.5, cameraHome.pos.z + 1.5), camLook = new THREE.Vector3(0, -1.2, 0);
  frame(camPos, camLook);
  const g = new THREE.Group(); stage.add(g);
  const groundY = wy(T.groundY);

  g.add(plane(80, 30, '#5a5450', { y: groundY, z: 0 }));                                             // driveway
  for (let i = -20; i < 20; i++) g.add(box(0.5, 0.02, 0.08, '#6e6862', { x: i * 1.0, y: groundY + 0.005, z: 1.6 }));
  g.add(box(40, 4.8, 0.6, '#cbb89a', { x: 0, y: groundY, z: -3.0 }));                                   // boundary wall
  g.add(box(40, 0.25, 0.8, '#a6937a', { x: 0, y: groundY + 4.8, z: -3.0 }));
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(9, 0.7), glow('#6b4f2a', 0.2)); sign.position.set(0, groundY + 3.9, -2.68); g.add(sign);
  g.add(skyline(-20, 21, '#1d1a3a', 16, 60));
  for (let i = 0; i < 3; i++) { const t = building(3.2, 9 + i * 1.5, 3, '#2b2550', { floors: 6 + i, cols: 3, seed: 40 + i, lit: 0.45 }); t.position.set(-10 + i * 9, groundY, -8 - i); g.add(t); }
  // scooters
  const cols = ['#3e7cb1', '#e8b04a', '#8a8a8a', '#b23a8a'];
  for (let i = 0; i < 4; i++) { const sx = wx(192 + i * 60); g.add(box(1.1, 0.55, 0.45, cols[i], { x: sx, y: groundY + 0.35, z: -1.2 }), cyl(0.22, 0.12, '#222', { x: sx - 0.4, y: groundY + 0.1, z: -1.2 }).rotateX(Math.PI / 2), cyl(0.22, 0.12, '#222', { x: sx + 0.4, y: groundY + 0.1, z: -1.2 }).rotateX(Math.PI / 2)); }
  // lift lobby
  const lx = wx(890);
  g.add(box(2.9, 3.6, 2.4, '#8e8a96', { x: lx, y: groundY, z: -1.4 }));
  const doors = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 3.0), mat('#2b2550')); doors.position.set(lx, groundY + 1.5, -0.19); g.add(doors);
  g.add(box(0.06, 3.0, 0.04, '#8e8a96', { x: lx, y: groundY, z: -0.17 }));
  const liftSign = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.3), glow(P.gold, 0.8)); liftSign.position.set(lx, groundY + 3.3, -0.19); g.add(liftSign);
  // booth + watchman
  const b = T.booth, bx = wx(b.x + b.w / 2), bw = b.w / 40, bh = b.h / 40;
  g.add(box(bw, bh, 1.6, '#7a6b5a', { x: bx, y: groundY, z: -0.6 }));
  g.add(box(bw + 0.3, 0.25, 1.9, '#4a3f33', { x: bx, y: groundY + bh, z: -0.6 }));
  const opening = new THREE.Mesh(new THREE.PlaneGeometry(bw - 0.5, 1.25), mat('#141028')); opening.position.set(bx, groundY + bh - 0.95, 0.21); g.add(opening);
  const W = new THREE.Group(); W.position.set(bx, groundY + bh - 1.5, 0.0); g.add(W);
  W.add(box(1.0, 0.6, 0.5, '#3b5a8a', { y: 0 }), ball(0.3, '#c58b5a', { y: 0.85 }), box(0.65, 0.2, 0.65, '#2b2550', { y: 1.05 }));
  const eyes = group(ball(0.06, '#fff', { x: -0.12, y: 0.88, z: 0.27 }), ball(0.06, '#fff', { x: 0.12, y: 0.88, z: 0.27 })); W.add(eyes);
  const beam = new THREE.Mesh(new THREE.ConeGeometry(5.5, 11, 24, 1, true), new THREE.MeshBasicMaterial({ color: P.gold, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }));
  beam.rotation.x = Math.PI / 2 - 0.5; beam.position.set(bx, groundY + bh - 0.6, 3.5); g.add(beam);
  const zMat = new THREE.MeshBasicMaterial({ color: '#cfe3ff', transparent: true });
  const zs = [0, 1, 2].map((i) => { const z = new THREE.Mesh(new THREE.SphereGeometry(0.08 + i * 0.03, 6, 6), zMat.clone()); g.add(z); return z; });
  // Santa
  const S = santa(0.75); g.add(S);

  let t = 0;
  return {
    sync(dt, input) {
      t += dt;
      const d = level.debug, st = d.wm.st;
      S.position.set(wx(d.x), groundY, 0.3);
      S.rotation.y = 0.35;
      const moving = input?.down;
      S.position.y = groundY + (moving ? Math.abs(Math.sin(t * 14)) * 0.08 : 0);
      setMood(S, moving ? 'tiptoe' : st === 'look' ? 'sweating' : 'confident');
      W.position.y = groundY + (st === 'sleep' ? -0.35 : st === 'stir' ? -0.15 : 0.05) + (T.booth.h / 40 - 1.5);
      eyes.visible = st === 'look'; beam.visible = st === 'look';
      zs.forEach((z, i) => { const p = (t * 0.6 + i / 3) % 1; z.visible = st === 'sleep'; z.position.set(bx + 0.5 + p * 0.6, groundY + 1.9 + p * 0.9, 0.3); z.material.opacity = 1 - p; });
      camera.position.set(camPos.x + wx(d.x) * 0.15, camPos.y, camPos.z); camera.lookAt(camLook.x + wx(d.x) * 0.15, camLook.y, camLook.z);
    },
  };
}
