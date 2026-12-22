// Builds the main landing pad into the ground group: deck, markings, lamps, windsock (only with air) and
// the light column. Animation is in pad-effects.ts. Stores lamps / sock / beam in ground.userData.
// Entry point: buildPad(ground, planet, curveR).

import * as THREE from 'three';
import type { Planet } from '../sim-types.ts';

/** curveR > 0 (sphere) makes the light column taller */
export function buildPad(ground: THREE.Group, p: Planet, curveR: number) {
    // landing pad
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(12, 13, 0.5, 8).translate(0, -0.23, 0),
      new THREE.MeshStandardMaterial({ color: 0x7c8088, roughness: 0.8, flatShading: true }));
    pad.rotation.y = Math.PI / 8;
    pad.receiveShadow = true;
    const mark = new THREE.MeshStandardMaterial({ color: 0xf2c230, roughness: 0.6, emissive: 0x332200 });
    const ring = new THREE.Mesh(new THREE.RingGeometry(7.6, 8.4, 8, 1).rotateX(-Math.PI / 2), mark);
    ring.position.y = 0.03; ring.rotation.y = Math.PI / 8;
    const bar1 = new THREE.Mesh(new THREE.BoxGeometry(6, 0.02, 0.6), mark);
    const bar2 = bar1.clone(); bar1.rotation.y = Math.PI / 4; bar2.rotation.y = -Math.PI / 4;
    bar1.position.y = bar2.position.y = 0.03;
    ground.add(pad, ring, bar1, bar2);
    const lamps: THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial>[] = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const l = new THREE.Mesh(new THREE.SphereGeometry(0.22, 6, 4), new THREE.MeshBasicMaterial({ color: 0xff3b2f }));
      l.position.set(Math.cos(a) * 11.6, 0.15, Math.sin(a) * 11.6);
      lamps.push(l); ground.add(l);
    }
    ground.userData.lamps = lamps;

    // windsock at the pad edge: pole + striped cone hanging from a pivot
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 7, 6), new THREE.MeshStandardMaterial({ color: 0xc8ccd4, metalness: 0.4, roughness: 0.5 }));
    pole.position.set(14, 3.5, -8);
    const sock = new THREE.Group();
    sock.position.set(14, 6.9, -8);
    for (let i = 0; i < 4; i++) {
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.45 - i * 0.07, 0.38 - i * 0.07, 0.75, 8, 1, true).rotateZ(0).translate(0, -0.4 - i * 0.75, 0),
        new THREE.MeshStandardMaterial({ color: i % 2 ? 0xffffff : 0xff6a1a, side: THREE.DoubleSide, roughness: 0.8 }));
      seg.castShadow = true;
      sock.add(seg);
    }
    // no air, no windsock (the Moon has nothing to blow it)
    if (p.rho > 0) { ground.add(pole, sock); ground.userData.sock = sock; }

    // faint light column above the pad so it can be found from high up
    const bh = curveR ? 3000 : 600, br = curveR ? 5 : 1.2;
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(br, br, bh, 8, 1, true).translate(0, bh / 2, 0),
      new THREE.MeshBasicMaterial({ color: 0x8fe3ff, transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    ground.add(beam);
    ground.userData.beam = beam;
}
