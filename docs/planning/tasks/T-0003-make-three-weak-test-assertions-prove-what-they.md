---
id: T-0003
title: Make three weak test assertions prove what they claim
prd: PRD-0002
status: ready
priority: 2
size: S
role: coder-small
depends_on: []
context:
  - tests/AGENTS.md
  - tests/pads.test.ts
  - tests/landings.test.ts
  - tests/rescue.test.ts
touches:
  - tests/pads.test.ts
  - tests/landings.test.ts
  - tests/rescue.test.ts
  - docs/architecture/modules/tests.md
verify:
  - ! grep -n "S.terrainHeight(150, 40), S.terrainHeight(150, 40)" tests/pads.test.ts
  - ! grep -n "S.trackMiss(s0) ? s.z : 0" tests/landings.test.ts
  - ! grep -n "m!.ok" tests/rescue.test.ts
  - npm run typecheck
  - node tools/module-map.ts --check
  - node --test tests/pads.test.ts tests/landings.test.ts tests/rescue.test.ts
created: 2026-12-22
updated: 2026-12-22
---

## Goal

Three assertions can never fail for the reason they were written, or crash instead of reporting. Replace them.
All three replacements were tried and pass with today's code.

## Steps

1. `tests/pads.test.ts`, test "without layout 2 the approach is unchanged (old replays)": the line `assert.equal(S.terrainHeight(150, 40), S.terrainHeight(150, 40));` compares a value with itself. Replace it with the lines below. (With layout 2 the same point is at -11.066 m, so the test now notices the rough ground.)

   ```ts
   const h = S.terrainHeight(150, 40);
   assert.ok(Math.abs(h - -10.3493) < 1e-3, `height ${h}`);
   ```
2. `tests/landings.test.ts`, test "missed orbit on ...": in the last assertion replace `Math.abs(S.trackMiss(s0) ? s.z : 0) < 60` with `Math.abs(s.z) < 60`. Keep the message.
3. `tests/rescue.test.ts`, test "meeting plans: ...": replace `plans.some((m) => m!.ok)` with `plans.some((m) => m?.ok)`, so a missing plan gives the message and not a TypeError.
4. Run `npm run docs:map` (it updates the module map if a file was added, removed or renamed or a header changed). That is expected; never edit those files by hand.

## Acceptance criteria

- [ ] The three old expressions are gone.
- [ ] The three test files pass.

## Out of scope

- Do not change tolerances, seeds or other assertions.
- If a new assertion fails, do not adapt the number: block the task.

## Notes/handoff

<!-- Coder writes: what was done, what is left, surprises. -->
