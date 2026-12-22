# src/sim: the flight model

One flight is a record (`SimState`). `advance(s, input)` moves it forward by 1/120 s. The folder also holds the
planets, lander parts, cargo list, terrain height, touchdown grading and orbit figures.

## Never

- Import from `src/game`, `src/render`, `src/ui`, `src/app` or `three`. Use the DOM or storage.
- Use `Math.random`, `Date` or `performance.now` in a round. Random numbers come from the round's seeded function.
- Reorder float arithmetic, step phases or random calls. Even `a * b * c` to `a * (b * c)` changes flights.
- Regenerate `tests/golden.json` unless your task says so (`docs/guides/testing.md`).
- Change terrain only here. It exists a second time in GLSL (`src/render/moon/glsl-*.ts`); change both together.

## Files to know

- `index.ts`: the public list. Other layers import only this file.
- `types/state.ts`: every state field with its unit. `types/build.ts`: `Build`, `Spec`.
- `constants.ts`: global numbers, for example `F_MAX` (N, standard main engine; the GDD lists thrust in kN).
- `planets.ts`: `PLANETS` (approach) and `ORBIT_PLANETS`.
- `round.ts` (`newRound`), `state.ts` (`createState`), `actions.ts` (`advance`, player actions).
- `step/index.ts`: the order of one step; one file per phase next to it.
- `parts/slots.ts` (options and German names), `parts/variants.ts` (figures), `parts/spec.ts` (the built lander).
- `terrain/height.ts`: the current terrain. It is module state: only one planet at a time.
- `cargo-missions.ts`: `CARGO` (cargo and base modules), `MISSIONS` (their order).

## Add a constant

1. Put it in `constants.ts` with unit and meaning in a comment.
2. Export it in `index.ts` only if another layer needs it.
3. Mirror the value in `docs/gdd/balancing.md`.

## Add a state field

1. `types/state.ts`: name, type, comment with unit. Optional (`?`) if it appears only later in a round.
2. `state.ts` `createState`: start value, unless optional. No new random call.
3. Write it in exactly one step phase.

## Add an option for a builder slot

1. `parts/slots.ts` `BUILD_SLOTS`: id, German name and text.
2. `parts/variants.ts` `PART_VARIANTS`: same id, model name, figures.
3. `src/game/economy.ts` `PRICES`; if it must be researched, also `src/game/base.ts` `RESEARCH`.
4. The model `src/assets/<model name>.glb` (see `blender/AGENTS.md`).
5. A new figure also needs `Spec` (`types/build.ts`) and `makeSpec` (`parts/spec.ts`).
6. A chute option: the canopy size is `rigScale` in `src/render/ship.ts` (only `'large'` gives 1.24, else 1).
7. A test in `tests/builder.test`; the figures in `docs/gdd/balancing-bauteile.md`.

## Verify

- `npm run typecheck` (1 s), `npm run check:files` (1 s)
- `npm test` (about 1 min). For planets, engines, tanks or guidance also `npm run test:full` (2.5 min).
- Terrain: also `npm run build` and look at the ground in `npm run dev`; no test compares it with the shader.

More: `docs/architecture/sim.md`, file list `docs/architecture/modules/sim.md`.
