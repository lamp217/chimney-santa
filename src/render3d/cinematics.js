// 3D versions of the non-interactive scenes. Each create*() builds into `stage` and returns { sync(t) }.
// Speech bubbles and "click to skip" are still drawn by scenes2d on the transparent 2D canvas above.
import { THREE, stage, wx, wy, setSky, stars, camera, cameraHome, frame } from './scene.js';
import { box, cyl, ball, plane, group, santa, setMood, sleigh, skyline, waterTank, building, mat, glow } from './prims.js';
import { TUNING } from '../tuning.js';

const P = TUNING.look;
const ease = (p) => 1 - (1 - Math.min(1, Math.max(0, p))) ** 3;

function colony(g, seed = 7) {
  g.add(plane(200, 120, '#161230', { y: -6.5, z: -10 }));
  g.add(skyline(-16, seed, '#1d1a3a', 16, 70)); g.add(skyline(-6, seed + 3, '#2b2550', 12, 50));
  g.children.forEach((c) => c.position.y === 0 && (c.position.y = -6.5));
}

export function createTitle() {
  setSky(P.night); stars.visible = true;
  frame(new THREE.Vector3(0, 3, cameraHome.pos.z + 2), new THREE.Vector3(0, -0.5, 0));
  const g = new THREE.Group(); stage.add(g);
  colony(g, 7);
  const S = sleigh(); g.add(S);
  const moon = ball(1.2, P.cream, { x: 9, y: 6, z: -12, m: glow(P.cream, 0.8) }); g.add(moon);
  return { sync(t) { S.position.set(((t * 2.8) % 44) - 22, 3.5 + Math.sin(t * 2) * 0.15, -3); S.rotation.z = Math.sin(t * 2) * 0.04; } };
}

// Sleigh lands on a terrace; Santa walks to the middle and finds a water tank. Timing matches scenes2d.drawLanding.
export function createLanding() {
  setSky(P.night); stars.visible = true;
  frame(new THREE.Vector3(0, 4.5, cameraHome.pos.z + 1), new THREE.Vector3(0, -1.0, 0));
  const g = new THREE.Group(); stage.add(g);
  g.add(skyline(-18, 11, '#1d1a3a', 16, 70));
  const floorY = wy(380);
  g.add(box(30, 1.2, 14, '#4a4350', { x: 0, y: floorY - 1.2, z: -3 }));                                 // the terrace slab
  g.add(box(30, 0.35, 0.3, '#6a6272', { x: 0, y: floorY, z: -9.8 }));                                   // parapet
  g.add(plane(200, 60, '#1a1630', { y: floorY - 8, z: 0 }));
  const tank = waterTank(1.6); tank.position.set(wx(760), floorY, -2); g.add(tank);
  g.add(box(1.6, 0.8, 1.2, '#3b3542', { x: wx(650), y: floorY, z: -3 }));                                // stair-head
  g.add(cyl(0.02, 7, '#cfcfcf', { x: wx(420), y: floorY + 2.2, z: -1 }).rotateZ(Math.PI / 2));           // clothesline
  const saree = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.1), mat('#3e7cb1', { side: THREE.DoubleSide })); saree.position.set(wx(313), floorY + 1.6, -1); g.add(saree);
  const kurta = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.2), mat('#e8b04a', { side: THREE.DoubleSide })); kurta.position.set(wx(435), floorY + 1.6, -1); g.add(kurta);
  const SL = sleigh(); g.add(SL);
  const S = santa(0.9); S.visible = false; g.add(S);
  return {
    sync(t) {
      const land = ease(t / 1.1);
      SL.position.set(wx(120 + land * 60) - 1, floorY + (1 - land) * 9, 0.5); SL.rotation.z = (1 - land) * -0.15;
      if (t > 1.3) {
        S.visible = true;
        const walk = ease((t - 1.3) / 1.0);
        S.position.set(wx(300 + walk * 180), floorY + (walk < 1 ? Math.abs(Math.sin(t * 12)) * 0.08 : 0), 0.8);
        S.rotation.y = walk < 1 ? 1.2 : (t > 2.7 ? 0.9 : 0.2);
        setMood(S, t > 1.9 ? 'confused' : 'confident');
      }
    },
  };
}

export function createTravel(index) {
  setSky(index % 2 ? P.dawn : P.dusk); stars.visible = true;
  frame(new THREE.Vector3(0, 2, cameraHome.pos.z + 3), new THREE.Vector3(0, -1, 0));
  const g = new THREE.Group(); stage.add(g);
  colony(g, 20 + index);
  const S = sleigh(); g.add(S);
  return { sync(t) { const p = t / TUNING.run.travelSeconds; S.position.set(-24 + p * 48, 2.5 + Math.sin(t * 3) * 0.2, -2); S.rotation.z = Math.sin(t * 3) * 0.05; } };
}

export function createEnd(kind) {
  const g = new THREE.Group(); stage.add(g);
  if (kind === 'win') {
    setSky(P.dawn); stars.visible = false;
    frame(new THREE.Vector3(0, 3.5, cameraHome.pos.z + 1), new THREE.Vector3(0, -0.8, 0));
    g.add(skyline(-18, 9, '#2b2550', 16, 70));
    const floorY = wy(400);
    g.add(box(40, 1.2, 16, '#4a4350', { x: 0, y: floorY - 1.2, z: -4 }));
    g.add(plane(200, 60, '#1a1630', { y: floorY - 8, z: 0 }));
    const tank = waterTank(2.6); tank.position.set(wx(790), floorY, -1); g.add(tank);
    const S = santa(0.95, 'relaxed'); S.position.set(wx(790), floorY + 2.6, -1); g.add(S);
    g.add(cyl(0.12, 0.3, '#fff', { x: wx(790) + 0.75, y: floorY + 3.9, z: -0.6 }));                     // chai glass
    const SL = sleigh(); SL.position.set(wx(200), floorY, -2); SL.rotation.y = 0.4; g.add(SL);
    const sun = ball(1.6, '#ffd98a', { x: 12, y: 2.5, z: -30, m: glow('#ffd98a', 1.5) }); g.add(sun);
    const steam = [0, 1, 2].map((i) => { const b = ball(0.06, '#fff', { m: new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 }) }); g.add(b); return b; });
    return { sync(t) { steam.forEach((b, i) => { const p = (t * 0.4 + i / 3) % 1; b.position.set(wx(790) + 0.75 + Math.sin(t * 2 + i) * 0.1, floorY + 4.2 + p * 0.8, -0.6); b.material.opacity = 0.5 * (1 - p); }); } };
  }
  setSky(['#101a4a', '#2a1a4a']); stars.visible = true;
  frame(new THREE.Vector3(0, 2.5, cameraHome.pos.z), new THREE.Vector3(0, -1.5, 0));
  g.add(skyline(-14, 7, '#1d1a3a', 16, 70));
  g.add(plane(200, 60, '#161230', { y: -6.5, z: 0 }));
  const S = santa(1.1, 'busted'); S.position.set(wx(780), -6.5, 1); g.add(S);
  const torches = [];
  for (let i = 0; i < 6; i++) {
    const sp = new THREE.SpotLight(0xffd35a, 60, 40, 0.18, 0.5, 1); sp.position.set(-14 + i * 4, 4 + (i % 2) * 3, -8); sp.target = S; g.add(sp); torches.push(sp);
  }
  const flash = new THREE.PointLight(0xff3030, 0, 60); flash.position.set(0, 8, 5); g.add(flash);
  return { sync(t) { torches.forEach((sp, i) => (sp.intensity = Math.sin(t * 5 + i) > -0.2 ? 60 : 0)); flash.intensity = Math.sin(t * 6) > 0 ? 40 : 0; flash.color.set(Math.sin(t * 6) > 0 ? 0xff3030 : 0x3060ff); if (Math.sin(t * 6) <= 0) flash.intensity = 25; } };
}
