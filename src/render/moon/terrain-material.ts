// The terrain material: three's standard material (lights, shadows, fog) with the relief and detail
// shader chunks patched in. THREE is passed in. Entry point: createTerrainMaterial(THREE, uniforms).

import type { TerrainUniforms } from './uniforms.ts';
import { VERTEX_COMMON_GLSL, VERTEX_NORMAL_GLSL } from './shader-vertex.ts';
import { FRAGMENT_COMMON_GLSL, FRAGMENT_NORMAL_GLSL } from './shader-fragment.ts';

/** standard material whose onBeforeCompile displaces and colours the terrain */
export function createTerrainMaterial(THREE: typeof import('three'), uniforms: TerrainUniforms) {
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', VERTEX_COMMON_GLSL)
      .replace('#include <beginnormal_vertex>', VERTEX_NORMAL_GLSL)
      .replace('#include <begin_vertex>', `vec3 transformed = moonPos - vec3(0.0, uR, 0.0);`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', FRAGMENT_COMMON_GLSL)
      .replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= vMoonCol;')
      .replace('#include <normal_fragment_begin>', FRAGMENT_NORMAL_GLSL);
  };
  return mat;
}
