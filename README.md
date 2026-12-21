# THE ROOM RE-KEYS ITSELF: 128 seeded lock-chains

![License: MIT](https://img.shields.io/badge/license-MIT-green)
![Node 22](https://img.shields.io/badge/node-22%2B-brightgreen)
![Offline, no dependencies](https://img.shields.io/badge/offline-no%20dependencies-blue)

**The one-sentence rule:** the same escape room re-keys its whole
lock-and-clue chain from a seed every run — new room, new locks, new codes,
new hiding places — so no walkthrough survives twice, and the final lock is
computed from your first code plus the last clue by the rule on the plaque,
rewarding understanding rather than brute force.

![The re-keyed room: seed wall of 128 chains, one room, inventory, brass keypad](screenshots/1-rekeyed-room-keypad.jpg)

## The 128, proved not claimed

**128 chains = 16 room themes × 8 chain templates.** Every cell of the seed
wall is a real, playable, solvable escape: 3 chained locks per run, drawn
from **12 lock types** (brass/bone keypad, safe/tide dial, word wheels, name
plate, symbol/star ring, hungry keyhole, crank socket, bell/lamp sequence),
and 3 chained clues drawn from **24 clue types** hidden in plain sight
(painting stars, clock hands, book spines, mirror fog, radio morse, candle
drips, aquarium bubbles, phonograph grooves, …) across 8 encodings you must
actually read: counts, bar heights, clock faces, grid positions, mirror
writing, morse, musical notes, and plain sight.

Nothing is decorative: `node test/playtest.mjs` counts 16 × 8 = 128, 24 and
12 from the exact arrays in `game/src/data.js` that the browser plays,
asserts every clue type, lock type, theme and template appears across the
128, and **solves all 128 chains from the visible clue tokens plus the
plaque rule alone** — plus 512 extra re-keyed seeds (512 distinct solution
sets) — to prove every chain is winnable and every re-key is fresh.

![Safe dial and a morse clue in a different room](screenshots/2-safe-dial-morse.jpg)

## How to play

- Click props to examine them. A glint marks what is hidden in plain sight:
  the first clue, and one hidden inventory item.
- Clue 1 answers Lock 1. Opening it coughs up an item and clue 2; Lock 2
  coughs up another item and clue 3. The chain answers itself — an item lock
  wants the item the previous lock (or the room) gave you.
- The **final lock** is never written down: apply the plaque rule (reverse /
  nines-complement / swap halves, then add the last clue; or shift the first
  word's letters) to your first code. Brute force gets a smug click.
- Every lock face works with mouse and keyboard: keypad, rotating dial
  wheels, word wheels, symbol ring, bell sequence, item socket.
- A hint unlocks only once the room has stalled — 45 seconds without
  progress, or 3 failed tries — and costs +30 seconds, with a cooldown.
- Escape, then re-key: click any of the 128 seed-wall cells, type a seed, or
  roll a random one. Same seed, same room; next seed, different everything.

![Final lock: plaque rule, three clues, full inventory](screenshots/3-final-lock-plaque.jpg)

## Run it

```sh
node serve.ts          # then open http://localhost:8080
node test/playtest.mjs # proves 128 / 24 / 12 and solves every chain
```

Static files only, no dependencies, no network requests: `game/index.html`
plus ES modules split one job per file — `data.js` (every countable thing),
`generator.js` (the re-keying engine and solver), `room.js` (the one-frame
room), `input.js` (the six lock faces and clue rendering), `audio.js`
(generated WebAudio, no assets), `main.js` (state and flow).

![Escaped: the door stands open, the room already re-keying](screenshots/4-escaped.jpg)

## License

MIT — see [LICENSE](LICENSE).
