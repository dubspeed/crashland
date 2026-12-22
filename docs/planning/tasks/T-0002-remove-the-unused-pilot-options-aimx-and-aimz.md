---
id: T-0002
title: Remove the unused pilot options aimX and aimZ
prd: PRD-0002
status: ready
priority: 1
size: S
role: coder-small
depends_on: []
context:
  - tests/AGENTS.md
  - tests/pilots.ts
touches:
  - tests/pilots.ts
  - docs/architecture/modules/tests.md
verify:
  - ! grep -rnE "aimX|aimZ" tests --include=*.ts
  - npm run typecheck
  - node tools/module-map.ts --check
  - node --test tests/replay.test.ts
created: 2026-12-22
updated: 2026-12-22
---

## Goal

The test autopilots in `tests/pilots.ts` document and declare two options, `aimX` and `aimZ`, that no code reads.
Remove them, so nobody relies on an option that does nothing.

## Steps

1. Open `tests/pilots.ts`. In the header comment replace `chute (false = never), aimX/aimZ (target),` with `chute (false = never),`.
2. In `interface PilotOptions` delete exactly these two lines: `aimX?: number;` and `aimZ?: number;`.
3. Run `npm run docs:map`. It rewrites the line counts in `docs/architecture/modules/tests.md`. That is expected; never edit those files by hand.
4. Run the `verify` commands.

## Acceptance criteria

- [ ] `grep -rnE "aimX|aimZ" tests --include=*.ts` prints nothing.
- [ ] `npm run typecheck` passes.
- [ ] `node --test tests/replay.test.ts` passes (the flights are unchanged).

## Out of scope

- Do not change any other option, comment or function in `tests/pilots.ts`.
- Do not add an import to `tests/pilots.ts` (its source is also run inside the browser).
- Do not change `tests/golden.json`.

## Notes/handoff

<!-- Coder writes: what was done, what is left, surprises. -->
