---
id: T-0007
title: Check that DOM ids used in code exist
prd: PRD-0002
status: ready
priority: 2
size: S
role: coder-small
depends_on:
  - T-0006
context:
  - tools/AGENTS.md
  - tools/check-files.test.ts
  - tools/fixture.ts
  - package.json
  - .github/workflows/test.yml
  - AGENTS.md
touches:
  - tools/check-ids.ts
  - tools/check-ids.test.ts
  - tools/AGENTS.md
  - package.json
  - .github/workflows/test.yml
  - AGENTS.md
  - docs/architecture/modules/tools.md
verify:
  - npm run check:ids
  - grep -q "check:ids" .github/workflows/test.yml
  - npm run test:tools
  - npm run typecheck
  - npm run check:files
  - node tools/module-map.ts --check
created: 2026-12-22
updated: 2026-12-22
---

## Goal

Code finds elements by id with helpers that assume the element exists (`$('x')`, `byId('x')`). A renamed id in
`index.html` therefore only fails when a player gets there. Add a check that every literal id exists.

## Steps

1. Create `tools/check-ids.ts` with this content (tried: 0 errors on this repo, and it reports an unknown id):

   ```ts
   #!/usr/bin/env node
   // Checks that every DOM id the code looks up exists: in index.html, or in HTML that some file in src/ renders.
   // Only literal ids are checked: $('x'), byId('x'), getElementById('x'). Usage: node tools/check-ids.ts
   import { readdirSync, readFileSync } from 'node:fs';
   import { join, resolve } from 'node:path';
   import { fileURLToPath, pathToFileURL } from 'node:url';

   const DEFINED = /\bid="([\w-]+)"/g;
   const USED = /(?:\$|\bbyId|\bgetElementById)(?:<[^()]*>)?\(\s*'([\w-]+)'/g;

   /** ids that are looked up and exist nowhere, as "file: id" */
   export function missingIds(repoDir: string): string[] {
     const files = (readdirSync(join(repoDir, 'src'), { recursive: true }) as string[])
       .filter((name) => name.endsWith('.ts')).map((name) => `src/${name.replaceAll('\\', '/')}`).sort();
     const text = new Map(['index.html', ...files].map((f) => [f, readFileSync(join(repoDir, f), 'utf8')]));
     const defined = new Set([...text.values()].flatMap((t) => [...t.matchAll(DEFINED)].map((m) => m[1])));
     return files.flatMap((f) => [...new Set([...text.get(f)!.matchAll(USED)].map((m) => m[1]))]
       .filter((id) => !defined.has(id)).map((id) => `${f}: ${id}`));
   }

   if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
     const missing = missingIds(resolve(process.env.REPO_DIR ?? fileURLToPath(new URL('../', import.meta.url))));
     for (const m of missing) console.log(`error: ${m} is not in index.html and no code renders it`);
     console.log(`DOM ids checked, ${missing.length} error(s)`);
     process.exitCode = missing.length ? 1 : 0;
   }
   ```
2. Create `tools/check-ids.test.ts` (header comment first) after the pattern of `tools/check-files.test.ts`, with `missingIds(fx.store.repoDir)`: write `index.html` with `<b id="a"></b>`; `src/one.ts` using `$('a')` and `byId<HTMLElement>('b')` and containing the string `<i id="b">`; `src/two.ts` using `document.getElementById('c')` and the dynamic `$(name)`. Expect exactly `['src/two.ts: c']`. Call `fx.cleanup()` in `finally`.
3. `package.json`: add the script `"check:ids": "node tools/check-ids.ts"` after `check:layers`, and in `check` insert `npm run check:ids && ` directly after `npm run check:layers && `.
4. `.github/workflows/test.yml`: add `- run: npm run check:ids` after the `check:layers` line.
5. `AGENTS.md`: add the row "| `npm run check:ids` | DOM ids used in code exist | 1 s |" after the `check:layers` row. `tools/AGENTS.md`: add under "Files" the line "- `check-ids.ts`: ids looked up in `src` must be in `index.html` or in HTML rendered by code."
6. Run `npm run docs:map` (it updates the module map if a file was added, removed or renamed or a header changed). That is expected; never edit those files by hand.

## Acceptance criteria

- [ ] `npm run check:ids` prints `DOM ids checked, 0 error(s)`.
- [ ] Renaming an id in `index.html` makes it exit with 1 and name the file and the id (try it, then undo it).
- [ ] `npm run check` and the workflow run it.

## Out of scope

- Do not change `index.html` or any file in `src/`.
- Ids built at run time are not checked.
- No new dependency.

## Notes/handoff

<!-- Coder writes: what was done, what is left, surprises. -->
