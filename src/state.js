// The one game state. main.js (the run state machine) writes it; levels never touch it; everyone else reads.
export const state = {
  mode: 'title',          // 'title' | 'landing' | 'travel' | 'play' | 'result' | 'win' | 'caught'
  time: 0,                // seconds since boot
  levelIndex: 0,
  levels: [],             // metas for this run, in order
  score: 0,
  best: Number(localStorage.getItem('ncs.best')) || 0,
  gifts: { delivered: 0, total: 0 },
  strikes: 0,             // WhatsApp messages posted; TUNING.run.strikes = caught
  whatsapp: [],           // [{sender, text, t}]
  timer: { left: 0, total: 0 },
  lastResult: null,       // {kind: 'win' | 'fail' | 'skip', points?, reason?}
};

// Events. main.js emits; audio, HUD and screens listen. Levels may emit 'sfx'.
//  'start'       {}                               new run
//  'travel'      {index, meta}                    city card is up
//  'levelStart'  {index, meta}                    mini-game begins
//  'tick'        {secondsLeft}                    last few seconds, once per second
//  'delivered'   {index, timeLeft, points}        level won
//  'spotted'     {index, message, strikes}        level failed; message = {sender, text}
//  'win'         {score}                          run complete
//  'caught'      {score, index}                   three strikes
//  'sfx'         {name}                           a level asks audio for a sound (see audio.js SFX)
const listeners = {};
export const on = (name, fn) => (listeners[name] ??= []).push(fn);
export const emit = (name, data = {}) => (listeners[name] || []).forEach((fn) => fn(data));
