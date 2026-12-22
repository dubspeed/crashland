# ADR-0001: Layered folders with one-way dependencies

Status: accepted
Date: 2026-12-22

## Context
Coders with small context windows implement one task at a time. They must be able to change one part of the game
without reading the others. Before the restructuring, a few files of 670 to 1700 lines held most of the code.

## Decision
- `src` has five code layers: `sim`, `game`, `render`, `ui`, `app`.
- Imports point one way: `app` uses all; `ui` uses `game` and `sim`; `render` uses `sim`; `game` uses `sim`;
  `sim` uses no other layer.
- Other layers import the sim through `src/sim/index.ts`.
- What a lower layer needs from a higher one is passed in (for example `BuilderDeps` in `src/ui/builder/types.ts`).

## Consequences
- The sim and the game rules run in Node without a browser, so tests are fast.
- A task usually stays inside one layer. A new feature often needs one task per layer, sim first.
- `app` is the only place that knows everything. Some game rules still sit there (`../game.md`).
- `npm run check:layers` enforces the layer imports (part of `npm run check` and CI). Two files in
  `src/render/moon/` import a sim file directly (`relief-features.ts`); they are its exceptions; do not add more.
