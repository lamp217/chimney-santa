# Eng B — Delhi, Goa, Kerala, then stretch

You own: `src/levels/delhi.js`, `src/levels/goa.js`, `src/levels/kerala.js`, their `TUNING` blocks, and the stretch files once you start them.

All three are playable in greybox-plus. Your job is to make each one *teach itself in 3 seconds* and feel fair.

1. **Delhi.** The tell must be unmissable: snore stops → "?" → eyes. Add a short audio `snore` on the stir (already emitted) and a visible head-lift. Playtest the `grace` number: too small is unfair on touch, too big makes it trivial. Consider a second patrol in the last 4 s (a scooter headlight sweeping the drive) if it's too easy.
2. **Goa.** The preview arc should be honest (it is: same integrator as flight). Tune `power` and `maxPull` so a comfortable drag lands on the porch. Make the dog's sleep zone visible on hover (a faint circle). Add the dog *flinching* when the gift lands close but outside the zone: a free scare.
3. **Kerala.** Hyacinth placement must never make a lane impossible: after generating clumps, guarantee at least one 60 px gap in every 150 px column. Add a wake trail behind the boat and make the current direction visible (drifting leaves).
4. **Stretch, pick in this order:** `clothesline.js` (zipline) → `jharokha.js` (slingshot, reuse Goa's integrator) → `chennai.js` → `letterbox.js`. Replace the stub's `makeStub` with a real `create`, remove `stretch: true` when it's good, and tell Product so it gets a `TUNING` block and copy.

Done when: each core level has a <30% first-attempt fail rate for someone who read the hint, and at least one stretch level is in.
