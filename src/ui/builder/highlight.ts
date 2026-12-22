// Per frame in the 3D view: the turntable rings, the glow of the chosen / hovered slot, and the "pop" of
// parts that just changed (scales them, restored before the ship updates).
// Main entry point: createHighlight(session, ghosts) -> frame, beforeUpdate, clearPops, removeDeck.
import * as THREE from 'three';
import { isMesh, type createGhosts } from './ghosts.ts';
import { PARTS_OF } from './parts.ts';
import type { Session } from './session.ts';

/** where the lander stands (m) */
export interface LanderPos { x: number; y: number; z: number }

/** highlighting for one builder */
export function createHighlight(session: Session, { ghosts, ghostMat }: ReturnType<typeof createGhosts>) {
  const { ship, state } = session;
  const tint = new THREE.Color(0x3ad8ff);
  const ring = new THREE.Mesh(new THREE.RingGeometry(3.4, 3.55, 72).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0x6fe3ff, transparent: true, opacity: 0.55, depthWrite: false }));
  const ticks = new THREE.Mesh(new THREE.RingGeometry(3.6, 4.0, 48, 1, 0, Math.PI * 2).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0x6fe3ff, transparent: true, opacity: 0.08, depthWrite: false }));
  const deck = new THREE.Group(); deck.add(ring, ticks);
  function frame(s: LanderPos, dt: number, time: number) {
    if (!state.active) return;
    const { slot, hover, pulse } = state;
    // turntable under the lander
    if (deck.parent !== ship.group.parent && ship.group.parent) ship.group.parent.add(deck);
    deck.position.set(s.x, s.y + 0.06, s.z);
    // highlight: chosen slot glows (pulsing), hovered slot lighter; a part that just changed pops
    pulse.t = Math.min(1, pulse.t + dt / 0.45);
    const glow: Record<string, number> = {};
    for (const id of PARTS_OF[hover!] ?? []) glow[id] = 0.25;
    for (const id of PARTS_OF[slot!] ?? []) glow[id] = 0.35 + 0.2 * Math.sin(time * 4);
    for (const [id, k] of Object.entries(glow)) {
      const p = ship.parts[id];
      if (p.parent !== ship.group) continue;
      p.traverse((m) => { if (isMesh(m)) { const mat = m.material as THREE.MeshStandardMaterial; mat.emissive.lerp(tint, k); mat.emissiveIntensity = Math.max(mat.emissiveIntensity, 0.6); } });
    }
    for (const g of Object.values(ghosts)) g.visible = true;
    ghostMat.opacity = 0.14 + (slot && PARTS_OF[slot].some((id) => ghosts[id]?.parent) ? 0.2 + 0.1 * Math.sin(time * 4) : 0);
    if (pulse.t < 1) {
      const k = 1 + Math.sin(pulse.t * Math.PI) * 0.14;
      for (const id of pulse.ids) {
        const p = ship.parts[id]; if (p?.parent !== ship.group) continue;
        if (!baseScale.has(p)) baseScale.set(p, p.scale.clone());
        p.scale.copy(baseScale.get(p)!).multiplyScalar(k);
      }
    }
  }
  // the pop scales parts each frame: put them back to their built size first
  const baseScale = new Map<THREE.Object3D, THREE.Vector3>();
  function beforeUpdate() {
    for (const [p, sc] of baseScale) p.scale.copy(sc);
    if (state.pulse.t >= 1) baseScale.clear();
  }
  /** forget the saved sizes (the parts were rebuilt) */
  const clearPops = () => { baseScale.clear(); };
  /** take the turntable out of the scene */
  const removeDeck = () => { deck.parent?.remove(deck); };

  return { frame, beforeUpdate, clearPops, removeDeck };
}
