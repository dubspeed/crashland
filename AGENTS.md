# Crashland: instructions for AI agents

Crashland is a browser lunar/planet lander game: Three.js (rendering), cannon-es (crash debris), Vite,
TypeScript. A deterministic flight model, a builder, a base career and rescue missions. The UI is German.

## Your role

- **Planner** (large context): turns the design (`docs/gdd/`) into PRDs and small tasks, reviews work.
- **Coder** (small context): does exactly one task. If you are a coder:
  1. `npm run task -- next` (with `--role coder-small` if you are a small model).
  2. `npm run task -- start <id>`.
  3. Read only the files in the task's `context` (the planner lists the folder `AGENTS.md` there).
  4. Change only the files in `touches` (and the task file). One exception: the temporary change under
     "Definition of ready" in `docs/planning/README.md`.
  5. Run every `verify` command.
  6. If you changed code, also run `npm run check`.
  7. Tick the checkboxes, write the handoff note, `npm run task -- review <id>`.

Lifecycle, task format and planner steps: `docs/planning/README.md`.
The project owner decides direction and approves PRDs.

## Repo map

| Folder | Content | Read first |
|---|---|---|
| `src/sim/` | flight model, deterministic; public API `src/sim/index.ts` | `src/sim/AGENTS.md` |
| `src/game/` | rules: economy, base, rescue | `src/game/AGENTS.md` |
| `src/render/` | three.js scene, lander, terrain, effects | `src/render/AGENTS.md` |
| `src/ui/` | HUD, builder, orbit map, crew, navball | `src/ui/AGENTS.md` |
| `src/app/` | entry (`main.ts`), loop, wiring, storage, input, menus | `src/app/AGENTS.md` |
| `src/styles/` | CSS parts, order set by `index.css` | `src/styles/AGENTS.md` |
| `src/assets/` | GLB models built by Blender | `blender/AGENTS.md` |
| `tests/` | sim and rule tests, autopilots, golden replays, e2e | `tests/AGENTS.md` |
| `tools/` | planning CLI, repo checks | `tools/AGENTS.md` |
| `blender/` | scripts that generate the models | `blender/AGENTS.md` |
| `docs/` | planning, design, guides, architecture | `docs/AGENTS.md`, `docs/README.md` |

## Rules that are never broken

1. **Layers point downward:** `app` uses `ui` and `render`; `ui` uses `game` and `sim`; `render` and `game`
   use `sim`; `sim` uses nothing outside `src/sim`. Never import upward.
2. **The sim is deterministic.** Same seed and inputs give bit-identical flights. No `Math.random` or wall
   clock in a round. Never regenerate `tests/golden.json` unless your task says so (`docs/guides/testing.md`).
3. **A refactor changes no behaviour.**
4. **Files:** 300 lines at most as a rule, 400 is the hard limit (CSS 500); every code file starts with a
   header comment. `npm run check:files` enforces the hard limit and the header.
5. **TypeScript** must be erasable (no enums, namespaces, parameter properties), relative imports end in
   `.ts`, types are imported with `import type`.
6. **Language:** UI text German; code, comments, commits and docs English; the GDD (`docs/gdd/`) German.
7. **No secrets** in the repo (keys, tokens, `.env` files).
8. **Do not edit generated files:** `docs/planning/BOARD.md`, `docs/architecture/modules/*`;
   regenerate them with `npm run docs:map` / `npm run task -- board`.
9. **No new dependency** without a task that asks for it.
10. **Blocked? Stop.** Missing context, wrong assumption or other files needed:
    `npm run task -- block <id> "<reason>"`. Do not improvise.

## Commands (Node 22.18 or newer, `npm ci` first)

| Command | Does | Takes about |
|---|---|---|
| `npm run typecheck` | `tsc --noEmit` over `src`, `tests`, `tools` | 1 s |
| `npm run check:files` | file length and header comments | 1 s |
| `npm run check:layers` | forbidden imports between the layers of `src` | 1 s |
| `npm run test:tools` | tests of the planning tools | 1 s |
| `npm test` | sim and rule tests, representative selection | 1 min |
| `npm run check` | everything fast: typecheck, file check, layer check, module map, task validation, tool tests, `npm test` | 1 min |
| `npm run test:full` | every combination (`FULL=1`), as CI does | 2.5 min |
| `npm run e2e` | build, then fly the real game in Chromium | 2 min |
| `npm run dev` / `build` | dev server / static build in `dist/` | seconds |
| `npm run replay -- flight.json` | print the timeline of an exported flight | seconds |

## Where to look

| Question | File |
|---|---|
| How do I write code here? | `docs/guides/coding.md` |
| Which tests prove what, what do I run? | `docs/guides/testing.md` |
| How is the code put together? | `docs/architecture/README.md` |
| What is in each file? | `docs/architecture/modules/<layer>.md` (`npm run docs:map`) |
| How should the UI look? | `docs/guides/ui-style.md` |
| How should models and effects look? | `docs/guides/art-style.md` |
| What should the game do? | `docs/gdd/README.md` (German) |
| What is being worked on? | `docs/planning/BOARD.md` |
