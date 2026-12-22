// Types of what a round is started with and steered by: Settings (difficulty, mission set-up; stored in
// replays) and Input (pilot controls of one step). Types only, no code.
import type { OrbitOverride } from './planet.ts';

/** something on the ground that must not be landed on (base module, boulder); circle of radius r, m */
export interface Obstacle { x: number; z: number; r: number; name: string }

/** an object in orbit to start next to (rendezvous/target.ts) */
export interface TargetSetting {
  type: 'station' | 'module';
  name?: string;
  /** m along the orbit from the lander (+ = ahead) */
  ahead?: number;
  /** rad along the orbit, used instead of `ahead` */
  phase?: number;
  /** m higher than the lander */
  up?: number;
}

/** flight settings of a round (defaults: settings.ts DEFAULT_SETTINGS) */
export interface Settings {
  // --- chosen in the menu ---
  /** index into FUEL_LEVELS */
  fuel: number;
  hints: boolean;
  /** automatic deorbit fine control */
  autoFine: boolean;
  /** realistic attitude modes: nothing doses the thrust */
  realistic: boolean;
  /** index into ALT_LEVELS (approach levels) */
  alt: number;
  /** approach levels: sideways start (false: straight in) */
  drift: boolean;
  /** menu only: the landing site picked by the player, 'rand' = from the seed (the sim reads `site`) */
  siteSel?: string;

  // --- set by the app per flight (part of the settings so that replays get them) ---
  /** landing site, key of SITES */
  site?: string;
  /** 2: side pads and rough ground (approach levels); missing: the old single pad */
  layout?: number;
  /** another start orbit than the planet's */
  orbit?: OrbitOverride;
  /** object in orbit to dock with */
  target?: TargetSetting;
  /** factor on the fuel (rescue missions) */
  fuelMult?: number;
  /** base flights: modules in the way and the factors the base gives */
  base?: { fuel?: number; solar?: number; score?: number; obstacles?: Obstacle[] };
}

/** pilot controls for one step */
export interface Input {
  /** main engine on (at the thrust limit SimState.limit) */
  thrust: boolean;
  /** -1..1 roll, + tips the top towards -x */
  rcs?: number;
  /** -1..1 pitch, + tips the top towards +z */
  rcsZ?: number;
  /** -1..1 side jets east / up / north (orbit levels, docking) */
  tx?: number;
  ty?: number;
  tz?: number;
}
