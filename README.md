[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![Rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/abet-muse/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![Reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/abet-muse/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

# Ember Vault: Cards of the Deep Delve

An original roguelike deckbuilder in plain HTML, CSS and JavaScript ES modules — no libraries, no build step, no network requests. You are a lantern-bearing delver descending into the Ember Vault: fight telegraphed enemies, build your deck card by card, choose your path across a branching room map, and bring down the Vault Warden.

## What is in the game

- **Full run loop** — branching map (3 acts of Battle / Elite / Rest-Shop / Treasure rooms) converging on a final BOSS, card rewards after every fight, victory and defeat screens with full run stats, restart with a new seed.
- **Readable combat** — draw 5 cards a turn, a big ⚡ ENERGY 3/3 counter, Deck and Discard piles, HP bars, Block, damage floaters, and the enemy's next move always telegraphed as an intent badge (⚔ Attack 12, 🛡 Defend, ☠ Debuff, 💪 Buff).
- **Three synergy archetypes across 22 original cards** — Block/Fortify counter-attacks (Shield Riposte deals damage equal to your Block), DoT stacking (Burn/Poison counters shown on the enemy; Wildfire Surge cashes in every Burn stack), and a 0-cost Draw combo engine (Lantern Sidestep and friends).
- **Seven original enemies** with rotating intent patterns, including two elites and the 96-HP Vault Warden.
- **Synth sound effects** via WebAudio — no audio files.

## How to play

| Input | Action |
| --- | --- |
| Mouse click | Choose a room, play a card, pick a reward |
| 1–5 | Play the card in that hand slot |
| Space | End turn |
| 🔄 New Delve | Restart with a fresh seed after victory or defeat |

## How to run

Serve `game/` with any static server (for example `node serve.ts` from the repo root, then open http://localhost:8080) — or just open the hosted version. Deterministic screenshot states for review: `?shot=combat`, `?shot=map`, `?shot=reward`, `?shot=victory` (fixed seed 20261212).

## Layout

- `main.ts` — make.fun program/v1 entry: copies `game/` + `screenshots/` to the output and builds `dossier.json` (byte-identical across runs).
- `game/index.html` — the game page and all styling.
- `game/src/` — `cards.js` (22 cards), `enemies.js` (intents), `map.js` (branching rooms), `combat.js` (turn loop), `run.js` (run flow/rewards), `render.js` (DOM rendering), `state.js` (seeded RNG), `audio.js` (WebAudio SFX), `main.js` (boot/input/screenshot states).
- `screenshots/` — 1-cover (mid-combat), 2-map, 3-reward, 4-victory, all real renders of this code.
