// Orbit planets: procedural relief used by the flight model (JS; the renderer has a GLSL twin in
// src/render/moon/). Features, all outside the landing zone: rolling hills, three sizes of craters, mountain
// ranges, canyons / rilles / grabens, fissures, a shield volcano, a fresh rayed crater.
// Pure and bit-exact: no three.js, no DOM. Entry points: moonRelief, moonFeatures, OCTAVES.

import { smooth, vn, ridge } from './relief-noise.ts';
import { OCTAVES, craters, type ReliefSample } from './relief-craters.ts';
import { moonFeatures, type MoonFeatures } from './relief-features.ts';

export { OCTAVES, moonFeatures };
export type { MoonFeatures };

/** everything outside the landing zone at direction (dx, dy, dz); returns { h, s (crater shade), ... } */
function relief(dx: number, dy: number, dz: number, R: number, F: MoonFeatures, out: ReliefSample): void {
  const px = dx * R, py = dy * R, pz = dz * R;
  // rolling terrain: two octaves of value noise
  out.h = 60 * (vn(px / 4200 + 3, py / 4200, pz / 4200 + 1) - 0.5) + 24 * (vn(px / 1500 + 7, py / 1500, pz / 1500) - 0.5);
  out.s = 0;
  for (const [C, prob, dk] of OCTAVES) {
    const k = C * 0.12, wob = 1 + (vn(px / k + 19, py / k, pz / k) - 0.5) * 0.3;
    craters(px, py, pz, C, prob, dk * F.craterK, wob, out); // weathered worlds keep only faint craters
  }
  // mountain ranges: ridged noise, only where the region mask allows
  const mask = smooth(0.52, 0.72, vn(px / 6000 + 17, py / 6000, pz / 6000));
  if (mask > 0) {
    // domain-warped ridges, so ranges wind instead of forming blobs
    const wq = (vn(px / 2000 + 21, py / 2000, pz / 2000) - 0.5) * 900, mx_ = px + wq, my_ = py + wq, mz_ = pz + wq;
    const m = ridge(vn(mx_ / 2600, my_ / 2600, mz_ / 2600)) * 0.6 + ridge(vn(mx_ / 1000 + 5, my_ / 1000, mz_ / 1000)) * 0.28
            + ridge(vn(mx_ / 400 + 9, my_ / 400, mz_ / 400)) * 0.12;
    out.h += F.mount * m * mask;
  }
  // fissures: thin iso-lines of noise, long ones and short ones, in some regions
  const fm = smooth(0.45, 0.6, vn(px / 3000 + 5, py / 3000 + 2, pz / 3000));
  if (fm > 0) {
    const c1 = 1 - smooth(0, 0.025, Math.abs(vn(px / 700 + 31, py / 700, pz / 700) - 0.5));
    const c2 = 1 - smooth(0, 0.04, Math.abs(vn(px / 110 + 41, py / 110, pz / 110) - 0.5));
    out.h -= (8 * c1 + 2.5 * c2) * fm;
  }
  // canyons, rilles, grabens: flat floor, steep walls, slight rims, tapered ends, optional meander
  for (const a of F.arcs) {
    const along = dx * a.c[0] + dy * a.c[1] + dz * a.c[2];
    if (along <= a.cosL) continue;
    const end = smooth(a.cosL, a.cosL + (1 - a.cosL) * 0.15, along);
    const sd = (dx * a.n[0] + dy * a.n[1] + dz * a.n[2]) * R + a.M * Math.sin((dx * a.t[0] + dy * a.t[1] + dz * a.t[2]) * R / 520);
    const ad = Math.abs(sd);
    if (ad > a.W * 2) continue;
    const trough = 1 - smooth(a.W * 0.55, a.W, ad), e = (ad - a.W) / (a.W * 0.35);
    out.h += a.D * (-trough + 0.12 * Math.exp(-e * e)) * end;
  }
  // shield volcano with caldera
  if (F.vol) {
    const v = F.vol, d = Math.hypot(dx - v.d[0], dy - v.d[1], dz - v.d[2]) * R;
    if (d < v.r) { const s = 1 - d / v.r; out.h += v.h * s * s * (3 - 2 * s) - v.cd * (1 - smooth(v.cr * 0.7, v.cr, d)); }
  }
  // hero crater: big, fresh, with a central peak
  if (F.hero) {
    const c = F.hero, t = Math.hypot(dx - c.d[0], dy - c.d[1], dz - c.d[2]) * R / c.r;
    if (t < 1.8) {
      const bowl = t < 1 ? t * t - 1 : 0, e = (t - 1) / 0.22;
      out.h += c.depth * (bowl + 0.35 * Math.exp(-e * e) + 0.45 * Math.exp(-(t / 0.16) * (t / 0.16)));
    }
  }
}

let features: MoonFeatures | null = null, featuresKey = '';
const tmp: ReliefSample = { h: 0, s: 0 };
/** relief outside the landing zone at flat coords (x, z = arc length from the pad), faded in past `edge` */
export function moonRelief(x: number, z: number, R: number, edge: number, id: string = 'luna-orbit'): number {
  const d = Math.hypot(x, z);
  const w = smooth(edge - 300, edge + 200, d);
  if (w <= 0) return 0;
  if (featuresKey !== id + R) { features = moonFeatures(id, R); featuresKey = id + R; }
  const l = x / R, b = z / R, cb = Math.cos(b); // (flatDir, without the array)
  relief(cb * Math.sin(l), cb * Math.cos(l), Math.sin(b), R, features!, tmp);
  return tmp.h * w;
}
