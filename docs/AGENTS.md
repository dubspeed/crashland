# docs: planning, design, guides, architecture

Written for the project owner, planners and coders. A coder reads one or two pages per task, so pages are short.

## Never

- Edit generated files: `planning/BOARD.md`, `architecture/modules/*.md`.
- State something you did not check in the code. If it is unclear, say so.
- Repeat a fact that another page has. Link to it.
- Decide an open design question. It goes into `gdd/offene-fragen.md` for the project owner.
- Change the status of a PRD or task by hand. Use `npm run task -- set <id> status <status>`.

## Folders

- `README.md`: map of all docs. Start here.
- `planning/`: PRDs (`prd/`), tasks (`tasks/`), templates, workflow (`README.md`). English.
- `gdd/`: game design, **German**. `README.md` says which file has which topic. `ideen/`: proposals.
- `gdd/balancing.md`, `gdd/balancing-bauteile.md`: copies of the constants in the code.
- `guides/`: coding, testing, UI style, art style. English.
- `architecture/`: how the code works, known issues, decisions (`decisions/`). English.

## Language and form

- GDD German, everything else English. No emoji, no marketing. Short sentences.
- GDD: names of game systems and constants, no source paths. Mark each feature `[implementiert]`, `[prototyp]` or
  `[idee]`. Update "Zuletzt geändert".
- Each page: purpose, when to read, related pages at the top. At most about 150 lines; split by topic after that.
  The pages in `guides/` are exempt from this length limit.

## Update docs after a code change

1. A constant changed: `gdd/balancing.md` or `gdd/balancing-bauteile.md`.
2. Behaviour the player notices: the system file in `gdd/`.
3. File added, removed, or its header changed: `node tools/module-map.ts`.
4. Structure, state, saved data or a listed problem: the page in `architecture/` (`persistence.md`, `known-issues.md`).

## Add a page

1. Put it in the folder of its topic, with the header lines named above.
2. Link it from the `README.md` of that folder.

## Verify

- `npm run task -- validate` (1 s) after changes in `planning/`; then `npm run task -- board`.
- `node tools/module-map.ts --check` (1 s) after changes to code files.
- Paths and names you mention: check that they exist (`ls`, `grep`).

More: `docs/README.md`, `docs/planning/README.md`.
