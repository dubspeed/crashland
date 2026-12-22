#!/usr/bin/env node
// Planning CLI entry point: dispatches `node tools/task.ts <command>`. Logic lives in tools/lib/.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import { checkValues, parseArgs } from './lib/args.ts';
import { board } from './lib/board.ts';
import { PRD_STATUS, PRIORITIES, ROLES, SIZES, TASK_STATUS } from './lib/config.ts';
import { create } from './lib/create.ts';
import { listTable, show } from './lib/render.ts';
import { find, load, makeStore, str, UserError, type Store } from './lib/store.ts';
import { setField, transition, unmetDeps } from './lib/update.ts';
import { errorsFor, validate } from './lib/validate.ts';

const HELP = `Usage: node tools/task.ts <command>
  list [--status s] [--prd PRD-0001] [--role r]   table of tasks (and PRDs)
  next [--role r]                                 brief of the best ready task
  show <id>                                       brief of a task or PRD
  new prd "<title>"
  new task "<title>" [--prd id] [--size S|M] [--role coder-small|coder|planner] [--priority 1-5]
  start <id>            ready -> in-progress
  review <id>           in-progress -> review
  done <id>             in-progress|review -> done
  block <id> "<reason>"
  set <id> <field> <value...>                     lists: a,b or "[a, b]"; verify: one arg per command
  validate                                        exit 1 on errors
  board                                           regenerate docs/planning/BOARD.md
  help`;

/** Allowed flag values; `list --status` covers tasks and PRDs. */
const FLAG_VALUES: Record<string, readonly string[]> = {
  status: [...new Set<string>([...TASK_STATUS, ...PRD_STATUS])], role: ROLES, size: SIZES, priority: PRIORITIES,
};

export interface Result { code: number; out: string }

function next(store: Store, role: string | undefined): string {
  const loaded = load(store);
  const ready = loaded.items
    .filter((i) => i.kind === 'task' && str(i, 'status') === 'ready' && (!role || str(i, 'role') === role))
    .filter((i) => !unmetDeps(loaded, i).length)
    .sort((a, b) => Number(str(a, 'priority')) - Number(str(b, 'priority')) || str(a, 'id').localeCompare(str(b, 'id')));
  const best = ready.find((i) => !errorsFor(store, loaded, i).length);
  const skipped = ready.slice(0, best ? ready.indexOf(best) : ready.length).map((i) => str(i, 'id'));
  const note = skipped.length ? `Skipped invalid ready task(s): ${skipped.join(', ')}. Run validate.\n` : '';
  return note + (best ? show(store, loaded, best) : `No ready task${role ? ` for role ${role}` : ''}.`);
}

function dispatch(store: Store, command: string, rest: string[]): Result {
  const ok = (out: string): Result => ({ code: 0, out });
  // `set` and `block` take free text that may itself start with "--".
  if (command === 'set') {
    const [id = '', field = '', ...values] = rest;
    return ok(setField(store, id, field, values));
  }
  if (command === 'block') return ok(transition(store, command, rest[0] ?? '', rest.slice(1).join(' ')));
  const flagsFor: Record<string, string[]> = {
    list: ['status', 'prd', 'role'], next: ['role'], new: ['prd', 'size', 'role', 'priority'],
  };
  const { positional, flags } = parseArgs(rest, flagsFor[command] ?? []);
  checkValues(flags, FLAG_VALUES);
  const [first = '', second = ''] = positional;
  switch (command) {
    case 'list': {
      const loaded = load(store);
      const filters = Object.entries(flags);
      // PRD rows only appear in the unfiltered or status-filtered view.
      const items = loaded.items
        .filter((i) => i.kind === 'task' || (!flags.role && !flags.prd))
        .filter((i) => filters.every(([key, value]) => str(i, key) === value));
      const broken = loaded.broken.map((b) => `\nunreadable: ${b}`).join('');
      return ok(listTable(items) + broken);
    }
    case 'next':
      return ok(next(store, flags.role));
    case 'show': {
      const loaded = load(store);
      return ok(show(store, loaded, find(loaded, first)));
    }
    case 'new': {
      if (first !== 'task' && first !== 'prd') throw new UserError('use: new task "<title>" or new prd "<title>"');
      if (positional.length > 2) throw new UserError('quote the title: new task "<title>"');
      if (first === 'prd' && Object.keys(flags).length) throw new UserError('new prd takes no flags');
      const file = create(store, first, second, flags);
      const loaded = load(store);
      const item = loaded.items.find((i) => i.file === file);
      const problems = item ? errorsFor(store, loaded, item) : [];
      return ok([relative(store.repoDir, file), ...problems.map((p) => `fix: ${p}`)].join('\n'));
    }
    case 'start':
    case 'review':
    case 'done':
      return ok(transition(store, command, first));
    case 'validate': {
      const loaded = load(store);
      const { errors, warnings } = validate(store, loaded);
      const lines = [...errors.map((e) => `error: ${e}`), ...warnings.map((w) => `warning: ${w}`)];
      lines.push(`${loaded.items.length} files, ${errors.length} error(s), ${warnings.length} warning(s)`);
      return { code: errors.length ? 1 : 0, out: lines.join('\n') };
    }
    case 'board': {
      const loaded = load(store);
      if (loaded.broken.length) throw new UserError(`fix unreadable files first:\n${loaded.broken.join('\n')}`);
      mkdirSync(store.planningDir, { recursive: true });
      const file = join(store.planningDir, 'BOARD.md');
      writeFileSync(file, board(loaded.items));
      return ok(`wrote ${relative(store.repoDir, file)}`);
    }
    case 'help':
      return ok(HELP);
    default:
      throw new UserError(`unknown command "${command}".\n${HELP}`);
  }
}

export function run(argv: string[], store: Store = makeStore()): Result {
  const [command = 'help', ...rest] = argv;
  try {
    return dispatch(store, command, rest);
  } catch (error) {
    if (!(error instanceof UserError)) throw error;
    return { code: 1, out: `error: ${error.message}` };
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { code, out } = run(process.argv.slice(2));
  console.log(out);
  process.exitCode = code;
}
