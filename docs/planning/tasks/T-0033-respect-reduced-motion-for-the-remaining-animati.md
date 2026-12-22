---
id: T-0033
title: Respect reduced motion for the remaining animations
prd: PRD-0005
status: draft
priority: 4
size: S
role: coder-small
depends_on: []
context:
  - src/styles/AGENTS.md
  - src/styles/01-base.css
  - src/styles/02-phone.css
  - src/styles/04-menu.css
  - src/styles/05-builder.css
  - src/styles/08-controls.css
  - src/styles/12-polish-research.css
touches:
  - src/styles/12-polish-research.css
  - docs/guides/ui-art-findings.md
  - docs/architecture/modules/styles.md
verify:
  - grep -A9 "less motion" src/styles/12-polish-research.css | grep -q "ship-mark"
  - npm run check:files
  - npm run build
  - node tools/module-map.ts --check
created: 2026-12-22
updated: 2026-12-22
---

## Goal

Players who ask their system for less motion still get blinking switches, a bobbing marker and sliding cards. Only some
animations have a `prefers-reduced-motion` rule. Add the missing ones in one block.

## Steps

1. At the end of `src/styles/12-polish-research.css` (the last part, so it wins) add:

   ```css
   /* less motion: the animations of the other parts that have no rule of their own */
   @media (prefers-reduced-motion: reduce) {
     #ship-mark svg, .tog.warn, .tog.pending .badge, .bd-opts.enter .bo, #crew-say.fresh { animation: none; }
     .td-scale i { transition: none; }
   }
   ```
2. Check that each selector still exists, as written, in the file that defines the animation: `#ship-mark svg` (04), `.tog.warn` (01), `.tog.pending .badge` (08), `.bd-opts.enter .bo` (05), `#crew-say.fresh` (01), `.td-scale i` (02).
3. Look at it: `npm run dev`, in the browser's developer tools switch on "prefers-reduced-motion: reduce", start a flight, press T (the badge must not blink). Switch it off again: it blinks.
4. Delete the finding "Reduced motion misses ..." from `docs/guides/ui-art-findings.md`.
5. Run `npm run docs:map` (it updates the module map if a file was added, removed or renamed or a header changed). That is expected; never edit those files by hand.

## Acceptance criteria

- [ ] With reduced motion none of the six moves or blinks; the colours still show warning and waiting.
- [ ] Without it everything is as before.

## Out of scope

- Do not change the animations themselves or the existing reduced-motion rules.

## Notes/handoff

<!-- Coder writes: what was done, what is left, surprises. -->
