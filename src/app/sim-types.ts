// The sim's types as the app uses them, derived from the current (untyped) sim code.
// Temporary: once src/sim/index.ts exports SimState, Planet, Build, Settings and CargoType itself, this file
// becomes a plain re-export of those. Types only, no code.
import type * as S from '../sim/index.ts';

/** the complete state of one flight */
export type SimState = ReturnType<typeof S.createState>;
/** a planet record (approach or orbit level) */
export type Planet = Parameters<typeof S.surfaceR>[0];
/** the chosen part per builder slot; payload = cargo type (replaces the capsule) */
export type Build = ReturnType<typeof S.normalizeBuild> & { payload?: string };
/** flight settings of a round: the menu's choices, and what the app sets per flight (flight-start.ts) */
export type Settings = typeof S.DEFAULT_SETTINGS & {
  /** menu only: the site picked by the player, 'rand' = from the seed */
  siteSel?: string;
  site?: string;
  layout?: number;
  orbit?: { alt?: number; pe?: number; miss?: number; downrange?: number; vK?: number };
  target?: { type: 'station' | 'module'; name?: string; ahead?: number; phase?: number; up?: number };
  fuelMult?: number;
  base?: { fuel?: number; solar?: number; score?: number; obstacles?: { x: number; z: number; r: number; name: string }[] };
};
/** a cargo type of S.CARGO: mass in kg, g = most it takes, touch = sink rate it survives (m/s), r = radius (m) */
export interface CargoType { name: string; r: number; mass?: number; g?: number; touch?: number; bonus?: string; crew?: boolean }
