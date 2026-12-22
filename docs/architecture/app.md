# App layer (`src/app`)

Purpose: startup order, shared state, modes, frame loop, input, recording, test handle.
Read when: you change wiring, input, menus, the loop, or start and end of a flight.
Related: `modules/app.md`, `data-flow.md` (sequences), `persistence.md`, `game.md` (rules that live here for now).

## Startup (`main.ts`)

Importing a file creates its objects. Its `setupX()` adds listeners and scene objects. The order is fixed:

1. `import './scene.ts'` first: it loads the models with a top-level await; all other modules need them.
2. 3D objects: `setupMarkers`, `setupBaseView`.
3. Menu and windows: `setupMenu` (fills `nav`, must run before anything uses it), `setupBuildButton`,
   `setupDifficulty`, `setupBriefingClicks`, `setupResearch`, `setupHelp`.
4. Flight controls: `viewButton`, `setupKeyboard`, `setupFlyover`, `setupSelectionGuards`, `setupPads`,
   `setupPlanChips`, `setupSasPicker`, `setupMap`, `setupSwitches`, `setupTouchGuards`, `setupDebug`,
   `setupResultButtons`, `setupHomeButton`, `setupExport`, `setupCameraDrag`, `setupResize`.
5. `startLoop`, `showFirstPlanet`, `showMenu`.
6. `installTestHandle` last: tests wait for it.

The call order is the order in which listeners run. Add a new `setupX()` at the end of its group.

`menu/nav.ts` breaks an import cycle: files below the menu call `nav.showMenu()` / `nav.buildMenu()` instead of
importing `menu/menu.ts`.

## Shared state (`state.ts`)

| Export | Contents |
|---|---|
| `app` | mode, planet, current flight `s`, menu choices, landers, mission or rescue, warp, record, test hooks |
| `input` | the pilot's controls of this step, passed to the sim |
| `keys`, `touch` | what is held down now |
| `cam` | flight camera, and the briefing (`cam.fly`) |

`app.s` is replaced at every flight start and whenever the lander is parked (`parkShip`): read it when needed, never
keep it in a module variable. State used by one file stays private in that file.

## Modes (`app.mode`)

```
 menu --start()--> flight --finish()--> end --again()--> flight, or menu after a delivery
   ^                  |                  |
   +----showMenu()----+------------------+
```

- `menu`: also while the builder or a briefing in it is open (`builder.active`).
- `flight`: with `inBriefing()` true the fly-over runs and no sim steps happen.
- `end`: after 1.0 s (landed) or 2.2 s (crashed) `showResult()` fills the result window and shows a button for it.

## Frame loop (`loop.ts`)

1. `governResolution`; `dt` = frame time, at most 0.05 s.
2. In `flight`, `stepFlight`: `readInput`, `checkWarp`, add time, then for each 1/120 s: autopilot (tests),
   `recordStep`, `S.advance`. Then `handleEvents` and, if the flight is over, `finish`.
3. In `end`: count down to `showResult`.
4. `builder.beforeUpdate`, `ship.update`, `builder.frame`, `updateAir`, `debris.update`, `updateFlightHud` (not in
   the menu), `world.setSun`, `world.align`, near plane, `updateMarkers`, `placeCamera`, screen marks, base, orbit
   object, orbit map, `world.update`, `renderer.render`, `debugFrame`.

Order matters: markers use the aligned planet, screen marks use the placed camera. Time warp means more steps per
frame, never a longer step.

## Input (`input/`)

- `keyboard.ts`: one press = one action; held keys go into `keys`.
- `controls.ts`: thrust lever and tilt pad fill `touch`; switches act at once.
- `read-input.ts`: turns both into `input` each frame, relative to the camera.
- `touch-guards.ts`: swallows touches on `#hud` and the canvas. Use `tap()` or `bindPointer()` from `dom.ts` there.

## Recording and replay (`recording.ts`)

- Every pilot action goes through `doAct(name)`, which records it and calls `S.act`. Calling `S.act` directly
  breaks replays.
- `recordStep` rounds the inputs and `s.limit` to 3 decimals **before** the step and records changes.
- Events: `[step,'a',name]` action, `[step,'i',thrust,rcs,rcsZ]` input, `[step,'l',limit]` thrust limit,
  `[step,'t',tx,ty,tz]` side jets. The player is `tests/replay-lib`; a new event kind needs both sides.
- `flightRecord()` is what "Flug exportieren" saves; `npm run replay -- file.json` prints it.

The app writes few state fields: `s.limit` (recorded), `uiMsg`, `uiRcs`, `predPath`, `predPathAt` (not physics), and
the parked pose of the menu lander. Do not add writes to physics fields.

## Test handle (`test-handle.ts`)

`window.__crashland` serves `tests/e2e`: `S`, `state`, `mode`, `record`, `startSeed(planet, seed)`, `start(id)`,
`setAutopilot(fn)`, `setSettings`, `setWind`, `setTimeScale`, `setWarp`, `act`, `go`, `exportFlight`, plus scene
objects. Keep names and behaviour stable. URL: `?speed=1..50` (faster sim), `?debug` (overlay, also F3).

## Recipes

- **Key or button:** action in the sim -> `doAct('name')` from `keyboard.ts` and `tap(...)` in `controls.ts`; button in
  `index.html`; help text in `index.html`.
- **Difficulty setting:** field in `src/sim/types/settings.ts`, default in `src/sim/settings.ts`, use it in the sim, row in
  `menu/difficulty.ts` plus its container in `index.html`, factor in `settingsBonus` and suffix in `bestKey` (`rating.ts`).
