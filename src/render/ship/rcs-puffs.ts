// Side thruster (RCS) puffs at the four jet blocks, driven by the torque the sim reports.
// Particles only; applies no forces.
// Entry point: createPuffs(group) -> { puffs, update(s, dt), reset(spec) }.

import * as THREE from 'three';
import { makeSpec, RCS_TORQUE } from '../../sim/index.ts';
import type { SimState, Spec } from '../sim-types.ts';

/** adds the particle cloud to the lander group */
export function createPuffs(group: THREE.Group) {
  // side thrusters (RCS): short white puffs at the four jet blocks near the top, pointing away from the push
  const PUFF = 120;
  const pPos = new Float32Array(PUFF * 3), pVel = new Float32Array(PUFF * 3), pLife = new Float32Array(PUFF);
  const pGeo = new THREE.BufferGeometry(); pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const puffs = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: 0xeaf4ff, size: 0.75, map: null, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending }));
  puffs.frustumCulled = false; pLife.fill(0);
  group.add(puffs);
  let pNext = 0;
  const jetsAt = (spec: Spec) => { const y = spec?.ids?.has('capsule') ? 4.05 : 3.6; return [[0.6, y, 0.6], [-0.6, y, 0.6], [0.6, y, -0.6], [-0.6, y, -0.6]]; };
  let jets = jetsAt(makeSpec());
  function update(s: SimState, dt: number) {
    const on = s.status === 'flying';
    // torque a > 0 tips the top towards -x: the jets up there blow towards +x; torque b > 0 tips it to +z: they blow to -z
    const ka = on ? Math.min(1, Math.abs(s._tauA || 0) / RCS_TORQUE) : 0, kb = on ? Math.min(1, Math.abs(s._tauB || 0) / RCS_TORQUE) : 0;
    const emit = (k: number, dir: number[]) => {
      if (k < 0.03) return;
      let n = Math.random() < k * dt * 90 ? 1 + Math.floor(k * 2) : 0;
      while (n-- > 0) {
        const j = jets[Math.floor(Math.random() * 4)], i = pNext++ % PUFF;
        pPos[i * 3] = j[0] + dir[0] * 0.2; pPos[i * 3 + 1] = j[1]; pPos[i * 3 + 2] = j[2] + dir[2] * 0.2;
        pVel[i * 3] = dir[0] * (5 + Math.random() * 3) + (Math.random() - 0.5) * 1.5;
        pVel[i * 3 + 1] = (Math.random() - 0.5) * 1.5;
        pVel[i * 3 + 2] = dir[2] * (5 + Math.random() * 3) + (Math.random() - 0.5) * 1.5;
        pLife[i] = 0.18 + Math.random() * 0.12;
      }
    };
    emit(ka, [Math.sign(s._tauA || 0), 0, 0]);
    emit(kb, [0, 0, -Math.sign(s._tauB || 0)]);
    let alive = 0;
    for (let i = 0; i < PUFF; i++) {
      if (pLife[i] <= 0) { pPos[i * 3 + 1] = -1e5; continue; }
      pLife[i] -= dt; alive++;
      for (let k = 0; k < 3; k++) { pPos[i * 3 + k] += pVel[i * 3 + k] * dt; pVel[i * 3 + k] *= 1 - dt * 3; }
    }
    puffs.visible = alive > 0;
    if (alive) pGeo.attributes.position.needsUpdate = true;
  }

  /** jet positions for this lander, old puffs gone */
  function reset(spec: Spec) { jets = jetsAt(spec); pLife.fill(0); }
  return { puffs, update, reset };
}
