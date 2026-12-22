// Coordinate frame of the orbit levels: conversion to the planet-centred frame (inertial), the curvature terms
// of the equations of motion, the circular orbit speed and the orbit normal. Pure functions.
import type { Planet, SimState, Vec3 } from '../types/index.ts';

/** position r (m) and velocity v (m/s) in the planet's frame, and the local axes up U, east E, north N */
export interface InertialFrame { r: number[]; v: number[]; U: number[]; E: number[]; N: number[] }
/** gy: downward acceleration; ax, az: horizontal ones (m/s²); k, kx: arc on the surface per m flown (z / x) */
export interface Curvature { gy: number; ax: number; az: number; k: number; kx: number }

/** circular orbit speed at height y above the surface */
export function orbitSpeed(p: Planet, y: number): number { const r = p.R! + y; return Math.sqrt((p.g * p.R! * p.R!) / r); }
/** curvature terms for the flat sim frame (x, z = arc length on the surface, y = height): gravity falls off
 *  with height, horizontal speed gives centrifugal lift, and the arc rate shrinks with height. */
// The frame is longitude / latitude on the sphere around the pad: x = R·longitude along the pad's "equator"
// (the normal ground track), z = R·latitude, y = height; vx, vz, vy = east, north, up. These are the exact
// equations of motion in that frame (non-rotating planet); on the track (z = 0) the latitude terms vanish.
// (predictImpact in predict.ts repeats this inline: change both together)
export function curvature(p: Planet, y: number, vx: number, vy: number, vz: number, z = 0): Curvature | null {
  if (!p.orbit || !p.R) return null;
  const r = p.R + y, tb = Math.tan(z / p.R), k = p.R / r;
  return { gy: p.g * (p.R / r) ** 2 - (vx * vx + vz * vz) / r, ax: (-vx * vy + vx * vz * tb) / r, az: (-vz * vy - vx * vx * tb) / r, k, kx: k / Math.cos(z / p.R) };
}
/** orbit levels: position and velocity in the planet's frame (centre at the origin, pad at +y, track along +x) */
export function inertial(s: SimState, x = s.x, y = s.y, z = s.z, vx = s.vx, vy = s.vy, vz = s.vz): InertialFrame {
  const R = s.planet.R!, l = x / R, b = z / R, cl = Math.cos(l), sl = Math.sin(l), cb = Math.cos(b), sb = Math.sin(b);
  const U = [cb * sl, cb * cl, sb], E = [cl, -sl, 0], N = [-sb * sl, -sb * cl, cb], r = R + y;
  return { r: U.map((c) => c * r), v: [0, 1, 2].map((i) => vx * E[i] + vz * N[i] + vy * U[i]), U, E, N };
}

/** the orbit normal (▲ on the navball) in the lander's local frame */
export function normalLocal(s: SimState): Vec3 | null {
  if (!s.planet.orbit || !s.planet.R) return null;
  const { r, v, E, U, N } = inertial(s);
  const h = [r[1] * v[2] - r[2] * v[1], r[2] * v[0] - r[0] * v[2], r[0] * v[1] - r[1] * v[0]], hl = Math.hypot(...h);
  if (hl < 1e-6) return null;
  const dot = (a: number[]) => (a[0] * h[0] + a[1] * h[1] + a[2] * h[2]) / hl;
  return { x: dot(E), y: dot(U), z: dot(N) };
}
