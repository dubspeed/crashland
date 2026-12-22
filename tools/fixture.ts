// Test helper: a throwaway repo with planning folders in the OS temp directory.
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { serialize, type Fields } from './lib/frontmatter.ts';
import type { Store } from './lib/store.ts';

export const BODY = `
## Goal

Do it.

## Steps

1. Step.

## Acceptance criteria

- [ ] It works.

## Out of scope

Nothing.

## Notes/handoff
`;

export interface Fixture {
  store: Store;
  file(path: string, content: string): void;
  task(id: string, fields?: Fields, body?: string): void;
  read(path: string): string;
  cleanup(): void;
}

export function fixture(): Fixture {
  const repoDir = mkdtempSync(join(tmpdir(), 'planning-'));
  const planningDir = join(repoDir, 'docs', 'planning');
  const templates = fileURLToPath(new URL('../docs/planning/templates', import.meta.url));
  cpSync(templates, join(planningDir, 'templates'), { recursive: true });
  const file = (path: string, content: string): void => {
    mkdirSync(dirname(join(repoDir, path)), { recursive: true });
    writeFileSync(join(repoDir, path), content);
  };
  return {
    store: { repoDir, planningDir },
    file,
    task(id, fields = {}, body = BODY) {
      const base: Fields = {
        id, title: `Task ${id}`, prd: 'none', status: 'ready', priority: '3', size: 'S', role: 'coder-small',
        depends_on: [], context: [], touches: ['a.ts'], verify: ['true'], created: '2000-01-01', updated: '2000-01-01',
      };
      file(`docs/planning/tasks/${id}-x.md`, serialize({ fields: { ...base, ...fields }, body }));
    },
    read: (path) => readFileSync(join(repoDir, path), 'utf8'),
    cleanup: () => rmSync(repoDir, { recursive: true, force: true }),
  };
}
