# Sunnybrook Garden — a gardening game

[![make.fun bounty](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/mlakumlakucom-max/gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/mlakumlakucom-max/gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

**Sunnybrook Garden** is a complete gardening game that runs offline in a
desktop browser from static files. You are the gardener of Sunnybrook, a
little plot of 24 beds. Plant seeds, water them, watch them grow through
four seasons, and harvest them for coins — crops pay double in their
favourite season, so what you plant and when is the whole game.

## How to play

Open `game/index.html` in desktop Chrome (or serve `game/` with any static
server — `node serve.ts` does it on http://localhost:8080). No build step,
no network requests, no assets to download — all art is drawn on canvas and
all sounds are synthesized live with WebAudio.

| Control | Action |
| --- | --- |
| WASD / arrows | Walk the gardener |
| Mouse click on a bed | Plant the selected seed / water / harvest when ready |
| Mouse click on a seed | Buy one seed of that crop (and select it) |
| 1–6 | Pick a seed |
| E / Space | Work the bed nearest the gardener |
| N | End the day |
| M | Mute |

## The gardening loop

- **Six crops, six schedules:** radish (1 day), lettuce and sunflower
  (2 days), tomato (3 days), strawberry (4 days), pumpkin (5 days).
  Quick crops pay fast; slow crops pay big.
- **Water carries the day:** a crop grows only on days its bed was
  watered. Two dry days in a row and it wilts — click it to clear the bed.
- **Rain is free water:** a rainy morning waters every bed overnight.
- **Four seasons, one year:** Spring, Summer, Autumn, Winter, 7 days
  each. A crop pays double in its favourite season, and winter slows
  every crop except the hardy sunflower.
- **Goal:** earn 300 coins before Winter ends. The year-end screen shows
  coins earned, crops harvested, seeds planted, beds watered and crops
  wilted, with your best year remembered in the browser.

## Layout

- `game/index.html` — the page; `game/src/` — one file per job:
  `config.js` (tuning, crops, seasons), `world.js` (beds, growth, days,
  coins), `render.js` (canvas art, HUD, season calendar, inventory),
  `input.js`, `audio.js` (synthesized sounds and birdsong), `shots.js`
  (`?shot=cover|plant|harvest|autumn` scenes), `random.js` (seeded RNG),
  `main.js` (the game loop).
- `screenshots/` — real renders of the game's own code.
- `main.ts` — the make.fun hand-in program (Node 22): copies `game/` and
  `screenshots/` to `/output` and writes `dossier.json`.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

## Screenshots

The cover shows a thriving late-spring garden — every bed planted, crops
at all stages, the gardener mid-water with her can tipped. The rest show
the first seeds going in on day 1, a late-summer harvest with a full
basket, and autumn pumpkin season with a wilted bed from a dry spell.

Grow something — and if you like building things like this, try
[make.fun](https://make.fun/r/zsb51cn8).
