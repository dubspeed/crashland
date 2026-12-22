// Dust particles in a box around the camera: they give a sense of speed and drift with the wind.
// Entry point: createDust(scene) -> { points, drift(wind, dt), wrap(camera) }.

import * as THREE from 'three';
import type { Wind } from './pad-effects.ts';

/** adds the dust to the scene */
export function createDust(scene: THREE.Scene) {
  // dust particles around the camera give a sense of speed
  const DUST = 700, BOX = 140;
  const dustPos = new Float32Array(DUST * 3);
  for (let i = 0; i < dustPos.length; i++) dustPos[i] = (Math.random() - 0.5) * BOX;
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.18, transparent: true, opacity: 0.55, depthWrite: false }));
  dust.frustumCulled = false;
  scene.add(dust);

  /** blow the particles along with the wind (m/s) for dt seconds */
  function drift(wind: Wind, dt: number) {
    for (let i = 0; i < DUST; i++) { dustPos[i * 3] += wind.x * dt; dustPos[i * 3 + 2] += wind.z * dt; }
  }
  /** keep every particle inside the box around the camera */
  function wrap(camera: THREE.Camera) {
    // wrap dust inside a box around the camera
    for (let i = 0; i < DUST; i++) {
      for (let k = 0; k < 3; k++) {
        const c = camera.position.getComponent(k);
        let v = dustPos[i * 3 + k];
        if (v < c - BOX / 2) v += BOX; else if (v > c + BOX / 2) v -= BOX;
        dustPos[i * 3 + k] = v;
      }
    }
    dustGeo.attributes.position.needsUpdate = true;
  }
  return { points: dust, drift, wrap };
}
