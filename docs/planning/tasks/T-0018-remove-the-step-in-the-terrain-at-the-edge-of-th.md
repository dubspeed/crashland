---
id: T-0018
title: Remove the step in the terrain at the edge of the landing zone
prd: PRD-0003
status: draft
priority: 2
size: S
role: coder-small
depends_on:
  - T-0012
  - T-0013
context:
  - src/sim/AGENTS.md
  - src/sim/terrain/height.ts
  - src/render/moon/glsl-height.ts
  - docs/guides/testing.md
touches:
  - src/sim/terrain/height.ts
  - tests/terrain-gpu.ts
  - tests/terrain-twin.json
  - docs/guides/testing.md
  - docs/architecture/modules/sim.md
  - docs/architecture/modules/tests.md
verify:
  - npm run test:gpu
  - npm run test:full
  - git diff --exit-code tests/golden.json
  - npm run typecheck
  - node tools/module-map.ts --check
created: 2026-12-22
updated: 2026-12-22
---

## Goal

In the sim the ground jumps by up to 6.4 m on a circle 1000 m from the pad (Luna 3.7, Mars 3.2, Terra 6.4, Brontes 4.9;
orbit levels). The planet's own relief is added from 1000 m on, but it already is not zero there. The shader adds it from
950 m on, so between 950 and 1000 m the drawn ground is up to 5.7 m beside the flown one. Give the sim the shader's rule.

## Needs

Playwright with Chromium, installed locally or globally. It is not a dependency of this repo. If it is missing, block the
task: do not install it, do not add it to `package.json`, and do not skip the command.

## Steps

1. Also read `tests/terrain-gpu.ts`. T-0012 creates it, so it could not be listed in `context`.
2. In `tests/terrain-gpu.ts` delete the rule that leaves out points between `edge - 300` and `edge - 250`, and its comment. Run `npm run test:gpu`: the orbit cases must fail now.
3. In `terrainHeightRaw` (`src/sim/terrain/height.ts`) change the condition and the first line of the block to:

   ```ts
   if (terrainEdge && r > terrainEdge - 300) { // (the planet's relief fades in from here on by itself; same rule in glsl-height.ts)
     const e = Math.min(1, Math.max(0, (r - (terrainEdge - 250)) / 250));
   ```
4. Run `npm run test:gpu` again. It passes and rewrites `tests/terrain-twin.json`.
5. If `docs/guides/testing.md` mentions the left-out ring, delete that.
6. Run `npm run docs:map` (it updates the module map if a file was added, removed or renamed or a header changed). That is expected; never edit those files by hand.

## Acceptance criteria

- [ ] `npm run test:gpu` passes for all points, largest difference below 0.05 m.
- [ ] `npm run test:full` passes (tried: 81 of 81).
- [ ] `tests/golden.json` is unchanged.

## Out of scope

- Do not regenerate `tests/golden.json`. None of its flights changes; if one does, block the task.
- Do not change the shader.
- Do not change the relief itself (`relief.ts`).

## Notes/handoff

<!-- Coder writes: what was done, what is left, surprises. -->
