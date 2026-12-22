---
id: PRD-0002
title: Guard rails for small-context coders
status: approved
created: 2026-12-22
updated: 2026-12-22
gdd: []
---

## Problem

Most future work is done by coder AIs that see one task and a handful of files. They cannot notice a broken rule
elsewhere. Today several rules are only written down: the layer rule, the JS/GLSL terrain twins, the copy of the
flight laws in `predictImpact`, the DOM ids shared by `index.html` and the code. Some tests prove less than their
names say, and no test covers a button or a key.

## Goals

- `npm run check` fails when a coder breaks the layer rule or uses a DOM id that does not exist.
- A test fails when the predicted touchdown and the real flight drift apart.
- CI fails when the drawn ground or the flown ground changed and nobody compared the two again.
- UI behaviour (buttons, keys, phone layout) can be checked with one command, so UI tasks get a real `verify`.
- Tests and docs say what is true.

## Non-goals

- Fixing the game defects found on the way (PRD-0003 and PRD-0005), or removing dead code (PRD-0004).
- Unit tests for every module, or running a browser in CI.

## Player-facing behaviour

None.

## Acceptance criteria

- [ ] `npm run check` and CI run the layer check and the DOM id check.
- [ ] `npm test` contains the prediction test and the terrain fingerprint test.
- [ ] `npm run test:gpu` compares sim terrain and shader terrain within 0.05 m.
- [ ] `npm run test:ui` runs UI cases on a desktop and a touch phone page.
- [ ] No test compares a value with itself or writes `tests/golden.json` unasked.
- [ ] It is known, with numbers, whether the Brontes approach can be landed.

## Open questions

None block the work. Status `approved` comes from the technical director's mandate for the restructuring; the owner
has not reviewed this PRD separately.

Decision, JS relief against GLSL relief. Rejected: a GLSL interpreter in Node (new dependency, does not test 32-bit
GPU maths); parsing both sources (proves text, not heights); a browser run in CI (Playwright is not a dependency).
Chosen: run the real shader code headless in WebGL2 with transform feedback and compare heights, locally with
`npm run test:gpu` (a prototype took 8 s), plus a fingerprint file that makes plain Node tests in CI fail when either
side changed without a new GPU run. Measured difference today: 0.025 m at most, except in a ring 950 to 1000 m from
the pad, where a real defect exists (T-0018).

## Task breakdown

1. T-0002 Remove the unused pilot options `aimX` / `aimZ` (trial task for a small model).
2. T-0003 Three test assertions that prove less than they say.
3. T-0004 The golden test never writes its file unasked.
4. T-0005 `npm run replay` reads its arguments correctly.
5. T-0006 Layer check in `npm run check` and CI.
6. T-0007 DOM id check in `npm run check` and CI (after T-0006, same files).
7. T-0008 Prediction against the real flight.
8. T-0009 UI check in a browser. The UI tasks of PRD-0003 and PRD-0005 add one case file each (`tests/ui-cases/`).
9. T-0010 e2e: unknown level names fail, Luna and Mars are flown.
10. T-0011 Stale statements in docs and comments.
11. T-0034 Terrain samples and uniforms as plain data, then T-0012 GPU comparison of the terrain.
12. T-0013 Terrain fingerprint for CI (after T-0012).
13. T-0014 Is the Brontes approach landable? (planner)
