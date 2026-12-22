// GLSL: integer hash and value noise, bit-identical twin of src/sim/terrain/relief-noise.ts.
// Never change one side without the other. Part of MOON_GLSL (concatenated in glsl.ts).

/** MOON_GLSL fragment: hash and value noise */
export const MOON_NOISE_GLSL = /* glsl */ `uint mh3(ivec3 c) {
  uint h = uint(c.x) * 0x8da6b343u ^ uint(c.y) * 0xd8163841u ^ uint(c.z) * 0xcb1ab31fu;
  h = (h ^ (h >> 15u)) * 0x2c1b3c6du;
  h = (h ^ (h >> 12u)) * 0x297a2d39u;
  return h ^ (h >> 15u);
}
uint mmx(uint h) {
  h = (h ^ (h >> 16u)) * 0x7feb352du;
  h = (h ^ (h >> 15u)) * 0x846ca68bu;
  return h ^ (h >> 16u);
}
float mu(uint h) { return float(h >> 8u) / 16777216.0; }
float vn(vec3 p) {
  vec3 i = floor(p); vec3 f = p - i; vec3 u = f * f * (3.0 - 2.0 * f);
  ivec3 c = ivec3(i) + 2048;
  float a = mu(mh3(c)), b = mu(mh3(c + ivec3(1, 0, 0))), cc = mu(mh3(c + ivec3(0, 1, 0))), d = mu(mh3(c + ivec3(1, 1, 0)));
  float e = mu(mh3(c + ivec3(0, 0, 1))), g = mu(mh3(c + ivec3(1, 0, 1))), hh = mu(mh3(c + ivec3(0, 1, 1))), k = mu(mh3(c + ivec3(1, 1, 1)));
  return mix(mix(mix(a, b, u.x), mix(cc, d, u.x), u.y), mix(mix(e, g, u.x), mix(hh, k, u.x), u.y), u.z);
}
float ridge(float n) { float q = 2.0 * n - 1.0; float r = 1.0 - sqrt(q * q + 0.01); return r * r; }
`;
