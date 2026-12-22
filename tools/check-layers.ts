#!/usr/bin/env node
// Checks the layer rule of src/: app uses ui and render, ui uses game and sim, render and game use sim, sim uses
// nothing outside itself; code outside sim imports the sim only through src/sim/index.ts. sim and game import no
// packages, imports are relative and stay inside the layer folders, and src/ holds no JavaScript.
// Usage: node tools/check-layers.ts
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, posix, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { specifiers } from './lib/imports.ts';

/** which other layers a layer may import */
export const ALLOWED: Record<string, string[]> = {
  sim: [], game: ['sim'], render: ['sim'], ui: ['game', 'sim'], app: ['game', 'render', 'sim', 'ui'],
};
/** layers whose code must not import any package */
const NO_PACKAGES = ['sim', 'game'];
const SIM_ENTRY = 'src/sim/index.ts';
/** the only imports that may bypass the sim's entry: "<importing file> -> <imported file>" */
export const EXCEPTIONS = [
  'src/render/moon/terrain.ts -> src/sim/terrain/relief-features.ts',
  'src/render/moon/uniforms.ts -> src/sim/terrain/relief-features.ts',
];
/** the problem with one import of `file` in `layer`, or null */
function checkImport(file: string, layer: string, spec: string): string | null {
  if (spec.startsWith('/')) return `${file} imports ${spec}: use a relative import`;
  if (!spec.startsWith('.')) {
    return NO_PACKAGES.includes(layer) ? `${file} imports ${spec}: ${layer} must not use packages` : null;
  }
  const target = posix.join(dirname(file), spec);
  const [root, to = ''] = target.split('/');
  if (root !== 'src' || !Object.hasOwn(ALLOWED, to)) return `${file} imports ${target}: outside the layer folders`;
  if (to === layer || EXCEPTIONS.includes(`${file} -> ${target}`)) return null;
  if (!ALLOWED[layer]!.includes(to)) return `${file} imports ${target}: ${layer} must not use ${to}`;
  return to === 'sim' && target !== SIM_ENTRY ? `${file} imports ${target}: import from ${SIM_ENTRY}` : null;
}

/** all problems under `repoDir`, one text per forbidden import or file */
export function checkLayers(repoDir: string): string[] {
  const src = join(repoDir, 'src');
  if (!existsSync(src)) return [];
  const problems: string[] = [];
  for (const name of (readdirSync(src, { recursive: true }) as string[]).sort()) {
    const path = name.replaceAll('\\', '/');
    const file = `src/${path}`;
    if (/\.[cm]?jsx?$/.test(path)) problems.push(`${file} is JavaScript: src/ holds TypeScript only`);
    const layer = path.split('/')[0] ?? '';
    if (!Object.hasOwn(ALLOWED, layer) || !/\.([cm]?[jt]s|[jt]sx)$/.test(path)) continue;
    for (const spec of specifiers(readFileSync(join(repoDir, file), 'utf8'))) {
      const problem = checkImport(file, layer, spec);
      if (problem) problems.push(problem);
    }
  }
  return problems;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const problems = checkLayers(resolve(process.env.REPO_DIR ?? fileURLToPath(new URL('../', import.meta.url))));
  for (const p of problems) console.log(`error: ${p}`);
  console.log(`layers checked, ${problems.length} error(s)`);
  process.exitCode = problems.length ? 1 : 0;
}
