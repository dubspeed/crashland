// `new task` / `new prd`: fill a template with the next free id and a slug.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { MAX_ID } from './config.ts';
import { parse, serialize, type Fields } from './frontmatter.ts';
import { FOLDER, load, today, UserError, type Kind, type Store } from './store.ts';

export function slugify(title: string): string {
  const map: Record<string, string> = { ä: 'ae', ö: 'oe', ü: 'ue', ß: 'ss' };
  const slug = title.toLowerCase().replace(/[äöüß]/g, (c) => map[c] ?? c)
    .normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+/, '').slice(0, 48).replace(/-+$/, '');
  return slug || 'untitled';
}

/** Highest number in use, by filename or frontmatter id. */
function highestId(store: Store, kind: Kind, prefix: string): number {
  const loaded = load(store);
  const names = [
    ...loaded.items.filter((i) => i.kind === kind).flatMap((i) => [i.name, String(i.fields.id)]),
    ...loaded.broken.map((b) => b.slice(b.indexOf('/') + 1)),
  ];
  const used = names.map((n) => Number(new RegExp(`^${prefix}-(\\d+)`).exec(n)?.[1] ?? 0));
  return Math.max(0, ...used);
}

/**
 * Reserves a free id with a `wx` lock file, so parallel runs never share one, then calls `write` with it.
 * A locked id is skipped (no waiting, so a lock left by a killed run cannot block); the lock is removed again.
 */
function withNewId<R>(store: Store, kind: Kind, dir: string, write: (id: string) => R): R {
  const prefix = kind === 'task' ? 'T' : 'PRD';
  for (let n = highestId(store, kind, prefix) + 1; n <= MAX_ID; n++) {
    const id = `${prefix}-${String(n).padStart(4, '0')}`;
    const lock = join(dir, `.${id}.lock`);
    try {
      writeFileSync(lock, '', { flag: 'wx' });
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'EEXIST') continue;
      throw error;
    }
    try {
      // Another run may have written this id and released its lock since we scanned.
      if (!readdirSync(dir).some((name) => name.startsWith(`${id}-`))) return write(id);
    } finally {
      rmSync(lock, { force: true });
    }
  }
  throw new UserError(`no free ${prefix} id: ids end at ${prefix}-${MAX_ID}. Renumber or remove old files`);
}

/** Creates the file and returns its absolute path. `overrides` replace template fields. */
export function create(store: Store, kind: Kind, title: string, overrides: Fields = {}): string {
  const clean = title.replace(/\s+/g, ' ').trim();
  if (!clean) throw new UserError(`title is empty. Usage: new ${kind} "<title>"`);
  const local = join(store.planningDir, 'templates', `${kind}.md`);
  const template = existsSync(local) ? local : join(store.repoDir, 'docs', 'planning', 'templates', `${kind}.md`);
  if (!existsSync(template)) throw new UserError(`template not found: ${template}`);
  const doc = parse(readFileSync(template, 'utf8'));
  const dir = join(store.planningDir, FOLDER[kind]);
  mkdirSync(dir, { recursive: true });
  return withNewId(store, kind, dir, (id) => {
    Object.assign(doc.fields, { id, title: clean, status: 'draft', created: today(), updated: today() }, overrides);
    const file = join(dir, `${id}-${slugify(clean)}.md`);
    writeFileSync(file, serialize(doc), { flag: 'wx' });
    return file;
  });
}
