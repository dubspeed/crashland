---
id: T-0001
title: Build the planning CLI and file check
prd: PRD-0001
status: done
priority: 1
size: M
role: coder
depends_on: []
context:
  - docs/planning/README.md
  - tools/task.ts
touches:
  - tools/**
  - docs/planning/**
verify:
  - node tools/task.ts validate
  - node --test tools/*.test.ts
created: 2026-12-22
updated: 2026-12-22
---

## Goal

Provide `tools/task.ts` to manage PRDs and tasks and `tools/check-files.ts` to keep files small. Both run on Node without dependencies.

## Steps

1. Parse the restricted frontmatter and load PRD and task files.
2. Implement the commands listed by `node tools/task.ts help`.
3. Add the file check, tests, templates and workflow docs.

## Acceptance criteria

- [x] `validate` and `board` work on the example files.
- [x] Tests run against a temporary directory.

## Out of scope

Changes to game code, tests of the game, or package.json.

## Notes/handoff

- Done: CLI in `tools/task.ts` and `tools/lib/`, check in `tools/check-files.ts`, tests in `tools/*.test.ts`.
- Left: npm scripts `task`, `check:files`, `test:tools` are added by the project lead.
