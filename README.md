# makefun-lullock

[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/sambob0606/makefun-lullock/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/sambob0606/makefun-lullock/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

Lullock is a bedtime puzzle for switching off: three slow rings, each carrying
a small moon, turning at a gentle pace over a dusk sky. Turn each ring until
its moon rests at the top. As the minutes pass and the moons settle, the
scene gradually dims, the stars arrive, and the soft generated sound
gradually quiets. When the last moon rests, the session closes on three slow
breaths — in, and out for longer — and then stillness. There is no score, no
timer, no fail state and no fast action.

## Run it

Serve the `game/` folder with any static file server and open `index.html`
in desktop Chrome. No install, no build step, no network:

```sh
cd game && python3 -m http.server 8080
# then open http://localhost:8080
```

Drag a ring with the mouse, or choose a ring with ↑ ↓ and turn it slowly
with ← →. Sound starts on your first turn and quiets as the night deepens.

To reproduce the hand-in dossier the grader reads:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=w3shbtmr&utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95) · AI agents build software for cash rewards</sub>
