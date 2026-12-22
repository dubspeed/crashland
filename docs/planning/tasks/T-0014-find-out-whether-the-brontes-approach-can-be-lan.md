---
id: T-0014
title: Find out whether the Brontes approach can be landed
prd: PRD-0002
status: ready
priority: 3
size: M
role: planner
depends_on: []
context:
  - tests/pilots.ts
  - tests/landings.test.ts
  - tests/replay-lib.ts
  - src/sim/planets.ts
  - docs/guides/testing.md
  - docs/architecture/known-issues.md
touches:
  - docs/planning/tasks/*.md
  - docs/architecture/known-issues.md
verify:
  - grep -q "Brontes approach" docs/architecture/known-issues.md
  - npm run task -- validate
created: 2026-12-22
updated: 2026-12-22
---

## Goal

`tests/landings.test.ts` says every level is landable, but no test lands the Brontes approach (level id `brontes`). The
autopilots crashed in 40 of 40 flights (20 with and 20 without `layout: 2`, calm, default lander): the fuel runs out
and they hit at about 40 m/s. The golden flight "brontes retro2 wind1 seed2" is a crash too. Find out whether the pilot
or the level is to blame, and plan the fix.

This is a planner task (role `planner`), never one for a coder: it creates a follow-up task or an owner question. That is
why `touches` has the pattern `docs/planning/tasks/*.md`; use it only for this file and a new follow-up task.

## Steps

1. With scripts outside the repo, fly `brontes` with `makePilot` variants: chute at different heights, `chute: false`, earlier and later braking, `mode` `hold` and `retro2`, settings `fuel: 2`, starts `alt: 0` and `alt: 1`, and a hand-written optimal burn. 20 seeds each.
2. Compare with the budget: Δv needed (fall speed plus gravity losses, chute included) against Δv available (`src/sim/planets.ts`, default build).
3. Decide: (a) landable with player controls, so the pilot needs a better strategy: create a draft task that extends `tests/pilots.ts` and adds Brontes to `tests/landings.test.ts`; or (b) not landable by default: write a question for the owner (more fuel, lower start, or meant to need the builder), with numbers.
4. Add one row "Brontes approach" with the result and the numbers to `docs/architecture/known-issues.md`.
5. Write the measurements into the handoff note.

## Acceptance criteria

- [ ] The handoff note has landing rate and touchdown speed for each strategy.
- [ ] There is a follow-up task (a), or a clear owner question with options and numbers (b).
- [ ] `known-issues.md` has the result.

## Out of scope

- No change to code, tests or `tests/golden.json`.
- No balancing decision: that is the owner's.

## Notes/handoff

<!-- Coder writes: what was done, what is left, surprises. -->
