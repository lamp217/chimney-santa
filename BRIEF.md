# No Chimney, Santa! — Game Brief

**One line:** Santa lands in India, nobody has a chimney, and every house is a different one-screen mini-game about getting the gift in anyway.

**Why it wins the room:** everyone else makes "Santa delivers gifts". This is funny, specific, and relatable to an Indian audience, and four visibly different mechanics make a 4-hour build look ambitious. Each level is tiny, so it's realistic to finish.

### BUILD ORDER & CUT LIST (4h budget)
| Time | Milestone on `main` |
|---|---|
| T+0:20 | Repo on GitHub, skeleton runs, template level cycles win/fail |
| T+1:15 | **M1** all 4 core levels playable in greybox, WhatsApp meter counting |
| T+2:15 | **M2** art pass on all 4 + Santa moods + title/travel/result/win/caught screens |
| T+2:45 | **M3** sound, score, best, landing gag |
| T+3:15 | Stretch levels 5–6 if green; else polish |
| T+3:40 | Feature freeze, tuning + README screenshots |
| T+4:00 | Demo |

Cut order if slipping: landing gag → stretch levels → Santa mood sprites (use one sprite) → sound variety (keep ping + jingle).

### TECHNICAL CONSTRAINTS
- Vanilla ES modules, Canvas 2D, no build, no npm. `python3 -m http.server 8000`.
- Logical 960×540, letterboxed. Pointer-first; Space mirrors the pointer so it's playable on keyboard.
- Each level is one file against the contract in `src/levels/_template.js`, ≤ ~150 lines, all numbers in `TUNING[id]`.
- Procedural audio only (WebAudio); no asset files besides README screenshots.
- `node dev/smoke.mjs 8000` must pass before merging.

### START FLOW
Title (sleigh crossing a skyline with zero chimneys) → DELIVER → **landing gag** (3.4 s: sleigh lands on a terrace, Santa looks for a chimney, finds a Sintex tank: "…where's the chimney?" / "Fine. Jugaad it is.") → travel card for stop 1 → play. Click skips the gag. `?skipintro` skips it for dev.

### THE RUN (`state.mode`)
`title → landing → travel(i) → play(i) → result(i) → travel(i+1) … → win | caught`

| Mode | What's on screen | Santa's mood |
|---|---|---|
| `title` | Logo, sleigh over a chimney-less skyline, DELIVER | confident |
| `landing` | The gag above | confused |
| `travel` | Dusk/dawn sky, sleigh crosses; DOM card: STOP n/4, city, home type, one-line hint | determined |
| `play` | The mini-game, 10–12 s WarioWare timer top-centre | per level |
| `result` | 1.7 s card: **DELIVERED! +points** or **SPOTTED!** + the reason + the WhatsApp line | triumphant / busted |
| `win` | Santa on a water tank with chai; score, best | relaxed |
| `caught` | The RWA group screenshot: the three messages + "Who is this red man? Calling police. 🚓" | busted |

### THE WHATSAPP FAIL METER (global; the health bar is the joke)
Every fail posts one message to **Sunshine Residency RWA 🏠** in the top-right corner: typing dots, then the message, then a ping. The panel stays collapsed to its header until a message arrives, unfolds for 4 s, folds back. Three messages = `caught`. Strike 3 is always *Secretary Mr. Iyer: "Who is this red man? Calling police. 🚓"* The pool (in `screens.js`): *"Red colour uncle on terrace??"*, *"Someone's dog is barking since 2 min, pls check"*, *"Is Amazon delivering at 2am now?"*, *"Watchman sleeping again 🙄"*, *"Who left the gate open. WHO."*, *"Saw a reindeer. Not joking."*, *"Pls do not feed stray Santas"*, *"Anyone else hear bells? Just me?"*

### SCORING
Delivered `100 + 10 × ⌈seconds left⌉`. Clean run (0 strikes, all delivered) `+500`. Best in `localStorage['ncs.best']`. No score for a skipped stub.

### THE LEVELS
**Core** ships. **Stretch** has a stub file (click to skip) and is next if time remains. **Backlog** is specced so the team can swap one in if a core level isn't working.

| # | Tier | City / home | Situation | Mechanic | Input | Win | Fail |
|---|---|---|---|---|---|---|---|
| 1 | Core | **Mumbai chawl** | Family's grocery bucket-on-a-rope dangles from the 2nd floor | Lower the gift on a rope; lowering sets it swinging; letting go lets it settle. Needs 0.5 s settled in the kid's window | Hold = lower, release = settle, W/↑ = raise | Settled in the kid's window | Swings into the lungi; drifts into aunty's window; hits the chai stall; timer |
| 2 | Core | **Delhi society** | Watchman dozing in his booth in a cycle | Red light / green light to the lift. Tell: snore stops → "?" (0.7 s) → eyes open (1.1 s) | Hold = tiptoe | Reach the lift | Moving while he looks (0.12 s grace) |
| 3 | Core | **Goa villa** | Locked gate, dog asleep in the yard | Pull-back toss with a dotted preview arc | Drag back, release | Lands on the porch mat | Hits the gate (CLANG); lands within 55 px of the dog; harmless misses just reset |
| 4 | Core | **Kerala backwater** | House only reachable by water | Steer a coconut-shell boat across; sine current drifts you; hyacinth clumps | Hold above/below the boat (or ↑/↓) | Reach the ghat steps | 3 clump hits → sinks |
| 5 | Stretch | **Bengaluru, clothesline** | A line of drying sarees between two balconies, pigeons sitting on it | Zipline: one drag sets the angle; tap to hop the gift over pigeons | Drag, then tap | Reaches the far balcony | Pigeon → gift in the drain |
| 6 | Stretch | **Jaipur haveli** | Only opening is a 1st-floor jharokha | Angry-Birds aim from a camel's back | Drag for angle + power | Through the jharokha | Hits the lattice; camel wanders after 2 misses |
| 7 | Stretch | **Chennai, 40 °C** | Power cut; lift dead; Santa in wool | Stair climb with a heat meter; alternate taps climb, holding rests in shade | Alternate taps, hold to rest | 11th floor | Heat meter full → faints |
| 8 | Stretch | **Kolkata flat** | Tiny letterbox grille | Rotate/squeeze a wrapped gift through the bars | Scroll/keys rotate, drag pushes | Through | Tears the wrapping 3× |
| 9 | Backlog | **Shimla cottage** | Monkeys on the roof, sack open | Bait monkeys with bananas | Tap to throw at nearest | Sack survives 10 s | 3 gifts stolen |
| 10 | Backlog | **Pune, courier disguise** | Santa in an Amazon jacket; kid awake, parents asleep | OTP memory: kid whispers 4 digits, type them | Digits | Correct OTP | Wrong twice / parent wakes |
| 11 | Backlog | **Lucknow, aunty on balcony** | Nosy neighbour on her phone | #2 variant: "scroll / look up" tell | Hold | Past her balcony | Seen |
| 12 | Backlog | **Hyderabad, pooja room** | Wet marble, chappals off | Rhythm tiptoe: tap on the beat | Rhythm | Cross the hall | 3 squeaks |
| 13 | Backlog | **Mumbai, dabbawala** | Gift handed into the dabbawala system | Route by colour code across 3 stations | Tap matching dabba | Right house | Wrong code twice |
| 14 | Backlog | **Any city, 5 AM** | Milkman and paperboy on their rounds | Two patrols, timing race | Hold | Out of the lane | Spotted |
| 15 | Backlog | **Bengaluru traffic** (between-level bonus) | Reindeer stuck; take an auto | Lane-switch runner | Left/right | Next city | 3 potholes |
| 16 | Backlog | **Ahmedabad, kite season** | Rooftop route crossed by manja | Duck/jump rooftop run | Tap jump, hold duck | Far terrace | Manja ×2 |

Why these four are core: four different input models (release-timing, hold-stealth, drag-aim, hold-steer), no shared code, four instantly recognisable home types.

### VISUAL STYLE: "FLAT PAPER CUT-OUT, NIGHT PALETTE"
- Night/dusk/dawn gradients from `TUNING.look`. Flat shapes, no outlines, warm window glow (`#ffd98a`) against deep indigo.
- Santa is drawn by `draw.santa(x, y, mood, scale, flip)`; moods: `confident confused straining tiptoe busted relaxed sweating`. One function, every level.
- Skylines always carry **water tanks and dish antennas** on the roofs. Never a chimney. That's the visual joke; keep it in every scene.
- Pixel font (Press Start 2P) for game text; system font for anything WhatsApp.

### SOUND (procedural, `audio.js`)
`tick` (last 3 s) · `whoosh` (level start / throw) · `jingle` (delivered) · `thud` + `ping` (spotted + WhatsApp) · `chord` (win) · `siren` (caught) · level sounds: `creak`, `snore`, `step`, `clang`, `bark`, `splash`, `paddle`. Levels request with `emit('sfx', {name})`.

### COPY RULES
Short, dry, Indian-English. Reasons on the result card are one sentence and name the thing that got you (*"Tangled in Sharma-ji's lungi."*). WhatsApp messages sound like a real RWA group. Nothing mean about anyone's home.

### STRICT IMPLEMENTATION RULES
1. Levels never read or write `state`. They return `'win' | 'fail' | 'skip' | null` and set `reason`.
2. All numbers in `TUNING`. Level geometry in the level's block.
3. Keep win zones out of the HUD band (top 60 px) and the top-right panel area (280 px wide).
4. Never merge anything that throws. `dev/smoke.mjs` must pass.
5. One level per file, one owner per file.
