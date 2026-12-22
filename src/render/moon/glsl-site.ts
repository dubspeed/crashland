// GLSL: landing-zone relief helpers (sstep, siteHeight, zoneNoise), twins of the flight model (src/sim).
// Must stay in step with siteHeight / zoneHeight there. Part of MOON_GLSL (concatenated in glsl.ts).

/** MOON_GLSL fragment: landing site and zone noise */
export const MOON_SITE_GLSL = /* glsl */ `float sstep(float a, float b, float x) { return smoothstep(a, b, x); }
// landing site around the pad (same as src/sim siteHeight)
float siteHeight(vec2 xz, float d) {
  if (uSite > 0.5 && uSite < 1.5) return d < 330.0 ? 95.0 * sstep(140.0, 330.0, d) : 95.0 * exp(-pow((d - 330.0) / 180.0, 2.0));
  if (uSite > 1.5 && uSite < 2.5) return -65.0 * sstep(150.0, 185.0, d);
  if (uSite > 2.5) { float q = (xz.x - 110.0) / 28.0; return -55.0 * exp(-q * q) * (1.0 - sstep(500.0, 700.0, abs(xz.y))); }
  return 0.0;
}
float zoneNoise(float x, float z) {
  return sin(x * 0.021 + 1.3) * cos(z * 0.017) * 14.0 + sin(x * 0.067 + z * 0.041) * 5.0 + sin(x * 0.13 - z * 0.11 + 2.1) * 2.0;
}
`;
