// Heat glow: tints every part's emissive by its temperature and asks for embers from the glowing ones.
// Reads temperatures from the sim; destroys nothing (see loose-parts.ts).
// Entry points: updateHeat, restoreEmissive.

import * as THREE from 'three';
import type { Component, SimState } from '../sim-types.ts';
import type { PartMesh, Parts } from './parts.ts';
import type { createEmbers } from './embers.ts';

// heat: every material keeps its base emissive (modelFor) so glowing can blend on top of it
const heatCol = new THREE.Color();
function heatColor(k: number) { // dark red -> orange -> yellow-white
  return k < 0.5 ? heatCol.setRGB(0.55 + k * 0.9, 0.05 + k * 0.5, 0) : heatCol.setRGB(1, 0.3 + (k - 0.5) * 1.1, (k - 0.5) * 0.6);
}

/** back to the cold look of every part */
export function restoreEmissive(parts: Parts) {
  for (const o of Object.values(parts)) o.traverse((node) => {
    const m = node as PartMesh;
    if (m.isMesh) { m.material.emissive.copy(m.material.userData.base.color); m.material.emissiveIntensity = m.material.userData.base.i; }
  });
}

/** glow of the parts for this frame; embers only from parts still attached to `group` */
export function updateHeat(s: SimState, dt: number, parts: Parts, group: THREE.Group, embers: ReturnType<typeof createEmbers>) {
  for (const c of s.spec.comps as unknown as Component[]) {
    if (!c.heat) continue;
    const part = parts[c.id];
    const k = Math.min(1, Math.max(0, (s.temp[c.id] - 140) / (c.heat[1] - 140)));
    const col = heatColor(k);
    part.traverse((node) => {
      const m = node as PartMesh;
      if (!m.isMesh) return;
      const b = m.material.userData.base;
      m.material.emissive.copy(b.color).lerp(col, Math.min(1, k * 1.4));
      m.material.emissiveIntensity = Math.max(b.i, k * 2.2);
    });
    // embers from glowing parts that are still attached
    if (k > 0.4 && part.parent === group && s.status === 'flying') embers.spawn(part, s, k, dt);
  }
}
