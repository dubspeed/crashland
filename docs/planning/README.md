# Planning workflow

Backlog and PRDs are markdown files here, managed with `node tools/task.ts <cmd>` (same as `npm run task -- <cmd>`).
Layout: `prd/`, `tasks/`, `templates/`, `BOARD.md` (generated, never edit).

## Roles

- **Human owner**: sets direction, answers open questions, approves PRDs, has the last word.
- **Planner AI** (large context): writes PRDs from the GDD, cuts tasks, reviews work, keeps the board current.
- **Coder AI** (small context): implements exactly one task. Reads the task brief and its `context` files.

Task `role`: `coder-small` (context <= 1200 lines), `coder` (<= 2500 lines), `planner` (no line limit).
All roles: max 8 context files.

## Coder loop

1. `node tools/task.ts next --role coder-small` (or `show T-0007`).
2. `node tools/task.ts start T-0007`.
3. Read only the listed context files. Change only files under `touches` (and the task file).
4. Run every `verify` command. They are the minimum; after code changes also run `npm run check`.
5. Tick the checkboxes, write the handoff note, then `review T-0007`.
6. Cannot finish (missing context, wrong assumption, would need other files): `block T-0007 "<reason>"`. Do not improvise.

## Planner loop

1. `new prd "<title>"`, fill it, link GDD files in `gdd`.
2. The owner approves: `set PRD-0002 status approved`.
3. `new task "<title>" --prd PRD-0002`, fill body and lists, list the ids under "Task breakdown".
4. `set T-0007 status ready` (refused if this would add validation errors), then `validate` and `board`.
5. Review tasks in `review`: `done T-0007`, or `set T-0007 status ready` with a note on what to fix.

A task removes its fixed entry from `docs/architecture/known-issues.md` only if that file is in `touches`;
otherwise the planner removes it at review.

## PRD lifecycle

`draft` -> `approved` -> `in-progress` -> `done` (or `dropped` at any point)

- `draft`: being written; no coder work yet.
- `approved`: owner agreed; tasks may be cut. All main sections must be filled.
- `in-progress`: at least one task started.
- `done`: acceptance criteria met. `dropped`: will not be built.

PRD statuses change only through `set`. Tasks of a draft PRD stay draft until the owner approves the PRD
(`validate` rejects `ready`, `in-progress` and `review` unless the PRD is `approved`, `in-progress` or `done`).

## Task lifecycle

`draft` -> `ready` -> `in-progress` -> `review` -> `done`; side states `blocked`, `dropped`.

- `draft`: incomplete. `ready`: may be picked up.
- `in-progress`: one coder owns it. `review`: waiting for a planner or the owner.
- `done`: verified. `blocked`: see the note; the planner fixes the task, then `set <id> status ready`.
- `dropped`: will not be done. `validate` reports an error when a `draft`, `ready`, `in-progress` or `review` task
  depends on a dropped task: remove the dependency or drop that task too.

## Definition of ready

A small model can do the task with only the listed context. That means:

- Goal, Steps, Acceptance criteria and Out of scope are filled; no open decisions.
- `context` has every file it must read, including interfaces it calls and the guide it must follow.
- `touches` has every file it may change, including tests and new files.
- `verify` commands fail before the change (where possible) and pass after it.
- If a `verify` command needs a browser, the section "Needs" of the template is filled: the coder blocks the task if
  Playwright with Chromium is missing.
- Set `verify` with `npm run task -- set`, or write it as a block list with one whole command per item; hand-written
  inline lists break at commas inside a command.
- `depends_on` names every task whose result it needs.
- Files an earlier task creates cannot be in `context` (they must exist): name them in Steps as "Also read ..."
  and set `depends_on`.
- A step may change a file outside `touches` for a moment to prove a check fails, if the task says so and it is
  restored before the commit.

## Cutting tasks

- One concern per task; the title says what changes.
- About 200 changed lines at most. Size `S` or `M` only; anything bigger must be split.
- List exact files. Avoid broad globs.
- Put shared types or interfaces in an earlier task and depend on it.
- `npm run docs:map` on `docs/architecture/modules/*` is not editing a generated file. It is needed only when
  files are added, removed or renamed, or a header's first sentence changes.
- Tasks that share a file in `touches` are merged one after another, never side by side. Before merging the next one,
  rebase it, then regenerate the generated files (`npm run docs:map`, `npm run task -- board`). Never merge those by hand.
  If two tasks change the same lines of code, give them an order with `depends_on`.
- Priority: 1 (highest) to 5. `next` picks the lowest number, then the lowest id.

## Handoff note

Under "Notes/handoff", short bullets:

- Done: what changed, and where.
- Left: what is open (or "nothing").
- Watch out: surprises, deviations from the steps, follow-up ideas.

## Command cheat sheet

```
node tools/task.ts list [--status ready] [--prd PRD-0001] [--role coder]
node tools/task.ts next [--role coder-small]
node tools/task.ts show <id>
node tools/task.ts new prd "<title>"
node tools/task.ts new task "<title>" [--prd PRD-0002] [--size S] [--role coder-small] [--priority 2]
node tools/task.ts start|review|done <id>
node tools/task.ts block <id> "<reason>"
node tools/task.ts set <id> <field> <value...>
node tools/task.ts validate
node tools/task.ts board
node tools/check-files.ts [--report]
```

`set` on lists: `set T-0007 context src/a.ts,src/b.ts`; `set T-0007 verify "npm test" "npm run build"`
(for `verify` each argument is one whole command and is never split on commas).
Frontmatter is restricted YAML: `key: value`, `[a, b]` or `- item` lists. No nesting, no trailing comments.

Tests of the tooling: `node --test tools/*.test.ts`. Planning location can be overridden with `PLANNING_DIR` and `REPO_DIR`.
