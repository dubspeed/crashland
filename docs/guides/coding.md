# Coding guide

How code in this repo is written. Layer rules and commands are in `../../AGENTS.md`; tests in `testing.md`.
Read when: you write or split code, or the task lists this guide.
Related: `testing.md`, `../architecture/README.md`.

## File anatomy

Order: header comment, imports, types and constants, functions, setup/entry function.

The header is a block of `//` lines: what the file does, what it must not do, and its entry points.

```ts
// Step phase 7: aerodynamic heating. Hot parts glow, overheated parts blow off (destroy).
// Sets heatFlux, peakFlux, heatShield and the temperature of every part.
```
(`src/sim/step/heating.ts`)

- Imports: packages (`three`) first, then other folders and layers, then the same folder. Relative, with
  `.ts`. `import type` for types.
- Other layers import the sim only through `src/sim/index.ts` (`import * as S from '../sim/index.ts'`).
  A new public sim name is added to that list. One existing exception: `src/render/moon/` imports
  `src/sim/terrain/relief-features.ts` directly; do not add more.
- Exports are named, never `export default` (only `vite.config.js` has one).
- Put a `/** ... */` comment on every export.

Creating objects and adding listeners are separate: importing a file creates its objects; a `setup...()`
function adds listeners and scene objects and is called from `src/app/main.ts`. Call order there is listener
order. `./scene.ts` stays the first import (it loads the models with a top-level await).

## Names

| What | Style | Example |
|---|---|---|
| files, folders | kebab-case | `landing-grades.ts` |
| functions, variables | camelCase | `loadCrewAndCargo` |
| types, interfaces | PascalCase | `SimState` |
| constants | UPPER_SNAKE | `CHUTE_QMAX` |
| factories returning an object with methods | `create...` | `createWorld` |
| event wiring | `setup...` | `setupKeyboard` |
| scratch objects at module level | `_` prefix | `_hull` |

Short physics names are normal in the sim and stay: `s` state, `p` planet, `dt` seconds, `q` dynamic pressure.

German appears in strings and in comments that name UI concepts. The internal ids are English and do not
match the UI names. Keep both; do not rename game concepts:

| UI (German) | code id |
|---|---|
| Halten / Bremsen / Landen | `hold` / `retro` / `retro2` |
| Seite / Ziel | `side` / `target` |
| Anflug / Orbit level | `PLANETS` / `ORBIT_PLANETS` |
| Rettung / Basis | `rescue` / `base` |

More terms: `docs/gdd/glossar.md`.

## TypeScript

- `strict` is on. Vite bundles the code and Node runs tests and tools by stripping types, so only erasable
  syntax: no `enum`, `namespace`, constructor parameter properties.
- No `any`. If you cannot avoid it, mark the line `// TODO(types): <why>`.
- Use `!` only where the code guarantees the value (`s._tauA!` right after `controlAxis` set it). If a value
  can be absent, guard: `if (!el.hidden)`, `tr?.near`, `?? fallback`.
- A change that only adds or fixes types must not change the emitted JavaScript: no added guards, casts that
  convert values, or reordered expressions.
- Shared sim types live in `src/sim/types/`. Types used by one module live in that module; app-wide ones in
  `src/app/types.ts`.
- Each consuming layer has a `sim-types.ts` that re-exports the sim types it uses (no runtime code):

```ts
export type { Build, CargoType, Planet, Settings, SimState } from '../sim/index.ts';
```
(`src/app/sim-types.ts`)

- **`X.ts` + `X/`:** `X.ts` is the public entry of the folder `X/`. It only re-exports
  (`src/ui/hud.ts`, `builder.ts`, `crew.ts`) or composes the parts (`src/render/world.ts`, `ship.ts`).
  Code outside imports `X.ts`. Do not add other barrel files.

## State

- **Sim:** one mutable record, `SimState` (`src/sim/types/state.ts`). Only `src/sim` changes it. Other layers
  read it and change the flight through sim functions (`S.advance`, `S.act`). Player actions in the app go
  through `doAct` (`src/app/recording.ts`), never `S.act` directly, or replays break.
  Existing exception: the app sets the thrust limiter `s.limit` directly; `recordStep` records it.
- `SimState.events` is filled by the sim and emptied by the app each frame.
- **App:** shared state is in `src/app/state.ts` (`app`, `input`, `keys`, `touch`, `cam`), without side
  effects beyond reading saved values at load.
- **Module state** has one owner: if only one module needs it, keep it private there (`let acc` in
  `src/app/loop.ts`). Do not export mutable `let` bindings to be written from elsewhere.

## Units and comments

- Give the unit wherever a number has one: `/** s of real time since the page loaded */`, `// N, main engine`.
- Comments say why, or which constraint holds, not what the next line does. Keep design knowledge next to the
  code it explains:

```ts
// buttons never take keyboard focus: otherwise Space (thrust) or Enter would also "press" the last clicked button
```
(`src/app/input/controls.ts`)

- State order constraints where they exist. In `src/sim/step/` the order of phases and of the arithmetic must
  not change (`src/sim/step/index.ts`); even a "harmless" reordering changes recorded flights.
- UI numbers are formatted for German (`src/ui/format.ts`).

## DOM

- Look elements up by id with the typed helper: `$` in `src/app/dom.ts`, `byId` in `src/ui/dom.ts`. Static
  elements are in `index.html`; they are not null-checked.
- App controls react through `tap(el, fn)` (fires on touch-down) or `bindPointer`; a plain `click` listener
  is not reliable where touches are swallowed (`src/app/input/touch-guards.ts`).
- Write to the DOM only when the value changed, in code that runs every frame:

```ts
if (toast.dataset.m !== mode) { toast.dataset.m = mode; byId('st-modes').innerHTML = html; ... }
```
(`src/ui/hud/flight-controls.ts`)

## Errors

- `localStorage` can throw (private window, blocked data). Every access is wrapped; reading falls back to a
  default. Use `loadText`, `saveText`, `saveJson` from `src/app/storage.ts`:

```ts
export function saveText(key: string, v: string): void { try { localStorage.setItem(key, v); } catch { /* storage unavailable */ } }
```
(`src/app/storage.ts`)

- An empty `catch` carries a comment saying why it is safe.
- Saved data from older versions is migrated, not rejected (`S.normalizeBuild`, `B.migrate`).
- Tools throw `UserError` for messages meant for the user (`tools/lib/store.ts`).

## Performance

- In code that runs every step or frame, reuse objects instead of allocating:

```ts
const _hull = new THREE.Vector3();
...
reentry.update(s, _hull.set(s.x, s.y + 2.8, s.z), dt, app.time);
```
(`src/app/loop.ts`)

- The sim advances in fixed steps of `S.STEP`; never pass the frame time to it.
- Dispose geometries you replace; reuse geometries and materials for things spawned often.

## Do not

- reformat or "tidy" code your task does not change (long lines are normal here),
- rename game concepts, saved storage keys (`crashland.*`), recorded event names or `window.__crashland`
  members (`src/app/test-handle.ts`),
- add dependencies or barrel files,
- use `Math.random` in anything that affects a flight (use `S.seededRandom`),
- change the terrain in only one language: the relief exists in TypeScript (`src/sim/terrain/`) and in GLSL
  (`src/render/moon/`) and both must agree.

## Splitting a file that grew too long

1. Find one topic with few connections to the rest (a panel, a phase, a helper group).
2. Move it to `X/<topic>.ts` (or a sibling file) with its own header. Keep `X.ts` as the entry so importers
   do not change.
3. Pass what it needs as arguments; do not create import cycles or new shared mutable state.
4. Move code unchanged: same order of calls, listeners, arithmetic and DOM writes.
5. Run `npm run typecheck`, `npm run check:files`, `npm test`; `npm run e2e` if `app`, `ui` or `render` changed.
6. For CSS keep the cascade order and update `src/styles/index.css`.

## Definition of done (code task)

- [ ] Only files in `touches` changed; no unrelated edits.
- [ ] Every changed file has a correct header and stays within the length limit.
- [ ] New exports have a doc comment; numbers have units.
- [ ] `npm run typecheck` and `npm run check:files` pass.
- [ ] Every `verify` command of the task passes; `tests/golden.json` unchanged unless the task says so.
- [ ] New behaviour has a test (`testing.md`); UI changes were looked at in the browser.
- [ ] German for new UI text, English for code and comments.
- [ ] Acceptance boxes ticked and handoff note written.
