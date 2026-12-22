// The star field: 1500 points on a far sphere. Placement and visibility per planet are set by the caller.
// Entry point: createStars(scene).

import * as THREE from 'three';

/** adds the stars to the scene and returns them */
export function createStars(scene: THREE.Scene) {
  // stars on a far sphere
  const starGeo = new THREE.BufferGeometry();
  const sp: number[] = [];
  for (let i = 0; i < 1500; i++) {
    const v = new THREE.Vector3().randomDirection().multiplyScalar(4000);
    sp.push(v.x, v.y, v.z);
  }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 2, sizeAttenuation: false, fog: false, transparent: true }));
  stars.frustumCulled = false;
  scene.add(stars);
  return stars;
}
