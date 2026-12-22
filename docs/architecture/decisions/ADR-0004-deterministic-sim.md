# ADR-0004: Deterministic sim guarded by golden replays

Status: accepted
Date: 2026-12-22

## Context
Flights are exported as seed, settings and inputs, and replayed to analyse them. Autopilot tests check that every
level can be landed. Both need the same input to give the same flight. A changed rounding error grows over
thousands of steps, so ordinary unit tests do not show whether a refactoring changed the physics.

## Decision
- The sim moves in fixed steps of 1/120 s and uses only the seeded random function of the round.
- No clock, frame rate, DOM or `Math.random` in a round.
- `tests/golden.json` stores the results of ten reference flights, rounded to 3 decimals. `npm test` compares them.
- The file is regenerated (`UPDATE_GOLDEN=1 npm test`) only when the task says that physics changes.

## Consequences
- A refactoring of the sim is proven by an unchanged golden file.
- Arithmetic may not be reordered, not even in equivalent form. Sim code looks less tidy than it could.
- A deliberate physics change alters many golden values at once. Its task must say which behaviour changes.
- Golden flights do not cover drawing. The GLSL copy of the terrain is not tested against the sim.
- The app must record every pilot action (`doAct`, `recordStep` in `src/app/recording.ts`).
