# Flight model (`src/sim`)

Purpose: the determinism contract, the state, the order of a step, terrain, and safe ways to extend the sim.
Read when: you change anything under `src/sim`, or terrain shaders under `src/render/moon`.
Related: `modules/sim.md` (file list), `src/sim/types/state.ts` (field docs), `../guides/testing.md`.

## Determinism contract

Planet, wind level, seed, settings, build and recorded inputs fully determine a flight.

- Fixed step: `STEP` = 1/120 s (`constants.ts`). `advance(s, input)` in `actions.ts` does exactly one step.
- Random numbers in a round come from `seededRandom(seed)` (`random.ts`), created in `newRound` (`round.ts`).
- `tests/golden.json` holds the results of ten reference flights, rounded to 3 decimals. `tests/replay.test`
  compares them and also replays a recorded flight. Tiny arithmetic differences grow and show up there.

What breaks it:

- reordering or "simplifying" float arithmetic, even `a * b * c` to `a * (b * c)`
- changing the order of step phases, or adding or moving a call of the seeded random function
- `Math.random`, `Date`, `performance.now`, or anything that depends on the frame rate
- iterating a collection in another order when the results are summed or draw random numbers
- UI or app code changing a physics field of the state

If a golden test fails and your task did not ask for a physics change, your change is wrong: undo it. Refresh the
file (`UPDATE_GOLDEN=1 npm test`) only when the task says so.

`createState` called directly falls back to `Math.random` (wind heading and `rnd`). Pass `rnd` and `windHeading`,
or use `newRound`, which passes both.

## State

`SimState` is one mutable record. Every field is documented with its unit in `src/sim/types/state.ts`.
`createState` (`state.ts`) builds it. Optional fields appear only later in a round or only on some levels.
The last group in the type (`uiMsg`, `uiRcs`, `predPath`, `predPathAt`) belongs to app and HUD; the sim never reads it.
`events` collects happenings; the app empties it every frame.

## Units and coordinates

- m, m/s, kg, N, s, rad. Battery in %. Exceptions carry a comment (planet `tilt` and touchdown tilt are degrees).
- x east, y up, z north, measured from the main pad. (x, y, z) is the centre of the foot plane of the upright lander.
- `a` = roll about z (+ tips the top towards -x), `b` = pitch about x (+ tips the top towards +z).
  Thrust axis: `(-sin a, cos a cos b, cos a sin b)` (`upVector` in `geometry.ts`).
- Approach levels (`PLANETS`) are flat. Orbit levels (`ORBIT_PLANETS`, `orbit: true`, radius `R`) use the same flat
  coordinates as arc lengths: x = R * longitude, z = R * latitude. `curvature()` in `orbit/frame.ts` adds falling
  gravity, centrifugal lift and latitude terms. x wraps at +-pi*R; `s.laps` counts.

## One step

`advance` (`actions.ts`): apply a pending attitude mode, refresh `s.pred` every 12th step (every 3rd during deorbit
fine control), call `step`, increase `stepN`. `step` (`step/index.ts`) returns at once unless the status is `flying`:

| # | Call | File |
|---|---|---|
| 0 | time, `powered`, `computerOK`, `blackout` | `step/index.ts` |
| 1 | `runEngine`, then `massProps`, `upVector` | `step/engine.ts`, `mass.ts`, `geometry.ts` |
| 2 | `steerAttitude` | `step/attitude.ts` (uses `attitude/`) |
| 3 | `applyAir` | `step/aero.ts` |
| 4 | `move`, `moveTarget`, `wrapAround` | `step/motion.ts`, `rendezvous/docking.ts` |
| 5 | `loadCrewAndCargo` | `step/loads.ts` |
| 6 | `runPower` | `step/power.ts` |
| 7 | `heatParts` | `step/heating.ts` |
| 8 | `touchDown` | `step/touchdown.ts` |

## Terrain is module-level state

`terrain/height.ts` owns the current terrain: edge, radius and layout, site, side pads, roughness, and a cache of 16
points. There is one terrain at a time, so two flights on different planets cannot be stepped alternately.

- Setters: `setupTerrain(planet)`, `setTerrainEdge`, `setSite(id)`, `setPads(pads)`. Each clears the cache.
  Call `setPads` after `setSite`: it samples the ground height.
- `newRound` sets all of it. The app also calls setters for menu and briefing backdrops
  (`src/app/planet-view.ts`, `approach.ts`, `menu/menu.ts`).

## Code that exists twice

Change both sides in the same task. No automatic test compares JS with GLSL.

| Sim side | Twin |
|---|---|
| `terrain/relief-noise.ts` | `src/render/moon/glsl-noise.ts` |
| `terrain/relief-craters.ts` | `src/render/moon/glsl-craters.ts` |
| `terrain/relief.ts` (`relief`) | `src/render/moon/glsl-height.ts` |
| `terrain/noise.ts` (`noise`, `sstep`), `siteHeight` in `terrain/height.ts` | `src/render/moon/glsl-site.ts` |
| `rough` in `terrain/noise.ts`, `padTerms` / `zoneHeight` in `height.ts`, `SPIRE_H` in `pads.ts` | `src/render/moon/glsl-height.ts` |
| drag, wind, chute (`step/aero.ts`), `curvature()` (`orbit/frame.ts`) | `predictImpact` in `predict.ts` |
| automatic fine control in `step/engine.ts` | `fineHint` in `orbit/guide.ts` |

The integer hashes are bit-identical. Heights are not: GLSL uses 32-bit floats and fades detail with distance.
The shader supports exactly 2 side pads and 4 canyon arcs. `glsl-height.ts` ends inside a function that
`glsl-color.ts` closes.

## Recipes

**Constant.** Add it to `constants.ts` with unit and meaning. Export it in `index.ts` only if another layer needs
it. Changing a value usually changes golden flights and needs an update of `docs/gdd/balancing.md`.

**Part option.** (1) `parts/slots.ts` `BUILD_SLOTS`: id and German text. (2) `parts/variants.ts` `PART_VARIANTS`:
same id with model and figures. (3) `src/game/economy.ts` `PRICES`; optional research node in `src/game/base.ts`
`RESEARCH`. (4) GLB in `src/assets/` through `blender/build_variants.py`. (5) `tests/builder.test`,
`docs/gdd/balancing-bauteile.md`. A new figure also needs `Spec` in `types/build.ts` and `makeSpec` in `parts/spec.ts`.

**Planet.** (1) `planets.ts`: an entry in `PLANETS` (`surface` = the orbit id) and one in `ORBIT_PLANETS`.
(2) `round.ts` `APPROACH_SIDE`. (3) `parts/warnings.ts` `DV_NEED`. (4) `terrain/relief-layouts.ts` `LAYOUTS`.
(5) New `style`: colours in `glsl-color.ts` and a value in `uDetailK` in `src/render/moon/uniforms.ts`.
(6) `src/game`: `PLANET_SCIENCE`, `BASE_SITES`, `PLANET_NEEDS`, `PLANET_PAY`, `AERO`, maybe `SKIP`.
(7) Tests for landing and rescue. This is a planner-sized change: split it.

**State field.** (1) `types/state.ts` with unit; optional if it appears later. (2) A start value in `createState`
unless optional; do not add a random call. (3) Write it in exactly one step phase. (4) Read it elsewhere through
the state. If only HUD or app use it, put it in the last group of the type.
