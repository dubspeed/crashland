// Tests for validation rules and the frontmatter parser.
import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import { BODY, fixture, type Fixture } from './fixture.ts';
import { parse, serialize } from './lib/frontmatter.ts';
import { load } from './lib/store.ts';
import { validate } from './lib/validate.ts';

let fx: Fixture;
beforeEach(() => { fx = fixture(); });
afterEach(() => fx.cleanup());

const report = () => validate(fx.store, load(fx.store));
const errors = () => report().errors.join('\n');

test('frontmatter parses lists and quotes and round-trips', () => {
  const doc = parse('---\n# note\na: x: y\nb: [1, "c, d"]\ne:\n  - "[f]"\n  - g\nh: []\n---\nbody\n');
  assert.deepEqual(doc.fields, { a: 'x: y', b: ['1', 'c, d'], e: ['[f]', 'g'], h: [] });
  assert.deepEqual(parse(serialize(doc)), doc);
  assert.throws(() => parse('no frontmatter'), /must start/);
  assert.throws(() => parse('---\na: [1\n---\n'), /not closed/);
});

test('inline lists keep quoted commas; only a fully quoted block item loses its quotes', () => {
  const doc = parse(`---\na: [node -e "f(1,2)", npm test]\nb: [don't, stop]\nc:\n  - 'a' = 'a'\n  - "x" != "y"\n  - 'it''s'\n---\n`);
  assert.deepEqual(doc.fields, { a: ['node -e "f(1,2)"', 'npm test'], b: ["don't", 'stop'], c: ["'a' = 'a'", '"x" != "y"', "it's"] });
  assert.deepEqual(parse(serialize(doc)), doc);
});

test('an open task must not depend on a dropped one', () => {
  fx.task('T-0001', { status: 'dropped' });
  for (const status of ['draft', 'ready', 'in-progress', 'review']) {
    fx.task('T-0002', { status, depends_on: ['T-0001'] });
    assert.match(errors(), /T-0002.*"T-0001" is dropped, so this task can never start/, status);
  }
  for (const status of ['done', 'dropped']) {
    fx.task('T-0002', { status, depends_on: ['T-0001'] });
    assert.equal(errors(), '', status);
  }
});

test('a complete task has no errors', () => {
  fx.task('T-0001');
  assert.deepEqual(report(), { errors: [], warnings: [] });
});

test('schema, reference and body errors', () => {
  fx.task('T-0001', { size: 'L', priority: '9', prd: 'PRD-0042', depends_on: ['T-0042'], verify: [] }, '\n## Goal\n');
  for (const part of ['size "L"', 'priority', 'PRD-0042', 'T-0042', 'verify is empty', '"## Steps"', 'checkbox']) {
    assert.ok(errors().includes(part), part);
  }
});

test('a task of an unapproved PRD must not be ready, in progress or in review', () => {
  const prd = (status: string) => fx.file('docs/planning/prd/PRD-0001-p.md',
    `---\nid: PRD-0001\ntitle: P\nstatus: ${status}\ncreated: 2000-01-01\nupdated: 2000-01-01\ngdd: []\n---\n`);
  const blocked = (status: string) => {
    fx.task('T-0001', { prd: 'PRD-0001', status });
    return /T-0001.*PRD-0001 is/.test(errors());
  };
  prd('draft');
  for (const status of ['ready', 'in-progress', 'review']) assert.ok(blocked(status), status);
  assert.match(errors(), /PRD-0001 is draft: the owner approves it first, or set the task back to draft/);
  for (const status of ['draft', 'blocked', 'dropped']) assert.ok(!blocked(status), status);
  prd('dropped');
  assert.ok(blocked('ready'));
  assert.match(errors(), /PRD-0001 is dropped: set the task to dropped/);
  for (const status of ['approved', 'in-progress', 'done']) {
    prd(status);
    assert.ok(!blocked('ready'), status);
  }
  fx.task('T-0001', { prd: 'none' });
  assert.doesNotMatch(errors(), /T-0001/);
});

test('duplicate ids, wrong filenames and unreadable files', () => {
  fx.task('T-0001');
  fx.file('docs/planning/tasks/T-0002-copy.md', fx.read('docs/planning/tasks/T-0001-x.md'));
  fx.file('docs/planning/tasks/T-0003-bad.md', 'nothing');
  assert.match(errors(), /duplicate id T-0001/);
  assert.match(errors(), /filename must be T-0001-<slug>\.md/);
  assert.match(errors(), /tasks\/T-0003-bad\.md: file must start/);
});

test('dependency cycles are reported', () => {
  fx.task('T-0001', { depends_on: ['T-0002'] });
  fx.task('T-0002', { depends_on: ['T-0001'] });
  assert.match(errors(), /cycle: T-0001 -> T-0002 -> T-0001/);
});

test('context budget depends on role; file count and paths are checked', () => {
  fx.file('big.ts', 'x\n'.repeat(1201));
  fx.task('T-0001', { context: ['big.ts'] });
  assert.match(errors(), /1201 lines; budget for coder-small is 1200/);
  fx.task('T-0001', { context: ['big.ts'], role: 'coder' });
  assert.equal(errors(), '');
  fx.task('T-0001', { context: Array<string>(9).fill('big.ts'), role: 'planner' });
  assert.match(errors(), /max is 8/);
  fx.task('T-0001', { context: ['../outside.ts'] });
  assert.match(errors(), /not a file in the repo/);
  fx.task('T-0001', { context: ['gone.ts'], status: 'done' }, BODY.replace('[ ]', '[x]'));
  assert.equal(errors(), '');
});

test('done with open checkboxes is only a warning', () => {
  fx.task('T-0001', { status: 'done' });
  assert.equal(errors(), '');
  assert.match(report().warnings.join(), /unchecked/);
});

test('the unfilled template is a valid draft but not ready', () => {
  const template = parse(fx.read('docs/planning/templates/task.md'));
  fx.task('T-0001', { status: 'draft' }, template.body);
  assert.equal(errors(), '');
  fx.task('T-0001', {}, template.body);
  assert.match(errors(), /"## Goal" is missing or empty/);
});
