---
id: T-0030
title: Keep distances and units together in the flight panel
prd: PRD-0005
status: draft
priority: 4
size: S
role: coder-small
depends_on:
  - T-0009
context:
  - src/ui/AGENTS.md
  - src/ui/hud/navigation.ts
touches:
  - src/ui/hud/navigation.ts
  - tests/ui-cases/distance-unit.ts
  - docs/guides/ui-art-findings.md
  - docs/architecture/modules/tests.md
verify:
  - npm run test:ui -- unit
  - npm run typecheck
  - node tools/module-map.ts --check
created: 2026-12-22
updated: 2026-12-22
---

## Goal

In the desktop flight panel the line "Landeplatz ↘ 19.942 m · Kreuz 120 m daneben" wraps between number and unit. Use
no-break spaces (`\u00a0`) there.

## Needs

Playwright with Chromium, installed locally or globally. It is not a dependency of this repo. If it is missing, block the
task: do not install it, do not add it to `package.json`, and do not skip the command.

## Steps

1. Also read `tests/ui-lib.ts` and, as an example, `tests/ui-cases/leave-flight.ts`. T-0009 creates them, so they could not be listed in `context`.
2. Create `tests/ui-cases/distance-unit.ts` with this content; `tests/ui-check.ts` finds it by itself. Run `npm run test:ui -- unit` before the fix: it must fail.

   ```ts
   // UI case: The pad distance keeps its unit.
   import { startLuna, type UiCase } from '../ui-lib.ts';

   export const uiCase: UiCase = {
     name: 'the pad distance keeps its unit',
     async run(page) {
       await startLuna(page);
       const text = await page.evaluate(() => document.getElementById('v-pad')!.textContent!);
       if (!/\d\u00a0m/.test(text)) throw new Error(text);
     },
   };
   ```
3. `src/ui/hud/navigation.ts`, `updateNavigation`: in the `Landeplatz` text write `...yaw)}\u00a0${fmt(padDist, 0)}\u00a0m</b>`, and in the `Kreuz` text `${fmt(miss, 0)}\u00a0m daneben`. In a template string `\u00a0` is written exactly like this.
4. In `docs/guides/ui-art-findings.md` shorten the finding "Desktop flight panel: ..." to: "Desktop flight panel: \"Landeplatz … · Kreuz … daneben\" wraps to several lines."
5. Run `npm run docs:map` (it updates the module map if a file was added, removed or renamed or a header changed). That is expected; never edit those files by hand.

## Acceptance criteria

- [ ] The new case fails before the change and passes after it.
- [ ] The words are the same as before.

## Out of scope

- Do not change the panel width or the wind line.

## Notes/handoff

<!-- Coder writes: what was done, what is left, surprises. -->
