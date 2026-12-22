// The one shared N x N grid of the terrain tiles and its per-instance attributes. THREE is passed in.
// No selection logic here (quadtree.ts). Entry point: createTileGeometry(THREE).

import { N, MAX_TILES } from './lod-constants.ts';

/** instanced grid geometry; tileA = face, u0, v0, size per tile, metreA = tile size (m) */
export function createTileGeometry(THREE: typeof import('three')) {
  // shared tile grid
  const grid: number[] = [], idx: number[] = [];
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) grid.push(i, j);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const a = j * (N + 1) + i, b = a + 1, c = a + N + 1, d = c + 1;
    idx.push(a, c, b, b, c, d); // same diagonal everywhere, so a fully morphed tile equals its parent
  }
  const geo = new THREE.InstancedBufferGeometry();
  const nv = (N + 1) * (N + 1);
  geo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(nv * 3), 3));
  // normals only feed three's shadow normal-bias (flat shading derives the real ones); must not be zero
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(nv * 3).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  geo.setAttribute('grid', new THREE.Float32BufferAttribute(grid, 2));
  geo.setIndex(idx);
  const tileA = new THREE.InstancedBufferAttribute(new Float32Array(MAX_TILES * 4), 4); // face, u0, v0, size (face units)
  const metreA = new THREE.InstancedBufferAttribute(new Float32Array(MAX_TILES), 1);    // tile size in metres
  tileA.setUsage(THREE.DynamicDrawUsage); metreA.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('tile', tileA);
  geo.setAttribute('tileM', metreA);
  geo.instanceCount = 0;
  return { geo, tileA, metreA };
}
