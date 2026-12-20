# No Chimney, Santa! — team plan

Up to 4 people, ~4 hours. Spec: `../BRIEF.md`. Rules every Claude follows: `../CLAUDE.md`. Solo? Do the task files in the order below, top to bottom.

## How to start (everyone, first 10 minutes)
1. `git checkout main && git pull`
2. `python3 -m http.server 8000`, open http://localhost:8000, press DELIVER. You should see the landing gag, then the Mumbai chawl.
3. Open your task file in your Claude and say: **"Read CLAUDE.md, BRIEF.md and tasks/<your file>. Do task 1."** One task at a time. Merge to `main` after each.

| Person | File | Owns |
|---|---|---|
| Eng A | [eng-a-harness.md](eng-a-harness.md) | Run state machine, input, level contract, chawl. The critical path. |
| Eng B | [eng-b-levels.md](eng-b-levels.md) | Delhi, Goa, Kerala; then stretch levels. |
| Designer | [designer.md](designer.md) | draw.js, scenes, every level's look, CSS. |
| Product | [product.md](product.md) | Sound, screens and copy, WhatsApp meter, tuning, QA, demo. |

## Timeline (T = start)
| Time | Milestone on `main` | Who unblocks it |
|---|---|---|
| T+0:20 | Everyone running the skeleton; task 1 started | — |
| T+1:15 | **M1 greybox:** all 4 core levels win and fail correctly; strikes count; caught/win reachable | Eng A, Eng B |
| T+2:15 | **M2 look:** art pass on 4 levels, Santa moods, all screens | Designer |
| T+2:45 | **M3 feel:** all sounds, score, best, landing gag | Product |
| T+3:15 | Stretch levels if green | Eng B |
| T+3:40 | **Feature freeze.** Tuning, screenshots, bug fixes | Product calls it |
| T+4:00 | Demo | Product |

If a milestone slips 15 minutes, cut from the bottom of the brief's cut list. Product makes the call.

## Integration points
- **Eng A ↔ Eng B:** the level contract in `src/levels/_template.js`. Build a level standalone with `?level=<id>&skipintro`.
- **Eng B ↔ Designer:** a level's `draw()` is the Designer's once the level owner says "greyboxed". Logic stays with the owner.
- **Product ↔ everyone:** fire fake events from the console to test HUD/audio before levels exist: `import('/src/state.js').then(m => m.emit('spotted', {index: 0, strikes: 1, message: {sender: 'Sharma Aunty', text: 'Red colour uncle on terrace??'}}))`.
- **Product ↔ level owners:** after M1, Product tunes the level blocks in `TUNING`. Owners change logic only.
