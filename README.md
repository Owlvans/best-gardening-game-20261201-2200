# Emberleaf Garden

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/owlvans/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/owlvans/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

A complete gardening game for the [make.fun best-gardening-game-20261201-2200](https://make.fun/c/best-gardening-game-20261201-2200) bounty: tend twelve beds through four seasons and twenty-eight days. Five original crops ripen on different schedules, water and soil carry between days, and star-season crops pay double — plant for the season, not just today.

## Play

Serve `game/` with any static server (`node serve.ts`, then open http://localhost:8080) and play in a desktop browser. No network requests, no build step.

- Click a seed packet, then a bed, to plant. Click the watering can, then a bed, to water.
- Click a ripe crop to harvest it. Compost feeds worn-out soil on an empty bed.
- End Day to turn the season. Rain waters every bed for free; thirsty soil stops growth.
- Keys: `1–5` seeds · `W` water · `C` compost · `B` buy selected seed · `E` end day · `M` mute.

## Files

- `game/index.html` — the page; `game/src/main.js` — boot and loop
- `game/src/config.js` — the one palette, seasons, tuning
- `game/src/crops.js` — the five crops and their growth schedules
- `game/src/state.js` — game state and the day-turn rules
- `game/src/plants.js` — how every crop looks at every growth stage
- `game/src/render.js` — all canvas drawing: garden, calendar, inventory
- `game/src/input.js` — mouse and keyboard
- `game/src/audio.js` — synthesised sounds, no audio files
- `game/src/shots.js` — deterministic screenshot states (`?shot=cover|start|growth|harvest`)
- `main.ts` — writes `/output` (game, screenshots, dossier) for the grader

Built as an entry for make.fun. MIT licensed.
