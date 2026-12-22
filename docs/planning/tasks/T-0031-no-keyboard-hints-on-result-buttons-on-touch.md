---
id: T-0031
title: No keyboard hints on result buttons on touch
prd: PRD-0005
status: draft
priority: 4
size: S
role: coder-small
depends_on:
  - T-0009
context:
  - src/styles/AGENTS.md
  - src/styles/01-base.css
touches:
  - src/styles/01-base.css
  - tests/ui-cases/result-keys.ts
  - docs/guides/ui-art-findings.md
  - docs/architecture/modules/styles.md
  - docs/architecture/modules/tests.md
verify:
  - npm run test:ui -- result
  - npm run check:files
  - npm run typecheck
  - node tools/module-map.ts --check
created: 2026-12-22
updated: 2026-12-22
---

## Goal

The buttons of the result window show "R" and "M" as key hints, on phones too. Other hints are already hidden with
`@media (pointer: coarse)`. Do the same here.

## Needs

Playwright with Chromium, installed locally or globally. It is not a dependency of this repo. If it is missing, block the
task: do not install it, do not add it to `package.json`, and do not skip the command.

## Steps

1. Also read `tests/ui-lib.ts` and, as an example, `tests/ui-cases/leave-flight.ts`. T-0009 creates them, so they could not be listed in `context`.
2. Create `tests/ui-cases/result-keys.ts` with this content; `tests/ui-check.ts` finds it by itself. Run `npm run test:ui -- result` before the fix: it must fail.

   ```ts
   // UI case: Touch: the result buttons show no keys.
   import type { UiCase } from '../ui-lib.ts';

   export const uiCase: UiCase = {
     name: 'touch: the result buttons show no keys',
     touch: true,
     async run(page) {
       const n = await page.evaluate(() => [...document.querySelectorAll('.sheet .row button kbd')].filter((k) => getComputedStyle(k).display !== 'none').length);
       if (n) throw new Error(`${n} keys shown`);
     },
   };
   ```
3. `src/styles/01-base.css`: directly after the rule `.sheet .row button kbd` add `@media (pointer: coarse) { .sheet .row button kbd { display: none; } }`.
4. The case relies on `(pointer: coarse)` matching in the test page (`hasTouch` and `isMobile`). Tried: it matches in headless Chromium, and the case passes with this rule. If the case still fails after step 3, evaluate `matchMedia('(pointer: coarse)').matches` in the page; if that is `false`, block the task with this result. Do not change the case or the CSS condition.
5. Delete the finding "Phone result: keyboard chips R / M show on touch ..." from `docs/guides/ui-art-findings.md`.
6. Run `npm run docs:map` (it updates the module map if a file was added, removed or renamed or a header changed). That is expected; never edit those files by hand.

## Acceptance criteria

- [ ] The new case fails before the change and passes after it.
- [ ] With a mouse the hints are still there.

## Out of scope

- Do not change the button texts in `index.html` or `src/app/result.ts`.

## Notes/handoff

<!-- Coder writes: what was done, what is left, surprises. -->
