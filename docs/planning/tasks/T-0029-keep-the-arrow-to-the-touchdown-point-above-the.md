---
id: T-0029
title: Keep the arrow to the touchdown point above the switches
prd: PRD-0005
status: draft
priority: 3
size: S
role: coder-small
depends_on:
  - T-0009
context:
  - src/app/AGENTS.md
  - src/app/screen-marks.ts
  - src/app/dom.ts
touches:
  - src/app/screen-marks.ts
  - tests/ui-cases/touchdown-arrow.ts
  - docs/guides/ui-art-findings.md
  - docs/architecture/modules/app.md
  - docs/architecture/modules/tests.md
verify:
  - npm run test:ui -- arrow
  - npm run typecheck
  - node tools/module-map.ts --check
created: 2026-12-22
updated: 2026-12-22
---

## Goal

When the predicted touchdown point is off screen, an arrow (`#pred-mark`) at the edge points to it. Its lower limit is a fixed
250 px from the bottom on phones, but the switches (`#controls .toggles`) are higher, so the arrow sits on them. Take the
real position of the switches.

## Needs

Playwright with Chromium, installed locally or globally. It is not a dependency of this repo. If it is missing, block the
task: do not install it, do not add it to `package.json`, and do not skip the command.

## Steps

1. Also read `tests/ui-lib.ts` and, as an example, `tests/ui-cases/leave-flight.ts`. T-0009 creates them, so they could not be listed in `context`.
2. Create `tests/ui-cases/touchdown-arrow.ts` with this content; `tests/ui-check.ts` finds it by itself. It turns the camera until the touchdown point lies behind it. Run `npm run test:ui -- arrow` before the fix: it must fail.

   ```ts
   // UI case: Phone: the arrow to the touchdown point stays above the switches.
   import { startLuna, type UiCase } from '../ui-lib.ts';

   export const uiCase: UiCase = {
     name: 'phone: the arrow to the touchdown point stays above the switches',
     touch: true,
     async run(page) {
       await startLuna(page);
       // the point far behind the camera: the arrow goes to the lower edge
       const gaps = await page.evaluate(async () => {
         const c = window.__crashland, out: number[] = [];
         for (let yaw = 0; yaw < 6.3; yaw += 0.4) {
           c.cam.yaw = yaw; Object.assign(c.state, { vx: 25, vz: 0 });
           await new Promise((done) => setTimeout(done, 120));
           const mark = document.getElementById('pred-mark')!, low = Math.max(...[...mark.children].map((e) => e.getBoundingClientRect().bottom));
           if (!mark.hidden) out.push(document.querySelector('#controls .toggles')!.getBoundingClientRect().top - low);
         }
         return out;
       });
       if (!gaps.length) throw new Error('the arrow never showed');
       if (Math.min(...gaps) < 0) throw new Error(`${-Math.min(...gaps)} px over the switches`);
     },
   };
   ```
3. `src/app/screen-marks.ts`, `placePredMark`: before the line with `const L = 34, ...` add `const tg = document.querySelector('#controls .toggles')?.getBoundingClientRect();`. In that line `B` becomes `tg?.height && innerWidth < 560 ? tg.top - 34 : innerHeight - 150`. (34 px, like at the sides: the arrow reaches up to 31 px from its point.)
4. Delete the finding "Phone flight: the off-screen impact marker sits on top ..." from `docs/guides/ui-art-findings.md`.
5. Run `npm run docs:map` (it updates the module map if a file was added, removed or renamed or a header changed). That is expected; never edit those files by hand.

## Acceptance criteria

- [ ] The new case fails before the change and passes after it.
- [ ] With two and with three rows of switches the arrow stays above them.

## Out of scope

- Do not change the desktop limit (150 px).
- Do not change when the arrow is shown.

## Notes/handoff

<!-- Coder writes: what was done, what is left, surprises. -->
