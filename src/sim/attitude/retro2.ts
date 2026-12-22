// The mode Landen (retro2): which way to lean so that the lander stops over the ground or follows the pad.
// Keeps its memory in s.r2* (last speeds, smoothed targets).
import { RETRO2_MAX, VCMD } from '../constants.ts';
import { altitude } from '../geometry.ts';
import type { SimState } from '../types/index.ts';

/** Retro 2: surface-retrograde with wind feed-forward. Returns [roll, pitch] targets.
 *  Free fall: thrust axis opposite the velocity over ground. Burning: lean so the thrust's sideways part
 *  kills the ground drift in ~1.25 s and holds against the current air force (wind). Capped at 20°.
 *  F: thrust N, m: mass kg, dt: s, moveX / moveZ: -1..1 wanted direction over ground */
export function retro2Targets(s: SimState, F: number, m: number, dt: number, moveX = 0, moveZ = 0): [number, number] {
  const steering = Math.hypot(moveX, moveZ) > 0.01;
  if (F > 0) s.r2BurnT = s.t;
  const burning = s.t - (s.r2BurnT ?? -99) < 1.5; // stay in burn mode through short throttle gaps
  let hx = 0, hz = 0; // wanted horizontal component of the thrust axis
  if (s.chute === 'open' && s.planet.rho > 0) {
    // under the canopy: hang straight, the chute does the work
  } else if (burning || (steering && F > 0)) {
    const Fe = Math.max(F, s.spec.fMax * Math.max(s.limit, 0.3));
    // lead the drift by the attitude lag (~0.4 s) so the lean is gone when the drift is
    const ax = (s.vx - (s.r2vx ?? s.vx)) / Math.max(dt, 1e-3), az = (s.vz - (s.r2vz ?? s.vz)) / Math.max(dt, 1e-3);
    const px = s.vx + ax * 0.4, pz = s.vz + az * 0.4;
    // fly at the commanded ground velocity (0 when the pad is released = stop the drift)
    // allowed sideways speed shrinks near the ground so a held stick can't drag you in sideways
    const vmax = Math.max(1, Math.min(VCMD, altitude(s) * 0.2));
    hx = (-(px - moveX * vmax) * 1.0 * m - (s.dragX || 0)) / Fe;
    hz = (-(pz - moveZ * vmax) * 1.0 * m - (s.dragZ || 0)) / Fe;
  } else if (steering) {
    // free fall: lean the way the pilot wants to go, ready for the burn
    hx = moveX * 0.25; hz = moveZ * 0.25;
  } else {
    const v = Math.hypot(s.vx, s.vy, s.vz) || 1;
    hx = -s.vx / v; hz = -s.vz / v;
  }
  const h = Math.hypot(hx, hz), cap = Math.sin(RETRO2_MAX);
  if (h > cap) { hx *= cap / h; hz *= cap / h; }
  // smooth the target so mode switches don't kick the attitude (u.x = -sin a, u.z ≈ sin b)
  s.r2vx = s.vx; s.r2vz = s.vz;
  const k = Math.min(1, dt * (burning ? 8 : 2.5));
  s.r2a = (s.r2a ?? s.a) + (-Math.asin(hx) - (s.r2a ?? s.a)) * k;
  s.r2b = (s.r2b ?? s.b) + (Math.asin(hz) - (s.r2b ?? s.b)) * k;
  return [s.r2a, s.r2b];
}
