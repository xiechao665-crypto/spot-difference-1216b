[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/xiechao665-crypto/spot-difference-1216b/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/xiechao665-crypto/spot-difference-1216b/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

# Paws & Pastries — Spot the Difference

An entry for the [make.fun](https://make.fun) bounty
[Best Spot the Difference Game](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400).

Four original, procedurally painted scenes — Cat Café Morning, Kite
Festival Hill, Snowy Tram Stop and Aquarium Tunnel — each shown twice
side by side, with 7 quiet changes between the original and the changed
picture: a vanished bird, a clock telling a different time, a cat
passenger who was never on the tram. Click a difference on either panel
to ring it on both before the clock runs out.

## Play

- A big "differences remaining" counter, found rings with check badges,
  confetti bursts and a chime that climbs with your streak.
- Wrong clicks cost 5 seconds and 40 points and break the streak.
- Three golden-ring hints per scene (−60 points), a time bonus for
  finishing fast, and a three-star rating per scene.
- Keyboard: arrow keys / WASD move the ring, `Enter` marks, `Tab`
  switches picture, `H` hint, `P` pause, `R` restart, `1`–`4` scene.
- Animated steam, falling snow and rising bubbles move identically on
  both panels, so motion is never a difference.
- Fully offline: plain static files under `game/`, no network requests,
  no external assets, sounds synthesized with WebAudio. Open
  `game/index.html` in a desktop browser, or serve it:

```sh
node serve.ts          # http://localhost:8080
```

## Layout

- `game/index.html` — page, HUD and panels
- `game/src/scenes.js` — the four procedural scene painters and their differences
- `game/src/logic.js` — pure, testable game rules (hit testing, scoring, hints, clock)
- `game/src/main.js` — rendering, markers, particles, input, screenshot staging
- `game/src/audio.js` — WebAudio bleeps, no audio files
- `game/src/style.css` — café-paper styling
- `tests/logic.test.mjs` — automated checks: `node tests/logic.test.mjs`
- `main.ts` — hand-in program that copies `game/` + `screenshots/` and writes `dossier.json`

MIT licensed; see `LICENSE`.
