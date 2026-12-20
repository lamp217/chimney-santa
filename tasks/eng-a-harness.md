# Eng A — harness & chawl

You own: `src/main.js`, `src/state.js`, `src/input.js`, `src/rng.js`, `src/levels/index.js`, `src/levels/_template.js`, `src/levels/chawl.js`, `TUNING.run`, `TUNING.chawl`.

The skeleton already runs end to end. Your job is to keep it solid and make chawl great.

1. **Verify the run loop.** `node dev/smoke.mjs 8000` passes. Read `main.js` top to bottom and make sure you can explain every mode transition. Fix anything surprising.
2. **Chawl feel pass.** Play it 20 times. Targets: a first-timer wins on attempt 2–3; the release window is readable (the rope's swing visibly settles). Tune `swingGrow`, `swingDamp`, `lowerSpeed`, `holdToWin` in `TUNING.chawl`. Add a subtle "settled" cue (gift stops wobbling → tiny sparkle) so the player knows to wait.
3. **Touch.** On a phone, hold = lower must feel instant. Check `input.js` pointer events on an actual device or DevTools device mode. No double-firing with Space.
4. **Pause on blur.** When the tab loses focus during `play`, freeze the timer and show a "paused" card; resume on click. (Needs a `paused` sub-flag, not a new mode: `state.mode` stays `play`.)
5. **Stretch:** between-level bonus runner (BRIEF #15) as a level with `meta.bonus = true` that never strikes.

Done when: smoke passes, chawl is fun, a phone can play it.
