// Tests for the CLI commands against a temporary planning directory.
import assert from 'node:assert/strict';
import { execFile, execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { fixture, type Fixture } from './fixture.ts';
import { load } from './lib/store.ts';
import { run } from './task.ts';

let fx: Fixture;
beforeEach(() => { fx = fixture(); });
afterEach(() => fx.cleanup());

const cmd = (...args: string[]) => run(args, fx.store);

test('new creates files with increasing ids and slugs', () => {
  assert.equal(cmd('new', 'prd', 'Über Lander!').out, 'docs/planning/prd/PRD-0001-ueber-lander.md');
  assert.match(cmd('new', 'task', 'First', '--prd', 'PRD-0001', '--priority', '2').out, /T-0001-first\.md$/);
  assert.match(cmd('new', 'task', 'Second', '--size', 'M').out, /T-0002-second\.md$/);
  assert.match(fx.read('docs/planning/tasks/T-0001-first.md'), /prd: PRD-0001\nstatus: draft\npriority: 2/);
  assert.equal(cmd('new', 'task', 'x', '--bogus', 'y').code, 1);
});

test('next picks by dependencies, priority, id and skips invalid tasks', () => {
  fx.task('T-0001', { priority: '1', depends_on: ['T-0004'] });
  fx.task('T-0002', { priority: '2', context: ['missing.ts'] });
  fx.task('T-0003', { priority: '3' });
  fx.task('T-0004', { priority: '3', status: 'draft' });
  const out = cmd('next').out;
  assert.match(out, /^Skipped invalid ready task\(s\): T-0002/);
  assert.match(out, /\nT-0003: Task T-0003/);
  assert.equal(cmd('next', '--role', 'planner').out, 'No ready task for role planner.');
});

test('show lists context files with line counts and verify commands', () => {
  fx.file('src/a.ts', '1\n2\n3\n');
  fx.task('T-0001', { context: ['src/a.ts'], verify: ['npm test -- a,b'] });
  const out = cmd('show', 'T-0001').out;
  assert.match(out, /src\/a\.ts {2}\(3 lines\)\n {2}total: 3 lines \(budget 1200\)/);
  assert.match(out, /npm test -- a,b\nThese commands are the minimum\. If you changed code, also run: npm run check \(about 1 min\)\.\n/);
  assert.match(out, /\n\nStart with: node tools\/task\.ts start T-0001\nWhen finished:/);
  fx.task('T-0002', { status: 'in-progress' });
  assert.doesNotMatch(cmd('show', 'T-0002').out, /Start with:/);
  assert.equal(cmd('show', 'T-0099').code, 1);
});

test('transitions enforce order and dependencies and update the date', () => {
  fx.task('T-0001');
  fx.task('T-0002', { depends_on: ['T-0001'] });
  assert.match(cmd('start', 'T-0002').out, /dependencies not done: T-0001/);
  assert.equal(cmd('done', 'T-0001').code, 1);
  assert.equal(cmd('start', 'T-0001').code, 0);
  assert.equal(cmd('review', 'T-0001').code, 0);
  assert.match(cmd('done', 'T-0001').out, /review -> done\nwarning: 1 acceptance/);
  assert.equal(cmd('start', 'T-0002').code, 0);
  assert.doesNotMatch(fx.read('docs/planning/tasks/T-0002-x.md'), /updated: 2000/);
});

test('block records the reason in the handoff section', () => {
  fx.task('T-0001');
  assert.equal(cmd('block', 'T-0001').code, 1);
  assert.equal(cmd('block', 'T-0001', 'API missing').code, 0);
  assert.match(fx.read('docs/planning/tasks/T-0001-x.md'), /status: blocked[\s\S]*## Notes\/handoff\n\n- Blocked \d{4}-\d\d-\d\d: API missing\n$/);
});

test('set handles lists and refuses changes that add errors', () => {
  fx.task('T-0001', { status: 'draft' }, '\n## Goal\n');
  assert.match(cmd('set', 'T-0001', 'status', 'ready').out, /not saved[\s\S]*Steps/);
  assert.match(cmd('set', 'T-0001', 'size', 'L').out, /not saved/);
  assert.equal(cmd('set', 'T-0001', 'id', 'T-0009').code, 1);
  assert.equal(cmd('set', 'T-0001', 'verify', 'echo a, b', 'true').code, 0);
  assert.equal(cmd('set', 'T-0001', 'touches', 'a.ts,src/**/*.ts').code, 0);
  assert.match(fx.read('docs/planning/tasks/T-0001-x.md'), /touches:\n {2}- a\.ts\n {2}- src\/\*\*\/\*\.ts\nverify:\n {2}- echo a, b\n {2}- true/);
});

test('set verify takes each argument as one command, also one that starts with "["', () => {
  fx.task('T-0001', { status: 'draft' });
  for (const commands of [['[ -f package.json ]'], ['[ -f a ] && [ -f b ]'], ["'a' = 'a'", '[1, 2]', 'echo a, b']]) {
    assert.equal(cmd('set', 'T-0001', 'verify', ...commands).code, 0);
    assert.deepEqual(load(fx.store).items[0]!.fields.verify, commands);
  }
});

test('invalid flag values fail, name the allowed values and write nothing', () => {
  for (const [flag, value, allowed] of [['priority', '9', '1, 2, 3, 4, 5'], ['size', 'L', 'S, M'], ['role', 'x', 'coder']]) {
    const { code, out } = cmd('new', 'task', 'x', `--${flag}`, value!);
    assert.equal(code, 1);
    assert.ok(out.includes(`invalid --${flag} "${value}"; use one of: ${allowed}`), out);
  }
  assert.equal(load(fx.store).items.length, 0);
  assert.match(cmd('list', '--status', 'redy').out, /use one of: draft, ready,.*approved/);
  assert.equal(cmd('list', '--status', 'approved').code, 0);
  assert.match(cmd('next', '--role', 'coder-smal').out, /use one of: coder-small, coder, planner/);
});

test('new refuses an id beyond T-9999', () => {
  fx.task('T-9999');
  const { code, out } = cmd('new', 'task', 'x');
  assert.equal(code, 1);
  assert.match(out, /ids end at T-9999/);
  assert.deepEqual(readdirSync(join(fx.store.planningDir, 'tasks')), ['T-9999-x.md']);
});

test('new skips a locked id and leaves no lock of its own', () => {
  fx.file('docs/planning/tasks/.T-0001.lock', '');
  assert.match(cmd('new', 'task', 'x').out, /T-0002-x\.md$/);
  assert.deepEqual(readdirSync(join(fx.store.planningDir, 'tasks')), ['.T-0001.lock', 'T-0002-x.md']);
});

test('six parallel new runs get six different ids', async () => {
  const script = fileURLToPath(new URL('./task.ts', import.meta.url));
  const env = { PATH: process.env.PATH, REPO_DIR: fx.store.repoDir, PLANNING_DIR: fx.store.planningDir };
  const runs = Array.from({ length: 6 }, (_, i) => promisify(execFile)(process.execPath, [script, 'new', 'task', `p${i}`], { env }));
  await Promise.all(runs);
  const names = readdirSync(join(fx.store.planningDir, 'tasks'));
  assert.equal(names.length, 6, names.join());
  assert.equal(new Set(names.map((n) => n.slice(0, 6))).size, 6, names.join());
});

test('board is deterministic and shows PRD progress', () => {
  cmd('new', 'prd', 'P');
  fx.task('T-0001', { prd: 'PRD-0001', status: 'done' });
  fx.task('T-0002', { prd: 'PRD-0001' });
  cmd('board');
  const first = fx.read('docs/planning/BOARD.md');
  cmd('board');
  assert.equal(fx.read('docs/planning/BOARD.md'), first);
  assert.match(first, /P \(draft\): 1\/2 tasks done/);
  assert.match(first, /## ready \(1\)\n\n### PRD-0001/);
});

test('the script runs under plain node and the repo data is valid', () => {
  const script = fileURLToPath(new URL('./task.ts', import.meta.url));
  const out = execFileSync(process.execPath, [script, 'validate'], { encoding: 'utf8', env: { PATH: process.env.PATH } });
  assert.match(out, / 0 error\(s\)/);
});
