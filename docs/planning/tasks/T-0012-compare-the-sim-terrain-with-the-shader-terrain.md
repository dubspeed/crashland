---
id: T-0012
title: Compare the sim terrain with the shader terrain on the GPU
prd: PRD-0002
status: ready
priority: 2
size: M
role: coder
depends_on:
  - T-0034
context:
  - tests/AGENTS.md
  - tests/browser.ts
  - src/render/moon/glsl.ts
  - src/render/moon/glsl-height.ts
  - src/render/moon/glsl-site.ts
  - docs/guides/testing.md
  - docs/architecture/render.md
  - docs/architecture/known-issues.md
touches:
  - tests/terrain-gpu.ts
  - package.json
  - docs/guides/testing.md
  - tests/AGENTS.md
  - src/sim/AGENTS.md
  - docs/architecture/render.md
  - docs/architecture/known-issues.md
  - docs/architecture/modules/tests.md
verify:
  - npm run test:gpu
  - npm run typecheck
  - npm run check:files
  - node tools/module-map.ts --check
created: 2026-12-22
updated: 2026-12-22
---

## Goal

The ground exists twice: in the sim (`S.terrainHeight`) and as GLSL in `src/render/moon/` (`moonHeight`). If they differ
the lander floats or sinks. Add `npm run test:gpu`: it runs the real shader code headless and compares heights.
A prototype of exactly this method worked (8 s, largest difference 0.026 m). Role `coder`: not a task for a small model.

## Needs

Playwright with Chromium, installed locally or globally. It is not a dependency of this repo. If it is missing, block the
task: do not install it, do not add it to `package.json`, and do not skip the command.

## Steps

1. Also read `tests/terrain-lib.ts`. T-0034 creates it, so it could not be listed in `context`. `terrainCases()` returns 13 cases with `name`, `uniforms`, `dirs`, `heights`, `radii` and `edge`.
2. Create `tests/terrain-gpu.ts` (Node script, header comment). Start Chromium with `loadChromium()` and the args `['--use-gl=angle', '--use-angle=swiftshader']`, open one page (no URL needed) and evaluate each case of `terrainCases()` in WebGL2 with transform feedback:
   - vertex shader:

   ```glsl
   #version 300 es
   #define varying out
   precision highp float;
   precision highp int;
   in vec3 dirIn;
   out float hOut;
   /* MOON_GLSL from src/render/moon/glsl.ts goes here */
   void main() { vec3 c; hOut = moonHeight(dirIn, 0.0, false, c); vMoonCol = c; gl_Position = vec4(0.0); }
   ```

   - any trivial fragment shader; `gl.transformFeedbackVaryings(program, ['hOut'], gl.SEPARATE_ATTRIBS)` before linking;
   - set the uniforms with `uniform1fv` / `uniform3fv` / `uniform4fv`, chosen by `n` (skip those without a location); draw `gl.POINTS` with `RASTERIZER_DISCARD`; read back with `getBufferSubData`. Throw on compile or link errors with the info log.
3. Compare: the largest `|height - gpu|` per case must be below 0.05 m. Leave out points whose distance `r` (from `radii`) is `edge - 300 < r < edge - 250`: there the two really differ by up to 5.7 m. That is a known defect with its own task (T-0018); name it in a comment. Print one line per case (name, largest difference, where) and exit with 1 on a failure.
4. `package.json`: add the script `"test:gpu": "node tests/terrain-gpu.ts"` after `test:full`. It is not part of `check` or CI, because Playwright is not a dependency.
5. Docs: a short section "Terrain on the GPU" in `docs/guides/testing.md` (run it after any change in `src/sim/terrain/` or `src/render/moon/glsl*.ts`); a line for `terrain-gpu` in `tests/AGENTS.md`; in `src/sim/AGENTS.md` replace "; no test compares it with the shader" with ", and `npm run test:gpu` (sim against shader)"; in `docs/architecture/render.md` replace "no automatic test catches that" (it runs over a line break) with "`npm run test:gpu` compares them"; delete the row "JS and GLSL terrain are twins without a test" in `docs/architecture/known-issues.md`.
6. Run `npm run docs:map` (it updates the module map if a file was added, removed or renamed or a header changed). That is expected; never edit those files by hand.

## Acceptance criteria

- [ ] `npm run test:gpu` prints 13 cases, all below 0.05 m, and exits with 0.
- [ ] Changing one number in `src/render/moon/glsl-height.ts` or `glsl-site.ts` makes it exit with 1 (try it, then undo it).
- [ ] `npm test` does not start a browser.

## Out of scope

- Do not change anything in `src/` except the one sentence in `src/sim/AGENTS.md`.
- Do not change the cases in `tests/terrain-lib.ts`.
- Do not raise the tolerance or widen the left-out ring.
- Do not fix the defect in the ring here.

## Notes/handoff

<!-- Coder writes: what was done, what is left, surprises. -->
