#!/usr/bin/env node
// Repo hygiene for small-context work: file length limits and header comments in src/, tools/, tests/.
// Usage: node tools/check-files.ts [--report]
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { countLines } from './lib/markdown.ts';

export const MAX_CODE_LINES = 400;
export const MAX_CSS_LINES = 500;
/** Temporary size exceptions. Remove an entry as soon as the file is split. */
export const ALLOWLIST: { path: string; reason: string }[] = [];

const ROOTS = ['src', 'tools', 'tests'];
const SKIP_DIRS = ['node_modules', 'dist'];

export interface FileInfo { path: string; lines: number; max: number; header: boolean; allowed: string }

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return SKIP_DIRS.includes(entry.name) ? [] : walk(path);
    return /\.(ts|js|mjs|css)$/.test(entry.name) ? [path] : [];
  });
}

/** All checked files under `repoDir`, largest first. */
export function scan(repoDir: string, allowlist = ALLOWLIST): FileInfo[] {
  const files = ROOTS.filter((r) => existsSync(join(repoDir, r))).flatMap((r) => walk(join(repoDir, r)));
  return files.map((file) => {
    const path = file.slice(resolve(repoDir).length + 1).replaceAll('\\', '/');
    const text = readFileSync(file, 'utf8');
    const css = path.endsWith('.css');
    return {
      path,
      lines: countLines(text),
      max: css ? MAX_CSS_LINES : MAX_CODE_LINES,
      header: css || text.split('\n').slice(0, 3).some((l) => /^\s*\/[/*]/.test(l)),
      allowed: allowlist.find((a) => a.path === path)?.reason ?? '',
    };
  }).sort((a, b) => b.lines - a.lines || a.path.localeCompare(b.path));
}

export function check(files: FileInfo[], report: boolean): { code: number; out: string } {
  const out: string[] = [];
  if (report) out.push(...files.map((f) => `${String(f.lines).padStart(6)}  ${f.path}${f.allowed ? `  (allowed: ${f.allowed})` : ''}`), '');
  let errors = 0;
  for (const f of files) {
    const problems: string[] = [];
    if (f.lines > f.max && !f.allowed) problems.push(`${f.lines} lines > ${f.max}; split the file`);
    if (!f.header) problems.push('no header comment; add "// what this file does" at the top');
    errors += problems.length;
    if (problems.length) out.push(`error: ${f.path}: ${problems.join('; ')}`);
  }
  out.push(`${files.length} files checked, ${errors} error(s)`);
  return { code: errors ? 1 : 0, out: out.join('\n') };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const repoDir = resolve(process.env.REPO_DIR ?? fileURLToPath(new URL('../', import.meta.url)));
  const args = process.argv.slice(2);
  const unknown = args.filter((a) => a !== '--report');
  const { code, out } = unknown.length
    ? { code: 1, out: `error: unknown argument ${unknown.join(' ')}; usage: check-files.ts [--report]` }
    : check(scan(repoDir), args.includes('--report'));
  console.log(out);
  process.exitCode = code;
}
