// Grading of a touchdown: limits per value and the four grades. The builder's legs scale LAND (Spec.land);
// step/touchdown.ts applies the grades.
import type { LandLimits } from './types/index.ts';

// Touchdown window: upper bounds for grade 0 (sanft), 1 (hart), 2 (Fahrwerk beschädigt); above = crash.
/** vy: sink rate m/s, vx: drift m/s, tilt: degrees (standard legs) */
export const LAND: LandLimits = { vy: [2.5, 5, 8], vx: [1, 2.5, 4], tilt: [5, 10, 18] };
/** the four grades 0..3 with their names (German UI) and colours */
export const GRADES = [
  { id: 'soft', name: 'Sanft', color: 'var(--ok)' },
  { id: 'hard', name: 'Hart', color: 'var(--warn)' },
  { id: 'damage', name: 'Fahrwerk beschädigt', color: 'var(--amber)' },
  { id: 'crash', name: 'Crash', color: 'var(--bad)' },
];
/** 0..3 for a value against one LAND table */
export function grade(value: number, limits: number[]): number {
  const i = limits.findIndex((l) => value <= l);
  return i < 0 ? 3 : i;
}
export const UNEVEN_TIP = 2.5; // ground height difference under the feet (in units of the legs' range) that tips the lander over
