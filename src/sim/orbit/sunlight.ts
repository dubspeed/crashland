// Day and night on the orbit levels: the sun's direction, light at a point, the sun as seen from the lander,
// when the next night begins. Solar power uses it in step/power.ts. Changes only the _si cache.
import type { ShadowInfo, SimState, Vec3 } from '../types/index.ts';
import { inertial } from './frame.ts';

// orbit levels: the sun's direction in the planet's frame (pad at +y, track along +x): the pad in morning light
// (~53° high), the approach lit, the far side of the orbit in the night
export const SUN = (() => { const v = [-0.45, 0.75, 0.35], l = Math.hypot(...v); return v.map((c) => c / l); })();
/** orbit levels: daylight at a point (1 = sun, 0 = in the planet's shadow; a soft edge), from the cylinder of
 *  shadow behind the planet. Default: the lander now. */
export function daylight(s: SimState, x = s.x, y = s.y, z = s.z): number {
  if (!s.planet.orbit || !s.planet.R) return 1;
  const { r } = inertial(s, x, y, z), d = r[0] * SUN[0] + r[1] * SUN[1] + r[2] * SUN[2];
  if (d >= 0) return 1;
  const perp = Math.hypot(r[0] - d * SUN[0], r[1] - d * SUN[1], r[2] - d * SUN[2]), R = s.planet.R;
  const t = Math.min(1, Math.max(0, (perp - R * 0.985) / (R * 0.03)));
  return t * t * (3 - 2 * t);
}
/** the sun in the lander's local frame (east, up, north) */
export function sunLocal(s: SimState): Vec3 | null {
  if (!s.planet.orbit || !s.planet.R) return null;
  const { E, U, N } = inertial(s), dot = (a: number[]) => a[0] * SUN[0] + a[1] * SUN[1] + a[2] * SUN[2];
  return { x: dot(E), y: dot(U), z: dot(N) };
}
/** orbit levels: night ahead? on the current orbit (circular at this height and angular rate): in = in the
 *  shadow now, change = seconds until that changes, night = how long the next / current night lasts */
export function shadowInfo(s: SimState): ShadowInfo | null {
  if (!s.planet.orbit || !s.planet.R || s.status !== 'flying') return null;
  if (s._si && s._si.n === s.stepN) return s._si.v; // asked several times per frame (HUD, time warp)
  const v = shadowCalc(s);
  s._si = { n: s.stepN, v };
  return v;
}
function shadowCalc(s: SimState): ShadowInfo | null {
  const { r, v, U } = inertial(s), rl = Math.hypot(...r);
  const vr = v[0] * U[0] + v[1] * U[1] + v[2] * U[2], vh = v.map((c, i) => c - vr * U[i]), vhl = Math.hypot(...vh);
  if (vhl < 20) return null;
  const T = vh.map((c) => c / vhl), om = vhl / rl, R = s.planet.R!;
  const lit = (th: number) => { const p = U.map((c, i) => (c * Math.cos(th) + T[i] * Math.sin(th)) * rl), d = p[0] * SUN[0] + p[1] * SUN[1] + p[2] * SUN[2];
    return d >= 0 || Math.hypot(p[0] - d * SUN[0], p[1] - d * SUN[1], p[2] - d * SUN[2]) > R; };
  const now = lit(0), st = (2 * Math.PI) / 360;
  let i = 1; while (i < 360 && lit(i * st) === now) i++;
  if (i >= 360) return { in: !now, change: Infinity, night: now ? 0 : Infinity };
  let j = i + 1; while (j < i + 360 && lit(j * st) === lit(i * st)) j++;
  return { in: !now, change: (i * st) / om, night: ((now ? j - i : i) * st) / om };
}
