# Testing guide

Tests run on Node's own test runner against the real sim, without a browser. Only `npm run e2e` needs one.
Read when: you choose or write `verify` commands and tests.
Related: `coding.md`, `tests/AGENTS.md`.

## What to run

| You changed | Run | Takes about |
|---|---|---|
| docs or planning files | `npm run task -- validate` (planning) | 1 s |
| any code | `npm run typecheck`, `npm run check:files` | 1 s each |
| `tools/` | `npm run test:tools` | 1 s |
| `src/sim`, `src/game`, `tests/` | `npm test` | 1 min |
| sim physics, rescue data, builder parts | `npm run test:full` | 2.5 min |
| `src/app`, `src/ui`, `src/render`, `src/styles` | `npm run e2e` and a screenshot | 2 min |
| any code, before handing in | `npm run check` (all fast checks and `npm test`) | 1 min |

CI (`.github/workflows/test.yml`) runs the checks of `npm run check`, but with `test:full` instead of `npm test`,
and `build`, on every push and pull request.

## What each file proves (`tests/`)

| File | Proves |
|---|---|
| `sim.test.ts` | determinism, orbit computer, terrain, landing sites, chute safety, attitude modes, laps, aerobraking, ground track |
| `replay.test.ts` | a recorded flight replays bit-identically; the golden reference flights |
| `landings.test.ts` | every level can be landed by following the HUD (wind, early/late braking, fuel settings, missed orbit) |
| `pads.test.ts` | approach layout with side pads; pilots land on each pad |
| `alt.test.ts` | the start height setting |
| `builder.test.ts` | parts do what they claim; no warning means landable; decoupler; attachment points; cargo |
| `dvneed.test.ts` | the builder's "Δv needed" figure |
| `base.test.ts` | tech tree, module slots, research, career order, contracts |
| `economy.test.ts` | prices, flight cost, payout |
| `rescue.test.ts` | rescue scenarios, orbit override replay, meeting plans and docking |
| `rescue-<planet>.test.ts` | every offered rescue orbit is landable (one file per planet so they run in parallel; shared code `rescue-lib.ts`) |

Helpers, not tests:

- `pilots.ts`: `makePilot(S, planet, options)`, autopilots that use only player controls and follow the HUD.
  They have no imports, so the same source also runs inside the browser for e2e.
- `replay-lib.ts`: `recordPilot` flies a pilot and records it, `replay` plays a record, `summary` is the
  compared result.
- `env.ts`: `FULL=1` switches from a representative selection to every combination.
- `browser.ts`, `preview-server.ts`: Playwright loading and the server for e2e.

A failing landing test after a change means a player following the HUD can no longer land there. Fix the
change or the HUD advice; do not loosen the distance limits to make it pass.

## Golden replays

`tests/golden.json` holds the end state (status, time, x, z, vy, fuel) of ten fixed reference flights.
Any change to the physics, the pilots or the round setup shows up as `... changed`.

**Never regenerate it to make a test pass.** The only legitimate way:

1. A task says that the flight behaviour is meant to change and lists `tests/golden.json` in `touches`.
2. Run `UPDATE_GOLDEN=1 npm test` (it rewrites the file).
3. Look at `git diff tests/golden.json`. Every changed flight must be explainable by the task; no `status`
   may turn into something worse.
4. Put the before/after values in the task's handoff note so the planner can review them.

A missing `golden.json` is written silently by the test, so never delete it.

## Replay a player's flight

"Flug exportieren" in the result window gives a JSON file.

```bash
npm run replay -- flight.json --every 2
```

It prints a timeline (height, speeds, thrust, tilt, fuel, battery, actions, lost parts) and whether the end
matches the flight as played. A record holds planet, wind, seed, settings, build and the inputs per step.

## End to end

`npm run e2e` builds, serves `dist/` with `vite preview` on a free port and flies the levels in headless
Chromium at 10x speed: Terra, the four orbit levels, and Terra Orbit again with hints off. For each level it
checks: landed within 30 m, result shown, no console errors, expected HUD messages in order, and that the
exported flight replays identically in Node. Screenshots go to `tests/e2e-out/`.

- Needs Playwright with Chromium already installed (local or global). Do not add it as a dependency.
- `npm run e2e -- terra luna-orbit` flies a selection; `E2E_JOBS=1` runs one page at a time (default 3).
- The pilot is injected into the page with its types stripped, so `pilots.ts` must stay without imports.
- It drives the game through `window.__crashland` (`src/app/test-handle.ts`): keep those names.

## Adding a sim test

Put it in the test file of the topic. Use a fixed seed and the public API.

```ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../src/sim/index.ts';

test('different seeds give different wind', () => {
  const a = S.newRound(S.PLANETS[2], 3, 1), b = S.newRound(S.PLANETS[2], 3, 2);
  assert.notEqual(a.wind.heading, b.wind.heading);
});
```

To fly a whole flight: `recordPilot(P, wind, seed, makePilot(S, P, options)).s`, then assert on `status`,
position, `S.fuel(s)` (see `landings.test.ts`). Relative imports end in `.ts`; TypeScript must be erasable.

## Adding a game-rule test

Rules in `src/game` are pure functions: build the input object, call, assert (`base.test.ts`,
`economy.test.ts`). No flight is needed unless the rule reads a flight result.

A new test file needs a header comment and a `.test.ts` name so the `npm test` glob finds it.

## Testing UI changes

1. `npm run e2e` (nothing broke, no console errors).
2. Look at it. Run `npm run dev` and take Playwright screenshots at 1280x800, 390x844 with touch and
   844x390 with touch (the sizes of `ui-style.md`). Keep scripts and images outside the repo.
3. For a state that is hard to reach, drive it through `window.__crashland` (`startSeed`, `setAutopilot`,
   `setTimeScale`, `go`).

## Tool tests

`npm run test:tools` runs `tools/*.test.ts`: planning CLI commands and validation (against a temporary
directory, `tools/fixture.ts`), the file check and the module map.
