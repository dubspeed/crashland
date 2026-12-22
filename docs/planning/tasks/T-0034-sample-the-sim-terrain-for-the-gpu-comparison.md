---
id: T-0034
title: Sample the sim terrain for the GPU comparison
prd: PRD-0002
status: ready
priority: 2
size: S
role: coder
depends_on: []
context:
  - tests/AGENTS.md
  - src/sim/index.ts
  - src/render/moon/uniforms.ts
  - src/render/moon/glsl-uniforms.ts
  - src/render/moon/terrain.ts
  - src/sim/terrain/relief-features.ts
  - docs/guides/testing.md
touches:
  - tests/terrain-lib.ts
  - tests/terrain-lib.test.ts
  - docs/guides/testing.md
  - tests/AGENTS.md
  - docs/architecture/modules/tests.md
verify:
  - node --test tests/terrain-lib.test.ts
  - npm run typecheck
  - npm run check:files
  - node tools/module-map.ts --check
created: 2026-12-22
updated: 2026-12-22
---

## Goal

The ground exists twice: in the sim (`S.terrainHeight`) and as GLSL in `src/render/moon/`. T-0012 will compare them in a
browser. This task prepares the data in plain Node: sample points with the sim's height, and the shader uniforms for the
same terrain. No browser is needed here.

## Needs

Nothing special.

## Steps

1. Create `tests/terrain-lib.ts` with this content (tried). It may import `uniforms.ts` and `relief-features.ts` directly, past the public API; that is allowed for this test file.

   ```ts
   // Terrain samples for comparing sim and shader: points with the sim's height, and the shader uniforms that belong to
   // them. Plain data, no browser. Entry point: terrainCases().
   import * as THREE from 'three';
   import * as S from '../src/sim/index.ts';
   import type { Planet, Settings } from '../src/sim/index.ts';
   import { createUniforms } from '../src/render/moon/uniforms.ts';
   import { moonFeatures } from '../src/sim/terrain/relief-features.ts';

   /** one uniform as plain data: n = components per element, data = all numbers in a row */
   export interface UniformData { n: 1 | 3 | 4; data: number[] }
   /** one terrain with sample points: dirs = unit vectors x, y, z in a row (planet frame), heights = sim ground height,
    *  radii = distance from the pad, edge = radius of the landing zone; all lengths in m */
   export interface TerrainCase { name: string; uniforms: Record<string, UniformData>; dirs: number[]; heights: number[]; radii: number[]; edge: number }

   const POINTS = 4000;
   const NOT_NEEDED = ['uCam', 'uNV', 'uDetail', 'uDetailK']; // not used by moonHeight

   function flat(v: unknown): UniformData {
     if (Array.isArray(v)) { const parts = v.map(flat); return { n: parts[0]!.n, data: parts.flatMap((p) => p.data) }; }
     if (typeof v === 'number') return { n: 1, data: [v] };
     if (v instanceof THREE.Color) return { n: 3, data: v.toArray() };
     if (v instanceof THREE.Vector4) return { n: 4, data: v.toArray() };
     throw new Error('unknown uniform type');
   }

   /** set up the planet's terrain in the sim, then sample it up to rmax m from the pad */
   function sample(name: string, planet: Planet, settings: Partial<Settings>, rmax: number): TerrainCase {
     S.newRound(planet, 0, 3, settings, {}); // (the terrain is module state of the sim)
     const R = S.surfaceR(planet), edge = S.surfaceEdge(planet), id = S.surfaceId(planet), pads = S.terrainPadList();
     const u = createUniforms(THREE, R, edge, 0x888888, 0x444444, moonFeatures(id, R));
     // like setSite and setPads in src/render/moon/terrain.ts
     u.uSite.value = S.SITE_IDS.indexOf(settings.site ?? 'plain');
     u.uRough.value = S.terrainRoughOn() ? 1 : 0;
     for (let i = 0; i < 2; i++) { const p = pads[i]; u.uPads.value[i]!.set(p?.x ?? 0, p?.z ?? 0, p?.r ?? 0, p?.h0 ?? 0); u.uPadS.value[i] = p?.kind === 'spire' ? 1 : 0; }
     let q = 1;
     const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647;
     const dirs: number[] = [], heights: number[] = [], radii: number[] = [];
     for (let i = 0; i < POINTS; i++) {
       const r = rmax * Math.sqrt(rnd()), a = rnd() * 2 * Math.PI, x = r * Math.cos(a), z = r * Math.sin(a), l = x / R, b = z / R;
       heights.push(S.terrainHeight(x, z)); radii.push(r);
       dirs.push(Math.cos(b) * Math.sin(l), Math.cos(b) * Math.cos(l), Math.sin(b));
     }
     const uniforms = Object.fromEntries(Object.entries(u).filter(([k]) => !NOT_NEEDED.includes(k)).map(([k, v]) => [k, flat(v.value)]));
     return { name, uniforms, dirs, heights, radii, edge };
   }

   /** 13 terrains: every orbit planet far out and close in, every landing site with side pads, one plain approach */
   export function terrainCases(): TerrainCase[] {
     return [
       ...S.ORBIT_PLANETS.flatMap((p) => [12000, 1500].map((r) => sample(`${p.id} ${r} m`, p, {}, r))),
       ...S.SITE_IDS.map((site) => sample(`luna ${site} with pads`, S.PLANETS[0]!, { site, layout: 2 }, 600)),
       sample('terra', S.PLANETS[2]!, {}, 600),
     ];
   }
   ```
2. Create `tests/terrain-lib.test.ts` with this content (tried: 2 tests pass in about 1 s):

   ```ts
   // The terrain samples for the GPU comparison: 13 cases, sound points, and uniforms that fit the shader's declarations.
   // No browser. Runtime about 1 s.
   import { test } from 'node:test';
   import assert from 'node:assert/strict';
   import { MOON_UNIFORMS_GLSL } from '../src/render/moon/glsl-uniforms.ts';
   import { terrainCases } from './terrain-lib.ts';

   const cases = terrainCases();

   test('13 cases of 4000 points: unit directions, finite heights that are not all the same', () => {
     assert.equal(cases.length, 13);
     assert.equal(new Set(cases.map((c) => c.name)).size, 13);
     for (const c of cases) {
       assert.equal(c.heights.length, 4000, c.name); assert.equal(c.radii.length, 4000, c.name); assert.equal(c.dirs.length, 12000, c.name);
       assert.ok(c.heights.every(Number.isFinite), c.name);
       assert.ok(new Set(c.heights).size > 1000, `${c.name}: flat ground`);
       for (let i = 0; i < 12000; i += 3) assert.ok(Math.abs(Math.hypot(c.dirs[i]!, c.dirs[i + 1]!, c.dirs[i + 2]!) - 1) < 1e-9, c.name);
     }
   });

   test('every uniform of the shader is there, with the declared type and length', () => {
     const declared = [...MOON_UNIFORMS_GLSL.matchAll(/uniform (float|vec3|vec4) (\w+)(?:\[(\d)\])?;/g)]
       .map(([, type, name, count]) => [name!, { float: 1, vec3: 3, vec4: 4 }[type!]!, +(count ?? 1)] as const);
     assert.ok(declared.length > 15);
     for (const c of cases) {
       assert.deepEqual(Object.keys(c.uniforms).sort(), declared.map(([name]) => name).sort(), c.name);
       for (const [name, n, count] of declared) {
         assert.equal(c.uniforms[name]!.n, n, `${c.name}: ${name}`); assert.equal(c.uniforms[name]!.data.length, n * count, `${c.name}: ${name}`);
         assert.ok(c.uniforms[name]!.data.every(Number.isFinite), `${c.name}: ${name}`);
       }
     }
   });
   ```
3. `docs/guides/testing.md`: in the table "What each file proves" add after the `pads.test.ts` row: "| `terrain-lib.test.ts` | the terrain samples for the GPU comparison are sound and fit the shader's uniforms |". In the list "Helpers, not tests" add: "- `terrain-lib.ts`: `terrainCases`, 13 terrains with sample points, sim heights and shader uniforms."
4. `tests/AGENTS.md`: add under "Files" the line "- `terrain-lib`: terrain samples and shader uniforms as plain data; `terrain-lib.test` checks them."
5. Run `npm run docs:map` (it updates the module map if a file was added, removed or renamed or a header changed). That is expected; never edit those files by hand.

## Acceptance criteria

- [ ] `node --test tests/terrain-lib.test.ts` reports 2 passing tests.
- [ ] Adding `'uSite'` to `NOT_NEEDED` makes the second test fail (try it, then undo it).

## Out of scope

- Do not change anything in `src/`.
- Do not start a browser and do not compare with the shader: that is T-0012.

## Notes/handoff

<!-- Coder writes: what was done, what is left, surprises. -->
