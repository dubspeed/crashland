// The parachute canopy: packed, inflating, swinging with the airflow, collapsing after touchdown, or
// flying off when cut / torn. Visual only; chute physics is in the sim.
// Entry point: createChute(group, models) -> { chuteRig, update, reset, setCanopyAlpha }.

import * as THREE from 'three';
import type { Models } from '../models.ts';
import type { SimState } from '../sim-types.ts';

/** adds the canopy rig to the lander group */
export function createChute(group: THREE.Group, models: Models) {
  // parachute: rig hangs from the capsule top; canopy model has its origin at the riser confluence
  const chuteRig = new THREE.Group();
  const canopy = models.parachute.clone(true);
  const canopyMats: THREE.Material[] = [];
  canopy.traverse((node) => { const m = node as THREE.Mesh<THREE.BufferGeometry, THREE.Material>; if (m.isMesh) { m.material = m.material.clone(); m.material.side = THREE.DoubleSide; m.material.transparent = true; canopyMats.push(m.material); } });
  canopy.position.y = 0.2;
  chuteRig.add(canopy);
  group.add(chuteRig);
  let canopyAlpha = 1, rigScale = 1;
  let looseChute: { v: THREE.Vector3; t: number; torn: boolean } | null = null; // canopy flying off after cut/tear: { v, t, torn }

  /** re-hang the packed canopy; top = riser height (m), scale = canopy size factor */
  function reset(top: number, scale: number) {
    rigScale = scale;
    if (chuteRig.parent !== group) group.add(chuteRig);
    chuteRig.position.set(0, top, 0); chuteRig.rotation.set(0, 0, 0); chuteRig.scale.setScalar(rigScale);
    chuteRig.visible = false; looseChute = null;
  }

  function update(s: SimState, t: number, dt: number) {
    if (looseChute) {
      // detached canopy drifts away, slowly falling, collapsing if torn
      looseChute.t += dt;
      looseChute.v.y += (-4 - looseChute.v.y) * Math.min(1, dt * 1.5);
      looseChute.v.x *= 1 - dt * 0.8;
      chuteRig.position.addScaledVector(looseChute.v, dt);
      chuteRig.rotation.z += dt * (looseChute.torn ? 1.2 : 0.4);
      const k = Math.min(1, looseChute.t / 1.5);
      canopy.scale.set(1 - k * (looseChute.torn ? 0.8 : 0.5), 1, 1 - k * (looseChute.torn ? 0.8 : 0.5));
      if (looseChute.t > 10) chuteRig.visible = false;
      return;
    }
    if (s.chute === 'stowed') { chuteRig.visible = false; return; }
    if ((s.chute === 'cut' || s.chute === 'torn') && chuteRig.parent === group) {
      group.parent!.attach(chuteRig);
      looseChute = { v: new THREE.Vector3(s.vx * 0.5, s.vy * 0.4 + 6, s.vz * 0.5), t: 0, torn: s.chute === 'torn' };
      return;
    }
    if (s.status === 'crashed') { chuteRig.visible = false; return; }
    chuteRig.visible = true;
    for (const m of canopyMats) m.opacity = canopyAlpha;
    const deploy = Math.min(1, s.chuteT / 0.5); // pulled out of the pack before it inflates
    const air = s.planet.rho > 0;
    let w = air ? 0.12 + 0.88 * s.chuteOpen : 0.06;
    let h = deploy * (air ? 1 : 0.55);
    let fade = 1;
    if (s.status === 'landed') {
      // canopy collapses and sinks away after touchdown
      const k = Math.min(1, (t - (chuteRig.userData.landT ??= t)) / 1.8);
      h *= 1 - k * 0.7; w *= 1 - k * 0.5; fade = 1 - k;
    } else chuteRig.userData.landT = undefined;
    for (const m of canopyMats) m.opacity = fade * canopyAlpha;
    chuteRig.visible = fade > 0.01;
    canopy.scale.set(w, h, w);
    // the canopy stays roughly vertical in the world while the lander swings below it
    // canopy lies along the relative airflow
    const flowX = air ? Math.atan2(s.windX - s.vx, Math.max(3, -s.vy)) : 0;
    const flowZ = air ? Math.atan2(s.windZ - s.vz, Math.max(3, -s.vy)) : 0;
    // steering: the pilot pulls the risers, the canopy leans the way it glides
    chuteRig.userData.sx = (chuteRig.userData.sx ?? 0) + ((s.steerX || 0) - (chuteRig.userData.sx ?? 0)) * 0.08;
    chuteRig.userData.sz = (chuteRig.userData.sz ?? 0) + ((s.steerZ || 0) - (chuteRig.userData.sz ?? 0)) * 0.08;
    chuteRig.rotation.set(-s.b * 0.85 + flowZ * 0.9 + chuteRig.userData.sz * 0.3, 0, -s.a * 0.85 - flowX * 0.9 - chuteRig.userData.sx * 0.3 + Math.sin(t * 1.3) * 0.04 + (air ? 0 : 0.6));
  }
  /** see-through canopy (camera looking down), 0..1 */
  function setCanopyAlpha(a: number) {
    canopyAlpha = a;
    for (const m of canopyMats) m.depthWrite = a > 0.9;
  }
  return { chuteRig, update, reset, setCanopyAlpha };
}
