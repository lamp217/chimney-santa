// Eng A. Boot, main loop and the run state machine:
//   title -> landing -> travel(i) -> play(i) -> result(i) -> travel(i+1) ... -> win | caught
// Levels only return 'win' | 'fail' | 'skip' | null from update(); everything else happens here.
import { TUNING } from './tuning.js';
import { state, emit } from './state.js';
import { input, endFrame } from './input.js';
import { makeRng } from './rng.js';
import { setupCanvas, W, H } from './draw.js';
import { LEVELS } from './levels/index.js';
import { unlockAudio, toggleMute } from './audio.js';
import { updateHud } from './ui/hud.js';
import { showTitle, showTravel, showResult, showWin, showCaught, hideScreen, nextWhatsapp } from './ui/screens.js';
import { drawTitle, drawLanding, drawTravel, drawEnd } from './scenes.js';
import { text, SANS } from './draw.js';

// Renderer: '3d' (Three.js dioramas, default) or '2d' (?r=2d, the canvas fallback). 3D modules load lazily so 2D never pays for them.
const params0 = new URLSearchParams(location.search);
const want3d = params0.get('r') !== '2d';
let r3d = null;   // { scene module, VIEWS }
if (want3d) Promise.all([import('./render3d/scene.js'), import('./render3d/index.js'), import('./render3d/cinematics.js')]).then(([sc, ix, ci]) => { r3d = { ...sc, VIEWS: ix.VIEWS, cine: ci }; }).catch((e) => console.warn('3D unavailable, using 2D', e));
let cine = null, cineKey = '';

const R = TUNING.run;
const g = setupCanvas(document.getElementById('game'));
const params = new URLSearchParams(location.search);   // ?level=goa  ?all=1  ?seed=42  ?skipintro
const rng = makeRng(params.get('seed'));

function pickLevels() {
  const only = params.get('level');
  const list = only ? LEVELS.filter((l) => l.meta.id === only) : LEVELS.filter((l) => params.has('all') || !l.meta.stretch);
  return list.length ? list : LEVELS.filter((l) => !l.meta.stretch);
}

let levels = [], current = null, view = null, modeT = 0, lastTick = -1;
const setMode = (m) => { state.mode = m; modeT = 0; };
const meta = () => levels[state.levelIndex].meta;

function startRun() {
  unlockAudio();
  levels = pickLevels();
  Object.assign(state, {
    levelIndex: 0, score: 0, strikes: 0, whatsapp: [], lastResult: null,
    levels: levels.map((l) => l.meta), gifts: { delivered: 0, total: levels.length },
  });
  current = null;
  emit('start');
  hideScreen();
  if (params.has('level') || params.has('skipintro')) beginTravel(); else setMode('landing');
}

function beginTravel() {
  setMode('travel');
  emit('travel', { index: state.levelIndex, meta: meta() });
  showTravel(meta(), state.levelIndex, levels.length);
}

function beginLevel() {
  const Lv = levels[state.levelIndex];
  hideScreen();
  current = Lv.create({ w: W, h: H, rng, tuning: TUNING[Lv.meta.id] || {} });
  view = null;
  cineKey = '';
  if (r3d?.VIEWS[Lv.meta.id]) { r3d.clearStage(); view = r3d.VIEWS[Lv.meta.id].createView(current); }
  state.timer = { left: Lv.meta.seconds, total: Lv.meta.seconds };
  lastTick = -1;
  setMode('play');
  emit('levelStart', { index: state.levelIndex, meta: Lv.meta });
}

function finishLevel(kind) {
  const index = state.levelIndex;
  if (kind === 'win') {
    const timeLeft = Math.max(0, state.timer.left);
    const points = R.pointsBase + R.pointsPerSecond * Math.ceil(timeLeft);
    state.score += points;
    state.gifts.delivered++;
    state.lastResult = { kind, points };
    emit('delivered', { index, timeLeft, points });
    showResult('win', { points });
  } else if (kind === 'fail') {
    state.strikes++;
    const message = nextWhatsapp(state.strikes, rng);
    state.whatsapp.push({ ...message, t: state.time });
    state.lastResult = { kind, reason: current?.reason };
    emit('spotted', { index, message, strikes: state.strikes });
    showResult('fail', { reason: current?.reason, message });
  } else {
    state.lastResult = { kind: 'skip' };
    showResult('skip', {});
  }
  setMode('result');
}

function afterResult() {
  hideScreen();
  const done = state.levelIndex + 1 >= levels.length;
  if (state.strikes >= R.strikes || done) {
    if (done && state.strikes === 0 && state.gifts.delivered === levels.length) state.score += R.cleanBonus;
    state.best = Math.max(state.best, state.score);
    localStorage.setItem('ncs.best', state.best);
    if (state.strikes >= R.strikes) { emit('caught', { score: state.score, index: state.levelIndex }); showCaught(state.score, state.levelIndex, startRun); setMode('caught'); }
    else { emit('win', { score: state.score }); showWin(state.score, state.gifts, startRun); setMode('win'); }
    return;
  }
  state.levelIndex++;
  current = null;
  beginTravel();
}

// Cinematic modes: build the 3D scene once per (mode, level) and let scenes2d draw text overlays on top.
function drawCinematic(kind, t, make, draw2d) {
  if (!r3d) { draw2d(); return; }
  const key = kind + ':' + state.levelIndex;
  if (cineKey !== key) { r3d.clearStage(); cine = make(); cineKey = key; }
  cine.sync(t);
  r3d.render();
  g.clearRect(0, 0, W, H);
  draw2d(true);
}
function drawLevel(dt) {
  if (view) {
    view.sync(dt, input);
    r3d.render();
    g.clearRect(0, 0, W, H);
    const age = state.timer.total - state.timer.left;
    if (age < 3) text(g, meta().hint, W / 2, 100, { size: 13, font: SANS, outline: TUNING.look.ink, alpha: Math.min(1, 3 - age) });
  } else current.draw(g);
}
// The 2D canvas sits over the GL canvas; keep it transparent in 3D mode so dioramas show through.

showTitle(startRun);
// Console handle for playtesting and dev/smoke.mjs: ncs.state, ncs.level().debug
globalThis.ncs = { state, level: () => current, get view() { return view; }, startRun };

let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  state.time += dt; modeT += dt;
  if (input.restart && state.mode !== 'title') startRun();
  if (input.mute) toggleMute();

  switch (state.mode) {
    case 'title': drawCinematic('title', state.time, () => r3d.cine.createTitle(), (ov) => drawTitle(g, state.time, ov)); break;
    case 'landing':
      drawCinematic('landing', modeT, () => r3d.cine.createLanding(), (ov) => drawLanding(g, modeT, ov));
      if (modeT >= R.landingSeconds || input.skip || input.pressed) beginTravel();
      break;
    case 'travel':
      drawCinematic('travel', modeT, () => r3d.cine.createTravel(state.levelIndex), (ov) => drawTravel(g, modeT, meta(), state.levelIndex, ov));
      if (modeT >= R.travelSeconds) beginLevel();
      break;
    case 'play': {
      state.timer.left -= dt;
      const s = Math.ceil(state.timer.left);
      if (s !== lastTick && s <= R.tickFrom && s > 0) { lastTick = s; emit('tick', { secondsLeft: s }); }
      const r = current.update(dt, input);
      drawLevel(dt);
      if (r === 'win' || r === 'fail' || r === 'skip') finishLevel(r);
      else if (state.timer.left <= 0) { if (current) current.reason ||= 'Out of time. The sun is coming up.'; finishLevel('fail'); }
      break;
    }
    case 'result':
      if (current) drawLevel(dt);
      if (modeT >= R.resultSeconds) afterResult();
      break;
    case 'win': case 'caught': drawCinematic(state.mode, modeT, () => r3d.cine.createEnd(state.mode), (ov) => drawEnd(g, modeT, state.mode, ov)); break;
  }
  updateHud(state);
  endFrame();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
