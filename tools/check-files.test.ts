// Tests for the file size and header comment check.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { check, scan } from './check-files.ts';
import { fixture } from './fixture.ts';

test('reports long files and missing headers, honours limits and allowlist', () => {
  const fx = fixture();
  try {
    fx.file('src/ok.ts', '// ok\n');
    fx.file('src/long.js', `/* long */\n${'x\n'.repeat(400)}`);
    fx.file('src/style.css', 'a {}\n'.repeat(450));
    fx.file('tools/bare.mjs', 'export {};\n');
    fx.file('src/node_modules/dep.js', 'x\n');
    fx.file('src/data.json', '{}');
    const result = check(scan(fx.store.repoDir), false);
    assert.equal(result.code, 1);
    assert.match(result.out, /src\/long\.js: 401 lines > 400[\s\S]*tools\/bare\.mjs: no header/);
    assert.match(result.out, /4 files checked, 2 error/);
    const allowed = check(scan(fx.store.repoDir, [{ path: 'src/long.js', reason: 'split pending' }]), true);
    assert.match(allowed.out, /401 {2}src\/long\.js {2}\(allowed: split pending\)/);
    assert.match(allowed.out, /1 error/);
  } finally {
    fx.cleanup();
  }
});
