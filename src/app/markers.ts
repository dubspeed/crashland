// Aiming aids on the ground: a ring right below the lander and a cross where it would hit if it kept falling.
// 3D objects only; the screen markers for things too small or off screen are in screen-marks.ts.
// Entry points: setupMarkers once, updateMarkers every frame (before the camera moves).
import * as THREE from 'three';
import * as S from '../sim/index.ts';
import { orbitMap } from './map.ts';
import { onAnyPad } from './rating.ts';
import { camera, scene, world } from './scene.ts';
import { app } from './state.ts';

const markMat = new THREE.MeshBasicMaterial({ color: 0x8fe3ff, transparent: true, opacity: 0.85, depthWrite: false, depthTest: false });
const belowRing = new THREE.Mesh(new THREE.RingGeometry(2.1, 2.5, 32).rotateX(-Math.PI / 2), markMat);
// the predicted touchdown point: one cross (dark outline, bright bars, a dashed ring) plus a thin light beam
// standing up from it, so it can be seen from the side too; orange, green when it is on the pad
/** the predicted touchdown point; hidden while there is no prediction */
export const impact = new THREE.Group();
const impactMat = new THREE.MeshBasicMaterial({ color: 0xffb547, transparent: true, opacity: 0.98, depthWrite: false, depthTest: false });
const outlineMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.55, depthWrite: false, depthTest: false });
for (const r of [0, Math.PI / 2]) {
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 1.25).rotateX(-Math.PI / 2).rotateY(r + Math.PI / 4), outlineMat);
  shadow.renderOrder = 19.5;
  const bar = new THREE.Mesh(new THREE.PlaneGeometry(5, 0.75).rotateX(-Math.PI / 2).rotateY(r + Math.PI / 4), impactMat);
  bar.renderOrder = 20;
  impact.add(shadow, bar);
}
const impactRing = new THREE.Mesh(new THREE.RingGeometry(3.3, 3.65, 40).rotateX(-Math.PI / 2), impactMat);
impactRing.renderOrder = 20;
const beamMat = new THREE.MeshBasicMaterial({ color: 0xffb547, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending });
const impactBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1, 6, 1, true).translate(0, 0.5, 0), beamMat);
impact.add(impactRing, impactBeam);
belowRing.renderOrder = 19;

/** put the markers into the scene */
export function setupMarkers(): void { scene.add(belowRing, impact); }

/** place ring and cross for this frame; also refreshes the orbit map's predicted path while the map is open */
export function updateMarkers(): void {
  const { s, time } = app;
  const on = app.mode === 'flight' && s.status === 'flying';
  belowRing.visible = impact.visible = on;
  if (!on) return;
  belowRing.position.set(s.x, S.terrainHeight(s.x, s.z) + 0.15, s.z);
  const alt = Math.max(0, S.altitude(s));
  // predicted touchdown without thrust (gravity, drag, wind, canopy), shared with the HUD compass
  // the forward integration is the costliest bit per frame: refresh it ~12 times a second
  // the prediction itself is refreshed inside the simulation step (S.advance); the orbit map's path is
  // computed here, a few times a second, only while the map is open
  if (orbitMap.visible && (s.predPathAt === undefined || time - s.predPathAt > 0.25 || time < s.predPathAt)) {
    s.predPath = []; S.predictImpact(s, s.predPath); s.predPathAt = time;
  }
  const pred = s.pred;
  impact.visible = !!pred;
  if (pred) world.toRender(pred.x, S.terrainHeight(pred.x, pred.z) + 0.2, pred.z, impact.position, impact.quaternion);
  // size: never smaller than ~44 px on screen (far below a high lander), grows with height as before
  let k = Math.min(6, 1 + alt / 120);
  if (pred) {
    const depth = impact.position.distanceTo(camera.position);
    const minK = (44 / innerHeight) * 2 * depth * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / 7.5;
    k = Math.max(k, Math.min(minK, 400));
    // green only when it really is on the pad
    const onPad = onAnyPad(pred);
    impactMat.color.set(onPad ? 0x5fe0a0 : 0xffb547); beamMat.color.copy(impactMat.color);
    // the beam reaches up to the lander's height (in the cross's own scale)
    impactBeam.scale.set(1, Math.max(5, alt + 20) / k, 1);
  }
  impact.scale.setScalar(k); belowRing.scale.setScalar(Math.min(4, 1 + alt / 200));
}
