---
id: T-0005
title: Replay command reads its arguments correctly
prd: PRD-0002
status: ready
priority: 3
size: S
role: coder-small
depends_on: []
context:
  - tests/AGENTS.md
  - tests/replay.ts
  - tests/replay-lib.ts
touches:
  - tests/replay.ts
  - docs/architecture/modules/tests.md
verify:
  - node tests/replay.ts --every 2 nofile.json 2>&1 | grep -q "nofile.json"
  - npm run typecheck
  - node tools/module-map.ts --check
created: 2026-12-22
updated: 2026-12-22
---

## Goal

`npm run replay -- --every 2 flight.json` takes "2" for the file name, and a record with an unknown planet id ends
in a TypeError. Read the arguments properly and report an unknown planet.

## Steps

1. In `tests/replay.ts` replace the lines from `const args = ...` up to and including `if (!file) {` with the block below. Keep the `console.error(usage...)` part after it.

   ```ts
   const args = process.argv.slice(2), at = args.indexOf('--every');
   const every = at < 0 ? 5 : +(args[at + 1] ?? NaN);
   if (at >= 0) args.splice(at, 2);
   const [file] = args;
   if (!file || args.length > 1 || file.startsWith('--') || !(every > 0)) {
   ```
2. Delete the old line `const every = +(args[args.indexOf('--every') + 1]) || 5;`.
3. Directly after `const P = planetById(rec.planet);` add the line below, and change `P!.name` to `P.name`.

   ```ts
   if (!P) { console.error(`unknown planet "${rec.planet}" in ${file}`); process.exit(1); }
   ```
4. Run `npm run docs:map` (it updates the module map if a file was added, removed or renamed or a header changed). That is expected; never edit those files by hand.
5. Try the unknown planet with a file outside the repo: write `{"planet":"xyz","wind":0,"seed":1,"ev":[],"steps":1}` to `/tmp/x.json` and run `node tests/replay.ts /tmp/x.json; echo $?`.

## Acceptance criteria

- [ ] `--every 2 file.json` and `file.json --every 2` both read `file.json`.
- [ ] No file, two files or `--every abc` print the usage line and exit with 1.
- [ ] An unknown planet prints `unknown planet "xyz" in ...` and exits with 1.

## Out of scope

- Do not change the printed table or its German words.
- Do not change `tests/replay-lib.ts`.

## Notes/handoff

<!-- Coder writes: what was done, what is left, surprises. -->
