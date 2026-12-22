---
id: PRD-0004
title: Remove dead code and duplicates
status: draft
created: 2026-12-22
updated: 2026-12-22
gdd: []
---

## Problem

Coder AIs read code as if every line mattered. Code that cannot be reached, fields nobody reads and helpers that exist
twice cost context and lead to edits in the wrong copy.

## Goals

- What is in `src/` is used.
- One helper for one job.

## Non-goals

- Any change the player can see.
- Merging the layered CSS overrides (needs its own PRD).

## Player-facing behaviour

None.

## Acceptance criteria

- [ ] The rows under "Dead code" in `docs/architecture/known-issues.md` are gone, or their owner decision is recorded.
- [ ] `npm run check` and `npm run e2e` pass; `tests/golden.json` is unchanged.

## Open questions

1. **Owner: are the camera views "Schräg" and "Oben" coming back?** The GDD (`31-steuerung-hud.md`) calls them
   "Altlast". T-0021 removes them. If they may come back, drop T-0021.
2. **Owner: is the attitude mode "senkrecht" (`up`) coming back?** The player cannot choose it, but `tests/sim.test.ts`
   ("uneven ground") uses it to keep the lander upright. Removing it means rewriting that test. Recommendation: keep it
   and say in its comment that it is for tests. No task until decided.
3. **Owner or planner: one source for base bonuses?** `baseBonus` (sim: fuel, solar, score) and `baseEconomy` (game: fuel
   price, income) both count depot and refinery. Merging is a design question (see PRD-0003, question 4). No task yet.
4. **Owner: a planet without a curved surface?** `flatGround` only draws a world that is not a sphere. T-0025 removes
   it. If flat levels are planned, drop T-0025.
5. Planner: `#top`, `#v-burntime` and the hidden texts of the touchdown bar are updated in every frame but never shown.
   `.brand` in `#top` is also the tap target for the debug view, so this needs a small plan of its own.

## Task breakdown

All tasks stay `draft` until the owner approves this PRD, although they are written completely.

1. T-0021 Camera views that cannot be chosen (question 1; after T-0022, same files).
2. T-0022 Values that are stored or computed and never read.
3. T-0023 `baseSlot`, a copy of `slotPos`.
4. T-0024 One set of DOM helpers (low value; the owner may drop it).
5. T-0025 Flat terrain mesh (question 4; after T-0019, same lines).
6. T-0026 CSS classes without a user, undefined `--text`.
