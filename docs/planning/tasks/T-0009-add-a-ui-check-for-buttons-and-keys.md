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
  - tests/ui-lib.ts
  - tests/ui-cases/menu-help.ts
  - tests/ui-cases/leave-flight.ts
  - tests/ui-cases/attitude-picker.ts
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
browser run, `npm run test:ui`, with one file per case, so that later UI tasks can prove their fix by adding a file.

## Needs

Playwright with Chromium, installed locally or globally. It is not a dependency of this repo. If it is missing, block the
task: do not install it, do not add it to `package.json`, and do not skip the command.

## Steps

1. `tests/browser.ts`: in `interface Page`, after `waitForTimeout`, add:

   ```ts
   /** a real mouse click / finger tap on the first element that matches; tap needs hasTouch */
   click(selector: string): Promise<void>;
   tap(selector: string): Promise<void>;
   ```

   In `interface Browser` extend the argument type of `newPage` to `{ viewport: { width: number; height: number }; hasTouch?: boolean; isMobile?: boolean }`.
2. Create `tests/ui-lib.ts` with this content:

   ```ts
   // Shared code of the UI check: the shape of a case and the helpers most cases need. Used by ui-check.ts and by the
   // files in ui-cases/.
   import type { Page } from './browser.ts';

   /** one behaviour; touch: on a phone-sized page with touch, otherwise on a desktop page */
   export interface UiCase { name: string; touch?: boolean; run(page: Page): Promise<void> }

   /** is the `hidden` attribute of this element set? */
   export const hidden = (page: Page, id: string) => page.evaluate((i: string) => document.getElementById(i)!.hidden, id);
   /** fail unless the element is hidden (want = true) or visible (want = false) */
   export async function expectHidden(page: Page, id: string, want: boolean): Promise<void> {
     if (await hidden(page, id) !== want) throw new Error(`#${id} should be ${want ? 'hidden' : 'visible'}`);
   }
   /** start Luna's approach with a fixed seed */
   export async function startLuna(page: Page): Promise<void> {
     await page.evaluate(() => { const c = window.__crashland; c.startSeed(c.S.PLANETS[0], 4); });
     await page.waitForTimeout(300);
   }
   ```
3. Create the folder `tests/ui-cases/` with one file per case. Each file starts with a header comment and exports `uiCase`. Later tasks only add files here, so they do not change the same lines. The three files:

   `tests/ui-cases/menu-help.ts`

   ```ts
   // UI case: H opens the help in the menu, Escape closes it.
   import { expectHidden, type UiCase } from '../ui-lib.ts';

   export const uiCase: UiCase = {
     name: 'H opens the help in the menu, Escape closes it',
     async run(page) {
       await page.keyboard.press('KeyH'); await expectHidden(page, 'help', false);
       await page.keyboard.press('Escape'); await expectHidden(page, 'help', true);
     },
   };
   ```

   `tests/ui-cases/leave-flight.ts`

   ```ts
   // UI case: M leaves a flight for the menu.
   import { expectHidden, startLuna, type UiCase } from '../ui-lib.ts';

   export const uiCase: UiCase = {
     name: 'M leaves a flight for the menu',
     async run(page) {
       await startLuna(page); await expectHidden(page, 'menu', true);
       await page.keyboard.press('KeyM'); await expectHidden(page, 'menu', false);
     },
   };
   ```

   `tests/ui-cases/attitude-picker.ts`

   ```ts
   // UI case: on touch a tap on the attitude switch shows the mode picker.
   import { hidden, startLuna, type UiCase } from '../ui-lib.ts';

   export const uiCase: UiCase = {
     name: 'touch: a tap on the attitude switch shows the mode picker',
     touch: true,
     async run(page) {
       await startLuna(page); await page.tap('#c-sas'); await page.waitForTimeout(100);
       if (await hidden(page, 'sas-toast') && await hidden(page, 'sas-pick')) throw new Error('nothing opened');
     },
   };
   ```
4. Create `tests/ui-check.ts` with this content (it finds the case files by itself; there is no list to keep):

   ```ts
   #!/usr/bin/env node
   // UI check in the built game (headless Chromium): buttons and keys that must react, on a desktop and on a touch
   // phone. No flight is flown to the end (that is e2e.ts). One file per case in ui-cases/; a UI bug fix adds one.
   //   npm run test:ui            (builds first; needs Playwright with Chromium, like e2e)
   //   npm run test:ui -- escape  (only the cases whose name contains the text)
   import { readdirSync } from 'node:fs';
   import { loadChromium } from './browser.ts';
   import { startPreview } from './preview-server.ts';
   import type { UiCase } from './ui-lib.ts';

   const DIR = new URL('./ui-cases/', import.meta.url);
   const all: UiCase[] = [];
   for (const file of readdirSync(DIR).filter((f) => f.endsWith('.ts')).sort()) {
     const { uiCase } = await import(new URL(file, DIR).href) as { uiCase?: UiCase };
     if (!uiCase) { console.error(`tests/ui-cases/${file} does not export uiCase`); process.exit(1); }
     all.push(uiCase);
   }
   const only = process.argv[2]?.toLowerCase() ?? '';
   const cases = all.filter((c) => c.name.toLowerCase().includes(only));
   if (!cases.length) { console.error(`no case contains "${only}"; cases:\n  ${all.map((c) => c.name).join('\n  ')}`); process.exit(1); }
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
5. `package.json`: add the script `"test:ui": "npm run build && node tests/ui-check.ts"` after `e2e`.
6. `docs/guides/testing.md`: in the second line, "Only `npm run e2e` needs one." becomes "Only `npm run e2e` and `npm run test:ui` need one." In the table "What to run", row `src/app`, `src/ui`, ..., write "`npm run test:ui`, `npm run e2e` and a screenshot". Add a short section "UI check" before "End to end": what it is, `npm run test:ui -- <text>` runs the cases whose name contains the text, a UI fix adds a file in `tests/ui-cases/`, not part of CI.
7. `tests/AGENTS.md`: add under "Files" the line "- `ui-check`: buttons, keys and phone layout in Chromium (`npm run test:ui`). One file per case in `ui-cases/`, shared code in `ui-lib`." `AGENTS.md`: add the row "| `npm run test:ui` | build, then check buttons and keys in Chromium | 30 s |" after the `e2e` row.
8. Run `npm run docs:map` (it updates the module map if a file was added, removed or renamed or a header changed). That is expected; never edit those files by hand.

## Acceptance criteria

- [ ] `npm run test:ui` prints three `ok` lines and exits with 0.
- [ ] `npm run test:ui -- xyz` lists the case names and exits with 1.
- [ ] `npm run test:ui -- escape` runs one case.
- [ ] `tests/ui-check.ts` contains no case and no list of case files.

## Out of scope

- Do not change files in `src/` or `index.html`.
- Do not add Playwright to `package.json`, and do not add the run to `npm run check` or CI.

## Notes/handoff

<!-- Coder writes: what was done, what is left, surprises. -->
