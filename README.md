# LOWWATER

[![make.fun competition](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/c/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/sichyo03/makefun-escape-room-20261221/rank.svg)](https://make.fun/c/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/sichyo03/makefun-escape-room-20261221/reward.svg)](https://make.fun/c/best-escape-room-game-20261221-1600)

**Every clue you read lets the river in.**

LOWWATER is a one-room escape game: 1 room in a single frame, 3 locks
(a keypad, a brass padlock on a chain, a brass dial), 36 hotspots,
12 items and 8 clues. Reading a clue raises the floodwater in the
room by 2 inches; a hint — offered only once you have stalled —
raises it by 4. At 40 inches the locks drown. Escape before then.

The clues chain: the painting's three numbered boats open the
keypad; a screwdriver from the bookshelf levers the desk drawer for
the brass key that opens the padlock; and the final dial rewards
understanding — the hour the clock drowned, the mark the river
reached, the boat with no lamp.

## Play

Serve `game/` with any static HTTP server and open `index.html` in a
desktop browser. Mouse and keyboard (Tab + Enter, digits on the
keypad, Esc, H for a hint). No network requests; all art is inline
SVG and all sound is synthesised with WebAudio.

## Layout

- `game/index.html` — page shell: HUD, room, message line, inventory
- `game/css/room.css` — layout, overlays, keypad and dial close-ups
- `game/js/state.js` — game state; the floodwater is the one resource
- `game/js/puzzles.js` — 36 hotspots, 12 items, 8 clues, 3 chained locks
- `game/js/render-room.js` — the illustrated room as inline SVG
- `game/js/audio.js` — WebAudio-synthesised drips, clunks and splashes
- `game/js/main.js` — clicks, inventory, close-ups, endings
- `main.ts` — hand-in packager (copies `game/` + `screenshots/`, writes `dossier.json`)
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

Built for the [make.fun best escape room game bounty](https://make.fun/c/best-escape-room-game-20261221-1600).

---

Referral: join make.fun with referral code `sichyo03` — https://make.fun/?ref=sichyo03
