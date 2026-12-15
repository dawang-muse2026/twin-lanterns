# Twin Lanterns

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/dawang-muse2026/twin-lanterns/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/dawang-muse2026/twin-lanterns/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Twin Lanterns is an original spot-the-difference game: five hand-painted canvas scenes (a lantern market, a harbor at dawn, a tea garden pond, a snow observatory village and a coral kingdom), each shown as two near-identical pictures side by side. Click a difference in either picture — or move the lantern cursor with the arrow keys and press Enter — before the timer burns down. Found differences are ringed with a check badge, a big counter tracks how many remain, hints glow around one unfound difference, wrong clicks cost 5 seconds, and streaks, stars and synthesized sound carry you through all five scenes. It plays offline in a desktop browser from its own files: no build step, no images, no audio files, no network requests.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Hand in / verify the dossier exactly as the grader does:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are real renders of the game itself, taken from its deterministic
screenshot states (`game/index.html?shot=cover`, `?shot=harbor`, `?shot=coral`,
`?shot=title`; see `shots.json`).

## Layout

- `main.ts` — Node 22 hand-in program: copies `game/` and `screenshots/` out and writes `dossier.json`
- `vendor/makefun-game.ts` — the make.fun kit library, unchanged
- `game/index.html` — the page a desktop browser opens
- `game/src/main.js` — game state, HUD, markers, timer, input, overlays, screenshot states
- `game/src/levels.js` — the five scenes and every difference's hit-circle
- `game/src/scenes-*.js` — the original painted scenes
- `game/src/paint.js` — shared painting helpers
- `game/src/audio.js` — synthesized sound effects and ambient plucks
- `screenshots/` — 4 real renders of the game

---

<sub>Entered on [make.fun](https://make.fun/?ref={referral_code}&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
