// The sky dome shader of planets with air: horizon to zenith, black space as the air thins, a limb glow
// from orbit. Colours and visibility are set by atmosphere.ts.
// Entry point: createSky(scene) -> { sky, skyUni }.

import * as THREE from 'three';

/** adds the dome to the scene */
export function createSky(scene: THREE.Scene) {
  // sky dome (planets with air): horizon colour fading to a darker zenith, and to black space as the air
  // thins; a thin glowing limb at the (dipped) horizon when seen from high up
  const skyUni = { uHorizon: { value: new THREE.Color() }, uZenith: { value: new THREE.Color() }, uSpace: { value: new THREE.Color(0x05060c) }, uAir: { value: 1 }, uDip: { value: 0 } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), new THREE.ShaderMaterial({
    uniforms: skyUni, side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false,
    vertexShader: /* glsl */ `varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uHorizon; uniform vec3 uZenith; uniform vec3 uSpace; uniform float uAir; uniform float uDip;
      varying vec3 vD;
      void main() {
        float e = normalize(vD).y + uDip;                 // elevation above the visible horizon
        vec3 air = mix(uHorizon, uZenith, smoothstep(0.0, 0.7, e));
        vec3 col = mix(uSpace, air, uAir);
        float limb = exp(-abs(e) * 30.0) * (1.0 - uAir) * 0.8; // thin bright band from orbit
        col += uHorizon * limb;
        gl_FragColor = vec4(col, 1.0);
      }`,
  }));
  sky.renderOrder = -100; sky.frustumCulled = false;
  sky.scale.setScalar(5000);
  scene.add(sky);
  return { sky, skyUni };
}
