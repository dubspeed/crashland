// Step phase 7: aerodynamic heating. Hot parts glow, overheated parts blow off (destroy).
// Sets heatFlux, peakFlux, heatShield and the temperature of every part.
import { density } from '../atmosphere.ts';
import { HEAT_COOL, HEAT_K, T_AMB } from '../constants.ts';
import { upVector } from '../geometry.ts';
import { exposure } from '../heat.ts';
import { destroy, hasPart } from '../ship-parts.ts';
import type { SimState } from '../types/index.ts';
import type { AirFlow } from './aero.ts';

/** air: the airflow of this step (wind and speed through the air) */
export function heatParts(s: SimState, air: AirFlow, dt: number): void {
  const p = s.planet, { wind, v } = air;
  const flux = Math.sqrt(density(s)) * (v / 100) ** 3 * HEAT_K * (p.heatK ?? 1);
  s.heatFlux = flux;
  s.peakFlux = Math.max(s.peakFlux, flux);
  const sa = Math.sin(s.a), sb = Math.sin(s.b); // tilt exposes one side more
  // orbit levels: engine first into the airflow works as a heat shield for the rest of the lander
  // (1 = engine leading, 0 = sideways or worse); sideways flight exposes everything more
  let shield = 0;
  if (p.orbit) {
    const ux = upVector(s), vr = Math.hypot(s.vx - wind.x, s.vy, s.vz - wind.z) || 1;
    shield = Math.max(0, -((s.vx - wind.x) * ux.x + s.vy * ux.y + (s.vz - wind.z) * ux.z) / vr);
  }
  s.heatShield = shield;
  // heat shield (if built): protects everything above it while the engine end leads into the airflow
  let facing = 0;
  if (hasPart(s, 'shield')) {
    const ux = upVector(s), vr = Math.hypot(s.vx - wind.x, s.vy, s.vz - wind.z) || 1;
    facing = Math.max(0, -((s.vx - wind.x) * ux.x + s.vy * ux.y + (s.vz - wind.z) * ux.z) / vr);
    facing *= s.spec.comps.find((c) => c.id === 'shield')!.prot ?? 1; // the light shield protects less
  }
  for (const c of s.spec.comps) {
    if (s.lost[c.id] || s.dropped[c.id] || !c.heat) continue;
    const exp = exposure(s, c, shield, facing, sa, sb);
    // heat[2] = heat capacity: big, thin parts like the solar wings warm up over a few seconds
    s.temp[c.id] += ((flux * exp - HEAT_COOL * (s.temp[c.id] - T_AMB)) / (c.heat[2] ?? 1)) * dt;
    if (s.temp[c.id] > c.heat[1]) destroy(s, c.id);
  }
}
