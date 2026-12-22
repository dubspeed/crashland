// The attitude controller of one tilt axis: turns pilot input or a target angle into jet torque.
// Writes s._tauA / s._tauB and the hold angle and integral of that axis; step/attitude.ts applies the torque.
import { MAX_RATE, RCS_TORQUE } from '../constants.ts';
import type { SimState } from '../types/index.ts';

/** Attitude control for one tilt axis. cmd = pilot input (-1..1, + turns the angle up), target = angle for
 *  'retro'/'up'. Stores the jet torque in s._tau{A|B} and returns how hard the jets work (0..1).
 *  ang, rate, holdKey, integKey: the state fields of the axis; comTorque: N·m from the engine; I: kg·m² */
export function controlAxis(s: SimState, ang: 'a' | 'b', rate: 'w' | 'wb', holdKey: 'holdA' | 'holdB', integKey: 'sasI' | 'sasIB',
  cmd: number, target: number, comTorque: number, I: number, dt: number): number {
  const tauKey = ang === 'a' ? '_tauA' : '_tauB';
  const clamp = (t: number) => Math.max(-RCS_TORQUE, Math.min(RCS_TORQUE, t));
  s[tauKey] = 0;
  if (s.blackout) return 0;
  const A = s[ang], W = s[rate];
  if (cmd && s.sas && s.computerOK) {
    // rate command (Apollo LM style): the pad sets a turn rate, the computer fires the jets to match it
    s[tauKey] = clamp((cmd * MAX_RATE - W) * 6 * I - comTorque);
    s[holdKey] = null; s[integKey] = 0;
  } else if (cmd) {
    s[tauKey] = cmd * RCS_TORQUE; // jets fire directly
    s[holdKey] = null; s[integKey] = 0;
    return Math.abs(cmd);
  } else if (s.sas === 'hold' && s.computerOK) {
    // attitude hold: first stop the rotation, then keep that angle (integral cancels steady wind torque)
    if (s[holdKey] === null && Math.abs(W) < 0.02) { s[holdKey] = A; s[integKey] = 0; }
    if (s[holdKey] !== null && Math.abs(A - s[holdKey]) < 0.1) s[integKey] = Math.max(-0.5, Math.min(0.5, s[integKey] + (A - s[holdKey]) * dt));
    s[tauKey] = clamp((s[holdKey] === null ? -3.0 * W : -(2.2 * (A - s[holdKey]) + 2.6 * W + 1.2 * s[integKey])) * I - comTorque);
  } else if (s.sas && s.computerOK) {
    // 'up' holds vertical, 'retro' leans against the drift; integrate only near the target (no windup)
    if (Math.abs(A - target) < 0.1) s[integKey] = Math.max(-0.5, Math.min(0.5, s[integKey] + (A - target) * dt));
    else s[integKey] *= 1 - Math.min(1, 1.5 * dt); // far from the target: let an old integral fade (no windup that cancels the correction)
    // big turns (Senkrecht from lying flat, Retro after an overshot burn) at a steady rate instead of a whip:
    // the error is capped, so the turn rate stays near 0.3 rad/s and the lander does not swing past
    const err = Math.max(-0.35, Math.min(0.35, A - target));
    s[tauKey] = clamp(-(2.2 * err + 2.6 * W + 1.2 * s[integKey]) * I - comTorque);
  }
  return Math.abs(s[tauKey]) / RCS_TORQUE;
}
