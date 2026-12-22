---
id: T-0024
title: Use one set of DOM helpers
prd: PRD-0004
status: draft
priority: 5
size: S
role: coder-small
depends_on: []
context:
  - src/ui/AGENTS.md
  - src/ui/dom.ts
  - src/ui/format.ts
  - src/ui/builder/dom.ts
  - src/app/dom.ts
touches:
  - src/ui/builder/dom.ts
  - src/app/dom.ts
  - docs/architecture/modules/ui.md
  - docs/architecture/modules/app.md
verify:
  - test $(grep -rl "document.getElementById(id) as T" src | wc -l) -eq 1
  - npm run typecheck
  - npm run check:files
  - node tools/module-map.ts --check
  - npm run e2e -- terra
created: 2026-12-22
updated: 2026-12-22
---

## Goal

The lookup by id is written three times (`byId` in `src/ui/dom.ts`, `$` in `src/ui/builder/dom.ts` and in `src/app/dom.ts`), and
the German number format twice (`fmt` in `src/ui/format.ts`, `f` in `src/ui/builder/dom.ts`). Keep one definition of each;
the short names stay, so no caller changes.

Low value for the number of files it concerns: the owner may drop this task. Do it last.

## Needs

Playwright with Chromium, installed locally or globally. It is not a dependency of this repo. If it is missing, block the
task: do not install it, do not add it to `package.json`, and do not skip the command.

## Steps

1. `src/ui/builder/dom.ts`: replace the definitions of `$` and `f` with `export { byId as $ } from '../dom.ts';` and `export { fmt as f } from '../format.ts';`. Keep a one-line comment for each, and `nb` and `esc` as they are.
2. `src/app/dom.ts`: replace the definition of `$` with `export { byId as $ } from '../ui/dom.ts';`. Move its comment into that line.
3. If other code inside `src/app/dom.ts` uses `$`, import `byId` as well.
4. Run `npm run docs:map` (it updates the module map if a file was added, removed or renamed or a header changed). That is expected; never edit those files by hand.

## Acceptance criteria

- [ ] `document.getElementById(id) as T` is in `src/ui/dom.ts` only.
- [ ] No file other than the two `dom.ts` files changed in `src/`.

## Out of scope

- Do not rename `$`, `f` or `byId` at their callers.
- Do not touch the few direct `document.getElementById` calls elsewhere.

## Notes/handoff

<!-- Coder writes: what was done, what is left, surprises. -->
