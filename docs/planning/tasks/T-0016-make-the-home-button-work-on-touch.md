---
id: T-0016
title: Make the home button work on touch
prd: PRD-0003
status: draft
priority: 2
size: S
role: coder-small
depends_on:
  - T-0009
context:
  - src/app/AGENTS.md
  - src/app/input/controls.ts
  - src/app/dom.ts
  - docs/architecture/known-issues.md
touches:
  - src/app/input/controls.ts
  - tests/ui-cases/home-button.ts
  - docs/architecture/known-issues.md
  - docs/architecture/modules/tests.md
verify:
  - npm run test:ui -- home
  - npm run typecheck
  - node tools/module-map.ts --check
created: 2026-12-22
updated: 2026-12-22
---

## Goal

The home button in flight (`#home-btn`) does nothing on a phone. It listens for `click`, but the HUD swallows touches, so no
click follows a tap. `tap()` from `src/app/dom.ts` exists for this and is already used by all switches.

## Needs

Playwright with Chromium, installed locally or globally. It is not a dependency of this repo. If it is missing, block the
task: do not install it, do not add it to `package.json`, and do not skip the command.

## Steps

1. Also read `tests/ui-lib.ts` and, as an example, `tests/ui-cases/leave-flight.ts`. T-0009 creates them, so they could not be listed in `context`.
2. Create `tests/ui-cases/home-button.ts` with this content; `tests/ui-check.ts` finds it by itself. Run `npm run test:ui -- home` before the fix: it must fail.

   ```ts
   // UI case: Touch: the first tap on the home button arms it, the second leaves.
   import { expectHidden, startLuna, type UiCase } from '../ui-lib.ts';

   export const uiCase: UiCase = {
     name: 'touch: the first tap on the home button arms it, the second leaves',
     touch: true,
     async run(page) {
       await startLuna(page); await page.tap('#home-btn');
       if (!await page.evaluate(() => document.getElementById('home-btn')!.classList.contains('armed'))) throw new Error('not armed');
       await page.tap('#home-btn'); await expectHidden(page, 'menu', false);
     },
   };
   ```
3. In `setupHomeButton` (`src/app/input/controls.ts`) replace `$('home-btn').addEventListener('click', () => {` with `tap($('home-btn'), () => {`. Nothing else changes; `tap` is already imported.
4. Delete the row "The home button is dead on touch" from `docs/architecture/known-issues.md`.
5. Run `npm run docs:map` (it updates the module map if a file was added, removed or renamed or a header changed). That is expected; never edit those files by hand.

## Acceptance criteria

- [ ] The new case fails before the fix and passes after it.
- [ ] With a mouse the first press arms the button and a second one within 2.5 s leads to the menu.

## Out of scope

- Do not change the 2.5 s, the text "Menü?" or the look.
- Do not change `src/app/input/touch-guards.ts`.

## Notes/handoff

<!-- Coder writes: what was done, what is left, surprises. -->
