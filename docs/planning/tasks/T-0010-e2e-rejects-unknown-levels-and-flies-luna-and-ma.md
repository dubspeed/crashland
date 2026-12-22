---
id: T-0010
title: e2e rejects unknown levels and flies Luna and Mars
prd: PRD-0002
status: ready
priority: 3
size: S
role: coder-small
depends_on: []
context:
  - tests/AGENTS.md
  - tests/e2e.ts
  - docs/guides/testing.md
touches:
  - tests/e2e.ts
  - docs/guides/testing.md
  - docs/architecture/modules/tests.md
verify:
  - ! npm run e2e -- nonsense
  - npm run e2e -- nonsense 2>&1 | grep -q "unknown level nonsense"
  - npm run e2e -- luna mars
  - npm run typecheck
  - node tools/module-map.ts --check
created: 2026-12-22
updated: 2026-12-22
---

## Goal

`npm run e2e -- nonsense` flies nothing and prints "all levels ok". A coder with a typo in the level name believes the
run passed. Also, the header says every level is flown, but the Luna and Mars approaches are missing.

## Needs

Playwright with Chromium, installed locally or globally. It is not a dependency of this repo. If it is missing, block the
task: do not install it, do not add it to `package.json`, and do not skip the command.

## Steps

1. In `tests/e2e.ts` add at the top of `CASES`: `['luna', 0, 4, []],` and `['mars', 0, 2, []],`. Use exactly these seeds (tried: both land 0.2 m from the centre; Mars with seed 4 crashes).
2. Move the block `const only = ...` / `const cases = ...` up, directly after the `CASES` list, and split the line so that `JOBS` stays where it is or moves along. After it add:

   ```ts
   const unknown = only.filter((id) => !CASES.some(([c]) => c === id));
   if (unknown.length) { console.error(`unknown level ${unknown.join(', ')}; levels: ${[...new Set(CASES.map(([id]) => id))].join(', ')}`); process.exit(1); }
   ```
3. Move `const URL_BASE = await startPreview();` below this check, so a typo does not start a server.
4. Header comment: "every level flown" becomes "every level but the Brontes approach flown". Add the reason in the comment above `CASES`: "the autopilot cannot land the Brontes approach, see T-0014".
5. `docs/guides/testing.md`, section "End to end": "Terra, the four orbit levels, and Terra Orbit again with hints off" becomes "Luna, Mars, Terra, the four orbit levels, and Terra Orbit again with hints off". Add to the selection bullet: "An unknown level name is an error."
6. Run `npm run docs:map` (it updates the module map if a file was added, removed or renamed or a header changed). That is expected; never edit those files by hand.

## Acceptance criteria

- [ ] `npm run e2e -- nonsense` prints "unknown level nonsense" with the level names and exits with 1. (The exit code alone proves nothing: a broken build or missing Playwright also gives 1.)
- [ ] `npm run e2e -- luna mars` prints two `ok` lines.
- [ ] `npm run e2e` passes.

## Out of scope

- Do not change the autopilots (`tests/pilots.ts`) or the 30 m limit.
- Do not add a Brontes approach case.

## Notes/handoff

<!-- Coder writes: what was done, what is left, surprises. -->
