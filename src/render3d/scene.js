// Designer / Eng B. The one Three.js scene: renderer on #gl (under the 2D canvas), a camera that frames the
// logical 960×540 plane at z = 0, lights with shadows, a gradient sky dome. 40 logical px = 1 world unit.
// Levels keep their pixel geometry in TUNING; views place meshes with px2w() so the 3D matches the sim exactly.
import * as THREE from 'three';
import { TUNING } from '../tuning.js';

export const UNIT = 40;
export const px2w = (x, y) => new THREE.Vector3((x - TUNING.canvas.w / 2) / UNIT, (TUNING.canvas.h / 2 - y) / UNIT, 0);
export const wx = (x) => (x - TUNING.canvas.w / 2) / UNIT;
export const wy = (y) => (TUNING.canvas.h / 2 - y) / UNIT;

const canvas = document.getElementById('gl');
export const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;

export const scene = new THREE.Scene();
export const camera = new THREE.PerspectiveCamera(36, 16 / 9, 0.1, 200);
// Diorama view: slightly above the plane, looking down 9°, far enough back that the plane fills the frame.
const DIST = (TUNING.canvas.h / 2 / UNIT) / Math.tan(THREE.MathUtils.degToRad(18)) + 1.2;
export const cameraHome = { pos: new THREE.Vector3(0, 2.4, DIST), look: new THREE.Vector3(0, -0.4, 0) };
camera.position.copy(cameraHome.pos); camera.lookAt(cameraHome.look);

function fit() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const r = canvas.getBoundingClientRect();
  renderer.setPixelRatio(dpr);
  renderer.setSize(Math.max(1, r.width), Math.max(1, r.height), false);
}
fit(); addEventListener('resize', fit);

// Lights: warm key from up-left with shadows, cool fill from the sky, faint ground bounce.
export const hemi = new THREE.HemisphereLight(0x8fa3ff, 0x3a2a1a, 0.9);
export const key = new THREE.DirectionalLight(0xffe2b0, 1.6);
key.position.set(-8, 14, 10); key.castShadow = true;
key.shadow.mapSize.set(1024, 1024); key.shadow.camera.left = -16; key.shadow.camera.right = 16; key.shadow.camera.top = 10; key.shadow.camera.bottom = -10; key.shadow.camera.far = 50;
key.shadow.bias = -0.0008;
scene.add(hemi, key, key.target);

// Sky dome: vertical gradient, BackSide, far away. setSky(top, bottom) recolours it.
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false,
  uniforms: { top: { value: new THREE.Color('#0b1036') }, bottom: { value: new THREE.Color('#2a1a4a') } },
  vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform vec3 top; uniform vec3 bottom; varying vec3 p; void main(){ float h = clamp(p.y / 22.0 + 0.08, 0.0, 1.0); gl_FragColor = vec4(mix(bottom, top, h), 1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}',
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(120, 24, 12), skyMat);
scene.add(sky);
export function setSky([top, bottom]) { skyMat.uniforms.top.value.set(top); skyMat.uniforms.bottom.value.set(bottom); }

// Stars: one Points cloud on the upper hemisphere, shown by the night scenes.
const starGeo = new THREE.BufferGeometry();
const starPos = new Float32Array(400 * 3);
for (let i = 0; i < 400; i++) { const a = Math.random() * Math.PI * 2, e = Math.random() * 0.9 + 0.1, r = 100; starPos.set([Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r - 20], i * 3); }
starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
export const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.45, sizeAttenuation: true, transparent: true, opacity: 0.8 }));
scene.add(stars);

// Everything a view adds goes into `stage`, so swapping levels is one clear().
export const stage = new THREE.Group();
scene.add(stage);
export function clearStage() {
  stage.traverse((o) => { if (o.geometry) o.geometry.dispose?.(); });
  stage.clear();
  camera.position.copy(cameraHome.pos); camera.lookAt(cameraHome.look);
}
// Views call this to frame their scene; clearStage() resets to home. look.y up = scene appears lower on screen.
export function frame(pos, look) { camera.position.copy(pos); camera.lookAt(look); camera.userData.look = look.clone(); camera.userData.pos = pos.clone(); }
export function render() { renderer.render(scene, camera); }
export { THREE };
