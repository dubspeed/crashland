# Documentation map

| Area | Language | For | Content |
|---|---|---|---|
| `../README.md` | English | everyone | what the game is, quick start, controls |
| `../AGENTS.md`, `*/AGENTS.md` | English | planner, coder | rules and local instructions per folder |
| `gdd/` | German | owner, planner | game design: what the game is and should be; index `gdd/README.md` |
| `gdd/ideen/`, `gdd/offene-fragen.md` | German | owner, planner | proposals and decisions still open |
| `planning/` | English | owner, planner, coder | PRDs, tasks, board; rules in `planning/README.md` |
| `architecture/` | English | planner, coder | how the code works, decisions, known issues |
| `architecture/modules/` | English | planner, coder | generated per-file map, never edit (`npm run docs:map`) |
| `guides/coding.md` | English | coder, planner | code conventions and definition of done |
| `guides/testing.md` | English | coder, planner | tests and what to run |
| `guides/ui-style.md` | English | coder, planner | HUD and menu design rules |
| `guides/art-style.md` | English | coder, planner | models, materials, planets, effects |
| `guides/ui-art-findings.md` | English | planner | open UI and art defects |

## Start here

**Owner**
1. `planning/BOARD.md`: what is planned and in progress.
2. `gdd/offene-fragen.md`: decisions waiting for you.
3. `gdd/ideen/README.md`: what could come next.

**Planner**
1. `../AGENTS.md`, then `planning/README.md`.
2. `gdd/README.md`, then only the system files you need.
3. `architecture/README.md` to decide which files a task touches.
4. `guides/testing.md` to choose `verify` commands.

**Coder**
1. `../AGENTS.md`, then `npm run task -- next`.
2. The task's `context` files (the planner lists the folder `AGENTS.md` there).
3. `guides/coding.md` if the task lists it or you are unsure how to write something.

## Writing docs

- State each fact once and link to it.
- Verify paths, commands and numbers against the code.
- Game design goes into `gdd/` (German) without source paths; technical facts go into `architecture/`.
