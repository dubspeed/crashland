// The crater octaves of the planet relief (flight model side; GLSL twin: src/render/moon/glsl-craters.ts).
// Pure and bit-exact: no three.js, no DOM, no reordering of the arithmetic.
// Entry points: OCTAVES, craters (adds one octave at a point into a ReliefSample).

import { h3, mx, u01, smooth } from './relief-noise.ts';

/** accumulator: h = height (m), s = crater shade (unitless) */
export interface ReliefSample { h: number; s: number }

// crater octaves: cell size (m), share of cells with a crater, depth factor
export const OCTAVES: readonly (readonly [cell: number, share: number, depth: number])[] = [[1800, 0.7, 0.1], [500, 0.6, 0.15], [140, 0.55, 0.2]];

// one octave of craters at point p (metres on the sphere): 2x2x2 nearest cells are enough because a
// crater's influence (centre jitter + 1.6 radii) stays within 0.6 cells of its cell centre
export function craters(px: number, py: number, pz: number, C: number, prob: number, dk: number, wob: number, out: ReliefSample): void {
  const fx = px / C, fy = py / C, fz = pz / C;
  const bx = Math.floor(fx), by = Math.floor(fy), bz = Math.floor(fz);
  const ox = fx - bx < 0.5 ? -1 : 0, oy = fy - by < 0.5 ? -1 : 0, oz = fz - bz < 0.5 ? -1 : 0;
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) {
    const cx = bx + ox + i, cy = by + oy + j, cz = bz + oz + k;
    const h = h3(cx + 1024, cy + 1024, cz + 1024);
    if (u01(h) > prob) continue;
    const a = mx(h), b = mx(a), c = mx(b), d = mx(c);
    const qx = (cx + 0.5 + (u01(a) - 0.5) * 0.3) * C, qy = (cy + 0.5 + (u01(b) - 0.5) * 0.3) * C, qz = (cz + 0.5 + (u01(c) - 0.5) * 0.3) * C;
    const s = u01(d), rc = C * (0.1 + 0.18 * s * s);
    const t = (Math.hypot(px - qx, py - qy, pz - qz) / rc) * wob; // wob: irregular rims
    if (t > 2) continue;
    // flat floor, raised rim, ejecta blanket fading out by two radii
    const bowl = t < 1 ? Math.max(t * t - 1, -0.8) : 0, e = (t - 1) / 0.22, rim = Math.exp(-e * e);
    const ej = t > 1 ? 0.22 * Math.exp(-(t - 1) * 3) * (1 - smooth(1.6, 2, t)) : 0;
    out.h += rc * dk * (bowl + 0.35 * rim + ej);
    out.s += bowl * 0.6 + rim * 0.4 + ej;
  }
}
