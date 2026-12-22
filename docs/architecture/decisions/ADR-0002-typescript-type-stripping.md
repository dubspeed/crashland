# ADR-0002: TypeScript checked by tsc, run by type stripping

Status: accepted
Date: 2026-12-22

## Context
Types tell a coder the shape of data without reading the file that creates it. The code runs in two places: the
browser (bundled by Vite) and Node (tests, tools). A separate compile step for Node would add output files.

## Decision
- All code under `src` is TypeScript with `strict`. `npm run typecheck` (`tsc --noEmit`) checks it.
- Nothing is compiled for Node: Node 22.18 or newer removes the types while loading. Vite does the same for the
  browser build and does not check types.
- Only erasable syntax: no `enum`, `namespace`, constructor parameter properties (`erasableSyntaxOnly`).
- Relative imports carry the `.ts` extension. Types are imported with `import type`.

## Consequences
- Tests and tools start without a build.
- A type error does not stop `npm test`, `npm run dev` or `npm run build`. Run `npm run typecheck` in every task.
- Use a union of strings instead of an `enum`.
- Adding types must not change what runs: no added guards or conversions, above all in the sim.
