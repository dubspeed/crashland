# ADR-0006: German game design document, English technical docs

Status: accepted
Date: 2026-12-22

## Context
The game's UI is German. Code comments and commits were already English. The project owner was asked which language
the docs should use and chose German for the GDD and English for the rest.

## Decision
- German: the UI text and everything under `docs/gdd/`.
- English: code, identifiers, comments, commits, `AGENTS.md`, guides, architecture pages, PRDs and tasks.
- German terms that appear in the UI are quoted as they are ("Landen", "Ziel").

## Consequences
- The same thing often has a German UI name and an English id ("Landen" is `retro2`). The table is in
  `docs/guides/coding.md`, more terms in `docs/gdd/glossar.md`.
- A task that adds UI text must give the exact German wording; the coder does not invent it.
- German text is spread over the code. `../ui.md` lists where. There is no translation layer.
