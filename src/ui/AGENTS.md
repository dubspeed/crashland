# src/ui: HUD, crew, navball, orbit map, builder

What the player reads during a flight and in the builder. Start menu, briefing and result window are in `src/app`.

## Never

- Import from `src/app` or `src/render`. What the UI needs from there is passed in.
- Change the sim or its state.
- Write UI text in another language than German. Use the exact wording from the task.
- Rename or remove an id or class without `grep -rn "<name>" src index.html tests`. The type check does not find it.
- Write to the DOM every frame if the value has not changed.

## Files to know

- `hud.ts` + `hud/index.ts`: `createHud()`; builds all panels and updates them in a fixed order.
- `hud/alerts/`: the message line. `warnings.ts` (always), `guidance.ts` (advice), `advisories.ts` (the rest).
- `hud/modes.ts`: names of the attitude modes. `hud/readouts.ts`: speed, height, title.
- `crew/lines.ts`: what the crew says. `crew/events.ts`: when.
- `builder/create-builder.ts` (wiring), `builder/session.ts` (state), `builder/types.ts` (what the app passes in).
- `navball.ts`, `orbitmap.ts` + `orbitmap/`.
- `dom.ts` (`byId`, `cls`), `format.ts` (German numbers).

## Add or change a HUD message

1. Choose the file: danger in `warnings.ts`, advice in `guidance.ts`, anything else in `advisories.ts`.
2. The first match wins. The position of your `if` is its priority; put it where the task says.
3. Advice must depend on `hints`. It is off when "realistic" is on, which is the default for new players.
4. `tests/e2e` expects some messages by text (`CASES`); update it if you change one of them.

## Add a HUD panel

1. Element with an id in `index.html`.
2. New file in `hud/` that exports a create or update function.
3. Create and call it in `hud/index.ts`.
4. Styles in the matching part of `src/styles/`; check phone sizes.

## Add a button in the HUD

A plain `click` listener does not fire on touch inside `#hud`. The element goes into `index.html`, the wiring into
`src/app/input/controls.ts` with `tap()`; see `src/app/AGENTS.md`.

## Verify

- `npm run typecheck` (1 s), `npm run check:files` (1 s), `npm run build` (seconds)
- Look at it with `npm run dev` on desktop and at phone size, upright and sideways.
- `npm run e2e` (2 to 4 min) if you changed messages or ids.

More: `docs/architecture/ui.md`, look and wording: `docs/guides/ui-style.md`.
