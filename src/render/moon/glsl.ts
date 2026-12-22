// Assembles MOON_GLSL, the GPU twin of the planet relief (src/sim/terrain/) plus the landing-zone relief.
// The order of the parts matters (GLSL declares before use). Entry point: MOON_GLSL.

import { MOON_UNIFORMS_GLSL } from './glsl-uniforms.ts';
import { MOON_NOISE_GLSL } from './glsl-noise.ts';
import { MOON_CRATERS_GLSL } from './glsl-craters.ts';
import { MOON_SITE_GLSL } from './glsl-site.ts';
import { MOON_HEIGHT_GLSL } from './glsl-height.ts';
import { MOON_COLOR_GLSL } from './glsl-color.ts';

/** vertex shader chunk: uniforms, noise, craters, site and moonHeight(dir, spacing, wantCol, out col) */
export const MOON_GLSL = /* glsl */ MOON_UNIFORMS_GLSL +
  MOON_NOISE_GLSL +
  MOON_CRATERS_GLSL +
  MOON_SITE_GLSL +
  MOON_HEIGHT_GLSL +
  MOON_COLOR_GLSL;
