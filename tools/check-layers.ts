#!/usr/bin/env node
// Checks the layer rule of src/: app uses ui and render, ui uses game and sim, render and game use sim, sim uses
// nothing outside itself; code outside sim imports the sim only through src/sim/index.ts.
// Usage: node tools/check-layers.ts
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, posix, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

/** which other layers a layer may import */
export const ALLOWED: Record<string, string[]> = {
  sim: [], game: ['sim'], render: ['sim'], ui: ['game', 'sim'], app: ['game', 'render', 'sim', 'ui'],
};
const SIM_ENTRY = 'src/sim/index.ts';
/** the only imports that may bypass the sim's entry: "<importing file> -> <imported file>" */
export const EXCEPTIONS = [
  'src/render/moon/terrain.ts -> src/sim/terrain/relief-features.ts',
  'src/render/moon/uniforms.ts -> src/sim/terrain/relief-features.ts',
];
const IMPORT = /(?:\bfrom\s+|\bimport\s*\(?\s*)['"](\.[^'"]+)['"]/g;

/** all problems under `repoDir`, one text per forbidden import */
export function checkLayers(repoDir: string): string[] {
  const problems: string[] = [];
  for (const layer of Object.keys(ALLOWED)) {
    const dir = join(repoDir, 'src', layer);
    if (!existsSync(dir)) continue;
    for (const name of readdirSync(dir, { recursive: true }) as string[]) {
      if (!name.endsWith('.ts')) continue;
      const file = `src/${layer}/${name.replaceAll('\\', '/')}`;
      for (const [, spec] of readFileSync(join(repoDir, file), 'utf8').matchAll(IMPORT)) {
        const target = posix.join(dirname(file), spec ?? ''), to = target.split('/')[1] ?? '';
        if (to === layer || !(to in ALLOWED) || EXCEPTIONS.includes(`${file} -> ${target}`)) continue;
        if (!ALLOWED[layer]!.includes(to)) problems.push(`${file} imports ${target}: ${layer} must not use ${to}`);
        else if (to === 'sim' && target !== SIM_ENTRY) problems.push(`${file} imports ${target}: import from ${SIM_ENTRY}`);
      }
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
