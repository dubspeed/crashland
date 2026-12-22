---
id: T-0028
title: Hide the burn label behind the touchdown bar on phones
prd: PRD-0005
status: draft
priority: 3
size: S
role: coder-small
depends_on:
  - T-0009
context:
  - src/styles/AGENTS.md
  - src/styles/12-polish-research.css
touches:
  - src/styles/12-polish-research.css
  - tests/ui-check.ts
  - docs/guides/ui-art-findings.md
  - docs/architecture/modules/styles.md
  - docs/architecture/modules/tests.md
verify:
  - npm run test:ui -- burn
  - npm run check:files
  - npm run typecheck
  - node tools/module-map.ts --check
created: 2026-12-22
updated: 2026-12-22
---

## Goal

On phones the burn label (`#burn-label`, "in 12 s", "BURN!") sits at the left edge, where the touchdown bar (`#td`) appears
close to the ground. Both are drawn over each other. Hide the label while the bar is visible; the message line shows "BURN!" too.

## Steps

1. Also read `tests/ui-check.ts`. T-0009 creates it, so it could not be listed in `context`.
2. In `tests/ui-check.ts` add this case at the end of `CASES`. Run it before the fix: it must fail.

   ```ts
   { name: 'phone: no burn label next to the touchdown bar', touch: true, run: async (page) => {
     await startLuna(page);
     const shown = () => page.evaluate(() => getComputedStyle(document.getElementById('burn-label')!).display !== 'none');
     if (!await shown()) throw new Error('label missing high up');
     await page.evaluate(() => { const s = window.__crashland.state; Object.assign(s, { x: 0, z: 0, vx: 0, vz: 0, vy: -3, y: window.__crashland.S.terrainHeight(0, 0) + 60 }); });
     await page.waitForTimeout(300); await expectHidden(page, 'td', false);
     if (await shown()) throw new Error('label still visible');
   } },
   ```
3. `src/styles/12-polish-research.css`: in the block `@media (max-width: 520px), (max-height: 520px)`, directly after the `#burn-label` rule, add `#hud:has(#td:not([hidden])) #burn-label { display: none !important; } /* the touchdown bar covers it */`. The `!important` is needed because the rule above has one.
4. Delete the finding "Phone flight: the burn label under the left strip collides ..." from `docs/guides/ui-art-findings.md`.
5. Run `npm run docs:map`. It rewrites the line counts in `docs/architecture/modules/styles.md`, `docs/architecture/modules/tests.md`. That is expected; never edit those files by hand.

## Acceptance criteria

- [ ] The new case fails before the change and passes after it.
- [ ] High up the label is visible as before.
- [ ] The desktop layout is unchanged.

## Out of scope

- Do not move or resize `#td`.
- Do not change `src/ui/hud/burn-gauge.ts`.

## Notes/handoff

<!-- Coder writes: what was done, what is left, surprises. -->
