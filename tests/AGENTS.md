# tests: flights, rules, replays, browser run

Node's own test runner (`node --test`), no test library. Autopilots fly the real sim. File names are given here
without extension.

## Never

- Regenerate `golden.json`, unless the task says that physics changes (`UPDATE_GOLDEN=1 npm test`).
- Weaken a check, raise a tolerance or skip a case to get a pass. Block the task instead.
- Add an import to `pilots`. Its source text is also injected into the browser page by `e2e`.
- Give an autopilot more than a player has: only inputs and `act(name)`.
- Fly two planets alternately in one process: the terrain is module state of the sim. Finish one flight first.

## Files

- `sim.test`: determinism, orbit figures, terrain. `replay.test`: recorded flight and golden flights.
- `landings.test`, `alt.test`, `pads.test`: every level can be landed.
- `builder.test`, `dvneed.test`: part options, "Δv needed" warning.
- `economy.test`, `base.test`: money; tech tree, research.
- `rescue.test`, `rescue-<planet>.test`: rescue flights, shared code in `rescue-lib`.
- `pilots`: `makePilot(S, planet, options)`. `replay-lib`: `recordPilot`, `replay`, `summary`.
- `env`: `FULL`, true for `npm run test:full`. `golden.json`: expected results.
- `e2e`: the built game in Chromium. `CASES` lists levels and expected HUD messages. Output in `e2e-out/`.
- `replay`: command line player for exported flights (`npm run replay -- file.json`).

## Add a rule or sim test

1. Use the test file of the topic. A new file is named `<topic>.test` and starts with a header comment.
2. Import the sim as `import * as S from '../src/sim/index.ts'`.
3. Start flights with `S.newRound(planet, wind, seed, settings, build)`: a fixed seed, never a random one.
4. Test name = the behaviour in one sentence.

## Add a flight test

1. `recordPilot(planet, wind, seed, makePilot(S, planet, options))` from `replay-lib` flies until the end; use its `.s`.
2. Assert the outcome (`s.status`, `s.touch`), not intermediate decimals.
3. Many combinations: fly a selection by default and everything if `FULL`.

## Verify

- One file: `node --test "tests/<topic>.test.*"` (seconds for rules, longer for flights)
- `npm test` (about 1 min), `npm run test:full` (2.5 min; CI runs it), `npm run check:files` (1 s)
- `npm run e2e` (about 2 min) needs Playwright with Chromium, which is not in `package.json`.
  It picks a free port itself. One level: `npm run e2e -- terra`

More: `docs/guides/testing.md`, `docs/architecture/sim.md`.
