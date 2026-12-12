# Tidebound Relics

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/ksjdm9kvp4-dev/tidebound-relics/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/ksjdm9kvp4-dev/tidebound-relics/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder in the browser. You are the last Keeper of a drowned
lighthouse-tower: climb nine floors of branching rooms, draft a deck from
what the tide leaves behind, collect relics, and silence the Drowned Bell
at the top — or the tide takes another Keeper.

## How to play

- **Map** — pick your route: battles, elites (relic + richer draft), lantern
  rests (heal or upgrade a card), strange-tide events, a driftwood trader
  (buy cards/relics, remove cards), relic chests, then the boss.
- **Combat** — 3 Energy a turn, draw 5. Click a card, then a target (or keys
  1–9; **E** ends the turn, **M** mutes). Every enemy shows its exact intent
  before it acts: damage, block, buff or debuff.
- **Build** — draft 1 of 3 cards after every fight (or skip to stay lean).
  27 cards across common/uncommon/rare, all upgradeable, plus 8 relics.
- **Statuses that combo** — Brine ticks every turn, Exposed amplifies damage
  taken by 50%, Sapped weakens attacks, Fury adds damage to every hit.

Runs are seeded: add `?seed=N` to replay the same tower. The game is static
files with no network requests and no image or audio assets — every creature
is inline SVG, every sound a WebAudio synth blip.

## Run it

Serve `game/` with any static server and open `index.html`:

```sh
cd game && python3 -m http.server 8080
# then open http://localhost:8080
```

`main.ts` (Node 22, standard library only) is the make.fun entry point: it
copies `game/` and `screenshots/` to the output directory and writes
`dossier.json` with the vendored library in `vendor/makefun-game.ts`.

## Source layout

- `game/src/cards.js` — the 27-card pool, relics, generated card text
- `game/src/enemies.js` — 9 drowned enemies, move patterns, intents
- `game/src/combat.js` — turns, energy, statuses, enemy resolution
- `game/src/map.js` — the branching 9-floor tower map
- `game/src/render.js` — every screen: cards, creatures, map, panels
- `game/src/main.js` — run state machine, input, draft/shop/event flow
- `game/src/audio.js` — WebAudio synth sound effects
- `game/src/rng.js` — seeded randomness

MIT licensed — see `LICENSE`.
