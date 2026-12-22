// Which part of the lander is under a screen point (raycast, with a ring around the tap for fingers).
// Reads the scene, changes nothing.
// Main entry point: createPicker(session, ghosts) -> pick(x, y, reach).
import * as THREE from 'three';
import type { SlotId } from '../../game/sim-types.ts';
import { SLOT_OF } from './parts.ts';
import type { Session } from './session.ts';

/** the part hit (component id) and its slot (null or undefined: a fixed part) */
export interface PartHit { id: string; slot: SlotId | null | undefined }

/** picking for one builder */
export function createPicker(session: Session, ghosts: Record<string, THREE.Object3D>) {
  const { ship, camera, canvas } = session;
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  // fingers are wide and the legs and the chute pack are thin: try a small ring around the tap as well
  function pick(x: number, y: number, reach = 14): PartHit | null {
    const h = pickAt(x, y);
    if (h || !reach) return h;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2, r = pickAt(x + Math.cos(a) * reach, y + Math.sin(a) * reach);
      if (r) return r;
    }
    return null;
  }
  function pickAt(x: number, y: number): PartHit | null {
    const r = canvas.getBoundingClientRect();
    ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const objs = [...Object.values(ship.parts).filter((o) => o.parent === ship.group), ...Object.values(ghosts).filter((g) => g.parent)];
    // real parts first: the wireframe ghosts of missing parts only catch taps that hit nothing else
    let ghost: string | null = null;
    for (const h of ray.intersectObjects(objs, true)) {
      let o: THREE.Object3D | null = h.object;
      while (o && !o.userData.component && !o.userData.ghostOf) o = o.parent;
      if (o?.userData.ghostOf) { ghost ??= o.userData.ghostOf; continue; }
      const id = o?.userData.component?.id;
      if (id) return { id, slot: SLOT_OF[id] ?? null };
    }
    return ghost ? { id: ghost, slot: SLOT_OF[ghost] } : null;
  }

  return pick; // client coordinates in px; reach: radius in px also tried around the point
}
