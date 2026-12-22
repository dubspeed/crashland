# src/game: rules around the flights

Money, base building, research, supply contracts and rescue scenarios. Tables and pure functions: data in, data out.

## Never

- Import from `src/render`, `src/ui` or `src/app`. Only `src/sim/index.ts` is allowed.
- Use the DOM, `localStorage`, a clock or `Math.random`. Loading and saving is done in `src/app`.
- Rename ids (cargo types, research nodes, slot options): they are in the players' saved games.
- Change the shape of saved data without a migration (`migrate` in `base.ts`).

## Files

- `economy.ts`: `PRICES` (parts), `FEES` (missions), `PLANET_PAY`, `START_MONEY`, `LOAN`; `flightCost`, `payout`.
- `base.ts`: `REQS` (tech tree), `RESEARCH`, `SCIENCE`, `RINGS`, `slotPos`, `missions`, `contracts`, `migrate`.
- `rescue.ts`: `LANDERS`, `ORBITS`, `SKIP`, `scenario(planet, n)`.
- `sim-types.ts`: sim types used here. No runtime code.
- Not here: `CARGO` and `MISSIONS` (masses, limits, order) are in `src/sim/cargo-missions.ts`.
- Not here yet: stars and score (`src/app/rating.ts`), mission result (`src/app/flight-end.ts`).

## Add a base module

A new id in `MISSIONS` makes finished bases incomplete (`isComplete` in `base.ts`): later planets lock and supply
offers disappear. Block the task unless it says how old saves are handled.

1. `src/sim/cargo-missions.ts`: entry in `CARGO`, id in `MISSIONS`.
2. `base.ts`: what it needs in `REQS`, its science points in `SCIENCE`.
3. `economy.ts`: its fee in `FEES`.
4. `src/render/cargo.ts`: its model.
5. Tests in `tests/base.test` and `tests/economy.test`; `npm run test:full`; numbers in `docs/gdd/balancing.md`.

A supply cargo is not built: `supply: true` in `CARGO`, not in `MISSIONS` or `REQS`. It needs its id in `SUPPLY`
and points in `SCIENCE` (both `base.ts`, else 0 points), a fee in `FEES` (`economy.ts`) and a model in
`src/render/cargo.ts` (else it is drawn as the beacon).

## Add a research node

1. The part option must exist in `src/sim/parts/slots.ts`.
2. `base.ts` `RESEARCH`: id `'<slot>.<option>'`, branch, cost in science points, `need` = node ids.
3. Test in `tests/base.test`. The option is now locked until the player buys it.

## Add a rescue lander or orbit

1. `rescue.ts`: entry in `LANDERS` or `ORBITS`.
2. Run `npm run test:full`: it flies every combination with an autopilot.
3. A combination that cannot be flown goes into `SKIP`. If that is more than a few, block the task.

## Verify

- `npm run typecheck` (1 s), `npm run check:files` (1 s), `npm test` (about 1 min)
- One area only: `node --test "tests/economy.test.*"` (or `base`, `rescue`)

More: `docs/architecture/game.md`. What the rules should be (German): `docs/gdd/README.md`.
