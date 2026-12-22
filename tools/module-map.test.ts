// Tests for the module map generator: header extraction, purpose cells, and what makes a map change.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fixture } from './fixture.ts';
import { buildArea, cssPartPurpose } from './module-map.ts';
import { extractHeader, NO_HEADER, purposeCell } from './lib/header.ts';

test('line comments: first paragraph, first sentence, whitespace collapsed', () => {
  const text = '// Foo   bar. Second sentence.\n//   continues here\nconst x = 1;\n';
  assert.equal(extractHeader(text), 'Foo bar. Second sentence. continues here');
  assert.equal(purposeCell(extractHeader(text)), 'Foo bar.');
});

test('an empty comment line ends the first paragraph', () => {
  const text = '// First paragraph\n//\n// Second paragraph.\n';
  assert.equal(extractHeader(text), 'First paragraph');
  assert.equal(purposeCell(extractHeader(text)), 'First paragraph');
});

test('block comment with markers stripped (also /** JSDoc style)', () => {
  const text = '/*\n * Stylesheet entry point.\n *\n * More detail.\n */\n@import "x";\n';
  assert.equal(purposeCell(extractHeader(text)), 'Stylesheet entry point.');
  assert.equal(extractHeader('/**\n * Doc block. Rest.\n */\nexport {};'), 'Doc block. Rest.');
});

test('shebang line before the header is skipped', () => {
  const text = '#!/usr/bin/env node\n// Runs the thing. Usage: node x.ts\nimport x from "y";\n';
  assert.equal(purposeCell(extractHeader(text)), 'Runs the thing.');
});

test('no header comment when code comes first', () => {
  const text = "import x from 'y';\n// a later comment\n";
  assert.equal(extractHeader(text), null);
  assert.equal(purposeCell(extractHeader(text)), NO_HEADER);
  assert.equal(extractHeader(''), null);
});

test('pipe characters are escaped for the markdown table', () => {
  assert.equal(purposeCell(extractHeader('// A | B. Rest\n')), 'A \\| B.');
});

test('long purpose is cut to 160 characters with an ellipsis', () => {
  const cell = purposeCell(extractHeader(`// ${'word '.repeat(60)}\n`));
  assert.equal(cell.length, 160);
  assert.ok(cell.endsWith('…'));
});

test('stylesheet part purpose comes from the matching index.css line', () => {
  const index = ' * Parts:\n *   01-base.css             root tokens, base elements\n *   02-phone.css            phone layouts\n';
  assert.equal(cssPartPurpose('01-base.css', index), 'root tokens, base elements');
  assert.equal(cssPartPurpose('09-missing.css', index), null);
});

test('a map changes with files and first header sentences, not with file length', () => {
  const fx = fixture();
  try {
    const content = () => buildArea(fx.store.repoDir, 'src', '').content;
    fx.file('src/a.ts', '// Does A. More.\nexport {};\n');
    const before = content();
    assert.match(before, /\n1 files\.\n[\s\S]*\| File \| Purpose \|\n\| --- \| --- \|\n\| `a\.ts` \| Does A\. \|\n/);
    fx.file('src/a.ts', '// Does A. Other.\nexport const x = 1;\nexport const y = 2;\n');
    assert.equal(content(), before);
    fx.file('src/a.ts', '// Does B.\nexport {};\n');
    assert.notEqual(content(), before);
  } finally {
    fx.cleanup();
  }
});
