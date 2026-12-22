// Hashing and value noise behind the planet relief; bit-identical to the GLSL twin in
// src/render/moon/glsl-noise.ts. Must not depend on three.js or the DOM, and the arithmetic (order included)
// must never change: the flight model and its golden replays are bit-exact on it.
// Entry points: h3, mx, u01, smooth, vn, ridge.

// ---- integer hash, bit-identical in JS and GLSL (uint math) ----
/** 32-bit hash of an integer lattice point (unsigned) */
export function h3(x: number, y: number, z: number): number {
  let h = Math.imul(x, 0x8da6b343) ^ Math.imul(y, 0xd8163841) ^ Math.imul(z, 0xcb1ab31f);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
  return (h ^ (h >>> 15)) >>> 0;
}
/** 32-bit mix of a hash, for further random values of the same cell */
export function mx(h: number): number {
  h = Math.imul(h ^ (h >>> 16), 0x7feb352d);
  h = Math.imul(h ^ (h >>> 15), 0x846ca68b);
  return (h ^ (h >>> 16)) >>> 0;
}
/** hash -> uniform number in [0, 1) */
export const u01 = (h: number) => (h >>> 8) / 16777216;
/** smoothstep: 0 below a, 1 above b */
export const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** 3D value noise in [0, 1] (smooth, trilinear over hashed lattice values) */
export function vn(x: number, y: number, z: number): number {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  const fx = x - ix, fy = y - iy, fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy), uz = fz * fz * (3 - 2 * fz);
  const X = ix + 2048, Y = iy + 2048, Z = iz + 2048;
  // (written out: no closures per call; the same arithmetic as lerp(a, b, t) = a * (1 - t) + b * t)
  const v000 = u01(h3(X, Y, Z)), v100 = u01(h3(X + 1, Y, Z)), v010 = u01(h3(X, Y + 1, Z)), v110 = u01(h3(X + 1, Y + 1, Z));
  const v001 = u01(h3(X, Y, Z + 1)), v101 = u01(h3(X + 1, Y, Z + 1)), v011 = u01(h3(X, Y + 1, Z + 1)), v111 = u01(h3(X + 1, Y + 1, Z + 1));
  const a0 = v000 * (1 - ux) + v100 * ux, a1 = v010 * (1 - ux) + v110 * ux, a2 = v001 * (1 - ux) + v101 * ux, a3 = v011 * (1 - ux) + v111 * ux;
  const b0 = a0 * (1 - uy) + a1 * uy, b1 = a2 * (1 - uy) + a3 * uy;
  return b0 * (1 - uz) + b1 * uz;
}
/** ridged noise from a value noise sample n in [0, 1] */
export const ridge = (n: number) => { const q = 2 * n - 1, r = 1 - Math.sqrt(q * q + 0.01); return r * r; }; // rounded crest
