# NOON SHADOWS — turn the sun dial and the room shadows become the keys: line them up to read each lock code · 1 room, 3 locks, 12 chained clues, 9 tools, 4 hours of light

[![make.fun competition](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/Rahullpc/best-escape-room-game-20261221/rank.svg)](https://make.fun)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/Rahullpc/best-escape-room-game-20261221/reward.svg)](https://make.fun)

A one-room escape game in a botanist's glasshouse, built for
[make.fun](https://make.fun) — bounty page:
https://make.fun/bounty/best-escape-room-game-20261221-1600

You are locked in at 9:00. The door has **three locks** and the room
keeps its keys in its shadows. Turn the great brass **sun dial** and
every shadow in the room swings and lengthens: at 10:00 the watering
can's shadow points at the first keypad digit on the tiles, at 11:00
the ladder and the brass globe throw the second and third, at noon
the wall-clock hand writes the fourth. The keypad only trusts a code
whose hours you have actually read — guessing is refused in-world.
At 11:00 a prism splits the light across the door (the symbol dial's
order), and a copper coin, a ball of twine and a floor vent hide the
small key for the chain.

## The scale, all of it real in the data and rules

- **1 room** in a single frame — glasshouse, sun dial, door, inventory.
- **3 locks**: 4-digit brass keypad, 3-symbol leaf/flower/fruit dial,
  chain with a small brass key.
- **12 chained clues**, each opening the next, recorded in a journal.
- **9 tools**: pruning shears, watering can, oil can, glass prism,
  magnifier, copper coin, ball of twine, seed packet, glass cutter.
- **4 hours of light** (9, 10, 11, 12) and **6 shadow alignments**
  computed from object position and hour angle.
- **48 named hotspots**, every one answering a click.
- **3 modes**: Story (hints only after 90 quiet seconds), Timed Noon
  (15 real minutes), Hard Shadows (no hotspot glow, slow hints).
- **2 endings**: out before noon with all three locks answered, or
  the dusk roof through the cracked pane at a lower score.
- **Seeded variants**: the keypad code and symbol order derive from
  the seed (`?seed=`), so one playthrough cannot be memorised.

## Play

Static files, offline, keyboard + mouse, no network requests, no
libraries, procedural WebAudio (brass, water, shears, chain).

```sh
node serve.ts        # then open http://localhost:8080
```

Mouse clicks hotspots and inventory; Tab/arrows cycle the 48
hotspots, Enter uses one, 1–9 pick a tool, H asks a hint, J opens
the clue journal, Esc closes overlays.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22) copies `game/` and `screenshots/` to `/output`
and writes `dossier.json` via `buildDossier` from
`vendor/makefun-game.ts` (kit copy, unchanged). Source is split by
job: `game/js/data.js` (tools, clues, hotspots), `logic.js` (pure
rules, headless-testable), `render.js` (the one room), `main.js`
(input and overlays), `audio.js` (procedural sound).

MIT licensed — see `LICENSE`.
