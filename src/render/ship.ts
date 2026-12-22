// The lander model: assembles the part, flame, chute, puff, heat and loose-part modules (src/render/ship/)
// and poses it from the flight state each frame. Reads the sim state; never changes it.
// Entry point: createShip(models), type Ship.

import * as THREE from 'three';
import { makeSpec, massProps, PIVOT_Y } from '../sim/index.ts';
import type { Models } from './models.ts';
import type { Component, SimState, Spec } from './sim-types.ts';
import { createParts, type PartMesh } from './ship/parts.ts';
import { createFlame } from './ship/flame.ts';
import { createComHelpers } from './ship/com-helpers.ts';
import { createChute } from './ship/chute.ts';
import { createPuffs } from './ship/rcs-puffs.ts';
import { createEmbers } from './ship/embers.ts';
import { updateHeat, restoreEmissive } from './ship/heat.ts';
import { createLooseParts } from './ship/loose-parts.ts';

/** models = loadModels() result; add `group` to the scene */
export function createShip(models: Models) {
  const group = new THREE.Group();
  const { parts, rebuild } = createParts(group, models);
  // (creation order matters: three.js object ids draw from Math.random)
  const flame = createFlame(group);
  const { com, helpers } = createComHelpers(group);
  const chute = createChute(group, models);
  const puffs = createPuffs(group);
  const embers = createEmbers();
  puffs.puffs.material.map = embers.embers.material.map; puffs.puffs.material.needsUpdate = true; // the same soft dot
  let scene: THREE.Object3D | null = null;
  const loose = createLooseParts(group, parts);

  const screenMats: THREE.MeshStandardMaterial[] = [];
  parts.computer.traverse((node) => { const m = node as PartMesh; if (m.isMesh && m.material.name === 'Screen') screenMats.push(m.material); });
  /** rebuild for a lander spec: parts that are not built in leave the group (so debris skips them),
   *  options change the size of engine, tanks, battery, legs and canopy */
  function reset(spec: Spec = makeSpec()) {
    const b = spec.build, nodes = spec.nodes;
    rebuild(spec);
    flame.setNozzle(nodes.flameY, nodes.flameK);
    const rigScale = b.chute === 'large' ? 1.24 : 1;
    puffs.reset(spec);
    group.userData.sink = 0;
    group.userData.physics = false;
    group.quaternion.identity();
    chute.reset(nodes.chuteTop, rigScale);
    loose.clear();
    embers.reset();
    restoreEmissive(parts);
    flame.flame.visible = true;
  }

  // hard landing: legs buckle, ship settles lower
  function damageLegs() {
    parts.legs.scale.set(1.15, 0.8, 1.15);
    group.userData.sink = 0.45;
  }
  let lastT = 0;
  const pivotV = new THREE.Vector3();
  /** pose and effects for flight state s at time t (s) */
  function update(s: SimState, t: number) {
    const dt = Math.min(0.05, Math.max(0, t - lastT)); lastT = t;
    if (!group.userData.physics) {
      // turn about the pivot at centre-of-mass height (same as the flight model's feet), not the foot plane
      group.rotation.set(s.b, 0, s.a);
      pivotV.set(0, PIVOT_Y, 0).applyEuler(group.rotation);
      group.position.set(s.x - pivotV.x, s.y - (group.userData.sink || 0) + PIVOT_Y - pivotV.y, s.z - pivotV.z);
    }
    chute.update(s, t, dt);
    // solar wings fold up around their root at the frame (root is 1.25 m inboard of the panel centre)
    const th = s.panelFold * 1.45;
    for (const id of ['solarL', 'solarR']) {
      const part = parts[id];
      if (part.parent !== group) continue;
      const c = part.userData.component as Component, side = Math.sign(c.pos[0]);
      const rootX = c.pos[0] - side * 1.25;
      part.position.set(rootX + side * 1.25 * Math.cos(th), c.pos[1] + 1.25 * Math.sin(th), c.pos[2]);
      part.rotation.z = th; // the left wing is mirrored via rotation.y = π, so the same z angle folds both up
    }
    if (!scene && group.parent) { scene = group.parent; scene.add(embers.embers); }
    updateHeat(s, dt, parts, group, embers);
    embers.update(dt);
    // parts that blew off: tumble away, decelerated hard by the air (they fall behind = fly up on screen)
    loose.update(dt);
    puffs.update(s, dt);
    const thr = s.status === 'flying' ? s.throttle : 0;
    flame.update(thr);
    const { cx, cy, cz } = massProps(s);
    com.position.set(cx, cy, cz);
    for (const m of screenMats) m.emissiveIntensity = s.powered ? 1 : 0;
  }

  return { group, parts, flame: flame.flame, helpers, reset, update, damageLegs, chuteRig: chute.chuteRig, blowOff: loose.blowOff, drop: loose.drop, setCanopyAlpha: chute.setCanopyAlpha };
}

/** what createShip returns */
export type Ship = ReturnType<typeof createShip>;
