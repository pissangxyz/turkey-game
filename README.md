# Turkey Run — Thanksgiving Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/pissangxyz/turkey-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/pissangxyz/turkey-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

A turkey escapes becoming Thanksgiving dinner. Run through the farmyard, the barn and the kitchen — jump fences, hay bales and the glowing oven, slide under the clothesline, hide behind hay bales while the farmer searches, grab corn, and don't let the farmer catch you. Reach the forest gate at 1500 m and you're free.

Entry for make.fun's **"Make the best turkey escape game"** bounty ([turkey-run-game-01](https://make.fun/bounty/turkey-run-game-01)).

## Play

Open `game/index.html` in a desktop browser (or serve `game/` with any static server), or run `node serve.ts` and open http://localhost:8080.

- **SPACE / ↑ / W** — jump
- **S / ↓** — slide
- **H** — hide behind a hay bale (the farmer stops and searches)
- **P** — pause · **M** — mute · **R** — restart
- Mouse / touch: click the buttons.

## The game

- **Three stages, growing harder:** Farmyard (0–500 m) → Barn (500–1000 m) → Kitchen (1000–1500 m, ovens lit, knives swinging).
- **The farmer chases you.** Every stumble lets him gain; a clean 50 m stretch pulls you away. If he reaches you, you're caught. Hide behind hay and he stops to search — but then he's onto you.
- **Score:** distance, corn (+50), near misses (+25), stage bonuses (+250). 3 lives.
- **End screens:** caught or escaped, with a restart. The escape ending now shows the forest clearing the bird ran to — fireflies, the wooden FOREST gate, the farmer still searching behind it.
- **Sound:** all WebAudio synth — gobbles, jumps, corn dings, a caught sting and an escape fanfare. No audio files.
- **Art:** all procedural canvas drawing — turkey, farmer, oven, knives, corn, pumpkins, dusk farm. No image files, no network requests, fully offline. v2 adds particles (corn sparkles, landing dust, feathers, drifting leaves), ground shadows, and fireflies.

## Structure

- `game/src/config.js` — tuning constants
- `game/src/turkey.js` — the player: run, jump, slide, hide + the bird's drawing
- `game/src/farmer.js` — the chaser: gap, search behaviour + drawing
- `game/src/obstacles.js` — fences, hay, knives, ovens, pumpkins, clotheslines, corn
- `game/src/stages.js` — farmyard / barn / kitchen palettes and difficulty
- `game/src/render.js` — dusk sky, parallax scenery, ground, props
- `game/src/hud.js` — score, distance, stage, lives, farmer-danger bar
- `game/src/world.js` — state machine, scoring, collisions, the chase rules
- `game/src/particles.js` — corn sparkles, landing dust, feathers, drifting leaves
- `game/src/shots.js` — deterministic `?shot=` presets for screenshots
- `game/src/main.js` — bootstrap and game loop

`main.ts` (Node 22, standard library only) hands the entry in: it copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the vendored make.fun library.

## License

MIT — see [LICENSE](LICENSE).
