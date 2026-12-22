---
id: PRD-0003
title: Fix confirmed defects
status: draft
created: 2026-12-22
updated: 2026-12-22
gdd: []
---

## Problem

Reading the code and playing it in a browser confirmed defects that players meet: buttons that do nothing, a key that
does the wrong thing, a step in the ground, GPU memory that grows with every crash.

## Goals

- Every button and key does what it says, with mouse and touch.
- The ground the player sees is the ground the lander touches.
- Playing for a long time does not use more and more GPU memory.

## Non-goals

- New features, balancing, or changing rules (see the open questions).
- Layout and readability (PRD-0005), dead code (PRD-0004).

## Player-facing behaviour

- "Notkredit" in the mission briefing pays out.
- The home button in flight works with a finger: the first tap arms it, the second leaves.
- Escape closes an open detail window or the research window before anything else.
- No step in the ground about 1000 m from the pad; the drawn ground there matches the flown one.

## Acceptance criteria

- [ ] `npm run test:ui` contains and passes the cases for credit, home button, Escape and crash effects.
- [ ] `npm run test:gpu` passes without leaving out a ring.
- [ ] `tests/golden.json` is unchanged.
- [ ] The fixed rows are gone from `docs/architecture/known-issues.md`.

## Open questions

All for the owner. The first one blocks T-0015; the rest block only themselves (no task exists yet).

1. **Emergency credit.** Fixing the button makes it usable for the first time: unlimited, free of interest, offered
   while money is below the cheapest lander, and only visible under "Details". Keep as it is (T-0015 assumes this),
   limit it, or charge interest?
2. **"Nochmal" after a failed career mission** charges the full price again without looking at the account; money can
   become negative. Options: (a) open the mission briefing, which shows the price and blocks the start (recommended);
   (b) allow debt; (c) start only if there is enough money, else go to the menu.
3. **Side hint.** `sideHint` computes LINKS / RECHTS but never shows it. The mode "Seite" steers by itself. Options:
   (a) delete the computation (recommended, small addition to T-0022); (b) show the side in the message.
4. **"+20 % Punkte" / "+10 % Punkte"** on lab and rover has no visible effect in the career, which counts money. Change
   the label, or give the modules another effect? (`docs/gdd/ideen/04-module-mit-flugnutzen.md` has an idea.)
5. **Recovery pay.** `RECOVER.hard` applies from damage grade 2; grade 1, called "Hart" in the UI, pays the full
   amount. Intended?
6. **"Alles zurücksetzen"** keeps rescue counters, designs, the free lander and settings. Intended?
7. **Best scores** are stored per setting and per lander build, so nearly every build has its own record. Intended?
8. **New players** start with the attitude modes on "Realistisch", which also hides the hints, while the menu offers
   "Einfach" as the first choice. Intended?

## Task breakdown

All tasks stay `draft` until the owner approves this PRD, although they are written completely. After approval:
`npm run task -- set <id> status ready`.

1. T-0015 Emergency credit button (question 1).
2. T-0016 Home button on touch.
3. T-0017 Escape closes detail windows first.
4. T-0018 Step in the terrain at the edge of the landing zone (after T-0012, T-0013).
5. T-0019 Free GPU memory of crash effects and old ground.
6. T-0020 Missing `miss` field in `OrbitOverride` (types only).
