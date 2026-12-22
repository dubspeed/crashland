// The computer's braking figures for a vertical descent: stopping distance, burn point, time until it.
// Reads the state only. For HUD, autopilot and tests.
import { density } from './atmosphere.ts';
import { BODY_CDA } from './constants.ts';
import { altitude, upVector } from './geometry.ts';
import { massProps } from './mass.ts';
import type { SimState } from './types/index.ts';

/** Bordcomputer: stopping distance (m) burning at the current throttle limit, including air drag
 *  and the parachute as it is right now. Infinity if the engine cannot stop the descent. */
export function stoppingDistance(s: SimState): number {
  if (s.vy >= 0) return 0;
  const { m } = massProps(s);
  const maxFrac = s.powered ? 1 : 0.6;
  // orbit levels: you fly lying on the side for a long time; assume you turn (nearly) upright for the burn
  const uy = s.planet.orbit ? Math.max(0.85, upVector(s).y) : upVector(s).y;
  const aThr = ((s.spec.fMax * Math.min(s.limit, maxFrac)) / m) * uy;
  if (aThr <= s.planet.g) return Infinity;
  const rho = density(s);
  const chuteK = s.chute === 'open' && s.planet.rho > 0 ? s.chuteInflate : 0;
  let v = -s.vy, d = 0;
  const h = 0.02;
  for (let i = 0; i < 20000 && v > 0; i++) {
    const q = 0.5 * rho * v * v;
    const drag = q * BODY_CDA + Math.min(q * s.spec.chuteCda * chuteK, s.spec.chuteFmax * (chuteK > 0 ? 1 : 0));
    v -= (aThr + drag / m - s.planet.g) * h;
    d += Math.max(0, v) * h;
  }
  return d;
}

/** Bordcomputer burn point: stopping distance plus a reaction reserve (≈ 1 s of descent + 15 %). */
export function burnAltitude(s: SimState): number {
  const d = stoppingDistance(s);
  return isFinite(d) ? d * 1.15 + Math.max(0, -s.vy) * 0.8 + 2 : d;
}

/** Seconds of free fall (with drag) until the burn point is reached. */
export function timeToBurn(s: SimState): number {
  const { m } = massProps(s);
  const rho = density(s);
  const chuteK = s.chute === 'open' && s.planet.rho > 0 ? s.chuteInflate : 0;
  let v = -s.vy, alt = altitude(s), t = 0;
  const h = 0.1;
  const probe = { ...s };
  for (let i = 0; i < 600; i++) {
    probe.vy = -v; probe.y = s.y - (altitude(s) - alt);
    if (alt <= burnAltitude(probe)) return t;
    const q = 0.5 * rho * v * v;
    const drag = q * BODY_CDA + Math.min(q * s.spec.chuteCda * chuteK, chuteK > 0 ? s.spec.chuteFmax : 0);
    v += (s.planet.g - drag / m) * h;
    alt -= v * h; t += h;
  }
  return t;
}
