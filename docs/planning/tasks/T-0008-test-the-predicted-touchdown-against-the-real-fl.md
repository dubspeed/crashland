---
id: T-0008
title: Test the predicted touchdown against the real flight
prd: PRD-0002
status: ready
priority: 2
size: S
role: coder-small
depends_on: []
context:
  - tests/AGENTS.md
  - src/sim/predict.ts
  - tests/pads.test.ts
  - docs/guides/testing.md
  - docs/architecture/known-issues.md
touches:
  - tests/predict.test.ts
  - docs/guides/testing.md
  - docs/architecture/known-issues.md
  - docs/architecture/modules/tests.md
verify:
  - node --test tests/predict.test.ts
  - npm run typecheck
  - npm run check:files
  - node tools/module-map.ts --check
created: 2026-12-22
updated: 2026-12-22
---

## Goal

`predictImpact` in `src/sim/predict.ts` draws the touchdown cross. It repeats the laws for drag, wind and curved
ground by hand, separately from the real step (`S.advance`). Add a test that coasts to the ground for real and compares.

## Steps

1. Create `tests/predict.test.ts` with this content (tried: passes in about 3 s; a drag law 10 % off in one place misses by up to 15 m and fails it):

   ```ts
   // predictImpact against the real step: the HUD's touchdown cross and time must agree with a flight that
   // really coasts to the ground. A change to drag, wind, chute or curvature in only one of them shows up here.
   // Runtime about 3 s.
   import { test } from 'node:test';
   import assert from 'node:assert/strict';
   import * as S from '../src/sim/index.ts';
   import type { SimState } from '../src/sim/index.ts';
   import { mustPlanet } from './replay-lib.ts';

   /** predict now, then coast to the ground without thrust; compare place (m) and time (s) */
   function compare(s: SimState, name: string, metres: number, seconds: number): void {
     const p = S.predictImpact(s)!, t0 = s.t;
     assert.ok(p, `${name}: no prediction`);
     while (s.status === 'flying' && s.t < t0 + 3000) S.advance(s, { thrust: false });
     assert.notEqual(s.status, 'flying', `${name}: never touched down`);
     const miss = Math.hypot(s.x - p.x, s.z - p.z), dt = Math.abs(s.t - t0 - p.t);
     assert.ok(miss < metres, `${name}: ${miss.toFixed(1)} m beside the prediction`);
     assert.ok(dt < seconds, `${name}: ${dt.toFixed(2)} s beside the prediction`);
   }

   test('free fall on the approach levels ends where predicted (calm and windy)', () => {
     for (const id of ['luna', 'mars', 'terra', 'brontes']) for (const wind of [0, 2]) for (const seed of [3, 11, 29]) {
       compare(S.newRound(mustPlanet(id), wind, seed, {}, {}), `${id} wind ${wind} seed ${seed}`, 3, 0.2);
     }
   });

   test('under the open canopy the descent ends where predicted', () => {
     for (const id of ['mars', 'terra']) for (const wind of [0, 2]) {
       const s = S.newRound(mustPlanet(id), wind, 3, {}, {});
       while (s.status === 'flying' && !(s.t > 1 && S.chuteSafe(s))) S.advance(s, { thrust: false });
       S.act(s, 'chute');
       while (s.status === 'flying' && s.chuteInflate < 1) S.advance(s, { thrust: false });
       compare(s, `${id} chute wind ${wind}`, 3, 0.3);
     }
   });

   test('a slowed orbit comes down where predicted, over kilometres of curved ground', () => {
     for (const id of ['luna-orbit', 'mars-orbit']) {
       const s = S.newRound(mustPlanet(id), 0, 1, {}, {});
       s.vx *= 0.85;
       compare(s, id, 25, 0.25);
     }
   });
   ```
2. In the table of `docs/guides/testing.md` ("What each file proves") add after the `pads.test.ts` row: "| `predict.test.ts` | the touchdown cross agrees with a real flight without thrust (free fall, open chute, slowed orbit) |".
3. In `docs/architecture/known-issues.md` extend the `predictImpact` entry: after "by hand." add " `tests/predict.test.ts` compares both."
4. Run `npm run docs:map` (it updates the module map if a file was added, removed or renamed or a header changed). That is expected; never edit those files by hand.

## Acceptance criteria

- [ ] `node --test tests/predict.test.ts` reports 3 passing tests.
- [ ] Changing `0.5 * rho` to `0.6 * rho` in `src/sim/predict.ts` makes it fail (try it, then undo it: `git diff src` must be empty).

## Out of scope

- Do not change anything in `src/`.
- Do not raise the tolerances. If a case fails, block the task.
- Terra Orbit and Brontes Orbit are left out on purpose: there the prediction assumes a chute that is not open yet.

## Notes/handoff

<!-- Coder writes: what was done, what is left, surprises. -->
