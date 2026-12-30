[![make.fun · best-curling-game-20261228-2125](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![rank](https://make.fun/badge/best-curling-game-20261228-2125/Arkaeppz/best-curling-game-20261228-2125/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![reward](https://make.fun/badge/best-curling-game-20261228-2125/Arkaeppz/best-curling-game-20261228-2125/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)

# EDGEHOUSE — The Button Scores Nothing

An entry for the make.fun bounty
[Make the best curling game](https://make.fun/bounty/best-curling-game-20261228-2125).

Curling with the scoring turned inside out. The button — the centre every
curler alive aims for — scores **0**. The rings pay outward: 4ft = 1,
8ft = 2, and the outer **edge = 3**. Every decision flips with the law:
draws target the rim, guards protect the rim, and the defensive take-out
means hitting a rival stone *into* the button so her 3 dies at 0.

- Full curling engine: slide, curl that grows as the stone slows, elastic
  stone collisions, weight = the shot you called.
- Sweeping bends the line toward the brush side and keeps weight alive,
  leaving a visible brush trail on the sheet.
- 8 ends, 6 stones a side, hammer to the loser of the last end.
- Rival skips (Maren Voss, Ilya Brandt, Sanna Holt) draw the rim and
  defend by hitting your edge stones into the button-trap.

## Play

Open `game/index.html` in a desktop browser. Mouse aims (the target ring
shows what stopping there scores), click throws, hold SPACE or the mouse
to sweep while your stone runs. No build step, no network: every file the
game loads lives under `game/`.

## Layout

- `game/js/edge-scoring.js` — the law: ring values 0/1/2/3, end scoring.
- `game/js/ice-physics.js` — slide, curl, friction, collisions, sweeping.
- `game/js/rival-ai.js` — rival skips: rim draws, hit-in defence.
- `game/js/rink-render.js` — sheet, labelled house, scorebug, dilemma strip.
- `game/js/match-flow.js` — ends, hammer, turns, input, scene presets.
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to the
  output directory and writes `dossier.json` via `vendor/makefun-game.ts`.

## Build notes

v1 built 29 Dec 2026 for round 1 (closes 30 Dec 22:25 WIB). Verified with
the grader-style preflight: `node main.ts` from outside the repo writes a
valid `dossier.json` with the four screenshots beside it, and two runs are
byte-identical. Screenshots are real renders of the game (scene presets in
`match-flow.js`), not mockups.
