// Pure height functions of the landing zone: hills, rough ground, the soft step. No state.
// The renderer repeats them in GLSL (src/render, landing-zone relief): change both together.

/** m, radius of the flat area around the main pad */
export const PAD_R = 70;
/** m, rolling hills around the landing zone */
export function noise(x: number, z: number): number {
  return Math.sin(x * 0.021 + 1.3) * Math.cos(z * 0.017) * 14
       + Math.sin(x * 0.067 + z * 0.041) * 5
       + Math.sin(x * 0.13 - z * 0.11 + 2.1) * 2;
}
/** smooth step: 0 below a, 1 above b */
export const sstep = (a: number, b: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** rough ground: bumps of a few metres every ~15 m, enough to tip a lander that misses the pads */
export function rough(x: number, z: number): number {
  return Math.sin(x * 0.39 + z * 0.11) * Math.sin(z * 0.35 - x * 0.07 + 1.1) * 0.85 + Math.sin(x * 0.83 - z * 0.61 + 0.4) * 0.35
    + Math.sin(x * 0.23 + z * 0.53 + 2.3) * Math.sin(x * 0.61 + z * 0.17 + 0.7) * 0.8 + Math.sin(z * 0.97 + x * 0.29) * 0.25;
}
