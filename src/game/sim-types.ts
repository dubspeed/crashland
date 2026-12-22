// Sim types as the game rules and the lander builder use them: the real types of the sim, plus two names the
// sim has no type of its own for. Types only, no runtime code.
import type * as S from '../sim/index.ts';

export type { Build, Component, Planet, SlotId, Spec } from '../sim/index.ts';

/** a planet flown from orbit (an entry of ORBIT_PLANETS: it has R and downrange, which Planet marks optional) */
export type OrbitPlanet = S.Planet;
/** what the builder warns about: a list of texts and a mark per planet id ('', 'warn', 'bad') */
export type BuildWarnings = ReturnType<typeof S.buildWarnings>;
