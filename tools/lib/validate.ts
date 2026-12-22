// Checks all planning files: schema, references, cycles, context budget. Pure: returns messages.
import * as C from './config.ts';
import { checkboxes, sections } from './markdown.ts';
import { fileLines, list, str, type Item, type Loaded, type Store } from './store.ts';

export interface Report { errors: string[]; warnings: string[] }
type Say = (message: string) => void;

const label = (item: Item): string => `${str(item, 'id') || '?'} (${item.name})`;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

function oneOf(item: Item, key: string, allowed: readonly string[], error: Say): void {
  const value = str(item, key);
  if (!allowed.includes(value)) error(`${key} "${value}" is invalid; use one of: ${allowed.join(', ')}`);
}

function checkCommon(item: Item, fields: string[], error: Say): void {
  const prefix = item.kind === 'task' ? 'T' : 'PRD';
  const id = str(item, 'id');
  for (const key of fields) if (!(key in item.fields)) error(`missing frontmatter field "${key}"`);
  for (const key of Object.keys(item.fields)) if (!fields.includes(key)) error(`unknown frontmatter field "${key}"; remove it`);
  if (!new RegExp(`^${prefix}-\\d{4}$`).test(id)) error(`id "${id}" must look like ${prefix}-0001`);
  else if (!new RegExp(`^${id}-[a-z0-9-]+\\.md$`).test(item.name)) error(`filename must be ${id}-<slug>.md`);
  if (!str(item, 'title')) error('title is empty');
  for (const key of ['created', 'updated']) if (!DATE.test(str(item, key))) error(`${key} must be YYYY-MM-DD`);
}

function checkSections(item: Item, filled: string[], present: string[], error: Say): void {
  const found = sections(item.body);
  for (const name of filled) if (!found.get(name)?.trim()) error(`section "## ${name}" is missing or empty`);
  for (const name of present) if (!found.has(name)) error(`section "## ${name}" is missing`);
}

function checkContext(store: Store, item: Item, error: Say): void {
  const context = list(item, 'context');
  if (context.length > C.MAX_CONTEXT_FILES) {
    error(`context lists ${context.length} files; max is ${C.MAX_CONTEXT_FILES}. Split the task`);
  }
  let total = 0;
  for (const path of context) {
    const lines = fileLines(store, path);
    if (lines === null) error(`context path "${path}" is not a file in the repo; use repo-relative file paths`);
    else total += lines;
  }
  const role = str(item, 'role');
  const budget = C.CONTEXT_BUDGET[role];
  if (budget !== undefined && total > budget) {
    error(`context is ${total} lines; budget for ${role} is ${budget}. Split the task or the files`);
  }
}

function checkPrdApproved(item: Item, prds: Map<string, string>, error: Say): void {
  const prd = str(item, 'prd');
  const state = prds.get(prd);
  if (state === undefined || C.COMPLETE_PRD_STATUS.includes(state)) return;
  if (!C.WORK_TASK_STATUS.includes(str(item, 'status'))) return;
  const fix = state === 'dropped' ? 'set the task to dropped' : 'the owner approves it first, or set the task back to draft';
  error(`${prd} is ${state}: ${fix}`);
}

function checkDeps(item: Item, ids: Set<string>, dropped: Set<string>, error: Say): void {
  const open = C.OPEN_TASK_STATUS.includes(str(item, 'status'));
  for (const dep of list(item, 'depends_on')) {
    if (!(dep.startsWith('T-') && ids.has(dep))) error(`depends_on "${dep}" is not an existing task id`);
    else if (open && dropped.has(dep)) {
      error(`depends_on "${dep}" is dropped, so this task can never start; remove the entry or drop this task`);
    }
  }
}

function checkTask(store: Store, item: Item, ids: Set<string>, report: { error: Say; warn: Say }): void {
  const { error, warn } = report;
  const status = str(item, 'status');
  checkCommon(item, C.TASK_FIELDS, error);
  oneOf(item, 'status', C.TASK_STATUS, error);
  oneOf(item, 'size', C.SIZES, error);
  oneOf(item, 'role', C.ROLES, error);
  if (!(C.PRIORITIES as readonly string[]).includes(str(item, 'priority'))) error('priority must be 1 (highest) to 5');
  const prd = str(item, 'prd');
  if (prd !== 'none' && !(prd.startsWith('PRD-') && ids.has(prd))) error(`prd "${prd}" does not exist; use a PRD id or none`);
  if (!C.CLOSED_STATUS.includes(status)) checkContext(store, item, error);
  if (!C.COMPLETE_TASK_STATUS.includes(status)) return;
  checkSections(item, C.TASK_FILLED, C.TASK_PRESENT, error);
  const boxes = checkboxes(sections(item.body).get('Acceptance criteria') ?? '');
  if (!boxes.length) error('"## Acceptance criteria" needs at least one "- [ ] text" checkbox');
  if (!list(item, 'verify').length) error('verify is empty; add at least one shell command');
  if (status !== 'done' && !list(item, 'touches').length) warn('touches is empty; the coder may not change any file');
  const open = boxes.filter((b) => !b.checked).length;
  if (status === 'done' && open) warn(`done but ${open} acceptance checkbox(es) unchecked`);
}

function checkPrd(store: Store, item: Item, report: { error: Say; warn: Say }): void {
  checkCommon(item, C.PRD_FIELDS, report.error);
  oneOf(item, 'status', C.PRD_STATUS, report.error);
  for (const path of list(item, 'gdd')) {
    if (fileLines(store, path) === null) report.warn(`gdd path "${path}" is not a file in the repo`);
  }
  if (!C.COMPLETE_PRD_STATUS.includes(str(item, 'status'))) return;
  checkSections(item, C.PRD_FILLED, C.PRD_PRESENT, report.error);
}

/** One message per dependency cycle found by depth-first search. */
export function findCycles(tasks: Item[]): string[] {
  const deps = new Map(tasks.map((t) => [str(t, 'id'), list(t, 'depends_on')]));
  const done = new Set<string>();
  const cycles: string[] = [];
  const visit = (id: string, path: string[]): void => {
    const at = path.indexOf(id);
    if (at >= 0) {
      cycles.push(`dependency cycle: ${[...path.slice(at), id].join(' -> ')}; remove one depends_on entry`);
      return;
    }
    if (done.has(id)) return;
    for (const dep of deps.get(id) ?? []) visit(dep, [...path, id]);
    done.add(id);
  };
  for (const id of deps.keys()) visit(id, []);
  return cycles;
}

export function validate(store: Store, loaded: Loaded): Report {
  const errors = [...loaded.broken];
  const warnings: string[] = [];
  const byId = new Map<string, string[]>();
  for (const item of loaded.items) byId.set(str(item, 'id'), [...(byId.get(str(item, 'id')) ?? []), item.name]);
  for (const [id, names] of byId) if (names.length > 1) errors.push(`duplicate id ${id}: ${names.join(', ')}`);
  const ids = new Set(byId.keys());
  const prds = new Map(loaded.items.filter((i) => i.kind === 'prd').map((i) => [str(i, 'id'), str(i, 'status')]));
  for (const item of loaded.items) {
    const report = {
      error: (m: string) => void errors.push(`${label(item)}: ${m}`),
      warn: (m: string) => void warnings.push(`${label(item)}: ${m}`),
    };
    if (item.kind === 'task') {
      checkTask(store, item, ids, report);
      checkPrdApproved(item, prds, report.error);
    } else checkPrd(store, item, report);
  }
  const dropped = new Set(loaded.items.filter((i) => str(i, 'status') === 'dropped').map((i) => str(i, 'id')));
  for (const item of loaded.items.filter((i) => i.kind === 'task')) {
    checkDeps(item, ids, dropped, (m) => void errors.push(`${label(item)}: ${m}`));
  }
  errors.push(...findCycles(loaded.items.filter((i) => i.kind === 'task')));
  return { errors, warnings };
}

/** Errors that concern one item only. */
export function errorsFor(store: Store, loaded: Loaded, item: Item): string[] {
  const id = str(item, 'id');
  return validate(store, loaded).errors.filter(
    (e) => e.startsWith(`${label(item)}:`) || (e.startsWith('dependency cycle') && e.includes(id)),
  );
}
