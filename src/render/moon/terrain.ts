// CDLOD terrain of a planet on a cube sphere, one instanced draw call, displaced on the GPU. THREE is
// passed in, so this file loads in Node without three.js (the sim imports the relief through ../moon.ts).
// No flight logic here. Entry point: createMoonTerrain -> { mesh, update, tiles, setSite, setPads }.

import { moonFeatures } from '../../sim/terrain/relief-features.ts';
import { createTileGeometry } from './tile-geometry.ts';
import { createUniforms } from './uniforms.ts';
import { createTerrainMaterial } from './terrain-material.ts';
import { createTileSelector } from './quadtree.ts';

/** a side pad as the flight model lists it (metres; h0 = ground height under it) */
export interface TerrainPad { x: number; z: number; r: number; h0?: number; kind?: string }

/** terrain for a planet of radius R (m), landing zone out to `edge` (m), ground colours c1 / c2 */
export function createMoonTerrain(THREE: typeof import('three'), R: number, edge: number, c1: number, c2: number, id: string) {
  const F = moonFeatures(id, R);
  const tiles = createTileGeometry(THREE);
  const { geo } = tiles;

  const uniforms = createUniforms(THREE, R, edge, c1, c2, F);
  const mat = createTerrainMaterial(THREE, uniforms);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.receiveShadow = true;
  const _m4 = new THREE.Matrix4();
  mesh.onBeforeRender = (r, sc, camera) => {
    uniforms.uNV.value.setFromMatrix4(_m4.multiplyMatrices(camera.matrixWorldInverse, mesh.matrixWorld));
  };

  // backing sphere just below the deepest crater: hides hairline gaps at cube seams while tiles morph
  const back = new THREE.Mesh(new THREE.IcosahedronGeometry(R - 45, 5).translate(0, -R, 0),
    new THREE.MeshStandardMaterial({ color: new THREE.Color(c1).lerp(new THREE.Color(c2), 0.5), roughness: 1 }));
  const group = new THREE.Group();
  group.add(back, mesh);

  const { update, count } = createTileSelector(THREE, R, uniforms, tiles);
  return { mesh: group, update, tiles: count, setSite: (i: number) => { uniforms.uSite.value = i; },
    /** approach side pads (sim.js terrainPadList) and the rough ground between them */
    setPads: (pads: readonly TerrainPad[], rough: boolean) => {
      uniforms.uRough.value = rough ? 1 : 0;
      for (let i = 0; i < 2; i++) { const p = pads[i]; uniforms.uPads.value[i].set(p?.x ?? 0, p?.z ?? 0, p?.r ?? 0, p?.h0 ?? 0); uniforms.uPadS.value[i] = p?.kind === 'spire' ? 1 : 0; }
    } };
}
