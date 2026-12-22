// Where every part of a build goes: positions follow from the attachment sizes of the chosen variants.
// Used by parts/spec.ts (masses, centre of mass) and by the renderer and builder (models, flame, shield).
import { CARGO } from '../cargo-missions.ts';
import type { Build, BuildInput, Layout } from '../types/index.ts';
import { normalizeBuild } from './slots.ts';
import { NODES, PART_VARIANTS, type PartVariants } from './variants.ts';

/** the chosen variant of a slot */
export const variantOf = <K extends keyof PartVariants>(b: Build, slot: K): PartVariants[K][string] => PART_VARIANTS[slot][b[slot]];
/** round to mm */
const r3 = (v: number) => Math.round(v * 1000) / 1000;
/** where every part of a build goes (positions, centre-of-mass overrides, models) and the render nodes */
export function layout(build: BuildInput = {}): Layout {
  const b = normalizeBuild(build);
  const V = <K extends keyof PartVariants>(slot: K) => variantOf(b, slot);
  const cap = V('capsule'), eng = V('engine'), tank = V('tanks'), sol = V('solar') ?? PART_VARIANTS.solar.std!, bat = V('battery'), ch = V('chute'), lg = V('legs');
  const engY = r3(NODES.engineMount - eng.top), nozzleY = r3(engY + eng.nozzle);
  const cargo = b.payload ? CARGO[b.payload] : null;
  const capTop = cargo ? r3(3.65 + cargo.h! + 0.05) : r3(NODES.capsuleY + cap.top);
  const tx = r3(NODES.frameSide + tank.r), chY = r3(capTop + ch.half);
  return {
    pos: { payload: cargo ? [0, r3(3.65 + cargo.h! / 2), 0] : [0, 0, 0], engine: [0, engY, 0], tankL: [-tx, 2.9, 0], tankR: [tx, 2.9, 0], chute: [0, chY, 0], shield: [0, r3(nozzleY + 0.25), 0] },
    com: eng.comDy ? { engine: [0, r3(engY + eng.comDy)] } : {},
    models: { capsule: cap.model, engine: eng.model, tankL: tank.model, tankR: tank.model, solarL: sol.model, solarR: sol.model, battery: bat.model, chute: ch.model, legs: lg.model },
    nodes: { flameY: r3(nozzleY + 0.02), flameK: eng.exitR / 0.78, shieldR: eng.exitR, shieldColor: PART_VARIANTS.shield[b.shield]?.color, chuteTop: r3(chY + ch.half), footX: lg.foot },
  };
}
