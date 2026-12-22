// Attitude and position of the lander as geometry: thrust axis, tilt, foot positions, height above the ground,
// height spread of the ground. Reads the state, never changes it. Formulas for the frame: types/state.ts.
import { FOOT_X } from './constants.ts';
import { terrainHeight } from './terrain/height.ts';
import type { SimState, Vec3 } from './types/index.ts';

// Flight model in 3D: position x/y/z (y up), attitude as two tilts:
//   a = roll about the z axis (positive tips the top towards -x), w = its rate
//   b = pitch about the x axis (positive tips the top towards +z), wb = its rate
// Ship orientation = Rx(b) · Rz(a), so the thrust axis is u = (-sin a, cos a cos b, cos a sin b).

/** Thrust axis (unit vector) for the current attitude. */
export function upVector(s: SimState): Vec3 {
  const ca = Math.cos(s.a);
  return { x: -Math.sin(s.a), y: ca * Math.cos(s.b || 0), z: ca * Math.sin(s.b || 0) };
}
/** Total tilt from vertical in degrees. */
export function tiltDeg(s: SimState): number { return (Math.acos(Math.min(1, Math.cos(s.a) * Math.cos(s.b || 0))) * 180) / Math.PI; }
/** Horizontal speed over ground. */
export function drift(s: SimState): number { return Math.hypot(s.vx, s.vz || 0); }

const feetAt = (f: number) => [[-f, 0], [f, 0], [0, -f], [0, f]];
const FEET = feetAt(FOOT_X);
/** the lander turns about this body point (about its centre of mass), not about its foot plane;
 *  (s.x, s.y, s.z) stays the foot-plane centre of the upright lander, so upright nothing changes */
export const PIVOT_Y = 3.0;
/** World position of each foot pad: [x, y, z, groundHeight]. */
export function feet(s: SimState): number[][] {
  const ca = Math.cos(s.a), sa = Math.sin(s.a), cb = Math.cos(s.b || 0), sb = Math.sin(s.b || 0);
  const F = s.spec?.footX;
  return (F && F !== FOOT_X ? feetAt(F) : FEET).map(([fx, fz]) => {
    // body point (fx, -PIVOT_Y, fz) relative to the pivot, rotated Rx(b) * Rz(a)
    const rx = fx * ca + PIVOT_Y * sa, ry = fx * sa - PIVOT_Y * ca;
    const x = s.x + rx, y = s.y + PIVOT_Y + ry * cb - fz * sb, z = (s.z || 0) + ry * sb + fz * cb;
    return [x, y, z, terrainHeight(x, z)];
  });
}
/** m, height of the lowest foot above the ground */
export function altitude(s: SimState): number {
  let min = Infinity;
  for (const [, y, , h] of feet(s)) min = Math.min(min, y - h);
  return min;
}
/** how uneven the ground is under the feet if the lander stood upright at (x, z): height spread of the four feet */
export function groundSpread(s: SimState, x: number, z: number): number {
  const f = s.spec?.footX ?? FOOT_X, h = [[f, 0], [-f, 0], [0, f], [0, -f]].map(([dx, dz]) => terrainHeight(x + dx, z + dz));
  return Math.max(...h) - Math.min(...h);
}
