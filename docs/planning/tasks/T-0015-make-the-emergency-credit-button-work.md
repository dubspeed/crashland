---
id: T-0015
title: Make the emergency credit button work
prd: PRD-0003
status: draft
priority: 2
size: S
role: coder-small
depends_on:
  - T-0009
context:
  - src/app/AGENTS.md
  - src/app/approach.ts
  - src/app/mission-builder.ts
  - docs/architecture/known-issues.md
touches:
  - src/app/approach.ts
  - tests/ui-cases/emergency-credit.ts
  - docs/architecture/known-issues.md
  - docs/architecture/modules/app.md
  - docs/architecture/modules/tests.md
verify:
  - npm run test:ui -- credit
  - npm run typecheck
  - npm run check:files
  - node tools/module-map.ts --check
created: 2026-12-22
updated: 2026-12-22
---

## Goal

A player who cannot pay for the cheapest lander is offered "Notkredit" in the mission briefing. Clicking it does nothing:
`careerStatus` puts the button (class `loan`) into `#build-budget`, but the click handler in `setupBriefingClicks`
(`src/app/approach.ts`) listens on `#build-sub`, a different element.

## Needs

Playwright with Chromium, installed locally or globally. It is not a dependency of this repo. If it is missing, block the
task: do not install it, do not add it to `package.json`, and do not skip the command.

## Steps

1. Also read `tests/ui-lib.ts` and, as an example, `tests/ui-cases/leave-flight.ts`. T-0009 creates them, so they could not be listed in `context`.
2. Create `tests/ui-cases/emergency-credit.ts` with this content; `tests/ui-check.ts` finds it by itself. Run `npm run test:ui -- credit` before the fix: it must fail.

   ```ts
   // UI case: The emergency credit pays out.
   import type { UiCase } from '../ui-lib.ts';

   export const uiCase: UiCase = {
     name: 'the emergency credit pays out',
     async run(page) {
       await page.evaluate(() => { localStorage.setItem('crashland.career', JSON.stringify({ money: 100, debt: 0, sp: 0, done: [] })); location.reload(); });
       await page.waitForTimeout(500); await page.waitForFunction(() => window.__crashland);
       await page.click('[data-orbit="base"]'); await page.click('.mbtn'); await page.click('.bb-more'); await page.click('.loan');
       const debt = await page.evaluate(() => JSON.parse(localStorage.getItem('crashland.career')!).debt as number);
       if (!(debt > 0)) throw new Error(`debt is ${debt}`);
     },
   };
   ```
3. In `setupBriefingClicks` take the credit part out of the `#build-sub` handler: the `ringsel` line ends with `builder.refresh(); }` and the handler closes there. Then add a second handler:

   ```ts
   // (the credit button is in the cost card, not under the title)
   $('build-budget').addEventListener('click', (e) => {
     if (!closest(e, '.loan')) return;
     const c = loadCareer(); c.money += E.LOAN; c.debt += E.LOAN; saveCareer(c);
     builder.refresh();
   });
   ```
4. Correct the doc comment of `setupBriefingClicks`: the credit is in the cost card.
5. Delete the row "The emergency credit button does nothing" from `docs/architecture/known-issues.md`. In the row "The emergency credit is unlimited" delete "(once its button works)".
6. Run `npm run docs:map` (it updates the module map if a file was added, removed or renamed or a header changed). That is expected; never edit those files by hand.

## Acceptance criteria

- [ ] `npm run test:ui -- credit` fails before the fix and passes after it.
- [ ] One click adds the credit once to money and debt, and the cost card shows the new account.

## Out of scope

- Do not change the amount, the condition for the offer or any text.
- Do not touch the `.bb-more` handler in `src/ui/builder/figures-panel.ts`.

## Notes/handoff

<!-- Coder writes: what was done, what is left, surprises. -->
