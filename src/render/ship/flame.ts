// The main engine's flame cones and their light. Look only; thrust comes from the sim.
// Entry point: createFlame(group) -> { flame, setNozzle(y, k), update(throttle), reset() }.

import * as THREE from 'three';

/** adds the flame to the lander group */
export function createFlame(group: THREE.Group) {
  let flameK = 1;

  // engine flame
  const flame = new THREE.Group();
  flame.position.set(0, 0.72, 0);
  const cone = (r: number, h: number, color: number, op: number) => {
    const g = new THREE.ConeGeometry(r, h, 10, 1, true).rotateX(Math.PI).translate(0, -h / 2, 0);
    return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  };
  const outer = cone(0.7, 5, 0xff7a1a, 0.55), inner = cone(0.42, 3, 0xfff1b0, 0.9);
  flame.add(outer, inner);
  const glow = new THREE.PointLight(0xff8a30, 0, 40, 1.5);
  glow.position.y = -1.5;
  flame.add(glow);
  group.add(flame);

  /** engine variant: nozzle height (m) and size factor */
  function setNozzle(y: number, k: number) { flame.position.y = y; flameK = k; }
  /** thr = throttle 0..1, flickers on every call */
  function update(thr: number) {
    const flick = 0.9 + Math.random() * 0.2;
    flame.visible = thr > 0.01;
    flame.scale.set((0.6 + thr * 0.4) * flameK, (0.25 + thr) * flick, (0.6 + thr * 0.4) * flameK);
    glow.intensity = thr * 60 * flick;
  }
  return { flame, setNozzle, update };
}
