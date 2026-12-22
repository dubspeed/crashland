// The parachute as the pilot sees it: open or cut it, is it safe to open, brake first and how hard.
// Its forces are computed in step/aero.ts, its sizes are in parts/variants.ts, its limits in constants.ts.
import { BODY_CDA, CHUTE_QMAX, CHUTE_SAFE, G0 } from './constants.ts';
import { altitude } from './geometry.ts';
import { massProps } from './mass.ts';
import { gLimitOf, hasPart } from './ship-parts.ts';
import type { Planet, SimState } from './types/index.ts';

/** highest altitude at which the HUD suggests the chute (higher on the orbit levels' compressed air) */
export const CHUTE_MAX_ALT = (p: Planet): number => (p.orbit && p.rho > 0.5 ? 2500 : 1200);
/** P key / button: deploy the stowed chute, or cut an open one. Returns what happened. */
export function toggleChute(s: SimState): 'open' | 'useless' | 'cut' | null {
  if (s.status !== 'flying') return null;
  if (s.chute === 'stowed' && hasPart(s, 'chute')) {
    s.chute = 'open'; s.chuteT = 0;
    return s.planet.rho > 0 ? 'open' : 'useless';
  }
  if (s.chute === 'open') { s.chute = 'cut'; return 'cut'; }
  return null;
}

/** thick-air orbit levels where the canopy is never safe at terminal speed: brake with the engine first */
export function brakeForChute(s: SimState): boolean {
  const p = s.planet;
  if (!(p.orbit && p.rho > 0.5) || s.chute !== 'stowed' || !hasPart(s, 'chute')) return false;
  const { m } = massProps(s);
  return (m * p.g) / BODY_CDA > CHUTE_QMAX * CHUTE_SAFE && altitude(s) < CHUTE_MAX_ALT(p) && s.vy < -10 && !chuteSafe(s);
}
/** hint for that braking burn: the thrust limit (0..1) that keeps the felt load (engine + air) just below
 *  the most sensitive crew member's limit. Near 0 means the air alone already brakes that hard. */
export function chuteBrakeLimit(s: SimState): number {
  const { m } = massProps(s);
  const gMax = gLimitOf(s) * 0.95 * G0;
  const fromAir = s.drag / m;
  return Math.max(0, Math.min(1, ((gMax - fromAir) * m) / s.spec.fMax));
}
/** safe to open the chute now: pressure low enough and not about to rise past the limit */
export function chuteSafe(s: SimState): boolean {
  return s.q + Math.max(0, s.qRate ?? 0) * 3 <= CHUTE_QMAX * CHUTE_SAFE; // and still below the limit in 3 s
}
