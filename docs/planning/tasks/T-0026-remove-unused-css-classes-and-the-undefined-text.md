---
id: T-0026
title: Remove unused CSS classes and the undefined --text
prd: PRD-0004
status: draft
priority: 4
size: S
role: coder-small
depends_on: []
context:
  - src/styles/AGENTS.md
  - src/styles/04-menu.css
  - src/styles/06-result.css
  - src/styles/08-controls.css
  - src/styles/09-missions.css
  - src/styles/10-flight-declutter.css
  - src/styles/11-builder-designs.css
  - docs/architecture/known-issues.md
touches:
  - src/styles/04-menu.css
  - src/styles/06-result.css
  - src/styles/08-controls.css
  - src/styles/09-missions.css
  - src/styles/10-flight-declutter.css
  - src/styles/11-builder-designs.css
  - docs/guides/ui-art-findings.md
  - docs/architecture/known-issues.md
  - docs/architecture/modules/styles.md
verify:
  - ! grep -rnE "\.(r-parts|mname|mlocked|aset-sum|bb-sub)\b" src/styles
  - ! grep -n -e "--text" src/styles/04-menu.css
  - npm run check:files
  - npm run build
  - node tools/module-map.ts --check
created: 2026-12-22
updated: 2026-12-22
---

## Goal

Five CSS classes have no element: neither `index.html` nor any code in `src/` uses them (checked by script). And
`.orbitline b` uses a variable `--text` that is defined nowhere.

## Steps

1. First check again: `grep -rnE "r-parts|mname|mlocked|aset-sum|bb-sub" index.html src --include=*.ts --include=*.html` must print nothing. Otherwise block the task.
2. Delete the rules of these classes: `.r-parts` with `.r-parts em`, `em small`, `em.neg`, `em.mult` (`06-result.css`, 4 lines); `.planet .mname` (`08-controls.css`); `.mlocked` and `.mlocked i` (`09-missions.css`); `.aset-sum` (`10-flight-declutter.css`); `.bb-sub` (`11-builder-designs.css`).
3. In `09-missions.css` the rule `.base-card .best, .mlocked { display: none; }` becomes `.base-card .best { display: none; }`.
4. In `04-menu.css` `.orbitline b`: replace `var(--text, #e8f2ff)` with `var(--ink)` (`#e9eef6`, practically the same colour).
5. Delete the rows about `--text` and about the classes without a user in `docs/architecture/known-issues.md`. In `docs/guides/ui-art-findings.md` delete the line "No user found for ..." with its continuation line, and in the line about `.orbitline b` keep only the part about `--sci`.
6. Run `npm run docs:map` (it updates the module map if a file was added, removed or renamed or a header changed). That is expected; never edit those files by hand.

## Acceptance criteria

- [ ] The `verify` commands pass.
- [ ] Menu (Anflug, Orbit, Basis) and result window look as before.

## Out of scope

- Keep `.w-warn` and `.w-bad`: their names are built at run time.
- Do not reorder or merge other rules.

## Notes/handoff

<!-- Coder writes: what was done, what is left, surprises. -->
