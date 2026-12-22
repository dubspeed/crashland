// Tests for the layer rule check: which layer may import which, and the sim entry.
import assert from 'node:assert/strict';
import { dirname, posix } from 'node:path';
import { test } from 'node:test';
import { checkLayers, EXCEPTIONS } from './check-layers.ts';
import { fixture } from './fixture.ts';

test('allows downward imports and the sim entry', () => {
  const fx = fixture();
  try {
    fx.file('src/app/a.ts', "import { b } from '../ui/b.ts';\n");
    fx.file('src/ui/b.ts', "import { s } from '../sim/index.ts';\n");
    assert.deepEqual(checkLayers(fx.store.repoDir), []);
  } finally {
    fx.cleanup();
  }
});

test('reports an upward import from render to app', () => {
  const fx = fixture();
  try {
    fx.file('src/render/a.ts', "import { x } from '../app/x.ts';\n");
    const problems = checkLayers(fx.store.repoDir);
    assert.equal(problems.length, 1);
    assert.match(problems[0]!, /render must not use app/);
  } finally {
    fx.cleanup();
  }
});

test('reports a game import of a sim file that is not the sim entry', () => {
  const fx = fixture();
  try {
    fx.file('src/game/a.ts', "import type { S } from '../sim/state.ts';\n");
    const problems = checkLayers(fx.store.repoDir);
    assert.equal(problems.length, 1);
    assert.match(problems[0]!, /import from src\/sim\/index\.ts/);
  } finally {
    fx.cleanup();
  }
});

test('reports a sim import of game', () => {
  const fx = fixture();
  try {
    fx.file('src/sim/a.ts', "import { g } from '../game/b.ts';\n");
    assert.equal(checkLayers(fx.store.repoDir).length, 1);
  } finally {
    fx.cleanup();
  }
});

test('the first known exception is not reported', () => {
  const fx = fixture();
  try {
    const [importer, target] = EXCEPTIONS[0]!.split(' -> ') as [string, string];
    fx.file(importer, `import { f } from '${posix.relative(dirname(importer), target)}';\n`);
    assert.deepEqual(checkLayers(fx.store.repoDir), []);
  } finally {
    fx.cleanup();
  }
});

/** the problems of a repo that holds only these files */
function problemsOf(files: Record<string, string>): string[] {
  const fx = fixture();
  try {
    for (const [path, content] of Object.entries(files)) fx.file(path, content);
    return checkLayers(fx.store.repoDir);
  } finally {
    fx.cleanup();
  }
}

test('sim and game import no packages, other layers may', () => {
  const source = "import * as C from 'cannon-es';\nimport 'node:fs';\n";
  assert.equal(problemsOf({ 'src/sim/a.ts': source, 'src/game/a.ts': source }).length, 4);
  assert.deepEqual(problemsOf({ 'src/render/a.ts': source }), []);
});

test('reports absolute specifiers', () => {
  assert.match(problemsOf({ 'src/sim/a.ts': "import { x } from '/src/app/x.ts';\n" }).join(), /relative import/);
});

test('reports JavaScript files under src', () => {
  const problems = problemsOf({ 'src/sim/a.js': "import '../app/x.ts';\n", 'src/b.mjs': '' });
  assert.equal(problems.filter((p) => p.includes('is JavaScript')).length, 2);
  assert.ok(problems.some((p) => p.includes('sim must not use app')));
});

test('reports dynamic imports, also with a plain backtick string', () => {
  const source = "await import('../app/a.ts');\nawait import(`../app/b.ts`);\nconst s = `${await import('../app/c.ts')}`;\n";
  assert.equal(problemsOf({ 'src/sim/a.ts': source }).length, 3);
});

test('reports imports of files outside the layer folders', () => {
  const source = "import '../main.ts';\nimport '../styles/index.css';\nimport '../../tools/task.ts';\nimport '../../../x.ts';\n";
  const problems = problemsOf({ 'src/app/a.ts': source });
  assert.equal(problems.length, 4);
  for (const p of problems) assert.match(p, /outside the layer folders/);
});

test('ignores imports in comments, strings, templates and after regular expressions', () => {
  const source = [
    "// taken from 'moon'", "/* import x from 'y' */", `const a = "from 'z'";`, "const b = `import 'w' ${a} from 'v'`;",
    `const c = /['"\\/]/g; const d = 4 / 2; // it's`, "import { e } from './e.ts';",
  ].join('\n');
  assert.deepEqual(problemsOf({ 'src/sim/a.ts': source }), []);
});
