// GLSL: moonHeight(), second half: the ground colour per planet style (only when wantCol).
// Continues the function opened in glsl-height.ts and closes it. Colour only, no flight relevance.

/** MOON_GLSL fragment: moonHeight(), colour half */
export const MOON_COLOR_GLSL = /* glsl */ `  // colour
  vec3 zc = mix(uC1, uC2, clamp(zone / 22.0 + 0.25 * sin(xz.x * 0.09) * sin(xz.y * 0.07), 0.0, 1.0));
  float big = vn(p / 4200.0 + vec3(3.0, 1.0, 0.0));
  float fine = vn(p / 260.0 + vec3(11.0, 0.0, 0.0)) * smoothstep(80.0, 20.0, spacing);
  vec3 gc;
  if (uStyle < 0.5) {
    // Luna: dark maria in the lowlands, bright highlands and mountains, bright fresh ejecta
    float mare = smoothstep(0.42, 0.58, big) * (1.0 - mnt);
    gc = mix(uC1 * 1.18, uC2 * 0.5, mare);
    gc *= 1.0 + mnt * 0.35 + rays * 0.55;
  } else if (uStyle < 1.5) {
    // Mars: dark basalt plains vs bright dust, dark canyon floors, darker volcano with dusty flanks
    float basalt = smoothstep(0.45, 0.62, big);
    gc = mix(uC1 * 1.12 + vec3(0.05, 0.03, 0.0), uC2 * 0.62, basalt);
    gc = mix(gc, uC2 * 0.45 + vec3(0.04, 0.0, 0.0), canyon * 0.7);
    gc = mix(gc, uC2 * 0.55, volc * 0.5);
    gc *= 1.0 + mnt * 0.25;
  } else if (uStyle < 2.5) {
    // Terra: meadows and darker forests, dry brown uplands, grey rock and snow on the high ranges,
    // rivers in the valley floors
    float forest = smoothstep(0.5, 0.62, vn(p / 1700.0 + vec3(2.0, 9.0, 0.0)));
    float dry = smoothstep(0.55, 0.7, big);
    gc = mix(uC1 * 1.05, uC1 * vec3(0.55, 0.7, 0.55), forest);
    gc = mix(gc, uC2 * 1.1, dry * 0.8);
    float rock = smoothstep(0.2, 0.5, mnt);
    gc = mix(gc, vec3(0.45, 0.42, 0.38), rock);
    gc = mix(gc, vec3(0.93, 0.95, 0.98), smoothstep(0.66, 0.76, mnt)); // snow only on the peaks
    gc = mix(gc, vec3(0.16, 0.33, 0.48), smoothstep(0.55, 0.85, canyon));
    gc = mix(gc, uC1 * 0.75, smoothstep(0.1, 0.55, canyon) * (1.0 - smoothstep(0.55, 0.85, canyon)));
  } else {
    // Brontes: teal plains, dark basalt fields, ochre sulphur deposits, darker rift floor and volcano
    float basalt = smoothstep(0.46, 0.6, big);
    float sft = clamp(spacing / 500.0, 0.0, 0.12); // softer edges where the grid is coarse (no blocks)
    float sulphur = smoothstep(0.7 - sft, 0.78 + sft, vn(p / 1500.0 + vec3(13.0, 4.0, 0.0))) * (1.0 - sft * 2.5);
    gc = mix(uC1 * 1.45, uC2 * 0.85, basalt);
    gc = mix(gc, vec3(0.78, 0.64, 0.2), sulphur * 0.85);
    gc = mix(gc, uC2 * 0.4, canyon * 0.75);
    gc = mix(gc, vec3(0.16, 0.17, 0.2), volc * 0.6);
    gc *= 1.0 + mnt * 0.3;
  }
  gc *= 0.93 + fine * 0.14;
  gc *= 1.0 + clamp(shade, -0.6, 0.5) * 0.45;
  gc *= 1.0 - crack * 0.45 - canyon * 0.15;
  // landing zone: the planet's own colours, only shaded a little by its relief (no patchwork)
  col = gc * (w + (1.0 - w) * (1.06 - 0.2 * clamp(zone / 25.0, 0.0, 1.0)));
  return h;
}
`;
