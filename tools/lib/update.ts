// State changes on existing items: start, review, done, block, set. All bump `updated`.
import * as C from './config.ts';
import { parseValue, type Value } from './frontmatter.ts';
import { appendToSection, checkboxes, sections } from './markdown.ts';
import { find, list, load, save, str, today, UserError, type Item, type Loaded, type Store } from './store.ts';
import { errorsFor } from './validate.ts';

export function unmetDeps(loaded: Loaded, task: Item): string[] {
  return list(task, 'depends_on').filter(
    (dep) => !loaded.items.some((i) => str(i, 'id') === dep && str(i, 'status') === 'done'),
  );
}

function commit(item: Item): void {
  item.fields.updated = today();
  save(item);
}

const FROM: Record<string, string[]> = {
  start: ['ready'],
  review: ['in-progress'],
  done: ['in-progress', 'review'],
  block: ['draft', 'ready', 'in-progress', 'review'],
};
const TO: Record<string, string> = { start: 'in-progress', review: 'review', done: 'done', block: 'blocked' };

export function transition(store: Store, action: string, id: string, reason = ''): string {
  const loaded = load(store);
  const item = find(loaded, id);
  if (item.kind !== 'task') throw new UserError(`"${action}" works on tasks only. For a PRD use: set ${id} status <value>`);
  const status = str(item, 'status');
  const from = FROM[action] ?? [];
  if (!from.includes(status)) {
    throw new UserError(`cannot ${action} ${id}: status is "${status}", needs ${from.join(' or ')}. Override with: set ${id} status <value>`);
  }
  if (action === 'start') {
    const unmet = unmetDeps(loaded, item);
    if (unmet.length) throw new UserError(`cannot start ${id}: dependencies not done: ${unmet.join(', ')}`);
    const errors = errorsFor(store, loaded, item);
    if (errors.length) throw new UserError(`cannot start ${id}; fix first:\n${errors.join('\n')}`);
  }
  if (action === 'block') {
    const text = reason.replace(/\s+/g, ' ').trim();
    if (!text) throw new UserError(`a reason is required: block ${id} "<what is missing>"`);
    item.body = appendToSection(item.body, 'Notes/handoff', `- Blocked ${today()}: ${text}`);
  }
  item.fields.status = TO[action] ?? status;
  commit(item);
  const open = checkboxes(sections(item.body).get('Acceptance criteria') ?? '').filter((b) => !b.checked).length;
  const note = (action === 'done' || action === 'review') && open ? `\nwarning: ${open} acceptance checkbox(es) unchecked` : '';
  return `${id}: ${status} -> ${str(item, 'status')}${note}`;
}

function toValue(item: Item, field: string, values: string[]): Value {
  const listFields = item.kind === 'task' ? C.TASK_LIST_FIELDS : C.PRD_LIST_FIELDS;
  const [first = ''] = values;
  if (!listFields.includes(field)) return values.join(' ');
  // Every argument is one shell command: never split it, and `[ -f a ]` is a command, not an inline list.
  if (field === 'verify') return values.map((v) => v.trim()).filter(Boolean);
  if (values.length === 1 && first.trim().startsWith('[')) return parseValue(first);
  return values.flatMap((v) => v.split(',')).map((v) => v.trim()).filter(Boolean);
}

export function setField(store: Store, id: string, field: string, values: string[]): string {
  const loaded = load(store);
  const item = find(loaded, id);
  const fields = item.kind === 'task' ? C.TASK_FIELDS : C.PRD_FIELDS;
  const editable = fields.filter((f) => !['id', 'created', 'updated'].includes(f));
  if (!editable.includes(field)) throw new UserError(`cannot set "${field}". Settable fields: ${editable.join(', ')}`);
  if (!values.length) throw new UserError(`missing value: set ${id} ${field} <value>`);
  const before = new Set(errorsFor(store, loaded, item));
  item.fields[field] = toValue(item, field, values);
  const added = errorsFor(store, loaded, item).filter((e) => !before.has(e));
  if (added.length) throw new UserError(`not saved; this change would add errors:\n${added.join('\n')}`);
  commit(item);
  return `${id}: ${field} = ${str(item, field) || '[]'}`;
}
