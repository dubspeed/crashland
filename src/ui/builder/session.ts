// One builder instance's shared state and the questions every module asks about it: which planets count,
// the reference build, which slots are still empty. No rendering.
// Main entry point: createSession(deps).
import type { Build, Planet, SlotId } from '../../game/sim-types.ts';
import { REQUIRED, SLOT_OF } from './parts.ts';
import type { BuilderDeps, BuilderState } from './types.ts';

/** the builder's dependencies plus its state and the helpers on it */
export type Session = ReturnType<typeof createSession>;

/** make the shared state for one builder */
export function createSession(deps: BuilderDeps) {
  const { S } = deps;
  const state: BuilderState = { active: false, slot: null, hover: null, pulse: { ids: [], t: 1 }, ctx: null };
  const planetsNow = (): Planet[] => state.ctx?.planets ?? [...S.PLANETS, ...S.ORBIT_PLANETS];
  const refBuild = (): Build => state.ctx?.ref ?? S.DEFAULT_BUILD;
  // building up from the cargo (ctx.open: the slots still empty): the required ones block Start, an empty
  // optional one (solar, chute, shield) flies as "none"
  const isOpen = (sl: string) => !!state.ctx?.open?.has(sl);
  const effBuild = (b: Build): Build => { if (!state.ctx?.open?.size) return b; const e = { ...b }; for (const sl of state.ctx.open) if (!REQUIRED.includes(sl)) e[sl as SlotId] = 'none'; return e; };
  const missing = () => REQUIRED.filter(isOpen);
  const partOpen = (id: string) => isOpen(SLOT_OF[id]!);
  return { ...deps, state, planetsNow, refBuild, isOpen, effBuild, missing, partOpen };
}
