---
id: T-0021
title: Remove the camera views that cannot be chosen
prd: PRD-0004
status: draft
priority: 4
size: S
role: coder-small
depends_on:
  - T-0022
context:
  - src/app/AGENTS.md
  - src/app/camera.ts
  - src/app/camera-control.ts
  - src/app/state.ts
  - src/app/types.ts
  - docs/gdd/31-steuerung-hud.md
  - docs/gdd/analyse.md
  - docs/architecture/known-issues.md
touches:
  - src/app/camera.ts
  - src/app/state.ts
  - src/app/types.ts
  - docs/gdd/31-steuerung-hud.md
  - docs/gdd/analyse.md
  - docs/architecture/known-issues.md
  - docs/architecture/modules/app.md
verify:
  - ! grep -n "Schräg" docs/gdd/31-steuerung-hud.md docs/gdd/analyse.md
  - ! grep -rnE "oblique|topView|view === .top." src/app
  - npm run typecheck
  - npm run check:files
  - node tools/module-map.ts --check
  - npm run e2e -- terra luna-orbit
created: 2026-12-22
updated: 2026-12-22
---

## Goal

The camera code has four views, but the player can only choose two (`VIEWS` in `src/app/state.ts`: `chase` and `target`).
Remove `top` and `oblique`.

## Needs

Playwright with Chromium, installed locally or globally. It is not a dependency of this repo. If it is missing, block the
task: do not install it, do not add it to `package.json`, and do not skip the command.

## Steps

1. `src/app/types.ts`: `CamState.view` becomes `'chase' | 'target'`.
2. `src/app/state.ts`: `VIEWS` becomes `Record<CamState['view'], string>` (not `Partial`), and its trailing comment goes. In `src/app/camera-control.ts` nothing has to change.
3. `src/app/camera.ts`: delete `topView` and `obliqueView`, their two branches in `placeCamera` (the chain starts with `if (view === 'target')`), and the line `if (view === 'top') camera.position.set(...)` in `applyPitch`. Remove the parameter `view` of `applyPitch`. The canopy line becomes `ship.setCanopyAlpha(view === 'chase' ? 1 : 0.45);`.
4. In `applyPitch` keep `bx` / `bz`, which are still the fallback for `h <= 0.01`, but shorten the comment: no straight-down view any more. Remove "and the unused top / oblique ones" from the header comment.
5. `docs/gdd/31-steuerung-hud.md` (German): delete the line "Ansichten „Schräg“ und „Oben“ existieren intern noch, ...". `docs/gdd/analyse.md` (German), section "Altlasten und Widersprüche": the line "Modus „Senkrecht“ und Kameras „Schräg“/„Oben“ noch vorhanden, nicht mehr erreichbar." becomes "Modus „Senkrecht“ noch vorhanden, nicht mehr erreichbar." Delete the row about the views in `docs/architecture/known-issues.md`.
6. Run `npm run docs:map` (it updates the module map if a file was added, removed or renamed or a header changed). That is expected; never edit those files by hand.

## Acceptance criteria

- [ ] V switches between "Lander" and "Ziel" as before; dragging up and down works in both.
- [ ] A saved value `oblique` in `localStorage` (`crashland.view`) starts with the view `chase`.
- [ ] Neither `docs/gdd/31-steuerung-hud.md` nor `docs/gdd/analyse.md` mentions the views "Schräg" and "Oben" any more.

## Out of scope

- Do not touch `'top'` in `src/ui/orbitmap/`: that is the map's own view.
- Do not change `targetView` or the numbers of the chase view.

## Notes/handoff

<!-- Coder writes: what was done, what is left, surprises. -->
