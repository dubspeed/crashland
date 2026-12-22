# Saved data

Purpose: every `localStorage` key, its shape, its readers and writers, and how to change a format safely.
Read when: you save something new or change the shape of `Build`, `Settings`, `BaseState` or `Career`.
Related: `game.md` (shapes), `../gdd/32-progression.md` (German: what should be kept).

Everything is stored in the browser's `localStorage`. There is no server, no save version number and no export of
progress. Reads and writes may throw (private window), so each is wrapped in try/catch and falls back to a default.

## Keys

Types: `Career` in `src/game/economy.ts`, `BaseState` in `src/game/base.ts`, `Build` and `Settings` in
`src/sim/types/`.

`KEYS` and most functions are in `src/app/storage.ts`. Three builder keys are handled in `src/ui/builder/`.

| Key | Value | Read | Written |
|---|---|---|---|
| `crashland.settings` | JSON `Settings` (menu choices) | `state.ts` at load | `menu/difficulty.ts`, `approach.ts` |
| `crashland.wind` | index into `WIND_LEVELS` | `state.ts` at load | `menu/difficulty.ts`, `approach.ts` |
| `crashland.build` | JSON `Build`, the free lander | `state.ts` at load | `lander-builder.ts`, `approach.ts` |
| `crashland.orbit` | start mode `0`, `1`, `base`, `rescue` | `state.ts` at load | `menu/menu.ts` |
| `crashland.economy` | `career` or `sandbox` | `state.ts` at load | `menu/menu.ts` |
| `crashland.view` | `chase` or `target` | `state.ts` at load | `camera-control.ts` |
| `crashland.com` | `1` = centre-of-mass marker | `state.ts` at load | `debug.ts` |
| `crashland.debug` | `1` = debug overlay | `debug.ts` | `debug.ts` |
| `crashland.mapview` | `side` or `top` | `map.ts` | `map.ts` |
| `crashland.career` | JSON `{ money, debt, sp, done }` | `loadCareer` | `saveCareer` |
| `crashland.rmig` | `1` = research migration done | `loadCareer` | `loadCareer` |
| `crashland.base.<planet id>` | JSON `BaseState` | `loadBase` | `saveBase` |
| `crashland.rescue.<planet id>` | number of the current call | `rescueN` | `nextRescue` |
| `crashland.mbuild.<cargo id>` | JSON `Build` without `payload` | `loadMissionBuild` | `saveMissionBuild` |
| `crashland.best.<best key>` | JSON `{ stars, score }` | `best` | `saveBest` |
| `crashland.designs` | JSON array of `{ name, b: Build }` | `loadDesigns` in `design-store.ts` | `storeDesigns` |
| `crashland.bdetails` | `1` or `0`, details unfolded | `figures-panel.ts` | `figures-panel.ts` |
| `crashland.bhint` | `1` = tap hint seen | `option-cards.ts` | `option-cards.ts` |

Planet ids of bases and rescues are orbit ids (`luna-orbit`, ...). Values are not cached except those in `state.ts`:
`loadBase` and `loadCareer` read the storage on every call.

### Best key

`bestKey(id)` in `src/app/rating.ts` builds the id from the planet plus every setting that differs from the standard:
`.wind<n>`, `.fuel<n>`, `.alt<n>`, `.straight`, `.nohints`, `.auto`, `.real`, `.b<all eight option ids>`. Renaming an
option id or adding a suffix orphans old best scores.

## Migrations in place

| Data | Function | Does |
|---|---|---|
| `Build` | `normalizeBuild` in `src/sim/parts/slots.ts` | splits the old `power` slot, fills missing slots, replaces unknown ids |
| `BaseState` | `migrate` in `src/game/base.ts` | drops `step`, gives modules without `slot` the nearest place |
| `Career` | `loadCareer` | fills defaults; without `done`, grants research for modules already built, once (`rmig`) |
| `Settings` | `state.ts` | saved values over `DEFAULT_SETTINGS` plus `realistic: true` |

Saved designs and old replays also go through `normalizeBuild` before they fly. `Settings` values are not validated.

## Reset (`clearProgress`)

- `money`: `career`. `bases`: all `base.*`. `all`: both plus `mbuild.*` and `best.*`.
- Never removed: settings, free lander, designs, rescue counters, `rmig`. After a reset the career therefore starts
  without research, even if bases exist.

## Rules for changing a format

1. Never rename or reuse a key with another meaning. Players' saves exist; there is no way to announce a break.
2. Add fields as optional and fill the default when reading.
3. If the meaning changes, convert in the read path (`normalizeBuild`, `B.migrate`, `loadCareer`). The function must
   accept the old and the new shape and give the same result when applied twice.
4. Put the conversion into `src/sim` or `src/game` so a Node test can cover it (`tests/base.test`, `tests/builder.test`),
   and test it with a literal old save.
5. New key: add it to `KEYS` or as a function in `storage.ts`, wrap access with `loadText` / `saveText` / `saveJson`,
   decide whether `clearProgress` removes it, and add a row to the table above.
6. Builds and settings are also stored in exported replays. Removing a field the sim reads breaks old replays.
