# ADR-0005: Planning as files in the repo, with a context budget

Status: accepted
Date: 2026-12-22

## Context
Large planner AIs write plans, small coder AIs implement them, and the project owner decides. All three need the
same current information. The project owner chose files in the repo plus a command line tool.

## Decision
- PRDs and tasks are markdown files with frontmatter in `docs/planning/`. The tool is `npm run task`.
- A task lists what to read (`context`), what may change (`touches`) and how to prove it (`verify`).
- `npm run task -- validate` checks the context budget: at most 8 files; at most 1200 lines for `coder-small`,
  2500 for `coder`. The numbers are in `tools/lib/config.ts`.
- `BOARD.md` is generated and never edited.
- Instructions for agents are in `AGENTS.md` files, one at the root and one per folder, for any AI product.

## Consequences
- Plans are versioned with the code and need no service or account.
- The planner does the work of finding the right files. A coder that needs more blocks the task.
- Every `AGENTS.md` and doc page listed in `context` counts against the budget, so they stay short.
- Two agents changing the same task file can conflict in git.
