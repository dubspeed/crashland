// Meeting a module that is far away on the orbit: the burn that meets it after k laps (meetPlan) and the
// closest approach if nothing is burned (closestApproach). Changes only the _ca cache.
import { inertial } from '../orbit/frame.ts';
import type { Approach, SimState } from '../types/index.ts';

/** a meeting burn, fields explained at meetPlan; low = new low point, m */
export interface MeetPlan { k: number; n: number; dv: number; t: number; low: number; ok: boolean }

/** meeting plans: one burn here, along or against the flight direction, so that after k laps the lander is back
 *  at this point just when the module gets there (same orbit plane; a few hundred metres of height difference
 *  stay, Ziel's approach takes them out). Lowering the orbit makes it faster: braking catches up.
 *  Returns { k, n (the module's laps), dv (m/s, + = along the flight direction), t (s until the meeting), ok (low
 *  point clear of the ground / air) } or null. */
export function meetPlan(s: SimState, k: number): MeetPlan | null {
  const o = s.target;
  if (!o || o.docked || !s.planet.orbit) return null;
  const p = s.planet, R = p.R!, mu = p.g * R * R, L = inertial(s), T = inertial(s, o.x, o.y, o.z, o.vx, o.vy, o.vz);
  const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const h = cross(L.r, L.v), hl = Math.hypot(...h);
  const phi = Math.atan2(dot(cross(L.r, T.r), h) / hl, dot(L.r, T.r)); // module ahead (+) / behind (-), rad
  const rm = Math.hypot(...T.r), wm = Math.hypot(...T.v) / rm, r = Math.hypot(...L.r), v = Math.hypot(...L.v);
  // two ways to meet after k of our laps: catch up (the module does k laps: usually lower = faster) or let it
  // come round to us (it does k + 1: higher = slower, the low point stays here, always safe); the cheaper valid one
  const opt = (n: number): MeetPlan | null => {
    const t = (2 * Math.PI * n - phi) / wm, Tn = t / k;
    if (!(Tn > 0)) return null;
    const a = Math.cbrt(mu * (Tn / (2 * Math.PI)) ** 2), dv = Math.sqrt(Math.max(0, mu * (2 / r - 1 / a))) - v;
    const low = Math.min(r, 2 * a - r) - R; // the new low point (the burn point is the other end)
    return { k, n, dv, t, low, ok: low > p.alt * 0.6 && 2 * a - r - R < p.alt * 4 };
  };
  const c = [opt(k), opt(k + 1)].filter(Boolean) as MeetPlan[];
  return c.filter((o) => o.ok).sort((x, y) => Math.abs(x.dv) - Math.abs(y.dv))[0] ?? c[0] ?? null;
}
/** the closest approach to the module over the next laps if nothing is burned (both coast, no air): distance,
 *  time from now, and both positions then (planet frame) - the meeting markers. Cached for 0.5 s. */
export function closestApproach(s: SimState): Approach | null {
  const o = s.target;
  if (!o || o.docked || !s.planet.orbit) return null;
  if (s._ca && s.t - s._ca.t0 < 0.5) return s._ca.v;
  const p = s.planet, R = p.R!, mu = p.g * R * R, L = inertial(s), T = inertial(s, o.x, o.y, o.z, o.vx, o.vy, o.vz);
  const a: { r: number[]; v: number[]; ac: number[] }[] = [{ r: [...L.r], v: [...L.v], ac: [] }, { r: [...T.r], v: [...T.v], ac: [] }];
  const acc = (r: number[]) => { const l = Math.hypot(...r), k = -mu / (l * l * l); return r.map((c) => c * k); };
  const period = (2 * Math.PI * Math.hypot(...L.r)) / Math.hypot(...L.v);
  const dt = 2, n = Math.min(4000, Math.ceil((period * 3.2) / dt));
  let best = { d: Math.hypot(...a[0].r.map((c, i) => c - a[1].r[i])), t: 0, rl: [...a[0].r], rm: [...a[1].r] };
  for (const b of a) b.ac = acc(b.r);
  for (let i = 1; i <= n; i++) {
    for (const b of a) { // velocity Verlet: stable over a few laps
      b.v = b.v.map((c, j) => c + b.ac[j] * dt / 2); b.r = b.r.map((c, j) => c + b.v[j] * dt);
      b.ac = acc(b.r); b.v = b.v.map((c, j) => c + b.ac[j] * dt / 2);
    }
    if (Math.hypot(...a[0].r) < R) break; // it comes down first
    const d = Math.hypot(...a[0].r.map((c, j) => c - a[1].r[j]));
    if (d < best.d) best = { d, t: i * dt, rl: [...a[0].r], rm: [...a[1].r] };
  }
  s._ca = { t0: s.t, v: best };
  return best;
}
