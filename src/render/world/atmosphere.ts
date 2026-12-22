// The look of a planet's air and sky: background, fog, light colours, stars, and how they change with
// height. Builds no geometry. Entry point: createAtmosphere -> { setLook(planet), setAir(air, dip) }.

import * as THREE from 'three';
import { surfaceR } from '../../sim/index.ts';
import type { Planet } from '../sim-types.ts';
import type { Lights } from './lights.ts';
import type { createStars } from './stars.ts';
import type { createSky } from './sky.ts';
import type { createDust } from './dust.ts';

/** what the atmosphere colours */
export interface AtmosphereParts {
  lights: Lights; stars: ReturnType<typeof createStars>; dust: ReturnType<typeof createDust>;
  sky: ReturnType<typeof createSky>['sky']; skyUni: ReturnType<typeof createSky>['skyUni'];
}

/** keeps the planet's base colours between setLook and setAir */
export function createAtmosphere(scene: THREE.Scene, { lights, stars, dust, sky, skyUni }: AtmosphereParts) {
  const { hemi, sun } = lights;
  let skyBase: { horizon: THREE.Color; zenith: THREE.Color; fog: THREE.Color; bg: THREE.Color } | null = null, starBase = 0;

  /** colours and haze for planet p */
  function setLook(p: Planet) {
    scene.background = new THREE.Color(p.sky);
    // haze: none in vacuum, thicker the denser the air (orbit levels see tens of kilometres)
    const haze = surfaceR(p) ? (p.rho === 0 ? [80000, 300000] : p.rho < 0.1 ? [3000, 50000] : p.rho < 2 ? [2500, 32000] : [1500, 18000]) : null;
    scene.fog = new THREE.Fog(p.fog, haze ? haze[0] : 150, haze ? haze[1] : p.stars ? 2600 : 1400);
    stars.scale.setScalar(surfaceR(p) ? 10 : 1);
    hemi.color.set(p.sky).lerp(new THREE.Color(0xffffff), 0.6);
    hemi.groundColor.set(p.ground2);
    hemi.intensity = surfaceR(p) ? 0.35 : p.stars ? 0.6 : 1.0;
    lights.hemiBase = hemi.intensity;
    sun.color.set(p.sun);
    stars.material.opacity = p.stars ? 1 : p.id.startsWith('brontes') ? 0.45 : 0;
    starBase = stars.material.opacity;
    sky.visible = p.rho > 0;
    skyBase = { horizon: new THREE.Color(p.fog), zenith: new THREE.Color(p.sky).multiplyScalar(0.6), fog: new THREE.Color(p.fog), bg: new THREE.Color(p.sky) };
    skyUni.uHorizon.value.copy(skyBase.horizon); skyUni.uZenith.value.copy(skyBase.zenith);
    stars.visible = stars.material.opacity > 0;
    dust.points.material.color.set(p.stars ? 0xbfc6d6 : 0xffffff);
  }

  /** air: 0 (space) .. 1 (ground density); dip: how far the horizon sinks below eye level (rad) */
  function setAir(air: number, dip: number) {
    if (!skyBase) return;
    skyUni.uAir.value = air; skyUni.uDip.value = Math.sin(dip);
    // distant haze and the background follow the sky; stars come out as the air thins
    if (sky.visible) {
      scene.fog!.color.copy(skyUni.uSpace.value).lerp(skyBase.fog, Math.pow(air, 0.6));
      (scene.background as THREE.Color).copy(skyUni.uSpace.value).lerp(skyBase.bg, air);
      stars.material.opacity = Math.max(starBase, Math.pow(1 - air, 2));
      stars.visible = stars.material.opacity > 0.02;
    }
  }
  return { setLook, setAir };
}
