# tools: planning CLI and repo checks

Small Node programs in TypeScript, run directly (`node tools/task.ts`). They read and write files in this repo only.

## Never

- Add a dependency. Only `node:` modules.
- Import from `src`.
- Change a limit to make a check pass. Limits change only if the task says so.
- Write PRD or task files anywhere but in `lib/store.ts` and `lib/create.ts`. (`task.ts` writes only `BOARD.md`.)
- Test against the real `docs/planning/`. Tests use a temporary folder (`fixture.ts`).

## Files

- `task.ts`: the commands of `npm run task` (list, next, show, new, start, review, done, block, set, validate, board).
- `lib/config.ts`: statuses, roles, sizes, context budgets, required sections. The only place for them.
- `lib/store.ts`: loads PRDs and tasks; `UserError` for messages to the user.
- `lib/validate.ts`: all validation rules. `lib/board.ts`: `BOARD.md`. `lib/render.ts`: list and show output.
- `lib/create.ts`, `lib/update.ts`: new files, field changes. `lib/frontmatter.ts`, `lib/markdown.ts`: parsing.
- `check-files.ts`: length and header check. Limits `MAX_CODE_LINES`, `MAX_CSS_LINES`, exceptions `ALLOWLIST`.
- `check-layers.ts`: which layer may import which (`ALLOWED`), known exceptions `EXCEPTIONS`.
- `module-map.ts`: writes `docs/architecture/modules/*.md` from the header comments; `--check` only compares.
- `lib/header.ts`: reads a header comment. `lib/imports.ts`: the import specifiers of a source file.

## Add a validation rule

1. Limits or names into `lib/config.ts`, the check into `lib/validate.ts`.
2. A passing and a failing case in `validate.test.ts`.
3. Run `npm run task -- validate` on the real files. Describe the rule in `docs/planning/README.md`.

## Add a command to the CLI

1. Add it to the dispatch and the help text in `task.ts`; put the work into `lib/`.
2. Throw `UserError` for wrong input, with a text that says how to fix it.
3. Test it in `task.test.ts` with the fixture.
4. Add it to `docs/planning/README.md`.

## Verify

- `npm run typecheck` (1 s), `npm run test:tools` (1 s), `npm run check:files` (1 s)
- `npm run task -- validate` (1 s)

More: `docs/planning/README.md` (workflow and format).
