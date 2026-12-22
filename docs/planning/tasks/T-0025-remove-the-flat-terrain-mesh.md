---
id: T-0025
title: Remove the flat terrain mesh
prd: PRD-0004
status: draft
priority: 5
size: S
role: coder-small
depends_on:
  - T-0019
context:
  - src/render/AGENTS.md
  - src/render/world.ts
  - src/render/world/flat-ground.ts
  - src/render/world/rocks.ts
  - src/sim/planets.ts
  - docs/architecture/render.md
  - docs/architecture/known-issues.md
touches:
  - src/render/world.ts
  - src/render/world/flat-ground.ts
  - src/render/world/hash.ts
  - src/render/world/rocks.ts
  - docs/architecture/render.md
  - docs/guides/ui-art-findings.md
  - docs/architecture/known-issues.md
  - docs/architecture/modules/render.md
verify:
  - ! grep -rnE "flatGround|flat-ground" src docs/architecture/render.md docs/architecture/modules
  - npm run typecheck
  - npm run check:files
  - node tools/module-map.ts --check
  - npm run e2e -- luna-orbit terra
created: 2026-12-22
updated: 2026-12-22
---

## Goal

Every planet is drawn as a sphere: `surfaceR(planet)` (`src/sim/planets.ts`) is never 0. The flat terrain mesh in
`src/render/world/flat-ground.ts` is therefore never built. Remove it, but keep its helper `hash`, which places the rocks.

## Needs

Playwright with Chromium, installed locally or globally. It is not a dependency of this repo. If it is missing, block the
task: do not install it, do not add it to `package.json`, and do not skip the command.

## Steps

1. Create `src/render/world/hash.ts` with a header comment and the function `hash` from `flat-ground.ts`, unchanged. Import it in `src/render/world/rocks.ts` from `./hash.ts`; leave the line `rocks.userData.shared = true` that T-0019 added.
2. Delete `src/render/world/flat-ground.ts`.
3. `src/render/world.ts`, `buildGround`: remove the `if (curveR)` / `else` around the terrain and keep the body of the `if`. Remove the import of `flatGround`. The first line of `buildGround` stays as T-0019 left it.
4. `docs/architecture/render.md`: delete the sentence "`flatGround` is a fallback that no planet uses." Delete the row about the flat terrain in `docs/architecture/known-issues.md` and the line "Flat-ground terrain path looks unused" in `docs/guides/ui-art-findings.md`.
5. Run `npm run docs:map` (it updates the module map if a file was added, removed or renamed or a header changed). That is expected; never edit those files by hand.

## Acceptance criteria

- [ ] The rocks stand where they stood before (same formula).
- [ ] All levels show their ground, without console errors.

## Out of scope

- Leave the other `curveR` branches (`pad.ts`, `curve.ts`, `align`, side pads) as they are.
- Do not change `src/sim/planets.ts`.

## Notes/handoff

<!-- Coder writes: what was done, what is left, surprises. -->
