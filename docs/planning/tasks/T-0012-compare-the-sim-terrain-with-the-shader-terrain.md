---
id: T-0012
title: Compare the sim terrain with the shader terrain on the GPU
prd: PRD-0002
status: ready
priority: 2
size: M
role: coder
depends_on: []
context:
  - tests/AGENTS.md
  - tests/browser.ts
  - src/render/moon/terrain.ts
  - src/render/moon/uniforms.ts
  - src/render/moon/glsl.ts
  - src/render/moon/glsl-uniforms.ts
  - src/render/moon/glsl-height.ts
  - docs/guides/testing.md
touches:
  - tests/terrain-lib.ts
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
A prototype of exactly this method worked (8 s, largest difference 0.025 m).

## Steps

1. Create `tests/terrain-lib.ts`, no browser code in it. It exports `terrainCases()`, which returns 13 cases `{ name, uniforms, dirs, heights, radii, edge }`:
   - each of `S.ORBIT_PLANETS` with settings `{}`, once with points up to 12000 m and once up to 1500 m from the pad (8 cases);
   - `S.PLANETS[0]` with `{ site, layout: 2 }` for each of `S.SITE_IDS`, up to 600 m (4 cases);
   - `S.PLANETS[2]` with `{}`, up to 600 m (1 case).
2. For each case call `S.newRound(planet, 0, 3, settings, {})` first (terrain is module state), then sample 4000 points: `r = rmax * Math.sqrt(rnd())`, `a = rnd() * 2 * Math.PI`, `x = r cos a`, `z = r sin a`, with one fixed small generator (`q = (q * 16807) % 2147483647`, start 1). `heights` = `S.terrainHeight(x, z)`. `dirs` = unit vector in the planet frame, with `R = S.surfaceR(planet)`, `l = x / R`, `b = z / R`: `(cos b * sin l, cos b * cos l, sin b)`.
3. `uniforms`: call `createUniforms(THREE, R, edge, 0x888888, 0x444444, moonFeatures(id, R))` with `edge = S.surfaceEdge(planet)`, `id = S.surfaceId(planet)`; import it from `src/render/moon/uniforms.ts` and `moonFeatures` from `src/sim/terrain/relief-features.ts` (tests may do this). Set `uSite` to the index of the site in `S.SITE_IDS` (`plain` if none), and `uRough`, `uPads`, `uPadS` exactly as `setPads` in `terrain.ts` does, from `S.terrainPadList()` and `S.terrainRoughOn()`. Convert every uniform to `{ n, data }` (`n` = 1, 3 or 4 components, `data` = flat number list) so it can go to the page as JSON. Leave out `uCam`, `uNV`, `uDetail`, `uDetailK`.
4. Create `tests/terrain-gpu.ts` (Node script, header comment). Start Chromium with `loadChromium()` and the args `['--use-gl=angle', '--use-angle=swiftshader']`, open one page (no URL needed) and evaluate each case in WebGL2 with transform feedback:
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
   - set the uniforms with `uniform1fv` / `uniform3fv` / `uniform4fv` (skip those without a location); draw `gl.POINTS` with `RASTERIZER_DISCARD`; read back with `getBufferSubData`. Throw on compile or link errors with the info log.
5. Compare: the largest `|height - gpu|` per case must be below 0.05 m. Leave out points with `edge - 300 < r < edge - 250`: there the two really differ by up to 5.7 m. That is a known defect with its own task (T-0018); name it in a comment. Print one line per case (name, largest difference, where) and exit with 1 on a failure.
6. `package.json`: add the script `"test:gpu": "node tests/terrain-gpu.ts"` after `test:full`. It is not part of `check` or CI, because Playwright is not a dependency.
7. Docs: a short section "Terrain on the GPU" in `docs/guides/testing.md` (run it after any change in `src/sim/terrain/` or `src/render/moon/glsl*.ts`); a line for both files in `tests/AGENTS.md`; in `src/sim/AGENTS.md` replace "; no test compares it with the shader" with ", and `npm run test:gpu` (sim against shader)"; in `docs/architecture/render.md` replace "no automatic test catches that" (it runs over a line break) with "`npm run test:gpu` compares them"; delete the row "JS and GLSL terrain are twins without a test" in `docs/architecture/known-issues.md`.
8. Run `npm run docs:map` (it updates the module map if a file was added, removed or renamed or a header changed). That is expected; never edit those files by hand.

## Acceptance criteria

- [ ] `npm run test:gpu` prints 13 cases, all below 0.05 m, and exits with 0.
- [ ] Changing one number in `src/render/moon/glsl-height.ts` or `glsl-site.ts` makes it exit with 1 (try it, then undo it).
- [ ] `npm test` does not start a browser.

## Out of scope

- Do not change anything in `src/` except the one sentence in `src/sim/AGENTS.md`.
- Do not raise the tolerance or widen the left-out ring.
- Do not fix the defect in the ring here.

## Notes/handoff

<!-- Coder writes: what was done, what is left, surprises. -->
