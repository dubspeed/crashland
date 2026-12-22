// Plain-text output: the `list` table and the `show` brief handed to a coder AI.
import { CONTEXT_BUDGET } from './config.ts';
import { stripComments } from './markdown.ts';
import { fileLines, list, str, type Item, type Loaded, type Store } from './store.ts';

export function table(rows: string[][]): string {
  const widths = (rows[0] ?? []).map((_, col) => Math.max(...rows.map((r) => (r[col] ?? '').length)));
  return rows.map((r) => r.map((cell, col) => cell.padEnd(widths[col] ?? 0)).join('  ').trimEnd()).join('\n');
}

export function listTable(items: Item[]): string {
  if (!items.length) return 'No matching items.';
  const rows = items.map((i) => (i.kind === 'task'
    ? ['id', 'status', 'priority', 'size', 'role', 'prd', 'title'].map((k) => str(i, k))
    : [str(i, 'id'), str(i, 'status'), '-', '-', '-', '-', str(i, 'title')]));
  return table([['ID', 'STATUS', 'P', 'SIZE', 'ROLE', 'PRD', 'TITLE'], ...rows]);
}

function fileList(store: Store, paths: string[]): { lines: string[]; total: number } {
  let total = 0;
  const lines = paths.map((path) => {
    const count = fileLines(store, path);
    total += count ?? 0;
    return `  ${path}  (${count === null ? 'MISSING' : `${count} lines`})`;
  });
  return { lines: lines.length ? lines : ['  (none)'], total };
}

function showPrd(store: Store, loaded: Loaded, prd: Item): string {
  const id = str(prd, 'id');
  const tasks = loaded.items.filter((i) => i.kind === 'task' && str(i, 'prd') === id);
  return [
    `${id}: ${str(prd, 'title')}`,
    `status: ${str(prd, 'status')} | updated: ${str(prd, 'updated')}`,
    '',
    stripComments(prd.body).trim(),
    '',
    'GDD files:',
    ...fileList(store, list(prd, 'gdd')).lines,
    '',
    'Tasks:',
    ...(tasks.length ? tasks.map((t) => `  ${str(t, 'id')}  ${str(t, 'status')}  ${str(t, 'title')}`) : ['  (none)']),
  ].join('\n');
}

export function show(store: Store, loaded: Loaded, item: Item): string {
  if (item.kind === 'prd') return showPrd(store, loaded, item);
  const id = str(item, 'id');
  const role = str(item, 'role');
  const deps = list(item, 'depends_on').map((dep) => {
    const found = loaded.items.find((i) => str(i, 'id') === dep);
    return `${dep} (${found ? str(found, 'status') : 'UNKNOWN'})`;
  });
  const context = fileList(store, list(item, 'context'));
  const budget = CONTEXT_BUDGET[role];
  const touches = list(item, 'touches');
  const verify = list(item, 'verify');
  return [
    `${id}: ${str(item, 'title')}`,
    `status: ${str(item, 'status')} | priority: ${str(item, 'priority')} | size: ${str(item, 'size')} | role: ${role} | prd: ${str(item, 'prd')}`,
    `depends_on: ${deps.join(', ') || 'none'}`,
    '',
    stripComments(item.body).trim(),
    '',
    'Read these files (your whole reading list):',
    ...context.lines,
    `  total: ${context.total} lines${budget === undefined ? '' : ` (budget ${budget})`}`,
    '',
    'You may change only:',
    ...(touches.length ? touches.map((t) => `  ${t}`) : ['  (nothing)']),
    `  plus this task file: ${item.file.replace(`${store.repoDir}/`, '')}`,
    '',
    'Verify (all must pass):',
    ...(verify.length ? verify.map((v) => `  ${v}`) : ['  (none)']),
    'These commands are the minimum. If you changed code, also run: npm run check (about 1 min).',
    '',
    ...(str(item, 'status') === 'ready' ? [`Start with: node tools/task.ts start ${id}`] : []),
    `When finished: tick the checkboxes, write "Notes/handoff", run: node tools/task.ts review ${id}`,
    `If stuck: node tools/task.ts block ${id} "<reason>"`,
  ].join('\n');
}
