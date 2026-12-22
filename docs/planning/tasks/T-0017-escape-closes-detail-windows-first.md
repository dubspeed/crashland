---
id: T-0017
title: Escape closes detail windows first
prd: PRD-0003
status: draft
priority: 3
size: S
role: coder-small
depends_on:
  - T-0009
context:
  - src/app/AGENTS.md
  - src/app/input/keyboard.ts
touches:
  - src/app/input/keyboard.ts
  - tests/ui-cases/escape-dialogs.ts
  - docs/guides/ui-art-findings.md
  - docs/architecture/modules/app.md
  - docs/architecture/modules/tests.md
verify:
  - npm run test:ui -- escape
  - npm run typecheck
  - node tools/module-map.ts --check
created: 2026-12-22
updated: 2026-12-22
---

## Goal

With the score or money details open, Escape opens the menu behind them and the window stays. With the research window
open in the menu, Escape does nothing. Escape must close the open window first, as it does for the help.

## Needs

Playwright with Chromium, installed locally or globally. It is not a dependency of this repo. If it is missing, block the
task: do not install it, do not add it to `package.json`, and do not skip the command.

## Steps

1. Also read `tests/ui-lib.ts` and, as an example, `tests/ui-cases/leave-flight.ts`. T-0009 creates them, so they could not be listed in `context`.
2. Create `tests/ui-cases/escape-dialogs.ts` with this content; `tests/ui-check.ts` finds it by itself. Run `npm run test:ui -- escape` before the fix: it must fail.

   ```ts
   // UI case: Escape closes an open detail window, not the flight.
   import { expectHidden, startLuna, type UiCase } from '../ui-lib.ts';

   export const uiCase: UiCase = {
     name: 'Escape closes an open detail window, not the flight',
     async run(page) {
       await startLuna(page);
       for (const id of ['score-detail', 'money-detail']) {
         await page.evaluate((i: string) => { document.getElementById(i)!.hidden = false; }, id);
         await page.keyboard.press('Escape'); await expectHidden(page, id, true); await expectHidden(page, 'menu', true);
       }
     },
   };
   ```
3. In `src/app/input/keyboard.ts` add above `onKeyDown`:

   ```ts
   /** windows that Escape closes before it does anything else */
   const DIALOGS = ['score-detail', 'money-detail', 'research'];
   ```
4. In `onKeyDown`, directly after the line that closes the help, add:

   ```ts
   if (e.code === 'Escape') for (const id of DIALOGS) if (!$(id).hidden) { $(id).hidden = true; return; }
   ```
5. Delete the line "[S] Escape closes help and builder; ..." from `docs/guides/ui-art-findings.md`.
6. Run `npm run docs:map` (it updates the module map if a file was added, removed or renamed or a header changed). That is expected; never edit those files by hand.

## Acceptance criteria

- [ ] The new case fails before the fix and passes after it.
- [ ] Without an open window Escape leaves the flight for the menu, as before (case "M leaves a flight" and a manual try).

## Out of scope

- Do not change what other keys do while a window is open.
- Do not change the result window itself.

## Notes/handoff

<!-- Coder writes: what was done, what is left, surprises. -->
