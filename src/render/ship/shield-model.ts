// The heat shield model, built in code to fit the engine's nozzle. Geometry only.
// Entry point: shieldModel(exitR, color); exitR = nozzle exit radius in metres.

import * as THREE from 'three';

/** heat shield: a dark ablative cone ring around the nozzle (no Blender model needed) */
export function shieldModel(exitR = 0.78, color = 0x3a2b22) {
  // the inner edge hugs the nozzle exit of the chosen engine (radius exitR), the rim stays at 1.8 m
  const k = exitR / 0.78;
  const prof = [[0.62 * k, 0.16], [0.7 * k, 0.18], [1.78, -0.02], [1.8, -0.1], [1.7, -0.12], [0.6 * k, 0.06]].map(([r, y]) => new THREE.Vector2(r, y));
  const mesh = new THREE.Mesh(new THREE.LatheGeometry(prof, 28), new THREE.MeshStandardMaterial({ color, roughness: 0.95, metalness: 0.05, flatShading: true }));
  mesh.castShadow = true;
  const g = new THREE.Group(); g.add(mesh);
  return g;
}
