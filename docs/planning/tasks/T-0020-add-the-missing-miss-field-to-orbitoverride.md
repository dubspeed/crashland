---
id: T-0020
title: Add the missing miss field to OrbitOverride
prd: PRD-0003
status: draft
priority: 4
size: S
role: coder-small
depends_on: []
context:
  - src/game/AGENTS.md
  - src/game/rescue.ts
  - src/app/flyover.ts
  - docs/architecture/known-issues.md
touches:
  - src/game/rescue.ts
  - src/app/flyover.ts
  - docs/architecture/known-issues.md
verify:
  - ! grep -n "as S.OrbitOverride" src/app/flyover.ts
  - npm run typecheck
  - node tools/module-map.ts --check
  - node --test tests/rescue.test.ts
created: 2026-12-22
updated: 2026-12-22
---

## Goal

`orbitFor` in `src/game/rescue.ts` returns orbits with a field `miss`, but the interface `OrbitOverride` in the same file does
not have it. `src/app/flyover.ts` works around that with type casts. Complete the type. Types only, no behaviour change.

## Steps

1. In `src/game/rescue.ts` add `miss?: number` at the end of `interface OrbitOverride`, and to its comment: "miss: m the orbit passes beside the base".
2. In `rescueText` (`src/app/flyover.ts`) replace both `(sc.orbitSet as S.OrbitOverride).miss` with `sc.orbitSet.miss` (keep the `!` of the second one). Leave the import of `S` if it is still used.
3. Delete the row "`OrbitOverride` in game lacks `miss`" from `docs/architecture/known-issues.md`.

## Acceptance criteria

- [ ] No cast to `S.OrbitOverride` is left in `src/app/flyover.ts`.
- [ ] `npm run typecheck` passes.

## Out of scope

- Do not merge the type with the sim's `OrbitOverride`.
- No change at run time.

## Notes/handoff

<!-- Coder writes: what was done, what is left, surprises. -->
