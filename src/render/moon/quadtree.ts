// Per-frame tile selection on the CPU: walks the quadtree of each cube face, culls below the horizon,
// splits near the camera and writes the chosen tiles into the instance attributes. THREE is passed in.
// Entry point: createTileSelector (update(camPlanet), count()).

import type { InstancedBufferAttribute, InstancedBufferGeometry, Vector3 } from 'three';
import { K, MAX_TILES, MIN_TILE } from './lod-constants.ts';
import { facePoint } from './face.ts';
import type { TerrainUniforms } from './uniforms.ts';

/** the tiles of one terrain; R = planet radius (m) */
export function createTileSelector(THREE: typeof import('three'), R: number, uniforms: TerrainUniforms,
  { geo, tileA, metreA }: { geo: InstancedBufferGeometry; tileA: InstancedBufferAttribute; metreA: InstancedBufferAttribute }) {
  // quadtree selection, per frame, on the CPU (a few hundred nodes)
  const ARC = (Math.PI / 2) * R; // face width in metres (at the face centre)
  const cam = new THREE.Vector3(), c = new THREE.Vector3();
  let n = 0, horizon = 0, camLen = 0;
  function visit(f: number, u0: number, v0: number, size: number, metres: number): void {
    facePoint(f, u0 + size / 2, v0 + size / 2, c).normalize();
    const rad = metres * 0.75;
    // horizon cull: the tile's nearest point lies beyond the horizon (plus room for hills)
    const ang = Math.acos(Math.max(-1, Math.min(1, c.dot(cam) / camLen))) - rad / R;
    if (ang > horizon) return;
    c.multiplyScalar(R);
    const dist = Math.max(0, c.distanceTo(cam) - rad);
    if (metres > MIN_TILE && dist < (K * metres) / 2) {
      const h = size / 2, m = metres / 2;
      visit(f, u0, v0, h, m); visit(f, u0 + h, v0, h, m); visit(f, u0, v0 + h, h, m); visit(f, u0 + h, v0 + h, h, m);
      return;
    }
    if (n >= MAX_TILES) return;
    tileA.setXYZW(n, f, u0, v0, size); metreA.setX(n, metres); n++;
  }
  /** camPlanet: camera position relative to the moon's centre, in the moon's frame */
  function update(camPlanet: Vector3): void {
    cam.copy(camPlanet); camLen = Math.max(R + 1, cam.length());
    uniforms.uCam.value.copy(cam);
    horizon = Math.acos(R / camLen) + Math.acos(R / (R + 60)) + 0.02;
    n = 0;
    for (let f = 0; f < 6; f++) visit(f, -1, -1, 2, ARC);
    geo.instanceCount = n;
    tileA.needsUpdate = true; metreA.needsUpdate = true;
  }
  /** number of tiles chosen by the last update */
  const count = () => n;
  return { update, count };
}
