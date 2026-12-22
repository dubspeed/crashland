---
id: T-0009
title: Add a UI check for buttons and keys
prd: PRD-0002
status: ready
priority: 2
size: M
role: coder-small
depends_on: []
context:
  - tests/AGENTS.md
  - tests/browser.ts
  - tests/preview-server.ts
  - src/app/test-handle.ts
  - package.json
  - docs/guides/testing.md
  - AGENTS.md
touches:
  - tests/ui-check.ts
  - tests/browser.ts
  - package.json
  - docs/guides/testing.md
  - tests/AGENTS.md
  - AGENTS.md
  - docs/architecture/modules/tests.md
verify:
  - npm run test:ui
  - npm run typecheck
  - npm run check:files
  - node tools/module-map.ts --check
created: 2026-12-22
updated: 2026-12-22
---

## Goal

No test presses a button. `npm run e2e` flies levels but never touches the menus or the phone controls. Add a short
browser run, `npm run test:ui`, with one case per behaviour, so that later UI tasks can prove their fix.

## Steps

1. `tests/browser.ts`: in `interface Page`, after `waitForTimeout`, add:

   ```ts
   /** a real mouse click / finger tap on the first element that matches; tap needs hasTouch */
   click(selector: string): Promise<void>;
   tap(selector: string): Promise<void>;
   ```

   In `interface Browser` extend the argument type of `newPage` to `{ viewport: { width: number; height: number }; hasTouch?: boolean; isMobile?: boolean }`.
2. Create `tests/ui-check.ts` with this content (tried: 3 cases pass in about 16 s):

   ```ts
   #!/usr/bin/env node
   // UI check in the built game (headless Chromium): buttons and keys that must react, on a desktop and on a touch
   // phone. No flight is flown to the end (that is e2e.ts). One case per behaviour; add a case with a UI bug fix.
   //   npm run test:ui            (builds first; needs Playwright with Chromium, like e2e)
   //   npm run test:ui -- escape  (only the cases whose name contains the text)
   import { loadChromium } from './browser.ts';
   import type { Page } from './browser.ts';
   import { startPreview } from './preview-server.ts';

   interface Case { name: string; touch?: boolean; run(page: Page): Promise<void> }

   const hidden = (page: Page, id: string) => page.evaluate((i: string) => document.getElementById(i)!.hidden, id);
   async function expectHidden(page: Page, id: string, want: boolean): Promise<void> {
     if (await hidden(page, id) !== want) throw new Error(`#${id} should be ${want ? 'hidden' : 'visible'}`);
   }
   /** start Luna's approach with a fixed seed */
   async function startLuna(page: Page): Promise<void> {
     await page.evaluate(() => { const c = window.__crashland; c.startSeed(c.S.PLANETS[0], 4); });
     await page.waitForTimeout(300);
   }

   const CASES: Case[] = [
     { name: 'H opens the help in the menu, Escape closes it', run: async (page) => {
       await page.keyboard.press('KeyH'); await expectHidden(page, 'help', false);
       await page.keyboard.press('Escape'); await expectHidden(page, 'help', true);
     } },
     { name: 'M leaves a flight for the menu', run: async (page) => {
       await startLuna(page); await expectHidden(page, 'menu', true);
       await page.keyboard.press('KeyM'); await expectHidden(page, 'menu', false);
     } },
     { name: 'touch: a tap on the attitude switch shows the mode picker', touch: true, run: async (page) => {
       await startLuna(page); await page.tap('#c-sas'); await page.waitForTimeout(100);
       if (await hidden(page, 'sas-toast') && await hidden(page, 'sas-pick')) throw new Error('nothing opened');
     } },
   ];

   const only = process.argv[2]?.toLowerCase() ?? '';
   const cases = CASES.filter((c) => c.name.toLowerCase().includes(only));
   if (!cases.length) { console.error(`no case contains "${only}"; cases:\n  ${CASES.map((c) => c.name).join('\n  ')}`); process.exit(1); }
   const url = await startPreview();
   const browser = await loadChromium().launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] });
   let failures = 0;
   for (const c of cases) {
     // a fresh page has its own empty localStorage
     const page = await browser.newPage(c.touch ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : { viewport: { width: 1280, height: 800 } });
     try {
       await page.goto(url);
       await page.waitForFunction(() => window.__crashland);
       await c.run(page);
       console.log(`ok    ${c.name}`);
     } catch (e) { failures++; console.log(`FAIL  ${c.name}: ${(e as Error).message.split('\n')[0]}`); }
     await page.close();
   }
   await browser.close();
   console.log(failures ? `\n${failures} case(s) failed` : '\nall cases ok');
   process.exit(failures ? 1 : 0);
   ```
3. `package.json`: add the script `"test:ui": "npm run build && node tests/ui-check.ts"` after `e2e`.
4. `docs/guides/testing.md`: in the table "What to run", row `src/app`, `src/ui`, ..., write "`npm run test:ui`, `npm run e2e` and a screenshot". Add a short section "UI check" before "End to end": what it is, `npm run test:ui -- <text>` runs the cases whose name contains the text, a UI fix adds a case, not part of CI.
5. `tests/AGENTS.md`: add under "Files" the line "- `ui-check`: buttons, keys and phone layout in Chromium (`npm run test:ui`). One case per behaviour." `AGENTS.md`: add the row "| `npm run test:ui` | build, then check buttons and keys in Chromium | 30 s |" after the `e2e` row.
6. Run `npm run docs:map` (it updates the module map if a file was added, removed or renamed or a header changed). That is expected; never edit those files by hand.

## Acceptance criteria

- [ ] `npm run test:ui` prints three `ok` lines and exits with 0.
- [ ] `npm run test:ui -- xyz` lists the case names and exits with 1.
- [ ] `npm run test:ui -- escape` runs one case.

## Out of scope

- Do not change files in `src/` or `index.html`.
- Do not add Playwright to `package.json`, and do not add the run to `npm run check` or CI.
- If Chromium is not installed, block the task.

## Notes/handoff

<!-- Coder writes: what was done, what is left, surprises. -->
