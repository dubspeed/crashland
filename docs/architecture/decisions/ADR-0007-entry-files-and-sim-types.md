# ADR-0007: Entry files `X.ts` + `X/`, and `sim-types.ts` per layer

Status: accepted
Date: 2026-12-22

## Context
Splitting large files gives folders with many small ones. Importers should not have to know which small file holds
a function, and a later split should not change them. Several layers also use the same sim types.

## Decision
- A module that was split keeps `X.ts` as its public entry; its parts are in the folder `X/` next to it
  (`src/ui/hud.ts` + `src/ui/hud/`). `X.ts` re-exports or composes the parts.
- Code outside `X/` imports `X.ts`.
- `src/sim` has one entry for everything: `src/sim/index.ts`.
- `src/game`, `src/render`, `src/ui` and `src/app` each have a `sim-types.ts` that re-exports the sim types used
  there. It contains no runtime code.

## Consequences
- A module can be split further without touching its importers.
- `sim-types.ts` shows at a glance which sim types a layer depends on. A new one is added there.
- No other barrel files. Folders without an entry (`src/app/input`, `src/render/moon`) are imported file by file.
- A few type-only imports reach into a folder, for example `BuilderContext` from `src/ui/builder/types.ts`.
