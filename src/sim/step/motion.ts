// Step phase 4: translation. Adds up thrust, air force, gravity / curvature, side jets and canopy steering, then
// moves the lander. Changes speed and position, s.rcsTrans and (wrapAround) s.laps.
import { CHUTE_GLIDE, RCS_TRANS } from '../constants.ts';
import { curvature } from '../orbit/frame.ts';
import type { JetCommand } from '../rendezvous/docking.ts';
import type { Input, SimState, Vec3 } from '../types/index.ts';
import type { AirFlow } from './aero.ts';
import type { SidePush } from './attitude.ts';

/** what pushes the lander in this step: thrust F (N) along u, mass m (kg), air force, side jets */
export interface Push { F: number; m: number; u: Vec3; air: AirFlow; trans: SidePush | null; autoDock: JetCommand | null }

/** one integration step (speed first, then position) */
export function move(s: SimState, input: Input, push: Push, dt: number): void {
  const p = s.planet, { F, m, u, trans, autoDock } = push, { wind, dx, dy, dz } = push.air;
  const cv = curvature(p, s.y, s.vx, s.vy, s.vz, s.z);
  s.vx += ((F * u.x + dx) / m + (cv ? cv.ax : 0)) * dt;
  s.vy += ((F * u.y + dy) / m - (cv ? cv.gy : p.g)) * dt;
  s.vz += ((F * u.z + dz) / m + (cv ? cv.az : 0)) * dt;
  if (trans) { s.vx += trans.ax * dt; s.vz += trans.az * dt; }
  // RCS translation (docking): input.tx / ty / tz in the local frame (east / up / north), from the side jets
  const tin = autoDock && !(input.tx || input.ty || input.tz) ? autoDock : input;
  const tl = Math.hypot(tin.tx || 0, tin.ty || 0, tin.tz || 0);
  if (tl > 0 && s.computerOK && !s.blackout && p.orbit) {
    const k = (RCS_TRANS / m) / Math.max(1, tl);
    s.vx += (tin.tx || 0) * k * dt; s.vy += (tin.ty || 0) * k * dt; s.vz += (tin.tz || 0) * k * dt;
    s.rcsTrans = Math.min(1, tl);
  } else s.rcsTrans = 0;
  if (s.steerX || s.steerZ) {
    // steerable canopy: glide up to CHUTE_GLIDE m/s through the air in the commanded direction
    const sl = Math.hypot(s.steerX!, s.steerZ!), ex = s.steerX! / sl, ez = s.steerZ! / sl;
    const along = (s.vx - wind.x) * ex + (s.vz - wind.z) * ez;
    const want = CHUTE_GLIDE * Math.min(1, sl);
    if (along < want) { const acc = Math.min(1.5, (want - along) * 1.2); s.vx += ex * acc * dt; s.vz += ez * acc * dt; }
  }
  s.x += s.vx * (cv ? cv.kx : 1) * dt;
  s.y += s.vy * dt;
  s.z += s.vz * (cv ? cv.k : 1) * dt;
}

/** all the way around the planet: x is the arc from the pad, so it wraps at the far side (antipode) */
export function wrapAround(s: SimState): void {
  const p = s.planet;
  if (p.orbit && p.R && Math.abs(s.x) > Math.PI * p.R) { const dir = Math.sign(s.x); s.x -= dir * 2 * Math.PI * p.R; s.laps = (s.laps ?? 0) + dir; }
}
