// Per-frame animation of what stands on the ground: light columns fading near the camera, the windsock,
// the blinking pad lamps. Creates nothing (see pad.ts, side-pads.ts).
// Entry points: fadeBeams, swingSock, blinkLamps.

import * as THREE from 'three';
import type { GroundFrame } from './curve.ts';

/** horizontal wind (m/s) */
export interface Wind { x: number; z: number }

const _g = new THREE.Vector3();

/** fade the main and side-pad light columns by camera position */
export function fadeBeams(camera: THREE.Camera, { curveR, ground }: GroundFrame, sideGroup: THREE.Group | null) {
  const beam = ground?.userData.beam;
  if (beam) {
    // fade out near the column, and when looking along it from close to its axis (seen from inside, the
    // 8-sided cylinder becomes a big see-through polygon over the screen)
    const lp = beam.worldToLocal(_g.copy(camera.position)), axis = Math.hypot(lp.x, lp.z);
    beam.material.opacity = (curveR ? 0.22 : 0.12) * Math.min(1, Math.max(0, (camera.position.distanceTo(beam.getWorldPosition(_g)) - 90) / 400))
      * Math.min(1, Math.max(0, (axis - 25) / 60));
  }
  if (sideGroup) for (const g of sideGroup.children) {
    const b = g.userData.beam;
    if (b) b.material.opacity = 0.32 * Math.min(1, Math.max(0, (camera.position.distanceTo(g.getWorldPosition(_g)) - 60) / 300));
  }
}

/** point the windsock downwind; t = seconds */
export function swingSock({ ground }: GroundFrame, wind: Wind, t: number) {
  const ws = Math.hypot(wind.x, wind.z);
  const sock = ground?.userData.sock;
  if (sock) {
    // sock lifts from hanging (0) to horizontal (strong wind) and points downwind, with a little flutter
    const k = Math.min(1, ws / 12);
    sock.parent.userData.yaw ??= 0;
    if (ws > 0.3) sock.userData.yawTarget = -Math.atan2(wind.z, wind.x);
    sock.rotation.set(0, sock.userData.yawTarget ?? 0, 0.15 + k * 1.35 + Math.sin(t * 7) * 0.05 * k, 'YXZ');
  }
}

/** alternate the pad lamps; t = seconds */
export function blinkLamps({ ground }: GroundFrame, t: number) {
  const on = Math.sin(t * 4) > 0;
  ground?.userData.lamps.forEach((l: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>, i: number) => { l.material.color.set(on === (i % 2 === 0) ? 0xff3b2f : 0x441010); });
}
