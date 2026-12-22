// Figures about the current orbit for HUD, map and computer: Kepler elements (orbitInfo), aerobraking phase
// (aeroState), distance to the pad along the track (padAhead), start orbits that miss the base (missOrbit).
// Reads the state only.
import type { OrbitOverride, Planet, SimState } from '../types/index.ts';
import { orbitSpeed } from './frame.ts';

/** heights in m above the surface, times in s, angles in rad; explained at orbitInfo */
export interface OrbitInfo {
  R: number;
  mu: number;
  e: number;
  p: number;
  nu: number;
  dir: 1 | -1;
  theta: number;
  omega: number;
  /** m/s */
  speed: number;
  /** no closed orbit: a, tPe, tAp missing, ap and period Infinity */
  escape: boolean;
  pe: number;
  ap: number;
  period: number;
  a?: number;
  tPe?: number;
  tAp?: number;
}
/** aerobraking phase and the heights it is judged by (m), see aeroState */
export interface AeroState { phase: 'high' | 'braking'; ap: number; pe: number; target: number; land: number; top: number }

/** Keplerian orbit from the current state (vacuum, point mass; planar: arc x and height y). Angles are
 *  measured on the planet from the pad (theta = x / R), positive in the direction of +x.
 *  Returns heights above the mean surface for apoapsis/periapsis, times to them, period, and the
 *  geometry for drawing the ellipse (p, e, omega = theta of periapsis, dir = +1/-1 sense of motion). */
export function orbitInfo(s: SimState): OrbitInfo | null {
  const p = s.planet;
  if (!p.R) return null;
  const R = p.R, mu = p.g * R * R, r = R + s.y;
  const vt = Math.sign(s.vx || 1) * Math.hypot(s.vx, s.vz || 0), vr = s.vy, v2 = vt * vt + vr * vr; // (an inclined orbit: the whole horizontal speed)
  const h = r * vt, H = Math.abs(h) || 1e-9;
  const energy = v2 / 2 - mu / r;
  const e = Math.sqrt(Math.max(0, 1 + (2 * energy * H * H) / (mu * mu)));
  const pp = (H * H) / mu;
  const nu = Math.atan2((H * vr) / mu, pp / r - 1); // true anomaly now
  const dir = h >= 0 ? 1 : -1, theta = s.x / R;
  const out = { R, mu, e, p: pp, nu, dir, theta, omega: theta - dir * nu, speed: Math.sqrt(v2), escape: e >= 1 } as OrbitInfo;
  out.pe = pp / (1 + e) - R;
  if (e < 1) {
    const a = pp / (1 - e * e), n = Math.sqrt(mu / (a * a * a));
    out.a = a; out.ap = a * (1 + e) - R; out.period = (2 * Math.PI) / n;
    const E = 2 * Math.atan(Math.sqrt((1 - e) / (1 + e)) * Math.tan(nu / 2));
    const M = E - e * Math.sin(E), TAU = 2 * Math.PI;
    out.tPe = (((TAU - M) % TAU) + TAU) % TAU / n;
    out.tAp = (((Math.PI - M) % TAU) + TAU) % TAU / n;
  } else { out.ap = Infinity; out.period = Infinity; }
  return out;
}

/** orbit levels: how far the pad lies ahead along the track (0 .. one circumference: a pad just passed is a
 *  whole lap away); other levels: the plain distance along the flight direction */
export function padAhead(s: SimState): number {
  const vh = Math.hypot(s.vx, s.vz) || 1, along = -(s.x * s.vx + s.z * s.vz) / vh;
  if (!s.planet.orbit || !s.planet.R) return along;
  const C = 2 * Math.PI * s.planet.R;
  return ((along % C) + C) % C;
}
/** aerobraking (planets with air, planet.aero): 'high' = the orbit is too high to land from, its low point
 *  stays above the air; 'braking' = the low point dips into the air, each pass takes speed off; null = low
 *  enough to land from (or no air). pe: the low point that brakes in a few passes, land: the high point to
 *  land from, top: where the air starts to brake noticeably. */
export function aeroState(s: SimState): AeroState | null {
  const A = s.planet.aero;
  if (!A || !s.planet.orbit || s.status !== 'flying') return null;
  const o = orbitInfo(s);
  if (!o || o.escape || o.ap <= A.land) return null;
  return { phase: o.pe <= A.top ? 'braking' : 'high', ap: o.ap, pe: o.pe, target: A.pe, land: A.land, top: A.top };
}
/** an orbit that misses the base (base and rescue missions): the sideways miss that costs about `dv` m/s to
 *  fix at the cheapest point, and a start far enough back that this point (a quarter orbit before the pad)
 *  is still ahead. sign: +1 / -1 (north / south). Returned as an orbit override (settings.orbit). */
export function missOrbit(planet: Planet, sign = 1, dv = 18): OrbitOverride & { miss: number; downrange: number } {
  const v = orbitSpeed(planet, planet.alt), miss = Math.round(((dv / v) * planet.R!) / 10) * 10;
  return { miss: sign * miss, downrange: Math.round(Math.max(planet.R! * Math.PI * 0.62, (planet.deorbitAt ?? 0) + 6000)) };
}
