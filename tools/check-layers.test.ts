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
