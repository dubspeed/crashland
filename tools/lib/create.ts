// `new task` / `new prd`: fill a template with the next free id and a slug.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse, serialize, type Fields } from './frontmatter.ts';
import { FOLDER, load, today, UserError, type Kind, type Store } from './store.ts';

export function slugify(title: string): string {
  const map: Record<string, string> = { ä: 'ae', ö: 'oe', ü: 'ue', ß: 'ss' };
  const slug = title.toLowerCase().replace(/[äöüß]/g, (c) => map[c] ?? c)
    .normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+/, '').slice(0, 48).replace(/-+$/, '');
  return slug || 'untitled';
}

function nextId(store: Store, kind: Kind): string {
  const prefix = kind === 'task' ? 'T' : 'PRD';
  const loaded = load(store);
  const names = [
    ...loaded.items.filter((i) => i.kind === kind).flatMap((i) => [i.name, String(i.fields.id)]),
    ...loaded.broken.map((b) => b.slice(b.indexOf('/') + 1)),
  ];
  const used = names.map((n) => Number(new RegExp(`^${prefix}-(\\d+)`).exec(n)?.[1] ?? 0));
  return `${prefix}-${String(Math.max(0, ...used) + 1).padStart(4, '0')}`;
}

/** Creates the file and returns its absolute path. `overrides` replace template fields. */
export function create(store: Store, kind: Kind, title: string, overrides: Fields = {}): string {
  const clean = title.replace(/\s+/g, ' ').trim();
  if (!clean) throw new UserError(`title is empty. Usage: new ${kind} "<title>"`);
  const local = join(store.planningDir, 'templates', `${kind}.md`);
  const template = existsSync(local) ? local : join(store.repoDir, 'docs', 'planning', 'templates', `${kind}.md`);
  if (!existsSync(template)) throw new UserError(`template not found: ${template}`);
  const doc = parse(readFileSync(template, 'utf8'));
  const id = nextId(store, kind);
  Object.assign(doc.fields, { id, title: clean, status: 'draft', created: today(), updated: today() }, overrides);
  const dir = join(store.planningDir, FOLDER[kind]);
  mkdirSync(dir, { recursive: true });
  const file = join(dir, `${id}-${slugify(clean)}.md`);
  writeFileSync(file, serialize(doc), { flag: 'wx' });
  return file;
}
