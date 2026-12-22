// maneuver: which speed change the computer steers for in the modes Seite (orbit plane over the base) and Ziel
// (to the module). step/engine.ts doses the thrust with it, attitude/mode-targets.ts points the nose.
import { SIDE_DONE } from '../constants.ts';
import { trackMiss } from '../orbit/ground-track.ts';
import type { SimState, Vec3 } from '../types/index.ts';
import { meetPlan } from './meeting.ts';
import { targetRel } from './target.ts';

/** dv: speed change, local frame, m/s; mag: its amount; done: small enough to stop; plan: the meeting plan's burn */
export interface Maneuver { dv: Vec3; mag: number; done: number; plan?: boolean }

/** Seite / Ziel: the speed change the computer steers for (local east / up / north), or null */
export function maneuver(s: SimState): Maneuver | null {
  if (s.settings?.realistic) return null; // realistic: nothing doses the thrust
  if (s.sas === 'side') { const tm = trackMiss(s); return tm ? { dv: tm.dv, mag: tm.dvMag, done: SIDE_DONE } : null; }
  if (s.sas === 'target') {
    const tr = targetRel(s);
    if (!tr || tr.near) return null;
    if (tr.far) { // far: the chosen meeting plan's burn, along / against the flight direction
      if (!s.plan || s.plan.done) return null;
      const mp = meetPlan(s, s.plan.k), v = Math.hypot(s.vx, s.vy, s.vz) || 1;
      if (!mp) return null;
      return { dv: { x: (s.vx / v) * mp.dv, y: (s.vy / v) * mp.dv, z: (s.vz / v) * mp.dv }, mag: Math.abs(mp.dv), done: 0.1, plan: true };
    }
    return { dv: tr.dv, mag: tr.dvMag, done: 0.15 };
  }
  return null;
}
