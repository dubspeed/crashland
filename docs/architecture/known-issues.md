# Known issues and technical debt

Purpose: defects and debt found by reading the code, each checked at the named place.
Read when: something looks wrong, or you (planner) pick clean-up tasks. Coders: do not fix these in passing.
Related: `../guides/ui-art-findings.md` (visual defects), `../planning/README.md` (how to make a task).

**C** = confirmed in the code on 2026-12-22, by reading, not by playing. **R** = reported, not verified.
Remove an entry in the task that fixes it.

## Player-visible bugs

| | Issue | Where |
|---|---|---|
| C | The emergency credit button does nothing. `careerStatus` renders `.loan` into `#build-budget`; the click handler listens on `#build-sub`, a sibling element. A player without money cannot get the credit. | `src/app/mission-builder.ts`, `src/ui/builder/budget-card.ts` `renderBudgetCard`, `src/app/approach.ts` `setupBriefingClicks` |
| C | The home button is dead on touch: it uses `click`, but `#hud` calls `preventDefault` on `touchstart` and `touchend`, which suppresses the click. Not tried on a device. Fix with `tap()`. | `src/app/input/controls.ts` `setupHomeButton`, `touch-guards.ts` |
| C | "Nochmal" / R after a failed career mission charges the full cost again without checking the account. Money can become negative. | `src/app/result.ts` `again`, `src/app/flight-start.ts` `planMission` |
| C | The blackout message always says `PILOTIN BEWUSSTLOS`, whatever the crew. | `src/ui/hud/alerts/warnings.ts` |
| C | `sideHint` computes the side (`LINKS` / `RECHTS`) and never shows it. | `src/ui/hud/alerts/hints.ts` |
| C | Career: the score bonuses of lab and rover only change points, which base missions hide in favour of money. Module labels still promise "+20 % Punkte". | `src/sim/cargo-missions.ts` `CARGO`, `src/app/result.ts` |

## Rules worth a decision

| | Issue | Where |
|---|---|---|
| C | The emergency credit is unlimited and free of interest (once its button works). It is offered while money is below the cheapest lander. | `src/app/approach.ts`, `src/game/economy.ts` `LOAN` |
| C | Module effects are computed twice: `baseBonus` (fuel amount, solar, score) and `baseEconomy` (fuel price, income). Depot and refinery count in both. | `src/sim/cargo-missions.ts`, `src/game/economy.ts` |
| C | `RECOVER.hard` applies from grade 2 (gear damaged). Grade 1, called "Hart" in the UI, pays `RECOVER.landed`. | `src/game/economy.ts` `payout` |
| C | The best score depends on every setting and on the whole build, so almost each lander has its own record. | `src/app/rating.ts` `bestKey` |
| C | `DEFAULT_SETTINGS.realistic` is false, but the app starts new players with true, which also hides hints. Tests and e2e use the sim default, so they do not cover the player default. | `src/sim/settings.ts`, `src/app/state.ts` |
| C | "Alles zurücksetzen" keeps rescue counters, designs, free lander and settings. | `src/app/storage.ts` `clearProgress` |

## Purity and determinism traps

| | Issue | Where |
|---|---|---|
| C | `orbitGuide` looks like a getter but sets `s.deorbited`; the HUD calls it. Only `orbitGuide` reads the flag. | `src/sim/orbit/guide.ts` |
| C | `createState` uses `Math.random` without `rnd`, and for the wind heading even with `rnd` unless `windHeading` or `windDir` is given. `newRound` passes both. | `src/sim/state.ts` |
| C | Terrain is module-level state shared by sim, renderer and menus. | `src/sim/terrain/height.ts` |
| C | JS and GLSL terrain are twins without a test. | `src/sim/terrain/`, `src/render/moon/glsl*.ts` |
| C | `predictImpact` repeats drag, wind and curvature by hand. | `src/sim/predict.ts` |
| C | The small random generator for contracts uses the signed shift `x >> 17` instead of `>>> 17`. Still deterministic; fixing it changes all current offers. | `src/game/base.ts` `rand` |

## Duplicates and type gaps

| | Issue | Where |
|---|---|---|
| C | `baseSlot` (sim) and `slotPos` (game) are the same formula. No file in `src` uses `baseSlot`; only `tests/builder.test` does. | `src/sim/cargo-missions.ts`, `src/game/base.ts` |
| C | `OrbitOverride` in game lacks `miss`, which `orbitFor` adds; `flyover.ts` casts to the sim's type to read it. | `src/game/rescue.ts`, `src/app/flyover.ts` |
| C | Planet colours are repeated in `PLANETS` and `ORBIT_PLANETS`. | `src/sim/planets.ts` |
| C | Two files bypass `src/sim/index.ts`. | `src/render/moon/terrain.ts`, `uniforms.ts` |
| C | Game rules live in the app layer; list in `game.md`. | `src/app/rating.ts`, `flight-end.ts`, `career.ts` |

## Dead code

| | Issue | Where |
|---|---|---|
| C | Camera views `top` and `oblique` cannot be chosen (`VIEWS` has two entries). | `src/app/camera.ts`, `state.ts` |
| C | Attitude mode `up` cannot be reached through `act`, except by an unlisted `sas:up`. | `src/sim/actions.ts`, `types/state.ts` |
| C | State fields `sasTorque` and `log` are set once and never read. | `src/sim/state.ts` |
| C | `input.limitDir` is never read. | `src/app/state.ts`, `types.ts` |
| C | `far` in the radar is computed and not used. | `src/ui/hud/radar.ts` |
| C | The flat terrain mesh is unused: every planet has a sphere surface. (`hash` in that file is used.) | `src/render/world/flat-ground.ts` |

## Rendering resources

| | Issue | Where |
|---|---|---|
| C | A planet change disposes every geometry in the ground group, including the rock geometry shared with the loaded model. three.js uploads it again, so it costs time, not correctness. | `src/render/world.ts` `buildGround` |
| C | Materials and textures of the old ground are not disposed there. | same |
| C | Smoke, dust, fireballs: geometry and material are created per particle and never disposed, neither in `clear` nor at the end of life. GPU memory grows with each crash. | `src/render/debris.ts` |

## Styles, tools, comments

| | Issue | Where |
|---|---|---|
| C | `var(--text, #e8f2ff)`: `--text` is not defined anywhere; the fallback always applies. | `src/styles/04-menu.css` |
| C | No user found for `.aset-sum`, `.bb-sub`, `.mlocked`, `.mname`, `.r-parts`, `.neg`, `.mult`. | `src/styles/` |
| C | Later parts override earlier ones, with `!important` in 8 of 12 files (`02-phone.css` most). | `src/styles/` |
| C | `npm run assets` runs only `build_assets.py`; variants need `build_variants.py` by hand. | `package.json` |
| C | The comment above `ALT_LEVELS` says "the same fall speed"; `newRound` slows the fall for the low start. | `src/sim/settings.ts`, `round.ts` |
| C | Comments still name old files (`sim.js`, `main.js`). Find them: `grep -rnE "(sim|main)\.js" src blender`. | several |
