// The line on the ground under the orbit and whether it runs over the base: groundTrack (for map and world) and
// trackMiss (the sideways burn that fixes it, used by the attitude mode Seite). Reads the state only.
import type { SimState, Vec3 } from '../types/index.ts';
import { inertial } from './frame.ts';

/** pts: direction d from the planet's centre and chart x / z (m); see groundTrack */
export interface GroundTrack { pts: { d: number[]; x: number; z: number }[]; side: 1 | -1; normal: number[] }
/** m, rad, s, m/s; see trackMiss */
export interface TrackMiss { miss: number; ahead: number; best: number; dvBest: number; dv: Vec3; dvMag: number }

/** orbit levels: the ground track, the great circle under the orbit plane, n points all the way round from the
 *  lander (planet-frame directions d, chart x / z), and which side of it the base lies (+1: the side the orbit
 *  normal points to, the navball's ▲) */
export function groundTrack(s: SimState, n = 256): GroundTrack | null {
  if (!s.planet.orbit || !s.planet.R) return null;
  const { r, v, U } = inertial(s), R = s.planet.R;
  const h = [r[1] * v[2] - r[2] * v[1], r[2] * v[0] - r[0] * v[2], r[0] * v[1] - r[1] * v[0]], hl = Math.hypot(...h);
  if (hl < 1e-6) return null;
  const hn = h.map((c) => c / hl), e2 = [hn[1] * U[2] - hn[2] * U[1], hn[2] * U[0] - hn[0] * U[2], hn[0] * U[1] - hn[1] * U[0]];
  const pts: GroundTrack['pts'] = [];
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * 2 * Math.PI, c = Math.cos(t), sn = Math.sin(t), d = [U[0] * c + e2[0] * sn, U[1] * c + e2[1] * sn, U[2] * c + e2[2] * sn];
    pts.push({ d, x: R * Math.atan2(d[0], d[1]), z: R * Math.asin(Math.max(-1, Math.min(1, d[2]))) });
  }
  return { pts, side: hn[1] >= 0 ? 1 : -1, normal: hn };
}

/** orbit levels: does the orbit pass over the base? miss = distance of the pad from the orbit plane (m, signed:
 *  + = the pad lies north, +z), dv = the sideways speed change (local east / up / north) that turns the plane
 *  through the pad here, ahead = angle along the orbit to the pad, best = seconds to the cheapest point to do it
 *  (a quarter orbit before the pad), dvBest = what it costs there. null if not an orbit level or no real orbit. */
export function trackMiss(s: SimState): TrackMiss | null {
  const p = s.planet;
  if (!p.orbit || !p.R || s.status !== 'flying') return null;
  const { r, v, U, E, N } = inertial(s), dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = (a: number[]) => { const l = Math.hypot(...a); return l > 1e-9 ? a.map((c) => c / l) : null; };
  const h = unit(cross(r, v)), vr = dot(v, U), vh = v.map((c, i) => c - vr * U[i]), vhl = Math.hypot(...vh);
  if (!h || vhl < 20) return null;
  const P = [0, 1, 0], sinMiss = dot(h, P);
  // pad projected into the orbit plane, and how far ahead along the orbit it lies
  const Pp = unit(P.map((c, i) => c - sinMiss * h[i]));
  let ahead = Pp ? Math.atan2(dot(cross(U, Pp), h), dot(U, Pp)) : 0;
  if (ahead < 0) ahead += 2 * Math.PI;
  // the plane through here and the pad: turn the horizontal velocity into it (same speed)
  let nt = unit(cross(U, P));
  let dv = [0, 0, 0];
  if (nt) {
    if (dot(nt, h) < 0) nt = nt.map((c) => -c);
    const tdir = cross(nt, U); // along the new track, in the sense of motion
    dv = vh.map((c, i) => vhl * tdir[i] - c);
  }
  const om = vhl / (p.R + s.y), miss = Math.asin(Math.max(-1, Math.min(1, sinMiss)));
  // cheapest a quarter orbit before the pad; with a deorbit point further out (thick air), just before that
  const at = Math.max(Math.PI / 2, p.deorbitAt ? (p.deorbitAt + 2500) / p.R : 0);
  let best = (ahead - at) / om;
  if (best < -8) best += (2 * Math.PI) / om;
  const tilt = Math.asin(Math.min(1, Math.abs(sinMiss) / Math.max(1e-6, Math.sin(Math.min(at, Math.PI - 1e-3)))));
  return { miss: -miss * p.R, ahead, best, dvBest: 2 * vhl * Math.sin(tilt / 2),
    dv: { x: dot(dv, E), y: dot(dv, U), z: dot(dv, N) }, dvMag: Math.hypot(...dv) };
}
