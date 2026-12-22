// Types of the sim data the in-flight UI reads. Stand-in until src/sim/index.ts exports its own types
// (createState is recursive, so its return type cannot be derived). Types only: no runtime code.
// Main entry points: SimState, Planet, Spec, Input, OrbitInfo.
import type * as S from '../sim/index.ts';

/** Lander description from makeSpec (parts, limits, engine data). */
export type Spec = ReturnType<typeof S.makeSpec>;

/** The planet fields the UI reads (g in m/s², alt and H and R in m, rho relative to Earth). */
export interface Planet {
  name: string; g: number; rho: number; H: number; alt: number; solar: number;
  orbit?: boolean; R?: number; limit0?: number; deorbitAt?: number;
  /** 0xrrggbb colours */
  sky: number; ground: number; ground2: number;
}

/** A crew member in flight (limit in g, stress 0..1). */
export interface CrewMember { id: string; name: string; limit: number; stress: number; out: boolean; fainted: number }

/** A module or station in orbit. */
export interface OrbitTarget { name: string; dock?: boolean; docked?: boolean; x: number; y: number; z: number; vx: number; vy: number; vz: number }

/** The flight state fields the UI reads (positions m, speeds m/s, angles rad, t in s). */
export interface SimState {
  t: number; planet: Planet; spec: Spec; status: 'flying' | 'landed' | 'crashed';
  x: number; y: number; z: number; vx: number; vy: number; vz: number; a: number; b: number;
  sas: string | false; sasPending?: string | false; sasAt: number;
  throttle: number; limit: number; limit0?: number;
  settings?: { realistic?: boolean; hints?: boolean; autoFine?: boolean; site?: keyof typeof S.SITES };
  gNow: number; blackout: boolean; crew: CrewMember[];
  fuel0: number; fuelL: number; fuelR: number;
  battery: number; powered: boolean; powerIn?: number; powerGen?: number; powerUse?: number; sunFace?: number; daylight?: number;
  computerOK?: boolean; panels: 'in' | 'out'; chute: 'stowed' | 'open' | 'cut' | 'torn' | 'burned'; chuteOpen: number; q: number;
  heatFlux: number; temp: Record<string, number>; lost: Record<string, boolean>; dropped: Record<string, boolean>;
  cargoDamaged: string | null; torqueCom: number;
  wind: { name: string; speed: number; heading: number }; windNow: number; windX: number; windZ: number;
  obstacles?: { x: number; z: number }[];
  touch: { grade: number; vy: number; vx: number; tilt: number; crash?: { crew?: unknown; kind?: string } } | null;
  pred?: { x: number; z: number; t: number } | null;
  /** flat x, y pairs of the predicted path */
  predPath?: number[];
  target?: OrbitTarget | null;
  plan?: { k: number; done: boolean } | null;
  fineBurn?: boolean;
  /** message set by the app (time warp, docking) */
  uiMsg?: { text: string; until: number };
  uiRcs?: boolean;
}

/** The pilot's input as far as the HUD shows it (pad deflection -1..1). */
export interface Input { padX?: number; padY?: number }

/** orbitInfo's result; pe/ap (m above ground) and tPe/tAp (s) are added after creation in the sim.
 *  tPe and tAp are absent on escape orbits. */
export type OrbitInfo = NonNullable<ReturnType<typeof S.orbitInfo>> & { pe: number; ap: number; tPe: number; tAp: number };
