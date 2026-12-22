---
id: T-0031
title: No keyboard hints on result buttons on touch
prd: PRD-0005
status: draft
priority: 4
size: S
role: coder-small
depends_on:
  - T-0009
context:
  - src/styles/AGENTS.md
  - src/styles/01-base.css
touches:
  - src/styles/01-base.css
  - tests/ui-check.ts
  - docs/guides/ui-art-findings.md
  - docs/architecture/modules/styles.md
  - docs/architecture/modules/tests.md
verify:
  - npm run test:ui -- result
  - npm run check:files
  - npm run typecheck
  - node tools/module-map.ts --check
created: 2026-12-22
updated: 2026-12-22
---

## Goal

The buttons of the result window show "R" and "M" as key hints, on phones too. Other hints are already hidden with
`@media (pointer: coarse)`. Do the same here.

## Steps

1. Also read `tests/ui-check.ts`. T-0009 creates it, so it could not be listed in `context`.
2. In `tests/ui-check.ts` add this case at the end of `CASES`. Run it before the fix: it must fail.

   ```ts
   { name: 'touch: the result buttons show no keys', touch: true, run: async (page) => {
     const n = await page.evaluate(() => [...document.querySelectorAll('.sheet .row button kbd')].filter((k) => getComputedStyle(k).display !== 'none').length);
     if (n) throw new Error(`${n} keys shown`);
   } },
   ```
3. `src/styles/01-base.css`: directly after the rule `.sheet .row button kbd` add `@media (pointer: coarse) { .sheet .row button kbd { display: none; } }`.
4. Delete the finding "Phone result: keyboard chips R / M show on touch ..." from `docs/guides/ui-art-findings.md`.
5. Run `npm run docs:map`. It rewrites the line counts in `docs/architecture/modules/styles.md`, `docs/architecture/modules/tests.md`. That is expected; never edit those files by hand.

## Acceptance criteria

- [ ] The new case fails before the change and passes after it.
- [ ] With a mouse the hints are still there.

## Out of scope

- Do not change the button texts in `index.html` or `src/app/result.ts`.

## Notes/handoff

<!-- Coder writes: what was done, what is left, surprises. -->
