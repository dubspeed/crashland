---
id: T-0023
title: Remove baseSlot, a copy of slotPos
prd: PRD-0004
status: draft
priority: 4
size: S
role: coder-small
depends_on: []
context:
  - src/game/AGENTS.md
  - src/sim/cargo-missions.ts
  - src/sim/index.ts
  - src/game/base.ts
  - tests/builder.test.ts
  - docs/architecture/known-issues.md
touches:
  - src/sim/cargo-missions.ts
  - src/sim/index.ts
  - tests/builder.test.ts
  - docs/architecture/known-issues.md
  - docs/architecture/modules/sim.md
  - docs/architecture/modules/tests.md
verify:
  - ! grep -rn "baseSlot" src tests
  - npm run typecheck
  - node tools/module-map.ts --check
  - node --test tests/builder.test.ts
created: 2026-12-22
updated: 2026-12-22
---

## Goal

`baseSlot` (`src/sim/cargo-missions.ts`) and `slotPos` (`src/game/base.ts`) are the same formula. The game uses only `slotPos`;
`baseSlot` is only used by a test. Let the test check the real one and delete the copy.

## Steps

1. `tests/builder.test.ts`: import `slotPos` from `../src/game/base.ts` and replace `S.baseSlot(k)` with `slotPos(k)`.
2. `src/sim/cargo-missions.ts`: delete the function `baseSlot` and its comment. `src/sim/index.ts`: remove `baseSlot` from the export list.
3. If the header comment of `src/sim/cargo-missions.ts` names `baseSlot`, correct it. Delete the row about `baseSlot` in `docs/architecture/known-issues.md`.
4. Run `npm run docs:map`. It rewrites the line counts in `docs/architecture/modules/sim.md`, `docs/architecture/modules/tests.md`. That is expected; never edit those files by hand.

## Acceptance criteria

- [ ] `grep -rn baseSlot src tests` prints nothing.
- [ ] `tests/builder.test.ts` passes.

## Out of scope

- Do not change `slotPos`: its numbers place modules in saved bases.
- Do not touch `baseBonus`.

## Notes/handoff

<!-- Coder writes: what was done, what is left, surprises. -->
