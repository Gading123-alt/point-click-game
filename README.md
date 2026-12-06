# point-click-game

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Gading123-alt/point-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Gading123-alt/point-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**Lanternlight — The Keeper's Last Night.** A point-and-click adventure: Mira,
apprentice keeper of Gull Rock lighthouse, must light the great lamp before the
storm night. Talk to Old Tomas (he remembers everything you do), find the oil
can, fetch the brass key from the lighthouse door, unlock the drawer for the
flint, then climb up and light the lamp. Three hand-painted scenes, a walking
heroine, an inventory strip, and a cat named Soot.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — no build step, no network requests, all art
and sound are made in code.

## Screenshots

- `screenshots/` — four real renders of the game (1280×720 JPEG), staged by `shots.json`:
  - `1-cover.jpg` — the cottage: Tomas, the oil can, the key, dialogue and inventory.
  - `2-cliff.jpg` — the cliff path and the lighthouse at dusk.
  - `3-lamp.jpg` — the lamp room, oiled and ready for the flint.
  - `4-win.jpg` — the light is lit.
- `shots.json` — the screenshot scenes and the seed they were taken with.

## How it is built

- `game/index.html` — the page: one canvas, one module script.
- `game/src/main.js` — boot and the one loop (fixed 1/60 s steps).
- `game/src/world.js` — the three scenes, their hotspots, and the puzzle chain.
- `game/src/art.js` — every picture, painted in code: cottage, cliff, lamp room, Mira, Tomas, Soot.
- `game/src/render.js` — scene painting, hotspot glow and labels, dialogue bar, inventory strip, title and win screens.
- `game/src/dialogue.js` — the dialogue bar and its typewriter.
- `game/src/inventory.js` — the inventory strip and item selection.
- `game/src/input.js` — mouse hover and clicks, view coordinates.
- `game/src/audio.js` — procedural WebAudio blips; no audio files.
- `game/src/random.js` — a deterministic RNG for stars and gulls.
- `game/src/shots.js` — the staged screenshot scenes behind `?shot=`.
- `main.ts` — hands `game/` and `screenshots/` in and writes `dossier.json`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=mobil-oleng-probolinggo&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
