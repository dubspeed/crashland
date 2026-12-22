// Cues for the descent from orbit: when to start the braking or deorbit burn (orbitGuide) and how far to
// throttle while the predicted touchdown nears the pad (fineHint). For HUD, autopilot and tests; thrust itself
// is applied in step/engine.ts. orbitGuide sets s.deorbited once the deorbit burn is done.
import { altitude } from '../geometry.ts';
import { massProps } from '../mass.ts';
import type { SimState } from '../types/index.ts';
import { padAhead } from './info.ts';

/** vh: horizontal speed m/s; dist: braking distance m; brakeIn: s until the burn; deorbit: a short deorbit burn */
export interface OrbitGuide { vh: number; dist: number; brakeIn: number; deorbit?: boolean }

/** orbit level: when to start the braking burn so the lander stops (horizontally) about over the pad.
 *  Returns null once the orbital speed is mostly gone. */
export function orbitGuide(s: SimState): OrbitGuide | null {
  if (!s.planet.orbit) return null;
  const vh = Math.hypot(s.vx, s.vz);
  if (vh < 15) return null;
  const { m } = massProps(s);
  const acc = (s.spec.fMax * Math.max(s.limit, 0.05)) / m;
  const k = s.planet.R! / (s.planet.R! + s.y);
  const dist = ((vh * vh) / (2 * acc)) * k;
  const along = padAhead(s); // pad distance ahead along the track
  if (s.planet.deorbitAt) {
    // thick air: a short deorbit burn at a fixed distance, then the cross guides; done once the burn
    // has put the touchdown point on the track (the air does the braking from there)
    if (s.deorbited || (s.pred && Math.hypot(s.pred.x, s.pred.z) < 3000)) { s.deorbited = true; return null; }
    return { vh, dist: 0, brakeIn: (along - s.planet.deorbitAt) / (vh * k), deorbit: true };
  }
  return { vh, dist, brakeIn: (along - dist) / (vh * k) + 1 - (s.planet.cueLead ?? 0) }; // a little early: early is forgiving, late overshoots
}

/** deorbit fine control as a hint (thick-air orbit levels, while high): as the cross nears the pad, the thrust
 *  limit that keeps it from overshooting (the same law the optional automatic fine control applies) */
export function fineHint(s: SimState): { d: number; limit: number } | null {
  const p = s.planet;
  if (!p.deorbitAt || !s.pred || altitude(s) <= 4000 || Math.hypot(s.vx, s.vz) < 80) return null;
  const d = Math.hypot(s.pred.x, s.pred.z);
  if (d >= 3000) return null;
  return { d, limit: Math.max(0.05, Math.round((s.limit0 ?? p.limit0 ?? 0.5) * Math.max(0.06, d / 3000) * 100) / 100) };
}
