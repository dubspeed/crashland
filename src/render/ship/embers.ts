// Embers streaming off glowing parts (world space particles). Which part glows is decided in heat.ts.
// Entry point: createEmbers() -> { embers, spawn(part, s, k, dt), update(dt), reset() }.

import * as THREE from 'three';
import type { SimState } from '../sim-types.ts';
import { softDotTexture } from './textures.ts';

/** the caller adds `embers` to the scene */
export function createEmbers() {
  const EMB = 400;
  const embPos = new Float32Array(EMB * 3), embVel = new Float32Array(EMB * 3), embLife = new Float32Array(EMB);
  const embGeo = new THREE.BufferGeometry();
  embGeo.setAttribute('position', new THREE.BufferAttribute(embPos, 3));
  const embers = new THREE.Points(embGeo, new THREE.PointsMaterial({ color: 0xff8a20, size: 0.6, map: softDotTexture(), transparent: true, opacity: 0.95, depthWrite: false }));
  embers.frustumCulled = false;
  let embNext = 0;
  const tmpV = new THREE.Vector3();

  /** maybe emit embers at `part`; k = glow 0..1 */
  function spawn(part: THREE.Object3D, s: SimState, k: number, dt: number) {
    let n = Math.random() < (k - 0.35) * 4 * dt * 60 ? 1 + Math.floor(k * 3) : 0;
    part.getWorldPosition(tmpV);
    while (n-- > 0) {
      const i = embNext++ % EMB;
      embPos[i * 3] = tmpV.x + (Math.random() - 0.5) * 1.5; embPos[i * 3 + 1] = tmpV.y - 0.3; embPos[i * 3 + 2] = tmpV.z + (Math.random() - 0.5) * 1.5;
      embVel[i * 3] = s.vx * 0.7 + (Math.random() - 0.5) * 3; embVel[i * 3 + 1] = s.vy * 0.7 + Math.random() * 2; embVel[i * 3 + 2] = s.vz * 0.7 + (Math.random() - 0.5) * 3;
      embLife[i] = 0.6 + Math.random() * 0.5;
    }
  }

  /** move the live embers by dt seconds */
  function update(dt: number) {
    for (let i = 0; i < EMB; i++) {
      if (embLife[i] <= 0) { embPos[i * 3 + 1] = -1e5; continue; }
      embLife[i] -= dt;
      for (let k = 0; k < 3; k++) embPos[i * 3 + k] += embVel[i * 3 + k] * dt;
    }
    embGeo.attributes.position.needsUpdate = true;
  }
  function reset() { embLife.fill(0); }
  return { embers, spawn, update, reset };
}
