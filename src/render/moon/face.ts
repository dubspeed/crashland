// Cube-sphere face mapping of the terrain tiles, in JS (quadtree) and GLSL (vertex shader).
// Both versions must agree. No three.js import at runtime (types only).
// Entry points: facePoint, FACE_GLSL.

import type { Vector3 } from 'three';

// cube face f, face coords (u, v) in [-1, 1] -> point on the cube; +Y (f = 2) is centred on the pad
export function facePoint(f: number, u: number, v: number, out: Vector3): Vector3 {
  // orientations chosen so (du x dv) points inwards on every face: triangles wind outwards
  switch (f) {
    case 0: return out.set(1, v, u);
    case 1: return out.set(-1, v, -u);
    case 2: return out.set(u, 1, v);
    case 3: return out.set(u, -1, -v);
    case 4: return out.set(-u, v, 1);
    default: return out.set(u, v, -1);
  }
}
/** GLSL twin of facePoint */
export const FACE_GLSL = /* glsl */ `
vec3 facePoint(float f, vec2 uv) {
  if (f < 0.5) return vec3(1.0, uv.y, uv.x);
  if (f < 1.5) return vec3(-1.0, uv.y, -uv.x);
  if (f < 2.5) return vec3(uv.x, 1.0, uv.y);
  if (f < 3.5) return vec3(uv.x, -1.0, -uv.y);
  if (f < 4.5) return vec3(-uv.x, uv.y, 1.0);
  return vec3(uv.x, uv.y, -1.0);
}`;
