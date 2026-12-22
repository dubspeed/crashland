// The scattered rocks around the pad: one instanced mesh, seated on the flight model's terrain and kept
// off the pads. Decoration only (collision boulders are the sim's obstacles, see side-pads.ts).
// Entry point: createRocks(models, curve, frame) -> { build(planet), place(), mesh }.

import * as THREE from 'three';
import { terrainHeight, terrainPadList } from '../../sim/index.ts';
import type { Planet } from '../sim-types.ts';
import type { Models } from '../models.ts';
import type { Curve, GroundFrame } from './curve.ts';
import { hash } from './flat-ground.ts';

/** the mesh of the rock model */
export type RockMesh = THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
/** instanced rocks or boulders */
export type RockInstances = THREE.InstancedMesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;

/** the rock list (flat coords, m) survives site changes; the mesh is rebuilt per planet */
export function createRocks(models: Models, { curveQuat, curvePoint }: Curve, frame: GroundFrame) {
  const _q = new THREE.Quaternion();
  /** rocks sit on the ground of the current landing site (crater walls, plateau, gorge): placed again on a
   *  site change, after S.setSite, from the flight model's terrain */
  let rockList: { x: number; z: number; k: number; rot: number; sy: number }[] = [], rocksMesh: RockInstances | null = null;

  /** new rock mesh for planet p, placed; the caller adds it to the ground */
  function build(p: Planet): RockInstances {
    // rocks: one instanced mesh (one draw call) instead of hundreds of separate meshes
    const rnd = (n: number) => hash(n * 1.7, n * 9.3);
    let rockMesh: RockMesh | null = null;
    models.rock.traverse((o) => { if ((o as RockMesh).isMesh && !rockMesh) rockMesh = o as RockMesh; });
    // (assigned inside the callback above, which the compiler does not follow)
    const found = rockMesh as RockMesh | null;
    const rockMat = found!.material.clone();
    rockMat.color.set(p.ground2).lerp(new THREE.Color(0x888888), 0.35);
    const rocks = new THREE.InstancedMesh(found!.geometry, rockMat, 220);
    rockList = [];
    for (let i = 0; i < 220; i++) {
      const r = 24 + rnd(i) * 700, a = rnd(i + 100) * Math.PI * 2;
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (Math.abs(z) < 6 && r < 60) continue;
      const k = 0.6 + rnd(i + 200) ** 2 * (r < 60 ? 1.5 : 9);
      rockList.push({ x, z, k, rot: rnd(i + 400) * 6, sy: 0.7 + rnd(i + 300) * 0.6 });
    }
    rocksMesh = rocks;
    place();
    rocks.receiveShadow = true;
    return rocks;
  }

  function place() {
    if (!rocksMesh) return;
    const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), ps = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
    let n = 0;
    const pads = terrainPadList();
    for (const r of rockList) {
      if (pads.some((p: { x: number; z: number; r: number }) => Math.hypot(r.x - p.x, r.z - p.z) < p.r + 4 + r.k)) continue;
      q.setFromAxisAngle(Y, r.rot);
      sc.set(r.k, r.k * r.sy, r.k);
      curvePoint(r.x, terrainHeight(r.x, r.z) - r.k * 0.15, r.z, ps);
      if (frame.curveR) q.premultiply(curveQuat(r.x, r.z, _q));
      rocksMesh.setMatrixAt(n++, mtx.compose(ps, q, sc));
    }
    rocksMesh.count = n;
    rocksMesh.instanceMatrix.needsUpdate = true;
    rocksMesh.computeBoundingSphere?.();
  }
  return { build, place, get mesh() { return rocksMesh; } };
}
