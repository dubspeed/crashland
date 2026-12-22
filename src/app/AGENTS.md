# src/app: entry, loop, input, menus, storage

Connects all layers: creates the scene and the HUD, runs the frame loop, reads input, records and saves.

## Never

- Call `S.act` directly. Player actions go through `doAct` (`recording.ts`), or replays break.
- Write physics fields of the flight state. Allowed: `s.limit`, `uiMsg`, `uiRcs`, `predPath`, `predPathAt`.
- Pass the frame time to the sim. It moves in steps of `S.STEP`; time warp means more steps.
- Keep `app.s` in a module variable. It is replaced at every start; read it when you need it.
- Change the call order in `main.ts` (listener order), or move the first import `./scene.ts`.
- Rename storage keys (`crashland.*`), recorded event names or members of `window.__crashland`.
- Add new game rules here. They belong in `src/game`.

## Files to know

- `main.ts`: startup order. `state.ts`: shared state (`app`, `input`, `keys`, `touch`, `cam`).
- `loop.ts`: one frame. `scene.ts`: renderer, models, world, lander.
- `flight-start.ts`, `flight-end.ts`: start of a flight; result, money, base.
- `input/keyboard.ts`, `input/controls.ts`, `input/read-input.ts`.
- `menu/menu.ts` (start menu), `menu/difficulty.ts` (settings), `menu/nav.ts` (breaks an import cycle).
- `mission-builder.ts` (briefing), `result.ts` (result window), `rating.ts` (stars, points, best scores).
- `storage.ts`: all storage keys and safe read/write. `test-handle.ts`: what `tests/e2e` uses.
- `dom.ts`: `$`, `tap`, `bindPointer`.

## Add a key or button

1. The action itself is in `src/sim/actions.ts`.
2. Button in `index.html`; `tap(element, () => doAct('name'))` in `input/controls.ts`.
3. Key in `input/keyboard.ts`, also with `doAct`. Help text in `index.html`.

## Add a difficulty setting

1. Field in `src/sim/types/settings.ts`, default in `src/sim/settings.ts`, use it in the sim.
2. Row in `menu/difficulty.ts` and its container in `index.html`.
3. `rating.ts`: factor in `settingsBonus`, suffix in `bestKey`.

## Save something new

1. Key in `storage.ts`. Read with a fallback, write with `saveText` / `saveJson` (storage can throw).
2. Saves from older versions lack the value: handle that.
3. Row in `docs/architecture/persistence.md`.

## Verify

- `npm run typecheck` (1 s), `npm run check:files` (1 s), `npm test` (about 1 min) if sim or rules changed
- `npm run e2e` (2 to 4 min): the only test that runs this folder. One level: `npm run e2e -- terra`

More: `docs/architecture/app.md`, `docs/architecture/data-flow.md`.
