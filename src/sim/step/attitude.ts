// Step phase 2: attitude, the same controller on both tilt axes. Takes the pilot's pad (or the canopy steering
// / Landen commands it stands for) and the mode's target angles, runs the jets and turns the lander.
import { controlAxis } from '../attitude/control-axis.ts';
import { modeTargets } from '../attitude/mode-targets.ts';
import { retro2Targets } from '../attitude/retro2.ts';
import { RCS_TRANS, VCMD } from '../constants.ts';
import { altitude } from '../geometry.ts';
import type { MassProps } from '../mass.ts';
import type { Input, SimState } from '../types/index.ts';

/** sideways push of the side jets in the mode Landen: acceleration m/s², use = share of their power 0..1 */
export interface SidePush { ax: number; az: number; use: number }

/** thr: thrust 0..1, F: the same in N. Returns how hard the jets work (0..1) and the sideways push */
export function steerAttitude(s: SimState, input: Input, thr: number, F: number, mp: MassProps, dt: number): { rcsUse: number; trans: SidePush | null } {
  const p = s.planet, { m, cx, cz, I } = mp;
  s.torqueCom = -cx * F; // thrust through the engine axis, CoM off-axis -> torque
  s.torqueComB = cz * F;
  let [tA, tB] = modeTargets(s, thr, F / m);
  let cmdA = input.rcs || 0, cmdB = input.rcsZ || 0;
  // under an open canopy the pad steers the parachute (pulls the risers) instead of tilting the lander
  const chuteSteer = s.chute === 'open' && s.planet.rho > 0 && s.chuteInflate > 0.5;
  s.steerX = chuteSteer ? -cmdA : 0; s.steerZ = chuteSteer ? cmdB : 0;
  if (chuteSteer) { cmdA = cmdB = 0; }
  let trans: SidePush | null = null; // Landen: side thrusters push sideways towards the commanded ground velocity
  if (s.sas === 'retro2') {
    // velocity command: the pad says where to fly (world direction), the computer tilts to get there
    const moveX = -cmdA, moveZ = cmdB;
    [tA, tB] = retro2Targets(s, F, m, dt, moveX, moveZ);
    cmdA = cmdB = 0;
    if (s.computerOK && !s.blackout && !(s.chute === 'open' && p.rho > 0) && !s.settings?.realistic) { // (realistic: no side-jet help)
      const vmax = Math.max(1, Math.min(VCMD, altitude(s) * 0.2)), amax = RCS_TRANS / m;
      const ex = moveX * vmax - s.vx, ez = moveZ * vmax - s.vz, want = Math.hypot(ex, ez) * 1.2;
      const acc = Math.min(amax, want), k = want > 1e-6 ? acc / want * 1.2 : 0;
      trans = { ax: ex * k, az: ez * k, use: acc / amax };
    }
  }
  const ra = controlAxis(s, 'a', 'w', 'holdA', 'sasI', cmdA, tA, s.torqueCom, I, dt);
  const rb = controlAxis(s, 'b', 'wb', 'holdB', 'sasIB', cmdB, tB, s.torqueComB, I, dt);
  const rcsUse = Math.min(1, Math.max(ra, rb) + (trans ? trans.use * 0.5 : 0));
  s.w += ((s.torqueCom + s._tauA!) / I) * dt;
  s.wb += ((s.torqueComB + s._tauB!) / I) * dt;
  s.a += s.w * dt;
  s.b += s.wb * dt;
  return { rcsUse, trans };
}
