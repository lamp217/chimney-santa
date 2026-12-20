# No Chimney, Santa! 🎅🇮🇳

Santa lands in India. Nobody has a chimney. Every house is a new problem.

A WarioWare-style run of one-screen mini-games: each stop is a different kind of Indian home, rendered as a low-poly 3D diorama, and Santa has to work out a new way to get the gift inside. Fail and someone posts about you in the society WhatsApp group. Three messages and the police are called.

![title](assets/title.png)

## Play it

**Live:** https://lamp217.github.io/chimney-santa/ · **Source:** https://github.com/lamp217/chimney-santa

Locally:
```
python3 -m http.server 8000
```
Open http://localhost:8000. No build step, no npm, nothing to install. Any static host works (GitHub Pages: serve from the repo root).

Renders with Three.js (vendored, r170). `?r=2d` switches to the original flat canvas renderer: same game, same levels, useful on a weak machine or as a fallback.

| | |
|---|---|
| **Play** | mouse / finger / Space (hold = hold) |
| **Restart** | R |
| **Mute** | M |
| **Jump to a level** | `?level=goa` (ids: `chawl` `delhi` `goa` `kerala`) |
| **Include stretch stubs** | `?all=1` |
| **Fixed run** | `?seed=42` |
| **Skip the landing gag** | `?skipintro` |
| **2D fallback renderer** | `?r=2d` |

## The stops

| | City | Home | How the gift gets in | Input |
|---|---|---|---|---|
| ![](assets/chawl.png) | **Mumbai** | Chawl | The family's grocery bucket trick: lower the gift on a rope and let it settle at the kid's window. Not the aunty's. Not the lungi. | hold / release |
| ![](assets/delhi.png) | **Delhi** | Society flat | Red light, green light. Tiptoe to the lift; freeze when the watchman stirs. He snores, then goes "?", then looks. | hold / freeze |
| ![](assets/goa.png) | **Goa** | Villa, gate, dog | Lob it over the locked gate onto the porch mat. Hit the gate or wake the dog and the whole lane is up. | drag / release |
| ![](assets/kerala.png) | **Kerala** | Backwater house | Float it across on a coconut-shell boat. The current drifts you; the hyacinth sinks you. | hold to steer |

Four stretch levels (Bengaluru clothesline zipline, Jaipur jharokha slingshot, Chennai power-cut stair climb, Kolkata letterbox puzzle) exist as skippable stubs. Twelve more are specced in [BRIEF.md](BRIEF.md).

## The run

| | | |
|---|---|---|
| ![](assets/landing.png) | ![](assets/win.png) | ![](assets/caught.png) |
| Landing: "…where's the chimney?" | Win: chai on the water tank | Caught: the society group has decided |

## Scoring

Delivered = `100 + 10 × seconds left`. Clean run (zero strikes) = `+500`. Best is saved in the browser.

## Team

Four-person, four-hour build. [CLAUDE.md](CLAUDE.md) has the rules, [BRIEF.md](BRIEF.md) the spec, [tasks/](tasks/) the split.
Headless check: `node dev/smoke.mjs 8000` plays every level with autopilots and fails on any console error.
