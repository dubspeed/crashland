// Sun (with its shadow box) and hemisphere light; the sun follows the lander, or stands still in the
// planet frame on orbit levels. Does not set planet colours (atmosphere.ts).
// Entry point: createLights(scene) -> { hemi, sun, setSun, follow }.

import * as THREE from 'three';
import { SUN } from '../../sim/index.ts';
import type { GroundFrame } from './curve.ts';

/** adds the lights to the scene */
export function createLights(scene: THREE.Scene) {
  const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1.0);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffffff, 2.4);
  sun.castShadow = true;
  const mobile = matchMedia('(pointer: coarse)').matches;
  sun.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -25, right: 25, top: 25, bottom: -25, near: 1, far: 200 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  scene.add(sun, sun.target);

  /** hemiBase = the planet's ambient strength; orbitSun / dayK see setSun */
  const lights = { hemi, sun, orbitSun: false, dayK: 1, hemiBase: 1, setSun, follow };
  const _sd = new THREE.Vector3();
  /** orbit levels: sun from the planet's frame, daylight 0..1 where the lander is (normal levels: off) */
  function setSun(on: boolean, k = 1) { lights.orbitSun = on; lights.dayK = k; if (!on) { sun.intensity = 2.4; hemi.intensity = lights.hemiBase; } }
  /** aim sun and shadow box at the lander (focus, render coords) */
  function follow(focus: THREE.Vector3, { curveR, ground }: GroundFrame) {
    // orbit level: the sun stands still in the planet's frame (sim SUN), so it moves across the sky as the
    // lander flies round; in the planet's shadow it goes out (and the ambient light dims)
    if (curveR && lights.orbitSun) {
      const k = Math.max(1, focus.y / 60);
      _sd.set(SUN[0], SUN[1], SUN[2]); if (ground) _sd.applyQuaternion(ground.quaternion);
      sun.position.copy(focus).addScaledVector(_sd, 89 * k);
      sun.intensity = 2.4 * lights.dayK; hemi.intensity = lights.hemiBase * (0.3 + 0.7 * lights.dayK);
    } else if (curveR) { const k = Math.max(1, focus.y / 60); sun.position.set(focus.x + 70 * k, focus.y + 32 * k, focus.z + 45 * k); }
    else sun.position.set(focus.x + 30, focus.y + 60, focus.z + 25);
    sun.target.position.copy(focus);
    // the shadow box must reach the ground below a high lander, else its far end cuts straight edges into it
    // high up the box also widens to cover all the ground in view (the lander's own shadow is invisible from
    // there anyway); near the ground it shrinks back to a sharp 50 m box
    const far = Math.max(200, Math.min(30000, focus.y * 4 + 300)), half = Math.max(25, Math.min(12000, focus.y * 3));
    const sc = sun.shadow.camera;
    if (Math.abs(far - sc.far) > 20 || Math.abs(half - sc.right) > 5) {
      sc.far = far; sc.left = sc.bottom = -half; sc.right = sc.top = half; sc.updateProjectionMatrix();
    }
  }
  return lights;
}

/** what createLights returns */
export type Lights = ReturnType<typeof createLights>;
