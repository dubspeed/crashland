// The approach side pads (small pad, markings, light column each) and the boulders of a rock-field pad,
// from the sim's pad and obstacle lists. Rebuilt on every site change.
// Entry point: buildSidePads(ground, oldGroup, pads, obstacles, ...) -> new group or null.

import * as THREE from 'three';
import { terrainHeight } from '../../sim/index.ts';
import type { Curve } from './curve.ts';
import type { RockInstances } from './rocks.ts';

/** a side pad from S.terrainPadList (flat coords, m) */
export interface SidePad { x: number; z: number; r: number; kind: string }
/** a boulder the lander can hit (flat coords, m) */
export interface Obstacle { x: number; z: number; r: number }

// approach side pads: smaller pads in their own colour, a light column each, boulders around the rock field
const PAD_COLOR: Record<string, number> = { rocks: 0xff8a3d, spire: 0x56d6ff };

/** removes and disposes `old`, then adds the new group to `ground` */
export function buildSidePads(ground: THREE.Group | null, old: THREE.Group | null, pads: readonly SidePad[], obstacles: readonly Obstacle[],
  curveR: number, { curveQuat, curvePoint }: Curve, rocksMesh: RockInstances | null): THREE.Group | null {
  let sideGroup = old;
  if (sideGroup) { sideGroup.parent?.remove(sideGroup); sideGroup.traverse((node) => { const o = node as THREE.Mesh<THREE.BufferGeometry, THREE.Material>; if (!o.userData.shared) o.geometry?.dispose(); o.material?.dispose?.(); }); sideGroup = null; }
  if (!ground || (!pads.length && !obstacles.length)) return sideGroup;
  sideGroup = new THREE.Group();
  const v = new THREE.Vector3(), q = new THREE.Quaternion();
  const put = (o: THREE.Object3D, x: number, h: number, z: number) => { curvePoint(x, h, z, o.position); if (curveR) o.quaternion.copy(curveQuat(x, z, q)); sideGroup!.add(o); return o; };
  for (const p of pads) {
    const col = PAD_COLOR[p.kind] ?? 0xf2c230, h = terrainHeight(p.x, p.z);
    const g = new THREE.Group();
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(p.r, p.r + 0.6, 0.5, 8).translate(0, -0.23, 0), new THREE.MeshStandardMaterial({ color: 0x7c8088, roughness: 0.8, flatShading: true }));
    pad.rotation.y = Math.PI / 8; pad.receiveShadow = true;
    const mark = new THREE.MeshStandardMaterial({ color: col, roughness: 0.6, emissive: col, emissiveIntensity: 0.25 });
    const ring = new THREE.Mesh(new THREE.RingGeometry(p.r * 0.62, p.r * 0.7, 8, 1).rotateX(-Math.PI / 2), mark);
    ring.position.y = 0.03; ring.rotation.y = Math.PI / 8;
    const bar1 = new THREE.Mesh(new THREE.BoxGeometry(p.r * 0.5, 0.02, 0.45), mark), bar2 = bar1.clone();
    bar1.rotation.y = Math.PI / 4; bar2.rotation.y = -Math.PI / 4; bar1.position.y = bar2.position.y = 0.03;
    const bh = curveR ? 2000 : 500;
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(curveR ? 4 : 1, curveR ? 4 : 1, bh, 8, 1, true).translate(0, bh / 2, 0),
      new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    g.add(pad, ring, bar1, bar2, beam);
    g.userData.beam = beam;
    put(g, p.x, h, p.z);
  }
  if (obstacles.length && rocksMesh) {
    const geo = rocksMesh.geometry;
    geo.computeBoundingSphere();
    const r0 = geo.boundingSphere?.radius || 1;
    const mat = rocksMesh.material.clone(); mat.color.offsetHSL(0, 0, -0.05);
    const im = new THREE.InstancedMesh(geo, mat, obstacles.length), m = new THREE.Matrix4(), sc = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), qq = new THREE.Quaternion();
    obstacles.forEach((o, i) => {
      const k = o.r / r0;
      qq.setFromAxisAngle(Y, (o.x * 7.3 + o.z * 3.1) % 6.28);
      curvePoint(o.x, terrainHeight(o.x, o.z) - k * 0.15, o.z, v);
      if (curveR) qq.premultiply(curveQuat(o.x, o.z, q));
      im.setMatrixAt(i, m.compose(v, qq, sc.set(k, k * 0.8, k)));
    });
    im.castShadow = true; im.receiveShadow = true;
    im.userData.shared = true;
    sideGroup.add(im);
  }
  ground.add(sideGroup);
  return sideGroup;
}
