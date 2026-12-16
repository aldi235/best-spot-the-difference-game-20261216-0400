# best-spot-the-difference-game-20261216-0400

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/aldi235/best-spot-the-difference-game-20261216-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/aldi235/best-spot-the-difference-game-20261216-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

**Marmalade Harbor: Spot the Difference** — a cozy spot-the-difference game
with eight hand-drawn scenes and 68 differences to find. Every scene is
drawn procedurally on a canvas: no images, no fonts, no network, no
dependencies. Two near-identical pictures sit side by side; click a change
in either one and a green ring marks it on both, under a big
"FOUND X OF Y · Z LEFT" counter.

| # | Scene | Differences | Clock |
|---|-------|-------------|-------|
| 1 | Harbor Dawn | 7 | 2:30 |
| 2 | Greenhouse Morning | 7 | 2:30 |
| 3 | Bakery Window | 8 | 2:45 |
| 4 | Train Platform | 8 | 2:45 |
| 5 | Library Nook | 9 | 3:00 |
| 6 | Mountain Camp | 9 | 3:00 |
| 7 | Aquarium Hall | 10 | 3:15 |
| 8 | Night Market | 10 | 3:15 |

Features: timed and zen modes, three pulsing-ring hints per scene, streak
bonuses, wrong-click penalties (−25 points, −5 seconds timed), stars and
sequential unlocking with a scene gallery, progress saved in
`localStorage`, synthesised WebAudio sounds with mute, and full keyboard
play (arrows move a crosshair, Tab swaps picture, Enter marks, H hints,
P/Esc pauses, M mutes) alongside mouse and touch.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Hand the entry in (copies `game/` and `screenshots/` out and writes the
dossier the judge reads):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
