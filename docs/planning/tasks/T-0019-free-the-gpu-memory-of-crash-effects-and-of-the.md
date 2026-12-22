---
id: T-0019
title: Free the GPU memory of crash effects and of the old ground
prd: PRD-0003
status: draft
priority: 3
size: S
role: coder-small
depends_on:
  - T-0009
context:
  - src/render/AGENTS.md
  - src/render/debris.ts
  - src/render/world.ts
  - src/render/world/side-pads.ts
  - src/render/world/rocks.ts
  - docs/architecture/known-issues.md
touches:
  - src/render/debris.ts
  - src/render/world.ts
  - src/render/world/side-pads.ts
  - src/render/world/rocks.ts
  - tests/ui-cases/crash-memory.ts
  - docs/architecture/known-issues.md
  - docs/architecture/modules/render.md
  - docs/architecture/modules/tests.md
verify:
  - npm run test:ui -- crash
  - npm run typecheck
  - npm run check:files
  - node tools/module-map.ts --check
  - npm run e2e -- luna-orbit
created: 2026-12-22
updated: 2026-12-22
---

## Goal

Every smoke, dust and fireball particle of a crash has its own geometry and material, which are never disposed. Each crash
leaves some behind on the GPU (14 geometries measured per crash). A change of planet disposes geometries, even the rock model's shared one, but no
materials. Dispose what is dropped, and only that.

## Needs

Playwright with Chromium, installed locally or globally. It is not a dependency of this repo. If it is missing, block the
task: do not install it, do not add it to `package.json`, and do not skip the command.

## Steps

1. Also read `tests/ui-lib.ts` and, as an example, `tests/ui-cases/leave-flight.ts`. T-0009 creates them, so they could not be listed in `context`.
2. Create `tests/ui-cases/crash-memory.ts` with this content; `tests/ui-check.ts` finds it by itself. Run `npm run test:ui -- crash` before the fix: it must fail.

   ```ts
   // UI case: Crash effects give their GPU geometry back.
   import type { UiCase } from '../ui-lib.ts';

   export const uiCase: UiCase = {
     name: 'crash effects give their GPU geometry back',
     async run(page) {
       /** crash into Luna once, wait until the smoke is gone, start again: geometries on the GPU */
       const round = () => page.evaluate(async () => {
         const c = window.__crashland, wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
         c.startSeed(c.S.PLANETS[0], 4);
         Object.assign(c.state, { x: 0, z: 0, vx: 0, vz: 0, vy: -40, y: c.S.terrainHeight(0, 0) + 30 });
         await wait(7000);
         if (c.state.status !== 'crashed') throw new Error(`status ${c.state.status}`);
         c.startSeed(c.S.PLANETS[0], 4); await wait(500);
         return c.renderer.info.memory.geometries;
       });
       await round(); const first = await round(), second = await round();
       if (second > first) throw new Error(`${second - first} geometries left over`);
     },
   };
   ```
3. `src/render/debris.ts`: add inside `createDebris`, before `clear`, the function below. Use it in `clear()` (`for (const f of fx) removeFx(f);`) and at the end of `update()` (`if (k >= 1) { removeFx(f); fx.splice(i, 1); }`).

   ```ts
   /** take an effect out of the scene and free its GPU memory (every particle has its own geometry and material) */
   function removeFx(f: Fx) {
     scene.remove(f.obj);
     if (f.obj instanceof THREE.Mesh) { f.obj.geometry.dispose(); f.obj.material.dispose(); }
   }
   ```
4. `src/render/world/side-pads.ts`: move the disposing `traverse` of `buildSidePads` into an exported function, and call it there (`disposeTree(sideGroup)`):

   ```ts
   /** free the GPU memory of everything under `root`; geometry of objects marked userData.shared belongs to a model */
   export function disposeTree(root: THREE.Object3D): void {
     root.traverse((node) => { const o = node as THREE.Mesh<THREE.BufferGeometry, THREE.Material>; if (!o.userData.shared) o.geometry?.dispose(); o.material?.dispose?.(); });
   }
   ```
5. `src/render/world/rocks.ts`, function `build`: after `rocks.receiveShadow = true;` add `rocks.userData.shared = true; // the geometry belongs to the loaded model`.
6. `src/render/world.ts`, function `buildGround`: replace `frame.ground.traverse(...)` with `disposeTree(frame.ground);` and import `disposeTree` from `./world/side-pads.ts`.
7. Delete the three rows of "Rendering resources" and the heading from `docs/architecture/known-issues.md`.
8. Run `npm run docs:map` (it updates the module map if a file was added, removed or renamed or a header changed). That is expected; never edit those files by hand.

## Acceptance criteria

- [ ] The new case fails before the fix and passes after it.
- [ ] Changing between planets in the menu and flying shows ground, rocks and pads as before, without console errors.

## Out of scope

- Do not dispose the bodies of the wreck in `debris.ts`: they are parts of the lander and are used again.
- Do not dispose textures: the terrain's detail texture is shared by all planets.
- Do not change how effects look.

## Notes/handoff

<!-- Coder writes: what was done, what is left, surprises. -->
