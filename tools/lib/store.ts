// Loads and saves PRD and task files. Both roots are injectable (tests use a temp directory).
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PRD_LIST_FIELDS, TASK_LIST_FIELDS } from './config.ts';
import { parse, serialize, type Fields } from './frontmatter.ts';
import { countLines } from './markdown.ts';

export interface Store { repoDir: string; planningDir: string }
export type Kind = 'prd' | 'task';
export interface Item { kind: Kind; file: string; name: string; fields: Fields; body: string }
export interface Loaded { items: Item[]; broken: string[] }

/** Error whose message is meant for the CLI user; no stack trace is printed. */
export class UserError extends Error {}

export const FOLDER: Record<Kind, string> = { prd: 'prd', task: 'tasks' };

export function makeStore(env: Record<string, string | undefined> = process.env): Store {
  const repoDir = resolve(env.REPO_DIR ?? fileURLToPath(new URL('../../', import.meta.url)));
  const planningDir = resolve(env.PLANNING_DIR ?? join(repoDir, 'docs', 'planning'));
  return { repoDir, planningDir };
}

export const str = (item: Item, key: string): string => {
  const v = item.fields[key];
  return Array.isArray(v) ? v.join(', ') : (v ?? '');
};

/** List field as an array; a lone scalar counts as a one-item list. */
export const list = (item: Item, key: string): string[] => {
  const v = item.fields[key];
  return Array.isArray(v) ? v : v ? [v] : [];
};

export function load(store: Store): Loaded {
  const items: Item[] = [];
  const broken: string[] = [];
  for (const kind of ['prd', 'task'] as const) {
    const dir = join(store.planningDir, FOLDER[kind]);
    if (!existsSync(dir)) continue;
    for (const name of readdirSync(dir).filter((n) => n.endsWith('.md')).sort()) {
      const file = join(dir, name);
      try {
        const doc = parse(readFileSync(file, 'utf8'));
        for (const key of kind === 'task' ? TASK_LIST_FIELDS : PRD_LIST_FIELDS) {
          if (doc.fields[key] === '') doc.fields[key] = [];
        }
        items.push({ kind, file, name, ...doc });
      } catch (error) {
        broken.push(`${FOLDER[kind]}/${name}: ${(error as Error).message}`);
      }
    }
  }
  return { items, broken };
}

export function find(loaded: Loaded, id: string): Item {
  const hits = loaded.items.filter((i) => str(i, 'id') === id);
  const [first] = hits;
  if (hits.length > 1) throw new UserError(`${id} is used by several files: ${hits.map((i) => i.name).join(', ')}. Fix the ids.`);
  if (first) return first;
  const hint = loaded.broken.length ? ` Unreadable files: ${loaded.broken.join('; ')}` : ' Run "list" to see ids.';
  throw new UserError(`unknown id "${id}".${hint}`);
}

export function save(item: Item): void {
  writeFileSync(item.file, serialize(item));
}

export const today = (): string => new Date().toISOString().slice(0, 10);

/** Line count of a repo file, or null if the path is missing, not a file, or outside the repo. */
export function fileLines(store: Store, path: string): number | null {
  const abs = resolve(store.repoDir, path);
  const rel = relative(store.repoDir, abs);
  if (isAbsolute(path) || rel.startsWith('..')) return null;
  if (!existsSync(abs) || !statSync(abs).isFile()) return null;
  return countLines(readFileSync(abs, 'utf8'));
}
