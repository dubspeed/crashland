// Wireframe stand-ins in the 3D scene for parts that are not built in (empty slots, optional parts left
// out). Hides the real part while its slot is empty.
// Main entry point: createGhosts(session) -> ghosts, ghostMat, update.
import * as THREE from 'three';
import type { Component } from '../../game/sim-types.ts';
import { SLOT_OF } from './parts.ts';
import type { Session } from './session.ts';

/** type guard: a scene object that is a mesh */
export const isMesh = (o: THREE.Object3D): o is THREE.Mesh => !!(o as THREE.Mesh).isMesh;

/** clone the ship's parts as ghosts (once per builder) */
export function createGhosts(session: Session) {
  const { S, ship, state, getBuild, effBuild, partOpen } = session;
  const ghostMat = new THREE.MeshBasicMaterial({ color: 0x6fe3ff, transparent: true, opacity: 0.16, depthWrite: false, wireframe: true });
  const ghosts: Record<string, THREE.Object3D> = {};
  for (const id of ['chute', 'shield', 'solarL', 'solarR', 'engine', 'tankL', 'tankR', 'battery', 'legs']) {
    const g = ship.parts[id].clone(true);
    g.traverse((m) => { if (isMesh(m)) { m.material = ghostMat; m.castShadow = false; } });
    g.userData = { ghostOf: id };
    ghosts[id] = g;
  }
  function update() {
    const spec = S.makeSpec(effBuild(getBuild()));
    // an empty slot: its part only as a ghost (the real one hidden until it is chosen)
    for (const [id, o] of Object.entries(ship.parts)) if (SLOT_OF[id] && o.parent === ship.group) o.visible = !(state.active && partOpen(id));
    for (const [id, g] of Object.entries(ghosts)) {
      const opt = ['chute', 'shield', 'solarL', 'solarR'].includes(id);
      const show = state.active && (partOpen(id) || (opt && !spec.ids.has(id)));
      if (show && g.parent !== ship.group) ship.group.add(g);
      if (!show && g.parent) g.parent.remove(g);
      if (show) {
        const c = ([...S.COMPONENTS, S.SHIELD] as Component[]).find((x) => x.id === id)!, lay = S.layout(getBuild());
        g.position.set(...((lay.pos as Record<string, number[]>)[id] ?? c.pos) as [number, number, number]); g.rotation.set(0, c.mirror ? Math.PI : 0, 0);
      }
    }
  }

  return { ghosts, ghostMat, update };
}
