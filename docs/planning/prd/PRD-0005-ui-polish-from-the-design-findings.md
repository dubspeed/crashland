---
id: PRD-0005
title: UI polish from the design findings
status: draft
created: 2026-12-22
updated: 2026-12-22
gdd: []
---

## Problem

Screenshots on a phone (390 x 844) and a desktop (1280 x 800) show small layout defects: labels that cover each other,
units on the next line, keyboard hints on touch screens. They are listed in `docs/guides/ui-art-findings.md`; the
findings with a task here were confirmed in the browser or in the code.

## Goals

- Nothing covers anything else in the phone HUD in the confirmed cases.
- Numbers stay with their unit.
- Touch players see no keyboard hints; players who want less motion get less.

## Non-goals

- A new look, new colours or a redesign of the HUD.
- The findings marked [M] and contrast over bright ground.

## Player-facing behaviour

- Phone, thrust limit below 20 %: only the figure is shown, without "SCHUB" behind it.
- Phone, close to the ground: the touchdown bar is not mixed with the burn label.
- Phone: the arrow to the touchdown point stays above the switches.
- Desktop: "19.942 m" stays on one line.
- Touch: the result buttons show no R / M.
- Menu: the score factor stands beside "Schwierigkeit"; in Anflug the button uses the full width.

## Acceptance criteria

- [ ] `npm run test:ui` contains and passes the cases of T-0027, T-0028, T-0029, T-0030, T-0031 and T-0032.
- [ ] The fixed findings are gone from `docs/guides/ui-art-findings.md`.

## Open questions

All for the owner. None blocks the tasks below.

1. **One name for a crash.** The result shows the title "Bruchlandung" next to a tile "Crash". Which word everywhere?
2. **Distance units.** The big readout changes to km at 1 km, the orbit figures at 10 km ("8,0 km" next to "8.000 m"),
   messages write "KM". One rule? Recommendation: km from 10 km, always "km".
3. **Light columns** over the pads are very bright on Mars and Brontes. How strong should they be? (The opacity is in
   `src/render/world/pad-effects.ts`.) Needs a decision on screenshots.
4. **Small buttons and small text.** `.bb-more`, `.ch.reroll`, `.dz-del` (30 px), `.help-close` (36 px) are below the 44 px
   of the UI guide, some phone labels are 8 to 9 px instead of 9.5. Making them bigger costs space. Which first?
5. **Home button on the phone.** When armed ("Menü?") it covers part of the landing card and the first crew face. Move it,
   or show a symbol instead of the text?
6. **Decimal point.** Crash reasons say "14.3 m/s" with a point, German text needs a comma. The text comes from the sim.
   Recommendation: fix it; the planner cuts a task on a yes.

## Task breakdown

All tasks stay `draft` until the owner approves this PRD, although they are written completely. All UI cases need T-0009.

1. T-0027 Lever: caption and low limit.
2. T-0028 Burn label under the touchdown bar.
3. T-0029 Arrow to the touchdown point above the switches.
4. T-0030 Distances keep their unit.
5. T-0031 No keyboard hints on result buttons on touch.
6. T-0032 Difficulty button in the menu.
7. T-0033 Reduced motion.
