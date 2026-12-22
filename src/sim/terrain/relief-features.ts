// Turns a planet's feature layout into direction vectors, shared by the JS relief and the shader uniforms.
// Flat coords are the flight model's frame (x, z = arc length from the pad). Pure; no three.js, no DOM.
// Entry point: moonFeatures(id, R); unknown ids fall back to Luna.

import { LAYOUTS } from './relief-layouts.ts';
import type { Vec3Tuple } from '../types/build.ts';

// The Vec3Tuple values here are unit directions or vectors [x, y, z] in the planet frame (+y = pad).
/** canyon on the sphere: plane normal n, centre c, cos of half length, tangent t; W, D, M in metres */
export interface Arc { n: Vec3Tuple; c: Vec3Tuple; cosL: number; t: Vec3Tuple; W: number; D: number; M: number }
/** shield volcano: direction, base radius, height, caldera radius and depth (metres) */
export interface Volcano { d: Vec3Tuple; r: number; h: number; cr: number; cd: number }
/** fresh rayed crater: direction, radius and depth (metres) */
export interface Hero { d: Vec3Tuple; r: number; depth: number }
/** a planet's features, ready for evaluation */
export interface MoonFeatures { style: number; mount: number; craterK: number; arcs: Arc[]; vol: Volcano | null; hero: Hero | null }

// flat coords -> direction: x = R·longitude, z = R·latitude around the pad (the flight model's frame)
function flatDir(x: number, z: number, R: number): Vec3Tuple {
  const l = x / R, b = z / R, cb = Math.cos(b);
  return [cb * Math.sin(l), cb * Math.cos(l), Math.sin(b)];
}
const norm = (v: Vec3Tuple) => { const l = Math.hypot(...v); return v.map((c) => c / l) as Vec3Tuple; };
const cross = (a: Vec3Tuple, b: Vec3Tuple): Vec3Tuple => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: Vec3Tuple, b: Vec3Tuple) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** turn a planet's layout into the vectors both the JS relief and the shader uniforms use */
export function moonFeatures(id: string, R: number): MoonFeatures {
  const L = LAYOUTS[id] ?? LAYOUTS['luna-orbit'];
  const arcs = L.arcs.map(([x0, z0, x1, z1, W, D, M]) => {
    const A = flatDir(x0, z0, R), B = flatDir(x1, z1, R);
    const n = norm(cross(A, B)), c = norm(A.map((v, i) => v + B[i]) as Vec3Tuple), tt = cross(n, c);
    return { n, c, cosL: dot(A, c), t: tt, W, D, M };
  });
  const vol = L.volcano ? { d: flatDir(L.volcano[0], L.volcano[1], R), r: L.volcano[2], h: L.volcano[3], cr: L.volcano[4], cd: L.volcano[5] } : null;
  const hero = L.hero ? { d: flatDir(L.hero[0], L.hero[1], R), r: L.hero[2], depth: L.hero[3] } : null;
  return { style: L.style, mount: L.mount, craterK: L.craterK ?? 1, arcs, vol, hero };
}
