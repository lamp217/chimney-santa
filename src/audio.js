// Product. Procedural WebAudio SFX. Listens to events; levels can emit('sfx', {name}) for any name in SFX.
// Unlock on the PLAY click (browsers block audio before a gesture).
import { on } from './state.js';
import { TUNING } from './tuning.js';

let ctx = null, out = null, noise = null, muted = false;

export function unlockAudio() {
  if (!ctx) {
    ctx = new AudioContext();
    out = ctx.createGain();
    out.gain.value = muted ? 0 : TUNING.audio.master;
    out.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  ctx.resume();
}
export function toggleMute() {
  muted = !muted;
  if (out) out.gain.setTargetAtTime(muted ? 0 : TUNING.audio.master, ctx.currentTime, 0.02);
  return muted;
}

function env(t, dur, vol, attack = 0.005) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  g.connect(out);
  return g;
}
function tone(type, f0, f1, dur, vol, delay = 0) {
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  o.connect(env(t, dur, vol));
  o.start(t); o.stop(t + dur + 0.02);
}
function hiss(filterType, f0, f1, dur, vol, { delay = 0, q = 1 } = {}) {
  const t = ctx.currentTime + delay;
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const f = ctx.createBiquadFilter();
  f.type = filterType; f.Q.value = q;
  f.frequency.setValueAtTime(f0, t);
  f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  src.connect(f); f.connect(env(t, dur, vol));
  src.start(t); src.stop(t + dur + 0.02);
}

const SFX = {
  tick: () => tone('square', 1100, 900, 0.06, 0.15),
  ping: () => { tone('sine', 1046, 1046, 0.12, 0.25); tone('sine', 1396, 1396, 0.2, 0.25, 0.12); },        // WhatsApp
  jingle: () => { [659, 784, 1046].forEach((f, i) => tone('triangle', f, f, 0.25, 0.3, i * 0.09)); hiss('highpass', 6000, 8000, 0.4, 0.1); },
  thud: () => { tone('sine', 140, 40, 0.3, 0.6); hiss('lowpass', 800, 100, 0.2, 0.3); },
  bark: () => { tone('sawtooth', 320, 180, 0.12, 0.3); tone('sawtooth', 340, 170, 0.14, 0.3, 0.17); },
  whoosh: () => hiss('bandpass', 400, 2400, 0.45, 0.3, { q: 2 }),
  splash: () => hiss('lowpass', 3000, 300, 0.35, 0.35),
  clang: () => { tone('square', 920, 880, 0.5, 0.2); tone('square', 1380, 1300, 0.4, 0.12); },
  snore: () => tone('sine', 110, 85, 0.5, 0.2),
  creak: () => tone('sawtooth', 90, 130, 0.2, 0.06),
  paddle: () => hiss('lowpass', 1200, 300, 0.12, 0.2),
  chord: () => [523, 659, 784, 1046].forEach((f, i) => tone('triangle', f, f, 0.9, 0.25, i * 0.12)),
  siren: () => { for (let i = 0; i < 4; i++) tone('sawtooth', i % 2 ? 620 : 820, i % 2 ? 620 : 820, 0.28, 0.18, i * 0.3); },
  step: () => hiss('lowpass', 600, 200, 0.06, 0.12),
};
export function play(name) { if (!ctx || muted) return; SFX[name]?.(); }

on('sfx', ({ name }) => play(name));
on('tick', () => play('tick'));
on('levelStart', () => play('whoosh'));
on('delivered', () => play('jingle'));
on('spotted', () => { play('thud'); setTimeout(() => play('ping'), 450); });
on('win', () => play('chord'));
on('caught', () => play('siren'));
