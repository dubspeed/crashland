// SimState: the complete state of one flight, the central record of the game. createState (state.ts) builds
// it, step() changes it 120 times per second, HUD and renderer read it. Fields marked optional appear only
// later in a round or only on some levels. Types only, no code.
//
// Frame: x (east), y (up), z (north) in m from the main pad; on orbit levels x and z are arc lengths on the
// sphere. (x, y, z) is the foot-plane centre of the upright lander. Attitude: a = roll about z (positive tips
// the top towards -x), b = pitch about x (positive tips the top towards +z), both in rad.
import type { Spec } from './build.ts';
import type { Planet } from './planet.ts';
import type { Obstacle, Settings } from './settings.ts';

/** a vector with named components (local frame: x east, y up, z north) */
export interface Vec3 { x: number; y: number; z: number }

/** attitude switch: false = off, otherwise what the computer holds (names shown in the UI: hold = Halten,
 *  retro = Bremsen, retro2 = Landen, side = Seite, target = Ziel; the rest are realistic modes, REAL_MODES) */
export type SasMode = false | 'up' | 'hold' | 'retro' | 'retro2' | 'side' | 'target'
  | 'pro' | 'nrm' | 'anrm' | 'radout' | 'radin' | 'tgt' | 'atgt';

/** stowed -> open -> cut (by the pilot); torn = too fast, or overheated while open; burned = the pack
 *  overheated in any other state (also after cut / torn), so cut and torn are not final */
export type ChuteState = 'stowed' | 'open' | 'cut' | 'torn' | 'burned';

export interface CrewMember {
  id: string;
  name: string;
  role: string;
  /** g, sustained load tolerated */
  limit: number;
  pilot?: boolean;
}
/** a crew member aboard: stress 0..1 (1 = passes out), fainted = how often so far */
export interface CrewState extends CrewMember { stress: number; out: boolean; fainted: number }

/** something that happened in a step; the app empties SimState.events every frame */
export interface SimEvent {
  /** lost: part burned off; drop: part jettisoned; planDone: meeting burn finished; sideDone: orbit runs over
   *  the base; docked / bump: contact with the module; cargo: cargo damaged by g-load */
  type: 'lost' | 'drop' | 'planDone' | 'sideDone' | 'docked' | 'bump' | 'cargo';
  /** s, sim time */
  t: number;
  /** lost, drop: which part */
  id?: string;
  /** bump: closing speed, m/s */
  v?: number;
}

/** wind of the round; heading (rad) = direction it blows to, speed m/s, gust = share of the speed */
export interface WindState {
  /** index into WIND_LEVELS */
  level: number;
  name: string;
  speed: number;
  gust: number;
  /** score factor */
  bonus: number;
  heading: number;
  /** sign of the x component */
  dir: 1 | -1;
  seed: number;
}

/** an object in orbit (station or module); position and speed in the same frame as the lander */
export interface OrbitTarget extends Vec3 {
  type: 'station' | 'module';
  name: string;
  /** can be docked with */
  dock: boolean;
  /** kg */
  mass: number;
  /** m, diameter */
  size: number;
  vx: number;
  vy: number;
  vz: number;
  docked?: boolean;
}

export type PadKind = 'main' | 'rocks' | 'spire';
/** a landing pad: centre (x, z) and radius r in m, k = score factor */
export interface Pad {
  kind: PadKind;
  name: string;
  x: number;
  z: number;
  r: number;
  k: number;
  /** boulders around it */
  rocks?: Obstacle[];
}

/** touchdown grades 0 (soft) .. 3 (crash), see landing-grades.ts */
export interface TouchGrades { vy: number; vx: number; tilt: number; uneven?: number }
/** how a crash looks: explosion (with fire) or wreck; crew = survived; fuelBurned in kg */
export interface CrashInfo { kind: 'explosion' | 'wreck'; crew: boolean; fuelBurned: number }
/** the touchdown: sink rate and drift (m/s), tilt (degrees), overall grade, energy 0..1 = violence of a crash */
export interface Touch {
  vy: number;
  vx: number;
  tilt: number;
  grades: TouchGrades;
  grade: number;
  energy: number;
  crash?: CrashInfo;
}

/** predicted touchdown: position (m) and s from now */
export interface Impact { x: number; z: number; t: number }
/** closest approach to the module: distance (m), s from the time of asking, both positions (planet frame) */
export interface Approach { d: number; t: number; rl: number[]; rm: number[] }
/** in = in the planet's shadow now, change = s until that changes, night = s the next / current night lasts */
export interface ShadowInfo { in: boolean; change: number; night: number }

export interface SimState {
  // --- round ---
  planet: Planet;
  /** the lander as built */
  spec: Spec;
  /** set by newRound */
  settings?: Settings;
  /** s, sim time */
  t: number;
  /** steps done so far (advance) */
  stepN?: number;
  /** 'parked' is set by the app for the backdrop lander in the menu */
  status: 'flying' | 'landed' | 'crashed' | 'parked';
  /** why it crashed (German UI), '' otherwise */
  reason: string;
  /** set at touchdown */
  touch: Touch | null;
  /** happenings since the app last emptied the list */
  events: SimEvent[];
  log: unknown[];

  // --- position (m), speed (m/s) ---
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  /** orbit levels: laps around the planet, signed */
  laps?: number;

  // --- attitude (rad, rad/s): a / w roll and its rate, b / wb pitch and its rate ---
  a: number;
  w: number;
  b: number;
  wb: number;

  // --- attitude control ---
  sas: SasMode;
  /** mode chosen but not yet active; takes over at sasAt (s) */
  sasPending?: SasMode;
  sasAt?: number;
  /** rad, held angles; null while the pilot turns the lander */
  holdA: number | null;
  holdB: number | null;
  /** controller integrals */
  sasI: number;
  sasIB: number;
  /** N·m, jet torque about both axes in this step */
  _tauA?: number;
  _tauB?: number;
  /** N·m, torque from thrust beside the centre of mass */
  torqueCom: number;
  torqueComB: number;
  sasTorque: number;
  /** Landen (retro2) controller memory: s of the last thrust, last speeds (m/s), smoothed targets (rad) */
  r2BurnT?: number;
  r2vx?: number;
  r2vz?: number;
  r2a?: number;
  r2b?: number;

  // --- engine and fuel ---
  /** 0..1, thrust limit set by the pilot */
  limit: number;
  /** orbit levels: the limit at the start */
  limit0?: number;
  /** 0..1, thrust in this step */
  throttle: number;
  /** kg at the start / now in each tank */
  fuel0: number;
  fuelL: number;
  fuelR: number;
  /** the automatic deorbit fine control throttles right now */
  fineBurn?: boolean;
  /** orbit levels with thick air: the deorbit burn is done */
  deorbited?: boolean;
  /** 0..1, use of the side jets for translation */
  rcsTrans?: number;

  // --- power (battery in %, rates in %/s) ---
  battery: number;
  /** battery there and not empty */
  powered: boolean;
  /** powered and the board computer alive */
  computerOK?: boolean;
  /** solar panels: wanted position, and how far folded (0..1) */
  panels: 'in' | 'out';
  panelFold: number;
  /** 0..1, light on the panels */
  solarNow?: number;
  /** orbit levels: 0 = in the shadow, 1 = sun; how well the panels face it (0..1) */
  daylight?: number;
  sunFace?: number;
  powerIn?: number;
  powerGen?: number;
  powerUse?: number;

  // --- air, wind, parachute ---
  wind: WindState;
  /** m/s, wind at the lander: speed and components */
  windNow: number;
  windX: number;
  windZ: number;
  /** N·m, torque from the air */
  windTorque: number;
  windTorqueB: number;
  /** Pa, dynamic pressure now / highest so far; Pa/s, its smoothed trend */
  q: number;
  maxQ: number;
  qRate?: number;
  /** N, air drag in total / its horizontal components */
  drag: number;
  dragX?: number;
  dragZ?: number;
  chute: ChuteState;
  /** s since opening */
  chuteT: number;
  /** 0..1 inflated; 0..1 of the full canopy area actually open (reefing) */
  chuteInflate: number;
  chuteOpen: number;
  /** -1..1, steering command for the canopy */
  steerX?: number;
  steerZ?: number;

  // --- heat and damage ---
  /** °C per part id */
  temp: Record<string, number>;
  /** K/s, heat flux now / highest so far */
  heatFlux?: number;
  peakFlux: number;
  /** orbit levels: 0..1, how well the engine end leads into the airflow */
  heatShield?: number;
  /** parts burned off / dropped on purpose */
  lost: Record<string, boolean>;
  dropped: Record<string, boolean>;

  // --- crew and cargo (g) ---
  crew: CrewState[];
  gNow: number;
  maxG: number;
  /** the pilot's stress 0..1 */
  gStress: number;
  /** s above G_LIMIT so far */
  gOverTime: number;
  /** the pilot has passed out: no controls */
  blackout: boolean;
  /** s the cargo has been above its g limit; what damaged it (German UI) */
  cargoOver: number;
  cargoDamaged: string | null;
  /** set at touchdown on cargo flights */
  cargo?: 'intact' | 'damaged' | 'lost';

  // --- ground ---
  obstacles: Obstacle[];
  /** approach layout 2: all pads */
  pads?: Pad[] | null;
  /** m, height spread under the feet that damaged the gear */
  unevenDamage?: number;

  // --- predictions and orbit objects ---
  /** predicted touchdown, refreshed by advance() */
  pred?: Impact | null;
  target?: OrbitTarget;
  /** the module docked on top: kg, m above the foot plane */
  docked?: { mass: number; y: number };
  /** the chosen meeting plan: k laps; done at s */
  plan?: { k: number; done: boolean; at?: number } | null;

  // --- caches (closestApproach, shadowInfo) ---
  _ca?: { t0: number; v: Approach };
  _si?: { n: number | undefined; v: ShadowInfo | null };

  // --- written and read by app and HUD only, never by the sim ---
  /** HUD message shown until sim time `until` */
  uiMsg?: { text: string; until: number };
  /** the pad controls the side jets */
  uiRcs?: boolean;
  /** predicted path [x, y, x, y, ...] for the orbit map, and when it was made */
  predPath?: number[];
  predPathAt?: number;
}
