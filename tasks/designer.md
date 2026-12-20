# Designer — look

You own: `src/draw.js`, `src/scenes.js`, `src/ui/hud.css`, `TUNING.look`, and each level's `draw()` once its owner says it's greyboxed.

The game is already in a flat paper cut-out style with a working `santa()` and `gift()`. Make it charming.

1. **Santa.** Give the moods character: `confused` scratches the hat, `straining` leans, `tiptoe` is on his toes with a finger to his lips, `busted` sweats and has saucer eyes, `relaxed` holds the chai. Same proportions, same function signature.
2. **Reindeer + sleigh.** The reindeer are brown blobs. Two frames of leg animation driven by `t`; a bell on the harness; red nose on the front one.
3. **Backdrops.** One recognisable detail per level: chawl (a Ganpati poster, a cycle, tangled wires), Delhi (a "Visitors must sign register" board, a Scorpio), Goa (Portuguese tiles on the porch, a fish-shaped weathervane), Kerala (a lamp at the ghat, a houseboat silhouette). Keep every roof with a tank or dish. Never a chimney.
4. **Screens.** `hud.css`: the title should feel like a poster. Travel card: a stamp-style city badge. Caught: the WhatsApp screenshot should look exactly like a phone screenshot, with the status bar.
5. **Win scene.** Dawn breaking over the colony, crows, the sleigh parked beside the tank.

Rules: no new fonts, no image assets, every colour via `TUNING.look`. If a level's draw gets long, add helpers to `draw.js`, not to the level.
