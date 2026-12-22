// GLSL: moonHeight(), first half: landing zone and outer relief (height at a direction on the sphere).
// The function body continues in glsl-color.ts, so neither part compiles alone. Twin of relief() in
// src/sim/terrain/relief.ts plus the zone terrain of the flight model.

/** MOON_GLSL fragment: moonHeight(), geometry half */
export const MOON_HEIGHT_GLSL = /* glsl */ `// returns height; writes the colour of the ground there. spacing = grid cell size there (level of detail)
float moonHeight(vec3 dir, float spacing, bool wantCol, out vec3 col) {
  vec2 xz = uR * vec2(atan(dir.x, dir.y), asin(clamp(dir.z, -1.0, 1.0))); // longitude / latitude (sim frame)
  float d = length(xz);
  // landing zone relief (same as src/sim terrainHeight), fading out towards the edge
  float t = clamp((d - 70.0) / 60.0, 0.0, 1.0);
  float blend = t * t * (3.0 - 2.0 * t);
  float e = clamp((d - (uEdge - 250.0)) / 250.0, 0.0, 1.0);
  // (same as src/sim zoneHeight / padTerms)
  float zone = (zoneNoise(xz.x, xz.y) + 6.0) * blend + siteHeight(xz, d);
  if (uRough > 0.5) {
    zone += (sin(xz.x * 0.39 + xz.y * 0.11) * sin(xz.y * 0.35 - xz.x * 0.07 + 1.1) * 0.85 + sin(xz.x * 0.83 - xz.y * 0.61 + 0.4) * 0.35
      + sin(xz.x * 0.23 + xz.y * 0.53 + 2.3) * sin(xz.x * 0.61 + xz.y * 0.17 + 0.7) * 0.8 + sin(xz.y * 0.97 + xz.x * 0.29) * 0.25) * smoothstep(26.0, 45.0, d);
    float pf = 1.0, ph = 0.0;
    for (int i = 0; i < 2; i++) {
      if (uPads[i].z <= 0.0) continue;
      float dd = length(xz - uPads[i].xy), pr = uPads[i].z, k = 1.0 - smoothstep(pr + 3.0, pr + 18.0, dd);
      pf = min(pf, 1.0 - k);
      ph += uPads[i].w * k + uPadS[i] * 32.0 *  // (src/sim SPIRE_H)
         (1.0 - smoothstep(pr + 2.0, pr + 15.0, dd));
    }
    zone = zone * pf + ph;
  }
  zone *= 1.0 - e * e * (3.0 - 2.0 * e);
  float w = smoothstep(uEdge - 300.0, uEdge + 200.0, d);
  vec3 p = dir * uR;
  float hh = 60.0 * (vn(p / 4200.0 + vec3(3.0, 0.0, 1.0)) - 0.5) + 24.0 * (vn(p / 1500.0 + vec3(7.0, 0.0, 0.0)) - 0.5);
  float shade = 0.0, mnt = 0.0, crack = 0.0, canyon = 0.0, volc = 0.0, rays = 0.0;
  if (w > 0.0) {
    // craters; each size fades out where the grid is too coarse to draw it (no spikes)
    float C[3] = float[3](1800.0, 500.0, 140.0);
    float P[3] = float[3](0.7, 0.6, 0.55);
    float K[3] = float[3](0.1, 0.15, 0.2);
    for (int o = 0; o < 3; o++) {
      float f = smoothstep(C[o] * 0.14, C[o] * 0.04, spacing);
      if (f <= 0.0) continue;
      vec2 a = vec2(0.0);
      float wob = 1.0 + (vn(p / (C[o] * 0.12) + vec3(19.0, 0.0, 0.0)) - 0.5) * 0.3;
      moonCraters(p, C[o], P[o], K[o] * uCraterK, wob, a);
      hh += a.x * f; shade += a.y * f;
    }
    // mountain ranges
    float mask = smoothstep(0.52, 0.72, vn(p / 6000.0 + vec3(17.0, 0.0, 0.0)));
    if (mask > 0.0) {
      vec3 pm = p + vec3((vn(p / 2000.0 + vec3(21.0, 0.0, 0.0)) - 0.5) * 900.0);
      float m = ridge(vn(pm / 2600.0)) * 0.6 + ridge(vn(pm / 1000.0 + vec3(5.0, 0.0, 0.0))) * 0.28
              + ridge(vn(pm / 400.0 + vec3(9.0, 0.0, 0.0))) * 0.12 * smoothstep(120.0, 40.0, spacing);
      mnt = m * mask;
      hh += uMount * mnt;
    }
    // fissures
    float fm = smoothstep(0.45, 0.6, vn(p / 3000.0 + vec3(5.0, 2.0, 0.0)));
    if (fm > 0.0) {
      float c1 = 1.0 - smoothstep(0.0, 0.025, abs(vn(p / 700.0 + vec3(31.0, 0.0, 0.0)) - 0.5));
      float c2 = (1.0 - smoothstep(0.0, 0.04, abs(vn(p / 110.0 + vec3(41.0, 0.0, 0.0)) - 0.5))) * smoothstep(30.0, 10.0, spacing);
      hh -= (8.0 * c1 * smoothstep(60.0, 20.0, spacing) + 2.5 * c2) * fm; // depth only up close, the line always
      crack = max(c1, c2) * fm;
    }
    // canyons / rilles / grabens
    for (int i = 0; i < 4; i++) {
      float along = dot(dir, uArcC[i].xyz);
      if (along <= uArcC[i].w) continue;
      float cl = uArcC[i].w;
      float endf = smoothstep(cl, cl + (1.0 - cl) * 0.15, along);
      float W = uArcN[i].w;
      float sd = dot(dir, uArcN[i].xyz) * uR + uArcM[i] * sin(dot(dir, uArcT[i].xyz) * uR / 520.0);
      float ad = abs(sd);
      if (ad > W * 2.0) continue;
      // walls get wider where the grid is coarse (no sawtooth); close up they match the flight model
      float wall = max(W * 0.45, spacing * 3.0);
      float trough = 1.0 - smoothstep(W - wall, W, ad);
      float ee = (ad - W) / max(W * 0.35, spacing * 2.0);
      hh += uArcT[i].w * (-trough + 0.12 * exp(-ee * ee)) * endf;
      canyon = max(canyon, trough * endf);
    }
    // shield volcano
    if (uVol.w > 0.0) {
      float dv = length(dir - uVol.xyz) * uR;
      if (dv < uVol.w) {
        float s = 1.0 - dv / uVol.w;
        hh += uVolP.x * s * s * (3.0 - 2.0 * s) - uVolP.z * (1.0 - smoothstep(min(uVolP.y * 0.7, uVolP.y - spacing * 3.0), uVolP.y, dv));
        volc = s;
      }
    }
    // hero crater with rays (the rays are colour only)
    if (uHero.w > 0.0) {
      float th = length(dir - uHero.xyz) * uR / uHero.w;
      if (th < 1.8) {
        float bowl = th < 1.0 ? th * th - 1.0 : 0.0;
        float ee = (th - 1.0) / max(0.22, spacing * 2.0 / uHero.w);
        hh += uHeroD * (bowl + 0.35 * exp(-ee * ee) + 0.45 * exp(-(th / 0.16) * (th / 0.16)));
        shade += bowl * 0.4 + exp(-ee * ee) * 0.6;
      }
      if (th < 9.0) {
        vec3 r = normalize(cross(uHero.xyz, dir) + 1e-6);
        float ang = atan(dot(r, normalize(cross(uHero.xyz, vec3(0.0, 0.0, 1.0)))), dot(r, normalize(cross(cross(uHero.xyz, vec3(0.0, 0.0, 1.0)), uHero.xyz))));
        float stripe = vn(vec3(ang * 5.0, th * 0.35, 7.0));
        float soft = clamp(spacing / 300.0, 0.0, 0.25); // softer ray edges where the grid is coarse
        rays = smoothstep(0.62 - soft, 0.85 + soft * 0.5, stripe) * smoothstep(9.0, 2.0, th) * smoothstep(0.8, 1.4, th) * (1.0 - soft * 2.0);
      }
    }
  }
  float h = zone + hh * w;
  col = vec3(1.0);
  if (!wantCol) return h;
`;
