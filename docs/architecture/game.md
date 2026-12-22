# Game rules (`src/game`)

Purpose: the rule modules, their data shapes, their link to the sim, and the rules still in `src/app`.
Read when: you change money, base building, research, rescue, scoring or what a mission result means.
Related: `modules/game.md`, `persistence.md` (saved shapes), `../gdd/README.md` (German: what the rules should be).

## Modules

All functions are pure: data in, data out. No DOM, no storage, no clock. Tables are exported constants.

| File | Contents |
|---|---|
| `economy.ts` | `PRICES`, `FEES`, `PLANET_PAY`, `START_MONEY`, `LOAN`, `RECOVER`; `flightCost`, `cheapestCost`, `payout`, `baseEconomy`, `partsPrice`, `cr` (format) |
| `base.ts` | tech tree `REQS`, `RESEARCH`, module places (`RINGS`, `slotPos`, `freeSlot`), `missions`, `planetOpen`, supply `contracts`, `sciencePoints`, `migrate` |
| `rescue.ts` | `LANDERS`, `ORBITS`, `SKIP`, `combos`, `scenario(planet, n)`, `orbitFor`, `targetFor` |
| `sim-types.ts` | re-exports of the sim types used here and by the builder UI |

## Data shapes

- `Career` = `{ money, debt, sp, done }`: Cr, Cr, science points, ids of bought research nodes. One account for all
  bases. Declared in `economy.ts`; `src/app/types.ts` re-exports it.
- `BaseState` = `{ modules, supplies?, cseed? }`, one per orbit planet. `cseed` changes the supply offers after each delivery.
- `BaseModule` = `{ type, slot?, x, z, rot?, damaged? }`: `type` is a key of `CARGO` in the sim, x/z in m from the
  beacon, slot 0 = centre, 1-6 near ring (16 m), 7-12 far ring (30 m).
- `ResearchNode.id` = `'<slot>.<option>'`, for example `engine.eco`; it unlocks that builder option.
- `Contract` = `{ type, x, z, near }`: a supply cargo and its drop point next to a module.
- `RescueScenario`: lander, orbit, story, build, fuel factor, `orbitSet` and `target` for the sim settings, `pay` factor.
- Mission results: base `intact | damaged | far | lost`; rescue `saved | far | nomodule | lost`.

## Link to the sim

- Cargo types, masses, limits and the order of modules are sim data: `CARGO`, `MISSIONS` in
  `src/sim/cargo-missions.ts`. Fees and science points for the same ids are here.
- A module gives two kinds of bonus, computed separately:
  `S.baseBonus` (sim) = more fuel, more solar power, score factor; `baseEconomy` (here) = cheaper fuel, income in Cr.
  Damaged modules count in neither.
- `flightCost` and `cheapestCost` call `S.createState` with fixed `rnd` and `windHeading` only to learn the fuel mass.
- What a mission changes in the flight goes through `Settings` (`orbit`, `target`, `fuelMult`, `base`, `site`), so
  replays contain it. The sim never reads a base or an account.
- `scenario(planet, n)` is deterministic; n is the planet's saved counter. `contracts(base)` is deterministic for
  `cseed` and the number of modules.

## Rules still in `src/app`

These are game rules but read app state or storage. Move them here when a task touches them anyway; do not add more.

| Rule | Today | What blocks moving it |
|---|---|---|
| stars, points, multipliers (`rate`, `settingsBonus`) | `src/app/rating.ts` | `rate` reads `app.rescue` and `app.settings` |
| best-score key (`bestKey`) | `src/app/rating.ts` | reads `app` and the lander summary |
| landing precision (`precision`), `BASE_REACH` 60 m, `CONTRACT_REACH` 25 m | `src/app/rating.ts` | little: takes the flight state |
| mission result, module placement, loan repayment (`finishMission`, `finishRescue`) | `src/app/flight-end.ts` | mixed with loading and saving |
| rescue fee (`RESCUE_FEE` 15000, `rescueFee`) | `src/app/career.ts` | only the constant and `planetPay` |
| target and settings of a mission (`missionFor`, `planMission`, `planRescue`) | `src/app/flight-start.ts` | mixed with storage and the 3D base view |
| emergency credit (adds `LOAN` to money and debt) | `src/app/approach.ts` | click handler |

## Things to know before changing numbers

- `payout`: fee (damaged: 40 %), aim bonus (5000 within 3 m, 2000 within 12 m), unburnt fuel, recovered lander, base income.
- `RECOVER.hard` applies from touchdown grade 2 (gear damaged), not to grade 1, which the UI calls "Hart".
- Career flights are paid at the start (`planMission`); a payout first repays up to half of itself as debt.
- Constants here are mirrored in `docs/gdd/balancing.md`; update it in the same task.

Tests: `tests/economy.test`, `tests/base.test`, `tests/rescue.test`, `tests/rescue-<planet>.test`, `tests/dvneed.test`.
