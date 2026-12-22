# ADR-0003: Small files with a header comment

Status: accepted
Date: 2026-12-22

## Context
A task has a context budget counted in lines (1200 for `coder-small`, 2500 for `coder`). One file of 1000 lines
uses most of it. A coder also has to decide from the first lines whether a file matters.

## Decision
- A code file has at most 300 lines as a rule. Near that, split it by topic.
- `npm run check:files` enforces hard limits: 400 lines for code, 500 for CSS. The numbers are in
  `tools/check-files.ts`. Between 300 and 400 lines it does not complain; the reviewer does.
- Every code file starts with a header comment: what it does, what it must not do, its entry points.
- `node tools/module-map.ts` turns the headers into the file lists in `../modules/`.

## Consequences
- A task can list exactly the files it needs.
- There are many files. Use the module maps to find the right one.
- A wrong header misleads every later reader: update it with the code, then regenerate the maps.
- Some files are halves of one thing (`src/render/moon/glsl-height.ts` and `glsl-color.ts`). Their headers say so.
