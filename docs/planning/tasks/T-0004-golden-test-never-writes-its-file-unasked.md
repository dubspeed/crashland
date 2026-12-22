---
id: T-0004
title: Golden test never writes its file unasked
prd: PRD-0002
status: ready
priority: 2
size: S
role: coder-small
depends_on: []
context:
  - tests/AGENTS.md
  - tests/replay.test.ts
  - docs/guides/testing.md
touches:
  - tests/replay.test.ts
  - docs/guides/testing.md
  - docs/architecture/modules/tests.md
verify:
  - ! grep -n "UPDATE_GOLDEN ||" tests/replay.test.ts
  - ! grep -n "is written silently" docs/guides/testing.md
  - npm run typecheck
  - node tools/module-map.ts --check
  - node --test tests/replay.test.ts
  - git diff --exit-code tests/golden.json
created: 2026-12-22
updated: 2026-12-22
---

## Goal

`tests/replay.test.ts` compares ten reference flights with `tests/golden.json`. If that file is missing, the test
writes a new one and passes, and if flights are added to or removed from only one side it does not notice. It must
fail in both cases.

## Steps

1. In the test "golden snapshot: ..." change `if (process.env.UPDATE_GOLDEN || !existsSync(GOLDEN)) {` to `if (process.env.UPDATE_GOLDEN) {`.
2. Directly before `const want = JSON.parse(...)` add:

   ```ts
   assert.ok(existsSync(GOLDEN), 'tests/golden.json is missing: restore it with git');
   ```
3. Directly before the `for (const k of Object.keys(now))` loop add:

   ```ts
   assert.deepEqual(Object.keys(want), Object.keys(now), 'the list of reference flights changed');
   ```
4. In `docs/guides/testing.md` replace the sentence "A missing `golden.json` is written silently by the test, so never delete it." with "A missing `golden.json`, or a flight that is only on one side, fails the test. Restore the file with git."
5. Run `npm run docs:map` (it updates the module map if a file was added, removed or renamed or a header changed). That is expected; never edit those files by hand.
6. Try it: `mv tests/golden.json /tmp/golden.json`, run `node --test tests/replay.test.ts` (it must fail with "is missing" and create no file), then `mv /tmp/golden.json tests/golden.json`.

## Acceptance criteria

- [ ] With `tests/golden.json` moved away the test fails and does not create the file.
- [ ] With the file in place the test passes.
- [ ] `git diff tests/golden.json` is empty.

## Out of scope

- Do not regenerate or edit `tests/golden.json`, and do not run with `UPDATE_GOLDEN`.
- Do not change the list `REFERENCE`.

## Notes/handoff

<!-- Coder writes: what was done, what is left, surprises. -->
