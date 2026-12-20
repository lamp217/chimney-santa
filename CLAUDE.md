# No Chimney, Santa! — team rules for Claude

We are up to 4 people building this in ~4 hours. `BRIEF.md` is the spec. Your person's task file is in `tasks/`.

## Run it
```
python3 -m http.server 8000
```
Open http://localhost:8000. No build step, no npm. ES modules load straight from `src/`.
`?level=<id>` jumps to one level. `?all=1` includes stretch stubs. `?seed=42` fixes the RNG. `?skipintro` skips the landing gag.
`node dev/smoke.mjs 8000` runs the headless check (needs Google Chrome at /usr/bin/google-chrome). Run it before you merge.

## Folder structure
```
index.html              page shell: canvas + #hud + #ui, loads src/main.js
assets/                 screenshots for the README (dev/shots.mjs regenerates them)
dev/smoke.mjs           headless playthrough; dev/shots.mjs screenshots
src/
  main.js               boot, main loop, the run state machine (title → landing → travel → play → result → … → win | caught)
  state.js              the one game state + event bus (the contract)
  tuning.js             every number: run rules, one block per level, audio, look
  input.js              pointer + keyboard → intent in logical 960×540 pixels
  rng.js                Mulberry32, ?seed=
  draw.js               shared canvas helpers: santa(), gift(), sleigh(), building(), text(), bubble()…
  scenes.js             non-interactive scenes: title backdrop, landing gag, travel flight, win, caught
  audio.js              procedural WebAudio SFX; SFX table by name
  levels/
    index.js            run order
    _template.js        the level contract: copy this to start a level
    _stub.js            placeholder for unbuilt stretch levels
    chawl.js delhi.js goa.js kerala.js            core
    clothesline.js jharokha.js chennai.js letterbox.js   stretch stubs
  ui/
    hud.js              timer, level label, gifts, strikes, the WhatsApp panel
    screens.js          title, travel card, result card, win, caught; all copy; the WhatsApp message pool
    hud.css
```

## Ownership (avoid merge conflicts)
Only edit files your owner owns. If you need a change in someone else's file, tell your human; they ask the owner.

| Owner | Files |
|---|---|
| Eng A, harness | `src/main.js`, `src/state.js`, `src/input.js`, `src/rng.js`, `src/levels/index.js`, `src/levels/_template.js`, `src/levels/chawl.js` |
| Eng B, levels | `src/levels/delhi.js`, `src/levels/goa.js`, `src/levels/kerala.js`, then stretch levels |
| Designer, look | `src/draw.js`, `src/scenes.js`, `src/ui/hud.css`, and the `draw()` of any level after its owner says it's greyboxed |
| Product, sound, copy & QA | `src/audio.js`, `src/ui/hud.js`, `src/ui/screens.js`, `dev/*`, `README.md`, `BRIEF.md`, `tasks/*` |

`src/tuning.js` is shared: each owner edits only their own blocks (`run` is Eng A; each level block belongs to that level's owner; `audio` Product; `look` Designer). Never reformat the whole file.

## Contracts (do not change without telling the team)
1. **A level is `{ meta, create }`.** `create({ w, h, rng, tuning })` returns `{ update(dt, input), draw(g), reason }`. `update` returns `'win' | 'fail' | 'skip' | null`. Set `reason` before returning `'fail'`; it's shown on the result card. See `src/levels/_template.js`.
2. **Levels are sealed.** A level never imports `state.js` except to `emit('sfx', {name})`. It knows nothing about score, timer, strikes, HUD or other levels. `main.js` owns the timer: timer out is a fail.
3. **Events, not calls.** `main.js` emits the moments listed in `src/state.js`; audio, HUD and screens listen with `on(name, fn)`.
4. **Input is intent.** `input.x/y` in logical pixels, `down / pressed / released`, `keys / tapped`, plus `held()` and `justPressed()` helpers. Space mirrors the pointer button so everything works on keyboard. Levels never add DOM listeners.
5. **Logical 960×540.** Draw in those pixels; `draw.js` handles DPR and the CSS letterboxes. HUD occupies the top 60px and the WhatsApp panel the top-right 280×(up to 60%) when it unfolds: keep win zones out of there.
6. **Numbers live in `TUNING`.** No magic numbers in logic. Geometry of a level is in its block so Product can tune it.
7. **The three-strike rule is sacred.** Every fail posts one WhatsApp message. The third is always Mr. Iyer calling the police.

## Git
- Branch from `main`: `git checkout -b <yourname>/<task>`. Small commits. Merge to `main` often (at least every 30 min).
- Pull `main` before you start a new task.
- Never commit something that throws in the console. `node dev/smoke.mjs 8000` must pass. The game must always load.
