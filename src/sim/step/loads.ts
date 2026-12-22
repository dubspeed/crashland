// Step phase 5: the g-load. Crew members build up stress and faint above their limit, cargo gets damaged.
// Sets gNow, maxG, gStress, gOverTime, the crew's stress, cargoOver / cargoDamaged.
import { G0 } from '../constants.ts';
import { G_LIMIT, WAKE } from '../crew.ts';
import type { SimState, Vec3 } from '../types/index.ts';
import type { AirFlow } from './aero.ts';

/** F: thrust in N along u, m: mass in kg */
export function loadCrewAndCargo(s: SimState, F: number, m: number, u: Vec3, air: AirFlow, dt: number): void {
  const { dx, dy, dz } = air;
  // felt load = all non-gravitational acceleration (engine + air)
  s.gNow = Math.hypot(F * u.x + dx, F * u.y + dy, F * u.z + dz) / m / G0;
  s.maxG = Math.max(s.maxG, s.gNow);
  for (const c of s.crew) {
    if (s.gNow > c.limit) c.stress += (s.gNow - c.limit) * 0.35 * dt;
    else c.stress = Math.max(0, c.stress - (s.gNow < 1.2 ? 0.15 : 0.06) * dt);
    if (!c.out && c.stress >= 1) { c.out = true; c.fainted++; c.stress = 1; }
    else if (c.out && c.stress < WAKE) c.out = false;
  }
  if (s.gNow > G_LIMIT) s.gOverTime += dt;
  s.gStress = s.crew[0]?.stress ?? 0;
  // cargo: too much g for longer than 0.3 s damages it
  if (s.spec.payload && !s.cargoDamaged) {
    s.cargoOver = s.gNow > s.spec.payload.g ? s.cargoOver + dt : 0;
    if (s.cargoOver > 0.3) { s.cargoDamaged = 'G-Last'; s.events.push({ type: 'cargo', t: s.t }); }
  }
}
