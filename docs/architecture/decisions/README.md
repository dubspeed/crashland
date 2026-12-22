# Architecture decisions

Purpose: index of the basic decisions behind the code and the docs, and the template for new ones.
Read when: you want to change a basic rule, or a rule seems to be in the way.
Related: `../README.md` (layers), `../known-issues.md` (debt), `../../../AGENTS.md` (rules in force).

| ADR | Decision | Status |
|---|---|---|
| `ADR-0001-layers.md` | Layered folders, imports point one way | accepted |
| `ADR-0002-typescript-type-stripping.md` | TypeScript checked by tsc, run by type stripping | accepted |
| `ADR-0003-small-files.md` | Files of at most 300 lines with a header comment | accepted |
| `ADR-0004-deterministic-sim.md` | Deterministic sim, guarded by golden replays | accepted |
| `ADR-0005-planning-in-repo.md` | Planning as files in the repo, context budget per task | accepted |
| `ADR-0006-languages.md` | GDD in German, technical docs in English | accepted |
| `ADR-0007-entry-files-and-sim-types.md` | `X.ts` + `X/`, and `sim-types.ts` per layer | accepted |

## Rules

- A coder never changes a decision. If a task needs that, block the task.
- A planner proposes a new ADR with status `proposed`. The project owner accepts it.
- Do not rewrite an accepted ADR. Write a new one and set the old one to `superseded by ADR-NNNN`.
- File name: `ADR-NNNN-short-name.md`, next free number. At most 40 lines. Add a row to the table above.

## Template

```md
# ADR-NNNN: <decision in a few words>

Status: proposed | accepted | superseded by ADR-NNNN
Date: YYYY-MM-DD

## Context
<the problem and the constraints, 2-5 sentences>

## Decision
<what we do, as rules that can be checked>

## Consequences
<what gets easier, what gets harder, what to watch for>
```
