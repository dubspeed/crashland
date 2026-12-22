// Builder aids on the lander: centre-of-mass marker and thrust axis. Shown / hidden by the app.
// Entry point: createComHelpers(group) -> { com, helpers }.

import * as THREE from 'three';
import { checkerTexture } from './textures.ts';

/** adds the helpers to the lander group; the caller moves com to the centre of mass */
export function createComHelpers(group: THREE.Group) {
  // centre-of-mass marker + thrust axis
  const com = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 8),
    new THREE.MeshBasicMaterial({ map: checkerTexture(), depthTest: false, transparent: true }));
  com.renderOrder = 999;
  const axis = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0.7, 0), new THREE.Vector3(0, 6, 0)]),
    new THREE.LineDashedMaterial({ color: 0x9fe8ff, dashSize: 0.25, gapSize: 0.18, depthTest: false, transparent: true, opacity: 0.8 }));
  axis.computeLineDistances(); axis.renderOrder = 998;
  const helpers = new THREE.Group(); helpers.add(com, axis);
  group.add(helpers);
  return { com, helpers };
}
