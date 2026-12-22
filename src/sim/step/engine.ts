// Step phase 1: the engine. Decides the thrust of this step (pilot, power, modes Seite / Ziel, fine control)
// and burns the fuel. Sets s.throttle, s.fuelL / R, s.fineBurn, s.plan.
import { G0 } from '../constants.ts';
import { altitude, upVector } from '../geometry.ts';
import { fuel, massProps } from '../mass.ts';
import { dockApproach, type JetCommand } from '../rendezvous/docking.ts';
import { maneuver } from '../rendezvous/maneuver.ts';
import { targetRel } from '../rendezvous/target.ts';
import type { Input, SimState } from '../types/index.ts';

/** returns the thrust thr (0..1) and, close to a module, the side-jet command of the computer (autoDock) */
export function runEngine(s: SimState, input: Input, dt: number): { thr: number; autoDock: JetCommand | null } {
  const p = s.planet;
  let thr = input.thrust && !s.blackout ? s.limit : 0;
  if (!s.powered) thr = Math.min(thr, 0.6); // pumps off -> pressure-fed only
  // Seite / Ziel: the computer doses the thrust: only once the nose points along the speed change, and only
  // as much as is still missing (so holding the thrust button cannot overshoot)
  // Seite / Ziel without the board computer: nothing doses the engine, so it does not fire blindly
  if (p.orbit && (s.sas === 'target' || s.sas === 'side') && !s.computerOK) thr = 0;
  // Ziel close to the module: the main engine stays off; holding the thrust lets the computer fly the last
  // metres with the RCS jets (line the rings up, creep in); manual RCS (input.tx/ty/tz) works too
  let autoDock: JetCommand | null = null;
  if (p.orbit && s.sas === 'target' && s.computerOK) {
    const tr = targetRel(s);
    if (tr?.near) { if (thr > 0) autoDock = dockApproach(tr); thr = 0; }
    else if (tr?.far && !maneuver(s)) thr = 0; // far, no plan burn to fly: nothing to do (no blind thrust)
  }
  const mv = thr > 0 && s.computerOK && p.orbit ? maneuver(s) : null;
  if (mv) {
    const u0 = upVector(s), al = mv.mag > 1e-6 ? (u0.x * mv.dv.x + u0.y * mv.dv.y + u0.z * mv.dv.z) / mv.mag : 0;
    thr = mv.mag <= mv.done || al < 0.97 ? 0 : Math.min(thr, (mv.mag * massProps(s).m) / (s.spec.fMax * 0.6));
    if (mv.plan && mv.mag <= mv.done && !s.plan!.done) { s.plan!.done = true; s.plan!.at = s.t; s.events.push({ type: 'planDone', t: s.t }); }
  }
  if (fuel(s) <= 0) thr = 0;
  // deorbit fine control (thick-air orbit levels): high up, the computer throttles down as the predicted
  // touchdown nears the pad; 1 m/s there moves the landing point by a few hundred metres
  s.fineBurn = false;
  if (p.deorbitAt && thr > 0 && s.pred && altitude(s) > 4000 && s.computerOK && s.settings?.autoFine && !s.settings?.realistic) { // (realistic: no automatic thrust)
    const d = Math.hypot(s.pred.x, s.pred.z);
    if (d < 3000) { thr *= Math.max(0.06, d / 3000); s.fineBurn = true; }
  }
  const mdot = (thr * s.spec.fMax) / (s.spec.isp * G0);
  // both tanks feed the engine evenly; if one runs dry the other takes over
  const need = mdot * dt;
  const takeL = Math.min(s.fuelL, need / 2 + Math.max(0, need / 2 - s.fuelR));
  const takeR = Math.min(s.fuelR, need - takeL);
  s.fuelL = Math.max(0, s.fuelL - takeL);
  s.fuelR = Math.max(0, s.fuelR - takeR);
  s.throttle = thr;
  return { thr, autoDock };
}
