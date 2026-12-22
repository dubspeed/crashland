// Types of the app layer: what the menus, missions, records and the camera keep. Types only, no code.
// The shared state object that uses them is in state.ts, the saved ones are read and written in storage.ts.
import type { Vector3 } from 'three';
import type { Build, Planet, Settings } from './sim-types.ts';

/** what is on screen: the start menu (and builder), a flight, or the time after touchdown */
export type Mode = 'menu' | 'flight' | 'end';
/** start menu tab: '0' approach, '1' from orbit, 'base' base building, 'rescue' rescue missions */
export type StartMode = '0' | '1' | 'base' | 'rescue';
/** builder slot id (key of Build) */
export type SlotId = Exclude<keyof Build, 'payload'>;

/** a module standing in a base; x, z in m from the base centre, rot in rad, slot = place number (game/base.ts) */
export interface BaseModule { type: string; slot: number; x: number; z: number; rot?: number; damaged?: boolean }
/** a planet's base as saved; supplies = deliveries so far, cseed picks the next supply offers */
export interface Base { modules: BaseModule[]; supplies?: number; cseed?: number }
/** a supply contract: cargo type, drop point (m from the base centre) and the module it lies next to */
export interface Contract { type: string; x: number; z: number; near: string }
/** the career account: money and debt in Cr, sp = science points, done = researched node ids */
export interface Career { money: number; debt: number; sp: number; done: string[] }
/** best result of a level: stars 1..3 and points */
export interface BestScore { stars: number; score: number }

/** what a flight costs, Cr */
export interface FlightCost { parts: number; fuel: number; total: number }
/** a base's effect on the money: fuel price in Cr/kg, income in Cr per mission */
export interface BaseEconomy { fuelPrice: number; income: number }

/** what the menu asks start() for; missing on "again" */
export interface MissionRequest { type: string; ring?: string | null; contract?: Contract | null }
/** the base mission being flown (or just finished) */
export interface Mission {
  planetId: string;
  /** cargo type, key of S.CARGO */
  type: string;
  ring?: string | null;
  contract?: Contract | null;
  /** place for the module; null for a supply drop */
  slot: number | null;
  /** [x, z] in m from the base centre: the origin of the flight */
  target: [number, number];
  /** set after touchdown */
  result?: 'intact' | 'damaged' | 'far' | 'lost';
  /** career flights: paid at the start / earned at the end */
  career?: boolean;
  cost?: FlightCost;
  econ?: BaseEconomy;
  pay?: { lines: [string, number][]; total: number; repay: number; money: number; sci: number; sp: number };
}

/** the rescue mission being flown: sc = scenario (game/rescue.ts), target as in Mission */
export interface Rescue {
  // TODO(types): the scenario type comes from game/rescue.ts once that is typed
  sc: any;
  planetId: string;
  target: [number, number];
  result?: 'saved' | 'far' | 'nomodule' | 'lost';
  pay?: { fee: number; repay: number; money: number; sci: number; sp: number };
}

/** the mission whose lander is open in the builder */
export interface EditMission {
  planet: Planet;
  type: string;
  /** the ring chosen in the briefing (survives the briefing closing) */
  pick: { ring: string | null };
  /** fuel factor the base gives */
  fuel: number;
  /** slots still empty */
  open: Set<SlotId>;
}

/** the flight camera; angles in rad, distances in m */
export interface CamState {
  yaw: number;
  /** offset to the view's own height angle (vertical swipes) */
  pitch: number;
  dist: number;
  /** s of camera shake left */
  shake: number;
  view: 'chase' | 'target' | 'oblique' | 'top';
  /** target view: eased distance, pull-back progress 0..1, smoothed touchdown point (sim x, z) */
  tgtD?: number;
  intro?: number;
  tgt?: Vector3 | null;
  /** s since the briefing's fly-over began, null = no briefing; flyGo = its start button was pressed */
  fly?: number | null;
  flyGo?: boolean;
}

/** the pilot's controls of this step as the app fills them (the sim reads thrust, rcs*, t*) */
export interface PilotInput {
  thrust: boolean;
  rcs: number;
  limitDir: number;
  rcsZ?: number;
  tx?: number;
  ty?: number;
  tz?: number;
  /** the tilt pad in screen terms, -1..1 (for the HUD's pad knob) */
  padX?: number;
  padY?: number;
}

/** touch controls held right now: lever = thrust, px / py = tilt pad -1..1, fa = RCS lever forward / back -1..1 */
export interface TouchState { lever: boolean; px: number; py: number; fa?: number }

/** one recorded input change: [step, kind, ...values], format in tests/replay-lib.mjs */
export type RecordEvent = (number | string | undefined)[];
/** a flight as recorded for replays */
export interface FlightRecord {
  v: number;
  planet: string;
  wind: number;
  seed: number;
  settings: Settings;
  build: Build;
  ev: RecordEvent[];
}
