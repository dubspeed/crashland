// Sim types as the in-flight UI imports them: re-exports of the sim's own types, plus the UI's view of the
// pilot's input. Types only, no code. Main entry points: SimState, Planet, Spec, Input, OrbitInfo.
export type { OrbitInfo, OrbitTarget, Planet, SimState, Spec } from '../sim/index.ts';
/** a crew member in flight (limit in g, stress 0..1) */
export type { CrewState as CrewMember } from '../sim/index.ts';

/** The pilot's input as far as the HUD shows it (pad deflection -1..1); not the sim's Input. */
export interface Input { padX?: number; padY?: number }
