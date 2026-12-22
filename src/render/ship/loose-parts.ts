// Parts that left the lander: blown off by heat or dropped by a decoupler, tumbling on their own.
// Visual only; the sim already accounts for the lost mass.
// Entry point: createLooseParts(group, parts) -> { blowOff, drop, update, clear }.

import * as THREE from 'three';
import { density as S_density } from '../../sim/index.ts';
import type { SimState } from '../sim-types.ts';
import type { Parts } from './parts.ts';

/** a detached part; g / air / life only for dropped parts (m/s², 1/s, s) */
interface Loose { obj: THREE.Object3D; t: number; v: THREE.Vector3; w: THREE.Vector3; g?: number; air?: number; life?: number }

/** `group` is the lander group the parts hang in */
export function createLooseParts(group: THREE.Group, parts: Parts) {
  const loose: Loose[] = []; // parts that blew off: { obj, v, w, t }

  /** remove them all from the scene */
  function clear() {
    for (const l of loose) l.obj.parent?.remove(l.obj);
    loose.length = 0;
  }

  function update(dt: number) {
    // parts that blew off: tumble away, decelerated hard by the air (they fall behind = fly up on screen)
    for (const l of loose) {
      l.t += dt;
      if (l.g !== undefined) {
        // dropped part: gravity like the lander, plus extra braking in air
        l.v.y -= l.g * dt; l.v.multiplyScalar(1 - Math.min(0.5, l.air! * dt));
        l.obj.position.addScaledVector(l.v, dt);
        l.obj.rotation.x += l.w.x * dt; l.obj.rotation.z += l.w.z * dt;
        if (l.t > l.life!) l.obj.visible = false;
        continue;
      }
      l.v.y += (-12 - l.v.y) * Math.min(1, dt * 1.2);
      l.v.x *= 1 - dt * 0.5;
      l.obj.position.addScaledVector(l.v, dt);
      l.obj.rotation.x += l.w.x * dt; l.obj.rotation.z += l.w.z * dt;
      if (l.t > 8) l.obj.visible = false;
    }
  }

  /** A component overheated: detach it and send it tumbling. Returns its world position. */
  function blowOff(id: string, s: SimState) {
    const part = parts[id];
    if (part.parent !== group) return null;
    group.parent!.attach(part);
    const side = Math.sign(part.userData.component.pos[0]) || (Math.random() - 0.5);
    loose.push({ obj: part, t: 0, v: new THREE.Vector3(s.vx + side * (5 + Math.random() * 4), s.vy * 0.85 + 6, s.vz + (Math.random() - 0.5) * 6), w: new THREE.Vector3(Math.random() * 6 - 3, 0, Math.random() * 6 - 3) });
    return part.getWorldPosition(new THREE.Vector3());
  }

  /** decoupler: the part separates cleanly, pushed off along the lander's axis; it falls away with the
   *  lander's own speed (in air it is braked harder than the lander and drops behind) */
  function drop(id: string, s: SimState) {
    const part = parts[id];
    if (part.parent !== group) return;
    group.parent!.attach(part);
    const u = new THREE.Vector3(0, 1, 0).applyQuaternion(group.quaternion);
    loose.push({ obj: part, t: 0, v: new THREE.Vector3(s.vx, s.vy, s.vz).addScaledVector(u, -4), w: new THREE.Vector3((Math.random() - 0.5) * 0.8, 0, (Math.random() - 0.5) * 0.8),
      g: s.planet.g, air: Math.min(1.5, Math.sqrt(S_density(s)) * 0.6), life: 14 });
  }
  return { blowOff, drop, update, clear };
}
