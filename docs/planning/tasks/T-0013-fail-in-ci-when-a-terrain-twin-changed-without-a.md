---
id: T-0013
title: Fail in CI when a terrain twin changed without a GPU run
prd: PRD-0002
status: ready
priority: 3
size: S
role: coder-small
depends_on:
  - T-0012
  - T-0034
context:
  - tests/AGENTS.md
  - tests/replay.test.ts
  - src/render/moon/glsl.ts
  - src/render/moon/uniforms.ts
  - docs/guides/testing.md
touches:
  - tests/terrain-lib.ts
  - tests/terrain-gpu.ts
  - tests/terrain-twin.test.ts
  - tests/terrain-twin.json
  - docs/guides/testing.md
  - tests/AGENTS.md
  - docs/architecture/modules/tests.md
verify:
  - node --test tests/terrain-twin.test.ts
  - npm run test:gpu
  - npm run typecheck
  - node tools/module-map.ts --check
created: 2026-12-22
updated: 2026-12-22
---

## Goal

`npm run test:gpu` (T-0012) compares sim terrain and shader terrain, but CI has no browser. So store a fingerprint of
both sides after each successful GPU run, and let a normal Node test fail when a side changed since then.

## Needs

Playwright with Chromium, installed locally or globally. It is not a dependency of this repo. If it is missing, block the
task: do not install it, do not add it to `package.json`, and do not skip the command.

## Steps

1. Also read `tests/terrain-lib.ts` and `tests/terrain-gpu.ts`. T-0034 and T-0012 create them, so they could not be listed in `context`.
2. In `tests/terrain-lib.ts` add `fingerprint(): { shader: string; sim: string }`, both sha256 hex strings (`createHash` from `node:crypto`). `shader`: over `MOON_GLSL` plus the source text of `src/render/moon/uniforms.ts` (`readFileSync`). `sim`: over all `heights` of all `terrainCases()`, each with `toFixed(3)`, joined with commas.
3. In `tests/terrain-gpu.ts`, only after all cases passed, write `tests/terrain-twin.json` (`JSON.stringify(fingerprint(), null, 1)` and a newline) and print that it was written.
4. Create `tests/terrain-twin.test.ts` (header comment first): read the JSON, `assert.deepEqual(fingerprint(), stored, "the terrain changed: run npm run test:gpu, it compares sim and shader and updates terrain-twin.json")`. A missing file must fail, not be created.
5. Run `npm run test:gpu` once to create the JSON file.
6. `docs/guides/testing.md`: add the test to the table and one sentence to the section "Terrain on the GPU": never edit `terrain-twin.json` by hand. `tests/AGENTS.md`: name the new files under "Files" and add "Edit `terrain-twin.json` by hand" to the list under "Never".
7. Run `npm run docs:map` (it updates the module map if a file was added, removed or renamed or a header changed). That is expected; never edit those files by hand.

## Acceptance criteria

- [ ] `node --test tests/terrain-twin.test.ts` passes without a browser, in less than 5 s.
- [ ] Changing a number in `src/render/moon/glsl-noise.ts`, or one in `src/sim/terrain/relief.ts`, makes it fail with the message above (try both, then undo them).
- [ ] A failing `npm run test:gpu` does not write the JSON file.

## Out of scope

- Do not change anything in `src/`.
- Do not change the cases of T-0034 or the tolerance of T-0012.

## Notes/handoff

<!-- Coder writes: what was done, what is left, surprises. -->
