// Vertex shader chunks patched into three's standard material: tile placement, geomorphing and the
// relief (MOON_GLSL). Text only. Entry points: VERTEX_COMMON_GLSL, VERTEX_NORMAL_GLSL.

import { MOON_GLSL } from './glsl.ts';
import { FACE_GLSL } from './face.ts';
import { N, K } from './lod-constants.ts';

/** replaces #include <common> in the vertex shader */
export const VERTEX_COMMON_GLSL = `#include <common>
uniform vec3 uCam;
varying vec3 vPP;
varying vec3 vPN;
attribute vec2 grid;
attribute vec4 tile;
attribute float tileM;
${MOON_GLSL}
${FACE_GLSL}`;

/** replaces #include <beginnormal_vertex>: position and smooth normal of the vertex */
export const VERTEX_NORMAL_GLSL = `
        // geomorph: odd grid vertices slide onto their even neighbours towards the far end of this LOD
        vec2 uv0 = tile.yz + grid / ${N}.0 * tile.w;
        vec3 p0 = normalize(facePoint(tile.x, uv0)) * uR;
        float range = ${K}.0 * tileM;
        float km = clamp((distance(uCam, p0) - 0.7 * range) / (0.3 * range), 0.0, 1.0);
        vec2 g = grid - fract(grid * 0.5) * 2.0 * km;
        vec3 dir = normalize(facePoint(tile.x, tile.yz + g / ${N}.0 * tile.w));
        // crater detail follows the camera distance (continuous across tiles of different size)
        float spacing = distance(uCam, dir * uR) / (${K}.0 * ${N}.0) * 1.4;
        vec3 mcol, ncol;
        float mh = moonHeight(dir, spacing, true, mcol);
        vMoonCol = mcol;
        vec3 moonPos = dir * (uR + mh);
        // smooth normal from two neighbouring height samples (about one grid cell away)
        vec3 t1 = normalize(cross(dir, abs(dir.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
        vec3 t2 = cross(dir, t1);
        float eps = max(spacing, 1.5) / uR;
        vec3 d1 = normalize(dir + t1 * eps), d2 = normalize(dir + t2 * eps);
        vec3 q1 = d1 * (uR + moonHeight(d1, spacing, false, ncol));
        vec3 q2 = d2 * (uR + moonHeight(d2, spacing, false, ncol));
        vec3 objectNormal = normalize(cross(q1 - moonPos, q2 - moonPos));
        if (dot(objectNormal, dir) < 0.0) objectNormal = -objectNormal;
        vPP = moonPos; vPN = objectNormal;`;
