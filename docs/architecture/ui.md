# UI (`src/ui`)

Purpose: structure of HUD, messages, crew, navball, orbit map and builder; coupling to HTML and CSS; text locations.
Read when: you change anything the player reads or presses.
Related: `modules/ui.md`, `../guides/ui-style.md` (look, wording), `app.md` (input, menus).

`src/ui` must not import `src/app` or `src/render` and must not change the sim. The app passes in what is needed.
The start menu, result window, briefings and research window are not here but in `src/app`.

## Entry points

| Entry | Creates | Created in |
|---|---|---|
| `hud.ts` | `createHud()` -> `update(s, input, yaw)`, `reset()`; also `setLabel`, `ICONS` | `src/app/instruments.ts` |
| `navball.ts` | `createNavball(padElement)` -> `draw(s, yaw)`; `padToTilt`, `ballFrame` for input | `src/app/instruments.ts` |
| `orbitmap.ts` | `createOrbitMap(canvas)` -> `draw(s)`, `visible`, `view`, `card` | `src/app/map.ts` |
| `builder.ts` | `createBuilder(deps)` -> open/close, `active`, frame hooks | `src/app/lander-builder.ts` |
| `crew.ts` | crew portraits and speech bubble | `hud/crew-panel.ts` |

## Flight HUD (`hud/`)

`hud/index.ts` creates all panels once and updates them every frame in a fixed order. One file per panel. The app
adds three things itself in `src/app/flight-hud.ts`: RCS button, meeting-plan chips, ground track with its chip.

### Message line (`#alert`)

`hud/alerts/index.ts` shows one message per frame: `warning(ctx, mem) ?? guidance(ctx) ?? advisory(ctx)`.
Inside each file the first match wins, so the position of an `if` is its priority.

| File | Contents | With hints off |
|---|---|---|
| `warnings.ts` | blackout, g-load, app messages (`s.uiMsg`), damage, heat, fuel, power | always shown |
| `guidance.ts` | deorbit, braking countdown, docking, landing thrust | most entries hidden |
| `advisories.ts` | rough ground, spent shield, night, panels, chute | depends on the entry |
| `hints.ts` | longer texts used by the two above | - |

The g limit of the g-load warning: `S.gLimitOf(s)` (`src/sim/ship-parts.ts`) is read in `hud/crew-panel.ts`, whose
`update` returns it; `hud/index.ts` passes it on as `minLimit` to `warnings.ts`.

`hints` is true only if `settings.hints` is on **and** `settings.realistic` is off. New players start with
`realistic: true`, so by default they see no hints. `tests/e2e` expects some messages by text and order.

## Crew (`crew/`)

`events.ts` maps flight events to line keys, `lines.ts` holds the German lines, `bubble.ts` shows one at a time.
`mood.ts` -> `expression.ts` -> `portrait.ts` draw the faces.

## Orbit map and navball

`orbitmap/side-view.ts` and `top-view.ts` are the two views; `projection.ts` is the shared mapping type. The
predicted path is `s.predPath`, computed by `src/app/markers.ts` only while the map is open. The navball marks
directions; `padToTilt` turns a pad direction into roll and pitch commands.

## Builder (`builder/`)

`create-builder.ts` only wires. `session.ts` holds the state. `BuilderDeps` in `types.ts` is what the app provides;
`BuilderContext` is what a briefing adds (title, empty slots, prices, locks, Start). The builder knows neither money
nor research: the app passes functions and HTML. Figures are in `figures.ts`, `planet-figures.ts`, `gauges.ts`;
warnings come from `S.buildWarnings`.

## Coupling to HTML and CSS

- Static elements are in `index.html` and are looked up by id without a null check (`byId` in `dom.ts`). Renaming or
  removing an id breaks at runtime, not in the type check. Before that: `grep -rn "the-id" src index.html`.
- Classes in HTML strings are styled in `src/styles/*.css`. Some are built dynamically (`w-warn`, `w-bad`).
- State classes on `body`: `building`, `flyover`, `mapopen`, `rcsmode`, `dbg`.
- Touches inside `#hud` are swallowed (`src/app/input/touch-guards.ts`), so `click` does not follow a tap. Buttons in
  the HUD need `tap()` from `src/app/dom.ts` or a pointer handler.
- Panels run every frame: write to the DOM only when a value changed where that is costly.

## Where German text lives

| Text | Place |
|---|---|
| static labels, help | `index.html` |
| HUD messages, mode names, crew lines | `src/ui/hud/alerts/`, `src/ui/hud/modes.ts`, `src/ui/crew/lines.ts` |
| builder labels, warnings | `src/ui/builder/` |
| menus, briefings, result, warp and dock messages | `src/app/` (`menu/`, `mission-builder.ts`, `result*.ts`, `warp.ts`, `loop.ts`) |
| planets, parts, sites, crew, cargo, crash reasons, grades | `src/sim/` data tables and `step/touchdown.ts` |
| payout lines, ring and branch names, rescue stories | `src/game/` |

There is no translation layer. Numbers use German formatting (`format.ts`, `toLocaleString('de-DE')`).
