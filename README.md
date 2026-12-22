# GLASSHOUSE KEY

[![make.fun competition](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/competitions/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/sichyo03/makefun-escape-room-20261221/rank.svg)](https://make.fun/competitions/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/sichyo03/makefun-escape-room-20261221/reward.svg)](https://make.fun/competitions/best-escape-room-game-20261221-1600)

**Every pane you open to let light in lets the cold in too — the plants you
must keep alive are the locks.**

Frost arrives at dawn. You and Mina, the child gardener, are locked inside a
glasshouse of **2,400 panes** with **12 seedlings** that must see first light.
Escape through **3 rooms** and **3 chained locks** before the frost clock runs
out — but the only way to see, dig, read and grow is to open panes, and every
open pane spends the one resource that keeps everything alive: **warmth**.

## The escape, in numbers

- **3 rooms** — Potting Room → Fern Gallery → Dawn Vault
- **3 locks** — brass padlock (copper key in dark soil) → rusted iron lock
  (iron key inside the fern bloom, oil before key) → dawn door (no key was
  cut for it; you grow a glass key)
- **48 hotspots** (16 per room), **14 items**, **9 clues** hidden in plain sight
- **1 linked resource** — warmth starts at 100; opening a pane is +1 light /
  −10 warmth, closing returns only +6, so there is no free loop. Warmth also
  seeps away as the 10:00 frost clock ticks. At 0, the frost wins.
- **The final trade-off, stated in numbers** — the moon-seed needs 2 panes of
  dawn light to grow the glass key, but the seedling only lives while warmth
  stays at 35 or more.
- **Persistent consequence** — the 12 seedlings ride through every room; how
  cold it ever got (your lowest warmth) decides how many are alive when the
  dawn door opens. The win screen reports seedlings, warmth left, panes
  opened, clues found and time.

## Puzzles that chain

1. Trowel from the table → open a pane so light reaches the soil → dig the
   **copper key** (Lock 1).
2. Chalkboard: "The vault wakes when the clock does." Clock stopped at
   **5:14** → keypad code `0514` → moon-seeds + warmth flask (+25).
3. Shed key → cupboard → **shears** (you will need them one room later).
4. Pipe chart: "Ferns drink at pressure **60** exactly" → valve dial → fern
   blooms → cut the **iron key** free with the shears (Lock 2, after oiling
   the rust).
5. Mural behind frost (open a pane to read it): 2 light, warmth 35+ → plant
   the moon-seeds, spend warmth on dawn panes, **grow the glass key**,
   escape through Lock 3.

A hint appears only once the room has stalled (45 seconds without progress),
and points at the next link in the chain, never the whole solution.

## Controls

- **Mouse / touch**: click anything in the room; click inventory items to use
  them; Room ◀ ▶ moves between unlocked rooms.
- **Keyboard**: digits type on the keypad, ←/→ change room, Esc closes panels,
  Tab + Enter reaches every hotspot.
- Sound is generated in the browser (WebAudio); no files, no network.

## Run it

Static files, no build step: serve `game/` with any static server, or

```sh
node serve.ts        # http://localhost:8080
```

Screenshots are real renders of the game (`?shot=cover|dial|choice|win`
sets up each mid-chain state). `?autotest=1` plays the whole escape with
scripted clicks and reports PASS/FAIL in the page title.

## Layout

- `game/index.html` — stage, HUD, inventory strip, keypad/dial/choice panels
- `game/src/rooms.js` — the glasshouse as data: rooms, 48 hotspots, items, clues
- `game/src/state.js` — warmth, inventory, locks, panes, seedling consequence
- `game/src/scene.js` — one illustrated SVG room per frame
- `game/src/puzzles.js` — keypad, valve dial, chained locks, final trade-off
- `game/src/main.js` — clicks, HUD, timer, sound, screenshot states, autotest
- `main.ts` — hands the entry in: copies `game/` + `screenshots/`, writes
  `dossier.json` via the kit's `vendor/makefun-game.ts`

MIT licensed. Built for the make.fun best escape room game bounty —
more at [make.fun](https://make.fun).
