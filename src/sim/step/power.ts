// Step phase 6: electric power. Consumers (computer, crew, jets, engine pumps) against solar panels and engine
// generator; folds the panels. Sets battery, panelFold, daylight, sunFace, solarNow, powerIn / Gen / Use.
import { density } from '../atmosphere.ts';
import { BAT_CAP } from '../constants.ts';
import { upVector } from '../geometry.ts';
import { daylight, sunLocal } from '../orbit/sunlight.ts';
import { hasPart } from '../ship-parts.ts';
import type { SimState } from '../types/index.ts';

/** thr: thrust 0..1, rcsUse: how hard the attitude jets work 0..1; all rates in %/s of the standard battery */
export function runPower(s: SimState, thr: number, rcsUse: number, dt: number): void {
  const p = s.planet;
  // base load: computer, radio, sensors, and life support with a crew (the uncrewed cargo core needs less)
  const use = (s.spec.payload ? 0.12 : 0.2) + (s.sas ? 0.1 : 0) + 1.4 * rcsUse + 1.1 * (s.rcsTrans ?? 0) + 1.2 * thr;
  const gen = (s.spec.engineGen ?? 0) * thr; // alternator on the turbopump (strong engines)
  s.panelFold = Math.max(0, Math.min(1, s.panelFold + (s.panels === 'in' ? dt : -dt) / 1.2));
  const panels = (hasPart(s, 'solarL') ? 1 : 0) + (hasPart(s, 'solarR') ? 1 : 0);
  // orbit levels: above the air the sun shines fully; it dims to the planet's ground value with the air below
  let sun = p.orbit && p.rho > 0 ? p.solar + (1 - p.solar) * (1 - Math.min(1, density(s) / p.rho)) : p.solar;
  if (p.orbit) {
    // orbit levels: none in the planet's shadow; the panels face where the nose points (some light either way)
    s.daylight = daylight(s);
    const sl = sunLocal(s)!, un = upVector(s), face = Math.max(0, un.x * sl.x + un.y * sl.y + un.z * sl.z);
    s.sunFace = face;
    sun *= s.daylight * (0.3 + 0.7 * face);
  }
  s.solarNow = sun;
  const gain = 1.6 * sun * (panels / 2) * (1 - s.panelFold) * (s.spec.solarK ?? 1);
  s.battery = Math.max(0, Math.min(BAT_CAP, s.battery + ((gain + gen - use) / s.spec.batK) * dt)); // big pack: slower %
  s.powerIn = gain / s.spec.batK; s.powerGen = gen / s.spec.batK; s.powerUse = use / s.spec.batK; // %/s, for the HUD
}
