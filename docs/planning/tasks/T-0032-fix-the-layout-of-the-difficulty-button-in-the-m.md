---
id: T-0032
title: Fix the layout of the difficulty button in the menu
prd: PRD-0005
status: draft
priority: 4
size: S
role: coder-small
depends_on:
  - T-0009
context:
  - src/app/AGENTS.md
  - src/app/menu/difficulty.ts
  - src/styles/07-power.css
touches:
  - src/app/menu/difficulty.ts
  - src/styles/07-power.css
  - tests/ui-cases/difficulty-button.ts
  - docs/guides/ui-art-findings.md
  - docs/architecture/modules/styles.md
  - docs/architecture/modules/tests.md
verify:
  - npm run test:ui -- difficulty
  - npm run check:files
  - npm run typecheck
  - node tools/module-map.ts --check
created: 2026-12-22
updated: 2026-12-22
---

## Goal

In the start menu the score factor ("×1,1") drops below the title "Schwierigkeit", because the button is a grid and the factor
is a cell of its own. In the mode Anflug the button beside it (`#build-btn`) is hidden, and `#diff-btn` fills only half the row.

## Needs

Playwright with Chromium, installed locally or globally. It is not a dependency of this repo. If it is missing, block the
task: do not install it, do not add it to `package.json`, and do not skip the command.

## Steps

1. Also read `tests/ui-lib.ts` and, as an example, `tests/ui-cases/leave-flight.ts`. T-0009 creates them, so they could not be listed in `context`.
2. Create `tests/ui-cases/difficulty-button.ts` with this content; `tests/ui-check.ts` finds it by itself. Run `npm run test:ui -- difficulty` before the fix: it must fail.

   ```ts
   // UI case: Menu: the difficulty factor sits on the title line, the lone button takes the whole row.
   import type { UiCase } from '../ui-lib.ts';

   export const uiCase: UiCase = {
     name: 'menu: the difficulty factor sits on the title line, the lone button takes the whole row',
     async run(page) {
       const [em, title, btn, row] = await page.evaluate(() => {
         window.__crashland.setWind(2);
         const b = document.getElementById('diff-btn')!, range = document.createRange(), top = b.querySelector('span')?.firstChild ?? b.firstChild!;
         range.selectNodeContents(top);
         return [b.querySelector('em')!.getBoundingClientRect().top, range.getBoundingClientRect().top, b.offsetWidth, b.parentElement!.clientWidth];
       });
       if (Math.abs(em! - title!) > 6) throw new Error(`factor ${em! - title!} px below the title`);
       if (btn! < row! - 2) throw new Error(`button ${btn} of ${row} px`);
     },
   };
   ```
3. `src/app/menu/difficulty.ts`, `renderDifficultyButton`: put the title and the factor into one `<span>`: `<span>Schwierigkeit${...}</span><small>...`. The part in `${...}` stays as it is.
4. `src/styles/07-power.css`: after the rule `.menu-tools` add `.menu-tools:has(#build-btn[hidden]) { grid-template-columns: 1fr; }`.
5. Delete the finding "Menu: "×1,1" drops to its own line ..." from `docs/guides/ui-art-findings.md`.
6. Run `npm run docs:map` (it updates the module map if a file was added, removed or renamed or a header changed). That is expected; never edit those files by hand.

## Acceptance criteria

- [ ] The new case fails before the change and passes after it.
- [ ] In the mode Orbit both buttons still share the row.

## Out of scope

- Do not change texts or how the factor is computed.

## Notes/handoff

<!-- Coder writes: what was done, what is left, surprises. -->
