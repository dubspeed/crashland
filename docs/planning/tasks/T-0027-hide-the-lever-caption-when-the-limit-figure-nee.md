---
id: T-0027
title: Hide the lever caption when the limit figure needs its place
prd: PRD-0005
status: draft
priority: 3
size: S
role: coder-small
depends_on:
  - T-0009
context:
  - src/ui/AGENTS.md
  - src/ui/hud/flight-controls.ts
  - src/styles/01-base.css
touches:
  - src/ui/hud/flight-controls.ts
  - src/styles/01-base.css
  - tests/ui-cases/lever-caption.ts
  - docs/guides/ui-art-findings.md
  - docs/architecture/modules/ui.md
  - docs/architecture/modules/styles.md
  - docs/architecture/modules/tests.md
verify:
  - npm run test:ui -- lever
  - npm run typecheck
  - npm run check:files
  - node tools/module-map.ts --check
created: 2026-12-22
updated: 2026-12-22
---

## Goal

On the thrust lever (`#c-lever`) the limit figure ("6 %") moves with the limit, while the caption "SCHUB" sits at the bottom. At
low limits they cover each other. Hide the caption then.

## Needs

Playwright with Chromium, installed locally or globally. It is not a dependency of this repo. If it is missing, block the
task: do not install it, do not add it to `package.json`, and do not skip the command.

## Steps

1. Also read `tests/ui-lib.ts` and, as an example, `tests/ui-cases/leave-flight.ts`. T-0009 creates them, so they could not be listed in `context`.
2. Create `tests/ui-cases/lever-caption.ts` with this content; `tests/ui-check.ts` finds it by itself. Run `npm run test:ui -- lever` before the fix: it must fail.

   ```ts
   // UI case: Phone: the lever caption gives way to a low limit.
   import { startLuna, type UiCase } from '../ui-lib.ts';

   export const uiCase: UiCase = {
     name: 'phone: the lever caption gives way to a low limit',
     touch: true,
     async run(page) {
       await startLuna(page);
       const opacity = (limit: number) => page.evaluate(async (k: number) => {
         window.__crashland.state.limit = k; await new Promise((done) => setTimeout(done, 300));
         return getComputedStyle(document.querySelector('#c-lever .lbl:not(.rcsl)')!).opacity;
       }, limit);
       if (await opacity(0.06) !== '0') throw new Error('caption visible at 6 %');
       if (await opacity(1) !== '1') throw new Error('caption hidden at 100 %');
     },
   };
   ```
3. `src/ui/hud/flight-controls.ts`, `updateControls`: after `lever.classList.toggle('on', s.throttle > 0);` add `lever.classList.toggle('low', s.limit < 0.2); // the figure is where the caption is`.
4. `src/styles/01-base.css`: after the rule `.lever.on .lbl` add `.lever.low .lbl:not(.rcsl) { opacity: 0; }`.
5. Delete the finding "Phone lever: the limit figure overlaps "SCHUB" ..." from `docs/guides/ui-art-findings.md`.
6. Run `npm run docs:map` (it updates the module map if a file was added, removed or renamed or a header changed). That is expected; never edit those files by hand.

## Acceptance criteria

- [ ] The new case fails before the change and passes after it.
- [ ] At 6 % only the figure is visible, on phone and desktop; from 20 % on the caption is back.

## Out of scope

- Do not change `.rcsl` (the caption in RCS mode).
- Do not change the size or the position of the lever.

## Notes/handoff

<!-- Coder writes: what was done, what is left, surprises. -->
