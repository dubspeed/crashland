# src/render: everything drawn in 3D

Three.js objects: planet, sky, base ground, lander, debris, reentry glow. The code reads the flight state and draws it.

## Never

- Write to the flight state, or let anything here influence it.
- Import from `src/game`, `src/ui` or `src/app`. Sim access only through `src/sim/index.ts` (two old exceptions in `moon/`).
- Change the relief in `moon/glsl-*.ts` alone. Its twin is in `src/sim/terrain/`; otherwise the lander floats or sinks.
- Reorder the creation calls in `ship.ts` or the parts in `moon/glsl.ts`.
- Allocate vectors or materials every frame; reuse scratch objects (`_name` at module level).

## Files to know

- `world.ts` + `world/`: planet group, sky, sun, pads. `align(x, z)` puts the planet under the lander;
  `toRender(x, h, z, out)` converts any other sim point.
- `world/curve.ts`: flat sim coordinates to the sphere (`curvePoint`, `curveQuat`).
- `moon/`: terrain. `quadtree.ts` (tiles), `glsl-height.ts` (relief), `glsl-color.ts` (colours), `uniforms.ts`.
- `ship.ts` + `ship/`: lander. `ship/parts.ts` loads the model of each part.
- `cargo.ts`: `cargoModel(type, deployed)`, cargo and base modules built in code.
- `debris.ts` (wreck, cannon-es), `reentry.ts` (plasma), `models.ts` (loads every `src/assets/*.glb`).

Part positions are not set here. They come from `src/sim/parts/variants.ts` and `layout.ts`.

## Add an effect on the lander

1. New file in `ship/` with a `create...()` that returns `update` and `reset`.
2. Create it at the end of `createShip` in `ship.ts`. Call its `update` and `reset` there.
3. Drive it from existing state fields. `Math.random` is allowed for looks.

## Add an object on the ground

1. Build it in `world/`, place it with `curvePoint` / `curveQuat`, add it to the ground group.
2. Dispose geometry you replace, but not geometry that is shared.

## Change planet colours

1. `sky`, `fog`, `ground`, `ground2`, `sun` in `src/sim/planets.ts`, in `PLANETS` and in `ORBIT_PLANETS`.
2. The pattern of a `style` is in `moon/glsl-color.ts`.

## Verify

- `npm run typecheck` (1 s), `npm run check:files` (1 s), `npm run build` (seconds)
- Look at it: `npm run dev`. Shader errors appear only in the browser console.
- `npm run e2e` (2 to 4 min) flies real levels and saves screenshots in `tests/e2e-out/`.

More: `docs/architecture/render.md`. Look and model rules: `docs/guides/art-style.md`.
