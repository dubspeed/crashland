// Sim types as the game rules and the lander builder use them, derived from the current (untyped) sim.
// Temporary stand-in for the types src/sim/index.ts will export: swap the definitions there, not the users.
// Types only, no runtime code.
import type * as S from '../sim/index.ts';

/** a builder slot id: 'capsule', 'engine', 'tanks', ... */
export type SlotId = keyof typeof S.DEFAULT_BUILD;
/** a lander build: one option id per slot; cargo flights add the payload (a CARGO id) */
export type Build = Record<SlotId, string> & { payload?: string };
/** a planet flown from orbit */
export type OrbitPlanet = (typeof S.ORBIT_PLANETS)[number];
/** any level: approach or orbit */
export type Planet = (typeof S.PLANETS)[number] | OrbitPlanet;
/** the lander's parts and performance figures (N, s, kg) */
export type Spec = ReturnType<typeof S.makeSpec>;
/** one part of the lander: mass in kg, pos in m above the foot plane */
export interface Component { id: string; mass: number; pos: number[]; mirror?: boolean }
/** what the builder warns about: a list of texts and a mark per planet id ('', 'warn', 'bad') */
export interface BuildWarnings {
  list: { level: string; topic?: string; text: string }[];
  per: Record<string, string>;
}
