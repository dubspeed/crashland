// The parts of the flight model's data that the renderer reads, as local narrow types. Types only.
// Stand-ins until src/sim/index.ts exports real types (SimState, Planet, Spec, Component); then swap them.
// No runtime code here.

import type * as S from '../sim/index.ts';

/** planet entry (PLANETS / ORBIT_PLANETS): colours 0xrrggbb, rho kg/m³, g m/s² */
export interface Planet {
  id: string; g: number; rho: number; stars?: boolean;
  sky: number; fog: number; ground: number; ground2: number; sun: number;
}

/** one part of a lander; pos in metres in the lander frame, heat = [exposure, max °C, ...] */
export interface Component {
  id: string; model: string; mass: number; pos: [number, number, number]; mirror?: boolean;
  fuel?: 'fuelL' | 'fuelR'; heat: number[];
}

/** result of makeSpec: build choices, parts and attachment points */
export type Spec = ReturnType<typeof S.makeSpec>;

/** how the lander came down; vx m/s, energy 0..1 */
export interface Touch { energy: number; grade: number; vx: number; crash?: { kind: string; fuelBurned?: number } }

/** flight state as far as the renderer reads it (m, m/s, rad, s) */
export interface SimState {
  planet: Planet; spec: Spec; status: string;
  x: number; y: number; z: number; vx: number; vy: number; vz: number; a: number; b: number;
  fuelL: number; fuelR: number; throttle: number; powered: boolean; panelFold: number;
  temp: Record<string, number>; heatFlux: number; windX: number; windZ: number;
  steerX?: number; steerZ?: number; _tauA?: number; _tauB?: number;
  chute: string; chuteT: number; chuteOpen: number;
  touch: Touch | null;
}
