// Types of the lander: what the builder chooses (Build), the parts it consists of (Component) and the
// resulting performance figures (Spec). Data and functions are in parts/. Types only, no code.

/** [x, y, z] in m */
export type Vec3Tuple = [number, number, number];

/** the builder's slots (parts/slots.ts BUILD_SLOTS) */
export type SlotId = 'capsule' | 'engine' | 'tanks' | 'solar' | 'battery' | 'chute' | 'shield' | 'legs';

/** a complete choice: option id per slot (parts/slots.ts), plus the payload of a cargo flight */
export type Build = Record<SlotId, string> & {
  /** key of CARGO: replaces the capsule and its crew */
  payload?: string;
};
/** what functions accept: missing slots become the default; `power` is the old combined solar/battery slot */
export type BuildInput = Partial<Build> & { power?: string };

/** ids of the parts a lander can consist of (SimState.lost / .dropped / .temp use them as keys) */
export type PartId = 'capsule' | 'frame' | 'engine' | 'tankL' | 'tankR' | 'solarL' | 'solarR' | 'computer'
  | 'battery' | 'chute' | 'legs' | 'shield' | 'payload';

/** one part of the lander */
export interface Component {
  id: PartId;
  /** display name (German UI) */
  name: string;
  /** name of the 3D model */
  model: string;
  /** kg without fuel */
  mass: number;
  /** m, position relative to the foot plane centre */
  pos: Vec3Tuple;
  /** m, centre of mass [x, y] if it is not at pos */
  com?: [number, number, number?];
  /** tanks: which SimState field holds their fuel */
  fuel?: 'fuelL' | 'fuelR';
  /** draw the model mirrored */
  mirror?: boolean;
  /** [exposure to the heat flux, limit in °C, heat capacity (default 1)] */
  heat: [number, number, number?];
  /** heat shield: share of the standard shield's protection (0..1) */
  prot?: number;
}

/** positions that follow from how the parts are attached to each other (parts/layout.ts), for the renderer */
export interface RenderNodes {
  /** m, height of the nozzle exit (flame) */
  flameY: number;
  /** flame width factor (1 = standard engine) */
  flameK: number;
  /** m, radius of the heat shield (= nozzle exit) */
  shieldR: number;
  /** 0xrrggbb, undefined = the model's own colour */
  shieldColor?: number;
  /** m, top of the chute pack (risers) */
  chuteTop: number;
  /** m, half span of the landing legs */
  footX: number;
}

/** where the parts of a build go */
export interface Layout {
  pos: Partial<Record<PartId, Vec3Tuple>>;
  com: Partial<Record<PartId, [number, number]>>;
  models: Partial<Record<PartId, string>>;
  nodes: RenderNodes;
}

/** touchdown limits: upper bounds for grade 0 (soft), 1 (hard), 2 (gear damaged); above = crash */
export interface LandLimits {
  /** m/s, sink rate */
  vy: number[];
  /** m/s, sideways drift */
  vx: number[];
  /** degrees */
  tilt: number[];
}

/** the lander as built (parts/spec.ts makeSpec) */
export interface Spec {
  build: Build;
  comps: Component[];
  /** ids of comps */
  ids: Set<string>;
  /** ids of the crew aboard (crew.ts), empty on cargo flights */
  crew: string[];
  /** cargo flight: g = most it takes (g), touch = sink rate it survives (m/s) */
  payload: { id: string; g: number; touch: number } | null;
  /** N, main engine */
  fMax: number;
  /** s, specific impulse */
  isp: number;
  /** %/s of the standard battery at full thrust */
  engineGen: number;
  /** factors on the standard tanks / battery / solar panels */
  tankK: number;
  batK: number;
  solarK: number;
  /** m², canopy drag area */
  chuteCda: number;
  /** N, riser load limit */
  chuteFmax: number;
  land: LandLimits;
  /** m, height spread under the feet the legs take */
  uneven: number;
  /** m, half span of the landing legs */
  footX: number;
  nodes: RenderNodes;
}
