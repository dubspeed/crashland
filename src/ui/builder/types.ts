// Types of the lander builder: what the app hands to createBuilder, what a mission briefing sets, and the
// state shared by the builder's modules. Types only, no runtime code.
import type * as THREE from 'three';
import type * as S from '../../sim/index.ts';
import type { Build, Planet, SlotId, Spec } from '../../game/sim-types.ts';

/** the ship model as far as the builder uses it */
export interface BuilderShip {
  group: THREE.Group;
  parts: Record<string, THREE.Object3D>;
  reset(spec: Spec): void;
}

/** what createBuilder gets from the app */
export interface BuilderDeps {
  S: typeof S;
  ship: BuilderShip;
  camera: THREE.PerspectiveCamera;
  canvas: HTMLCanvasElement;
  getBuild(): Build;
  setBuild(slot: string, id: string): void;
  resetBuild(): void;
  clearBuild?(): void;
  /** take a part off (the slot is empty again); false if this context has no empty slots */
  openSlot?(slot: string): boolean;
  /** fuel factor of the current settings and base */
  getFuelK(): number;
  onClose(starting: boolean): void;
}

/** what a briefing shows under the title and whether it can start */
export interface BuilderStatus { sub: string; budget?: string; brief?: string; canStart: boolean; startLabel: string }
/** a lander design saved (or remembered) under a name */
export interface Design { name: string; b: Build }

/** mission briefing handed to open(); all texts are HTML */
export interface BuilderContext {
  title?: string;
  sub?: string;
  planets?: Planet[];
  ref?: Build;
  hideSlots?: string[];
  /** the slots still empty */
  open?: Set<string>;
  onStart?: () => void;
  /** Δv in m/s the mission needs for a dry mass in kg (null: unknown) */
  dvNeed?: ((planet: Planet, dry: number) => number | null) | null;
  priceOf?: ((slot: string, option: string) => string) | null;
  designInfo?: ((build: Build) => string) | null;
  lastDesign?: Design | null;
  /** what a part still needs (career: its research price), null if available */
  locked?: ((slot: string, option: string) => string | null) | null;
  status?: (build: Build) => BuilderStatus;
  /** extra badge on an option card: the change from build to alt */
  badge?: ((build: Build, alt: Build) => string) | null;
}

/** what changes while the builder is used */
export interface BuilderState {
  active: boolean;
  slot: SlotId | null;
  hover: SlotId | null;
  /** the pop of parts that just changed: t runs 0..1 */
  pulse: { ids: string[]; t: number };
  /** mission briefing (null = free building) */
  ctx: BuilderContext | null;
}

/** the builder actions its modules call back into */
export interface BuilderActions {
  select(slot: SlotId | null): void;
  choose(slot: SlotId, id: string): void;
  refresh(): void;
  close(starting?: boolean): void;
}
