# Product — sound, copy, WhatsApp, tuning, QA, demo

You own: `src/audio.js`, `src/ui/hud.js`, `src/ui/screens.js`, `dev/*`, `README.md`, `BRIEF.md`, `tasks/*`, `TUNING.audio`, and after M1 the numbers in every level block.

1. **WhatsApp meter.** This is the game's personality. Make the arrival feel real: 0.7 s typing dots (done), ping, a tiny phone vibration (CSS shake on the panel). Grow the message pool to 15+ and make strike 2 escalate in tone. Add a "Pinky is typing…" header tease during the last 3 s of any level (fake-out, no strike).
2. **Sound.** Everything is procedural in `audio.js`. Tune volumes so nothing clips. Add per-level ambience hooks: a distant train (chawl), a cooler hum (Delhi), waves (Goa), frogs (Kerala), started on `levelStart` and stopped on `delivered`/`spotted`.
3. **Copy.** Every result reason should make a judge smile. Review all of `screens.js` and the `reason` strings in the levels; propose better ones to their owners.
4. **Tuning after M1.** Play each level 10 times, note the first-attempt win rate, adjust the numbers in `TUNING.<level>`. Target: a run is winnable but a clean run is rare.
5. **QA.** `node dev/smoke.mjs 8000` on every merge. Try Chrome, Firefox, Safari, a phone. The console must stay empty.
6. **Demo.** 90 seconds: title → gag → chawl (win) → Delhi (lose on purpose: show the WhatsApp) → Goa (win) → Kerala (win) → win screen. Rehearse it twice. Regenerate the README screenshots with `node dev/shots.mjs 8000`.
