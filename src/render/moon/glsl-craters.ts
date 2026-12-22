// GLSL: one crater octave, twin of craters() in src/sim/terrain/relief-craters.ts.
// Needs the noise part before it. Part of MOON_GLSL (concatenated in glsl.ts).

/** MOON_GLSL fragment: moonCraters() */
export const MOON_CRATERS_GLSL = /* glsl */ `void moonCraters(vec3 p, float C, float prob, float dk, float wob, inout vec2 acc) {
  vec3 f = p / C;
  vec3 b = floor(f);
  ivec3 o = ivec3(b) + ivec3(f.x - b.x < 0.5 ? -1 : 0, f.y - b.y < 0.5 ? -1 : 0, f.z - b.z < 0.5 ? -1 : 0);
  for (int i = 0; i < 2; i++) for (int j = 0; j < 2; j++) for (int k = 0; k < 2; k++) {
    ivec3 c = o + ivec3(i, j, k);
    uint h = mh3(c + 1024);
    if (mu(h) > prob) continue;
    uint a = mmx(h); uint bb = mmx(a); uint cc = mmx(bb); uint d = mmx(cc);
    vec3 q = (vec3(c) + 0.5 + (vec3(mu(a), mu(bb), mu(cc)) - 0.5) * 0.3) * C;
    float s = mu(d);
    float rc = C * (0.1 + 0.18 * s * s);
    float t = length(p - q) / rc * wob;
    if (t > 2.0) continue;
    float bowl = t < 1.0 ? max(t * t - 1.0, -0.8) : 0.0;
    float e = (t - 1.0) / 0.22;
    float rim = exp(-e * e);
    float ej = t > 1.0 ? 0.22 * exp(-(t - 1.0) * 3.0) * (1.0 - smoothstep(1.6, 2.0, t)) : 0.0;
    acc.x += rc * dk * (bowl + 0.35 * rim + ej);
    acc.y += bowl * 0.6 + rim * 0.4 + ej;
  }
}
`;
