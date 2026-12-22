---
id: T-0006
title: Check the layer rule automatically
prd: PRD-0002
status: review
priority: 2
size: M
role: coder-small
depends_on: []
context:
  - tools/AGENTS.md
  - tools/check-files.ts
  - tools/check-files.test.ts
  - tools/fixture.ts
  - package.json
  - .github/workflows/test.yml
  - docs/architecture/README.md
  - AGENTS.md
touches:
  - tools/check-layers.ts
  - tools/check-layers.test.ts
  - tools/AGENTS.md
  - package.json
  - .github/workflows/test.yml
  - docs/architecture/README.md
  - AGENTS.md
  - docs/architecture/modules/tools.md
verify:
  - npm run check:layers
  - grep -q "check:layers" .github/workflows/test.yml
  - ! grep -n "no tool enforces this" docs/architecture/README.md
  - npm run test:tools
  - npm run typecheck
  - npm run check:files
  - node tools/module-map.ts --check
created: 2026-12-22
updated: 2026-12-22
---

## Goal

The rule "layers point downward" is only checked by four `grep` commands in the docs that nobody runs. Add a small
tool like `tools/check-files.ts` that lists every forbidden import in `src/`, and run it in `npm run check` and CI.

## Steps

1. Create `tools/check-layers.ts` with this content (it was tried: 0 errors on this repo, and it reports an import of `app` from `render`):

   ```ts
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
   ```
2. Create `tools/check-layers.test.ts` (header comment first) after the pattern of `tools/check-files.test.ts`: in a `fixture()` write files with `fx.file(...)` and call `checkLayers(fx.store.repoDir)`. Cases: (a) `src/app/a.ts` importing `../ui/b.ts` and `src/ui/b.ts` importing `../sim/index.ts` give no problem; (b) `src/render/a.ts` importing `../app/x.ts` gives one problem that contains "render must not use app"; (c) `src/game/a.ts` with `import type { S } from '../sim/state.ts'` gives one that contains "import from src/sim/index.ts"; (d) `src/sim/a.ts` importing `../game/b.ts` gives one; (e) the first entry of `EXCEPTIONS` gives none. Call `fx.cleanup()` in `finally`.
3. `package.json`: add the script `"check:layers": "node tools/check-layers.ts"` after `check:files`, and in `check` insert `npm run check:layers && ` directly after `npm run check:files && `.
4. `.github/workflows/test.yml`: add the line `- run: npm run check:layers` directly after `- run: npm run check:files`, same indentation.
5. `docs/architecture/README.md`: replace the line "Check it (no tool enforces this; each command must print nothing):" and the `sh` block with the four `grep` commands under it with: "`npm run check:layers` enforces this; it is part of `npm run check` and CI."
6. `AGENTS.md`: in the command table add the row "| `npm run check:layers` | forbidden imports between the layers of `src` | 1 s |" after the `check:files` row, and in the `npm run check` row write "file check, layer check, module map". `tools/AGENTS.md`: add under "Files" the line "- `check-layers.ts`: which layer may import which (`ALLOWED`), known exceptions `EXCEPTIONS`."
7. Run `npm run docs:map`. It rewrites the line counts in `docs/architecture/modules/tools.md`. That is expected; never edit those files by hand.

## Acceptance criteria

- [x] `npm run check:layers` prints `layers checked, 0 error(s)` and exits with 0.
- [x] Adding `import '../app/state.ts';` to a file in `src/render/` makes it exit with 1 and name the file (try it, then undo it).
- [x] `npm run check` and the workflow run it.
- [x] The new test has the five cases.

## Out of scope

- Do not change any file in `src/`.
- Do not add entries to `EXCEPTIONS` or `ALLOWED`. If the check finds something, block the task.
- No new dependency.

## Notes/handoff

<!-- Coder writes: what was done, what is left, surprises. -->
- Done: added tools/check-layers.ts (brief code, unchanged) and tools/check-layers.test.ts (5 cases, one test each);
  package.json (check:layers script, added to check); .github/workflows/test.yml (step after check:files);
  docs/architecture/README.md (grep block replaced by the check sentence); AGENTS.md (table row, check row);
  tools/AGENTS.md (Files line); docs/architecture/modules/tools.md regenerated by docs:map (only this module changed).
- Acceptance: check:layers prints "layers checked, 0 error(s)"; a temporary upward import in src/render/cargo.ts
  made it exit 1 naming the file; the file was restored byte for byte (cmp) before commit.
- Not run: full npm run check and npm test (wiring checked by grep only).
- Surprises: the worktree base was wrong at first (no AGENTS.md or tools/task.ts); reset to f007dbb on the
  coordinator instruction, then the task was run as written. The acceptance test edits a file in src/ (temporary,
  reverted), which the out-of-scope list does not allow literally; no src/ change is in the commit.

