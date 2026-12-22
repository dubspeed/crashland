// Objects in orbit (station, module): creating them next to the lander, coasting along, and where they are as
// seen from the lander (targetRel, the basis of the mode Ziel, docking and the HUD).
// Docking itself: rendezvous/docking.ts; meeting over several laps: rendezvous/meeting.ts.
import { upVector } from '../geometry.ts';
import { curvature, inertial, orbitSpeed } from '../orbit/frame.ts';
import type { OrbitTarget, Planet, SimState, TargetSetting, Vec3 } from '../types/index.ts';

/** the target seen from the lander, local frame (east / up / north), m and m/s */
export interface TargetRel {
  /** vector to it, distance, unit vector */
  rel: Vec3;
  d: number;
  u: Vec3;
  /** speed relative to it, its amount, its part towards the target */
  vrel: Vec3;
  speed: number;
  closing: number;
  /** speed change that brings the lander to it */
  dv: Vec3;
  dvMag: number;
  /** our port to its port; distance; along / beside our nose axis */
  port: Vec3;
  portDist: number;
  along: number;
  off: Vec3;
  offDist: number;
  /** degrees between the nose and the direction to the target */
  aim: number;
  /** closer than NEAR / further than FAR */
  near: boolean;
  far: boolean;
}

/** kinds of objects: dock = can be docked with, mass kg, size m */
export const ORBIT_OBJECTS: Record<OrbitTarget['type'], { name: string; dock: boolean; mass?: number; size: number }> = {
  station: { name: 'Station', dock: false, size: 14 },
  module: { name: 'Versorgungsmodul', dock: true, mass: 400, size: 3 },
};
// docking: the lander's port sits on top of the capsule (PORT_Y above the feet, along the nose), the module's
// port faces the lander; they latch when the ports are close, slow and the nose points at the module
export const PORT_Y = 6.4, DOCK_DIST = 1.2, DOCK_SPEED = 0.5, DOCK_ANGLE = 20, NEAR = 120; // m, m/s, °, m (Ziel holds the nose on the module)
// beyond FAR the module is on another part of the orbit: Ziel flies the chosen meeting plan, not straight at it
export const FAR = 1500;
/** a free-flying object `ahead` m along the lander's track, `up` m higher, on its own circular orbit */
export function makeTarget(s: SimState, t: TargetSetting): OrbitTarget {
  const p = s.planet, R = p.R!, hv = Math.hypot(s.vx, s.vz) || 1, ex = s.vx / hv, ez = s.vz / hv, k = R / (R + s.y);
  const v = orbitSpeed(p, s.y + (t.up ?? 0));
  const o = ORBIT_OBJECTS[t.type];
  // ahead: metres along the orbit; phase: the angle along it (rad, + = ahead)
  const ahead = t.phase !== undefined ? t.phase * (R + s.y) : t.ahead ?? 0;
  const out: OrbitTarget = { type: t.type, name: t.name ?? o.name, dock: o.dock, mass: o.mass ?? 0, size: o.size,
    x: s.x + ex * ahead * k, z: s.z + ez * ahead * k, y: s.y + (t.up ?? 0), vx: ex * v, vy: 0, vz: ez * v };
  if (Math.abs(out.x) > Math.PI * R) out.x -= Math.sign(out.x) * 2 * Math.PI * R;
  return out;
}
/** the object coasts (no air: it stays above it) with the same equations as the lander */
export function coast(p: Planet, o: OrbitTarget, dt: number): void {
  const cv = curvature(p, o.y, o.vx, o.vy, o.vz, o.z)!, R = p.R!;
  o.vx += cv.ax * dt; o.vy -= cv.gy * dt; o.vz += cv.az * dt;
  o.x += o.vx * cv.kx * dt; o.y += o.vy * dt; o.z += o.vz * cv.k * dt;
  if (Math.abs(o.x) > Math.PI * R) o.x -= Math.sign(o.x) * 2 * Math.PI * R;
}
/** the target seen from the lander (local east / up / north): rel = where it is, d = distance, vrel = how fast
 *  the lander moves relative to it, closing = speed toward it, dv = the speed change that brings the lander
 *  to it (approach speed falls with the distance), dvMag */
export function targetRel(s: SimState): TargetRel | null {
  const o = s.target;
  if (!o || o.docked || !s.planet.orbit) return null;
  const L = inertial(s), T = inertial(s, o.x, o.y, o.z, o.vx, o.vy, o.vz);
  const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const dr = T.r.map((c, i) => c - L.r[i]), d = Math.hypot(...dr);
  // relative speed in the frame that turns with the orbit (two objects on one orbit are at rest there)
  const rl2 = dot(L.r, L.r), om = [(L.r[1] * L.v[2] - L.r[2] * L.v[1]) / rl2, (L.r[2] * L.v[0] - L.r[0] * L.v[2]) / rl2, (L.r[0] * L.v[1] - L.r[1] * L.v[0]) / rl2];
  const wx = [om[1] * dr[2] - om[2] * dr[1], om[2] * dr[0] - om[0] * dr[2], om[0] * dr[1] - om[1] * dr[0]];
  const dvv = L.v.map((c, i) => c - T.v[i] + wx[i]);
  const loc = (a: number[]): Vec3 => ({ x: dot(a, L.E), y: dot(a, L.U), z: dot(a, L.N) });
  const rel = loc(dr), vrel = loc(dvv), u = { x: rel.x / d, y: rel.y / d, z: rel.z / d };
  // middle: the main-engine approach (at most 6 m/s, falling with the distance, ~3.5 m/s at NEAR); near: RCS
  const sp = Math.min(6, 0.5 + d / 40);
  const dv = { x: u.x * sp - vrel.x, y: u.y * sp - vrel.y, z: u.z * sp - vrel.z };
  // ports: ours on the nose, the module's facing us (half its size from its centre)
  const N = upVector(s), pr = { x: rel.x - N.x * PORT_Y, y: rel.y - N.y * PORT_Y, z: rel.z - N.z * PORT_Y };
  const pl = Math.hypot(pr.x, pr.y, pr.z) || 1, half = (o.size ?? 3) / 2;
  const port = { x: pr.x - (pr.x / pl) * half, y: pr.y - (pr.y / pl) * half, z: pr.z - (pr.z / pl) * half }; // our port -> theirs
  const along = port.x * N.x + port.y * N.y + port.z * N.z;
  const off = { x: port.x - N.x * along, y: port.y - N.y * along, z: port.z - N.z * along }; // sideways offset from our nose axis
  const aim = Math.acos(Math.max(-1, Math.min(1, (pr.x * N.x + pr.y * N.y + pr.z * N.z) / pl))) * 180 / Math.PI;
  return { rel, d, vrel, u, speed: Math.hypot(vrel.x, vrel.y, vrel.z), closing: vrel.x * u.x + vrel.y * u.y + vrel.z * u.z, dv, dvMag: Math.hypot(dv.x, dv.y, dv.z),
    port, portDist: Math.max(0, pl - half), along, off, offDist: Math.hypot(off.x, off.y, off.z), aim, near: d < NEAR, far: d > FAR };
}
