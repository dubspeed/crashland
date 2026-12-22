# src/app: entry, loop, input, menus, storage

Connects all layers: creates the scene and the HUD, runs the frame loop, reads input, records and saves.

## Never

- Call `S.act` directly. Player actions go through `doAct` (`recording.ts`), or replays break.
- Write physics fields of the flight state. Allowed: `s.limit`, `uiMsg`, `uiRcs`, `predPath`, `predPathAt`,
  and the parked pose in `parkShip` (`planet-view.ts`).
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
- `storage.ts`: the app's storage keys and safe read/write. Three builder keys (`crashland.designs`,
  `crashland.bdetails`, `crashland.bhint`) are in `src/ui/builder/`.
- `test-handle.ts`: what `tests/e2e` uses.
- `dom.ts`: `$`, `tap`, `bindPointer`.

## Add a flight switch (button and key)

1. Sim action: `src/sim/actions.ts`.
2. `index.html`: `<button id="c-<name>" class="tog" data-icon="<name>"></button>` in `.toggles` inside `#controls`.
3. Icon: entry `<name>` in `ICONS` (`src/ui/hud/labels.ts`).
4. `input/controls.ts` `setupSwitches`: `tap($('c-<name>'), () => doAct('<action>'))`. Buttons `#controls .tog`
   get `mousedown` `preventDefault` there already, so they never take keyboard focus.
5. `setLabel(element, caption, key, German title)` sets icon, key hint and title. For a switch that shows sim
   state, call it and `classList.toggle('on', ...)` every frame in `src/ui/hud/buttons.ts` `updateButtons`. Else
   call `setLabel` once in `setupSwitches` and toggle `.on` where the state changes (`debug.ts` `toggleCom`).
6. Look: `.tog` and `.tog.on` in `src/styles/01-base.css`; sizes and icon layout in `src/styles/08-controls.css`.
7. Key: `input/keyboard.ts`, also with `doAct`.
8. Help: a row in `LEGEND` (`menu/help.ts`) for the switch; other help text is in `index.html`.

## Add a difficulty setting

1. Field in `src/sim/types/settings.ts`, default in `src/sim/settings.ts` `DEFAULT_SETTINGS`, use it in the sim.
   The default must behave exactly as today: old replays lack the field, and `tests/golden.json` must not change.
2. `menu/difficulty.ts`: a row in `renderSettings`, its container in `index.html`, and an item in the `diff`
   list of `renderDifficultyButton`.
3. `rating.ts`: factor in `settingsBonus`, suffix in `bestKey`.
4. If it is also chosen in the approach briefing: `approach.ts` `approachRows` and `setApproach`. The fallback
   there stores `+v` (a number), so a boolean needs its own branch.

## Save something new

1. Key in `storage.ts`. Read with a fallback, write with `saveText` / `saveJson` (storage can throw).
2. Saves from older versions lack the value: handle that.
3. Row in `docs/architecture/persistence.md`.

## Verify

- `npm run typecheck` (1 s), `npm run check:files` (1 s), `npm test` (about 1 min) if sim or rules changed
- `npm run e2e` (2 to 4 min): the only test that runs this folder. One level: `npm run e2e -- terra`

More: `docs/architecture/app.md`, `docs/architecture/data-flow.md`.
