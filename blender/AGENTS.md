# blender: scripts that generate the models

Python scripts for Blender. They write the GLB files in `src/assets/`. The game never runs them; the GLBs are committed.

## Never

- Edit a GLB by hand. Change the script and run it again.
- Move a part's origin or attachment point alone. The game places parts with the sizes in `src/sim/parts/variants.ts`.
- Rename a model alone. The file name is the model name used in `src/sim/parts/variants.ts`.
- Add textures or many polygons. Low poly, flat colours, under about 500 triangles per part.

## Files

- `build_assets.py`: helpers (`reset`, `mat`, `cyl`, `box`, `strut`, `finish`), materials (`WHITE`, `GREY`, `DARK`,
  `ORANGE`, `GOLD`) and the standard parts.
- `build_variants.py`: all other builder options (strong engine, large tank, ...). Uses the same helpers.
- Cargo and base modules are not here; they are built in code in `src/render/cargo.ts`.

Axes: Z is up in Blender, Y is up in the game. Blender (x, y, z) becomes (x, z, -y). Units are metres.

## Run

```sh
blender --background --python blender/build_assets.py     # same as: npm run assets
blender --background --python blender/build_variants.py   # not part of npm run assets
```

Blender is not installed by `npm ci`. If the command is missing, block the task; do not hand in a script that was
never run.

## Add a part variant

1. `build_variants.py`: `reset()`, build the shape with the helpers, `finish('<model name>')`.
2. Keep the origin and the attachment heights of the standard part (table in `docs/guides/art-style.md`), or note
   the new heights for step 4.
3. Run the script. Check with `git status src/assets` that only the files you meant have changed.
4. `src/sim/parts/variants.ts`: model name and attachment sizes. Rest of the option: `src/sim/AGENTS.md`.

A new GLB is loaded without registration (`src/render/models.ts`).

## Verify

- `npm run typecheck` (1 s), `npm run build` (seconds)
- `npm run dev`: open the builder, choose the option, look for gaps and overlaps.
- `npm test` (about 1 min) if `variants.ts` changed.

More: `docs/guides/art-style.md` (materials, origins, triangle budget).
