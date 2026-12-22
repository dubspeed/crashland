---
id: T-0011
title: Correct stale statements in docs and comments
prd: PRD-0002
status: ready
priority: 3
size: S
role: coder-small
depends_on: []
context:
  - docs/guides/testing.md
  - docs/guides/ui-art-findings.md
  - docs/architecture/known-issues.md
  - src/sim/settings.ts
  - src/render/moon/tile-geometry.ts
  - src/styles/05-builder.css
  - docs/gdd/31-steuerung-hud.md
touches:
  - docs/guides/testing.md
  - docs/guides/ui-art-findings.md
  - docs/architecture/known-issues.md
  - src/sim/settings.ts
  - src/render/moon/tile-geometry.ts
  - src/styles/05-builder.css
  - docs/gdd/31-steuerung-hud.md
verify:
  - ! grep -n "PILOTIN BEWUSSTLOS" docs/architecture/known-issues.md
  - ! grep -n "the same fall speed" src/sim/settings.ts docs/architecture/known-issues.md
  - ! grep -n "builder.js" src/styles/05-builder.css
  - ! grep -n "derives the real ones" src/render/moon/tile-geometry.ts
  - grep -q "F1" docs/gdd/31-steuerung-hud.md
  - node tools/module-map.ts --check
  - npm run typecheck
created: 2026-12-22
updated: 2026-12-22
---

## Goal

Several sentences describe an older state of the code. Small models take them literally. Correct them; no code changes.
Every point below was checked in the code.

## Steps

1. `docs/guides/testing.md`: the sentence "CI (`.github/workflows/`) runs `typecheck`, `test:full` and `build` on every push and pull request." becomes "CI (`.github/workflows/test.yml`) runs the checks of `npm run check`, but with `test:full` instead of `npm test`, and `build`, on every push and pull request."
2. `docs/guides/ui-art-findings.md`: in the line about "design review" overrides replace "when splitting the stylesheet" with "in the process". Delete the line "[S] Code comment calls terrain flat shaded; ...".
3. `docs/architecture/known-issues.md`: delete three rows: the one about `PILOTIN BEWUSSTLOS` (not a defect: the state watches the first crew member, who is always the pilot), the one about the comment above `ALT_LEVELS`, and the last one, "Comments still name old files".
4. `src/sim/settings.ts`: the comment above `ALT_LEVELS` becomes `// approach levels: the start height (a factor on the planet's own; the low start also falls slower, see round.ts)`.
5. `src/render/moon/tile-geometry.ts`: in the comment about normals replace "(flat shading derives the real ones)" with "(the terrain shaders compute the real ones)".
6. `src/styles/05-builder.css`: in the comment "fullscreen 3D lander editor (src/builder.js)" replace `src/builder.js` with `src/ui/builder/`.
7. `docs/gdd/31-steuerung-hud.md` (German): add two rows to the key table before the `F3` row: "| Enter / Leertaste | Briefing beenden und Flug starten |" and "| H / F1 | Hilfe (nur im Menü) |". Extend the `G` row to "RCS-Translationsmodus (nur mit Modul); darin Leertaste / Umschalt = vor / zurück".

## Acceptance criteria

- [ ] All `verify` commands pass.
- [ ] `git diff --stat` shows only the seven files, and in `src/` only comment lines changed.

## Out of scope

- Do not change other rows of `known-issues.md`, even if you think they are outdated.
- Do not change code, CSS rules or the status tags of the GDD.

## Notes/handoff

<!-- Coder writes: what was done, what is left, surprises. -->
