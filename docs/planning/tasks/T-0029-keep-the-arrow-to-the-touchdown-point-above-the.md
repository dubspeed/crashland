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
  - tests/ui-check.ts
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

## Steps

1. Also read `tests/ui-check.ts`. T-0009 creates it, so it could not be listed in `context`.
2. In `tests/ui-check.ts` add this case at the end of `CASES`. It turns the camera until the touchdown point lies behind it. Run it before the fix: it must fail.

   ```ts
   { name: 'phone: the arrow to the touchdown point stays above the switches', touch: true, run: async (page) => {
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
   } },
   ```
3. `src/app/screen-marks.ts`, `placePredMark`: before the line with `const L = 34, ...` add `const tg = document.querySelector('#controls .toggles')?.getBoundingClientRect();`. In that line `B` becomes `tg?.height && innerWidth < 560 ? tg.top - 34 : innerHeight - 150`. (34 px, like at the sides: the arrow reaches up to 31 px from its point.)
4. Delete the finding "Phone flight: the off-screen impact marker sits on top ..." from `docs/guides/ui-art-findings.md`.
5. Run `npm run docs:map`. It rewrites the line counts in `docs/architecture/modules/app.md`, `docs/architecture/modules/tests.md`. That is expected; never edit those files by hand.

## Acceptance criteria

- [ ] The new case fails before the change and passes after it.
- [ ] With two and with three rows of switches the arrow stays above them.

## Out of scope

- Do not change the desktop limit (150 px).
- Do not change when the arrow is shown.

## Notes/handoff

<!-- Coder writes: what was done, what is left, surprises. -->
