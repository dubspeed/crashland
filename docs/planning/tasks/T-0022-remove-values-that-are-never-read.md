---
id: T-0022
title: Remove values that are never read
prd: PRD-0004
status: draft
priority: 4
size: S
role: coder-small
depends_on: []
context:
  - src/sim/AGENTS.md
  - src/sim/state.ts
  - src/sim/types/state.ts
  - src/sim/constants.ts
  - src/app/state.ts
  - src/app/types.ts
  - src/ui/hud/radar.ts
  - docs/architecture/known-issues.md
touches:
  - src/sim/constants.ts
  - src/sim/index.ts
  - src/sim/state.ts
  - src/sim/types/state.ts
  - src/app/state.ts
  - src/app/types.ts
  - src/ui/hud/radar.ts
  - docs/architecture/known-issues.md
  - docs/architecture/modules/sim.md
  - docs/architecture/modules/app.md
  - docs/architecture/modules/ui.md
verify:
  - ! grep -rnE "limitDir|sasTorque|FUEL_MAX|const far = padD" src
  - ! grep -nE "log: (unknown|\[\])" src/sim/state.ts src/sim/types/state.ts
  - npm run typecheck
  - node tools/module-map.ts --check
  - npm test
  - git diff --exit-code tests/golden.json
created: 2026-12-22
updated: 2026-12-22
---

## Goal

Five values are never read: the state fields `sasTorque` and `log`, the input `limitDir`, `far` in the radar, and the
constant `FUEL_MAX` (nothing enforces a tank capacity). Remove them.

## Steps

1. `src/sim/types/state.ts`: delete the lines `sasTorque: number;` and `log: unknown[];`, and a comment that describes only them.
2. `src/sim/state.ts`, `createState`: delete `sasTorque: 0,` and `log: [],` from the object.
3. `src/app/types.ts`: delete `limitDir: number;` from `PilotInput`. `src/app/state.ts`: `input` becomes `{ thrust: false, rcs: 0 }`.
4. `src/ui/hud/radar.ts`: delete `const far = padD > RANGE;`. `padD` stays, it is used below; `RANGE` stays if it is used elsewhere in the file, otherwise delete it too.
5. `src/sim/constants.ts`: delete the line `export const FUEL_MAX = 600; ...`. `src/sim/index.ts`: in the list of constants, `ISP, FUEL_MAX, FOOT_X,` becomes `ISP, FOOT_X,` (nothing else changes there, so the file is not in `context`).
6. Delete the rows about `sasTorque` and `log`, `input.limitDir` and `far` in `docs/architecture/known-issues.md`.
7. Run `npm run docs:map` (it updates the module map if a file was added, removed or renamed or a header changed). That is expected; never edit those files by hand.

## Acceptance criteria

- [ ] The `verify` commands pass, with `tests/golden.json` unchanged.

## Out of scope

- Do not remove other fields, even if they look unused.
- Do not regenerate `tests/golden.json`.
- Leave `side` in `src/ui/hud/alerts/hints.ts` alone: the owner decides about it (PRD-0003, question 3).

## Notes/handoff

<!-- Coder writes: what was done, what is left, surprises. -->
