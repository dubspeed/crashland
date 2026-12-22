---
id: PRD-0001
title: Planning tooling bootstrap
status: done
created: 2026-12-22
updated: 2026-12-22
gdd: []
---

## Problem

Work is split between planner AIs and coder AIs with small context windows. Without a shared backlog a coder cannot get one self-contained task.

## Goals

- PRDs and tasks as markdown files in the repo.
- A CLI that hands a coder exactly one task with its reading list and checks that it fits the context budget.
- A repo check for oversized or undocumented files.

## Non-goals

- A web UI, a server, or syncing with external trackers.

## Player-facing behaviour

None.

## Acceptance criteria

- [x] `node tools/task.ts validate` exits 0 on this repo.
- [x] `node --test tools/*.test.ts` passes.

## Open questions

None.

## Task breakdown

1. T-0001 Build the planning CLI and file check.
