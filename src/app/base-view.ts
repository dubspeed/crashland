// The base in the 3D scene: its modules around the flight's target, free slots as faint rings, and name labels on
// screen. Entry points: setupBaseView once, showBase at the start of a flight, placeBase every frame.
// What a base contains is game/base.ts; saving it is storage.ts.
import * as THREE from 'three';
import * as S from '../sim/index.ts';
import { cargoModel } from '../render/cargo.ts';
import { $ } from './dom.ts';
import { cargoOf, slotPos } from './lookups.ts';
import { camera, scene, world } from './scene.ts';
import { screenTranslate } from './screen-marks.ts';
import { app } from './state.ts';
import type { Base } from './types.ts';

const baseGroup = new THREE.Group();
const slotMat = new THREE.MeshBasicMaterial({ color: 0x8fe3ff, transparent: true, opacity: 0.35, depthWrite: false });

/** put the (still empty) base into the scene */
export function setupBaseView(): void { scene.add(baseGroup); }

/** the modules of a base around the current target ([x, z] in m: the target is the origin of the flight);
 *  null clears the view */
export function showBase(base: Base | null, target?: [number, number]): void {
  baseGroup.clear();
  $('base-labels').innerHTML = '';
  if (!base || !target) return;
  const add = (o: THREE.Object3D, x: number, z: number, lift: number, rot: number, label: { html: string; cls?: string } | null) => {
    o.userData.sim = { x, z, lift, rot };
    baseGroup.add(o);
    if (label) {
      const el = document.createElement('div');
      el.className = `blabel ${label.cls ?? ''}`; el.innerHTML = label.html;
      $('base-labels').append(el); o.userData.label = el;
    }
  };
  for (const m of base.modules) {
    const o = cargoModel(m.type, true), c = cargoOf(m.type);
    if (m.damaged) o.traverse((k: THREE.Object3D) => { const mesh = k as THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>; if (mesh.isMesh) { mesh.material = mesh.material.clone(); mesh.material.color.multiplyScalar(0.55); } });
    add(o, m.x - target[0], m.z - target[1], o.userData.h / 2, m.rot ?? 0,
      { html: `<b>${c.name}</b><small>${m.damaged ? '⚠ beschädigt · kein Bonus' : c.bonus}</small>`, cls: m.damaged ? 'dmg' : '' });
  }
  // free slots: faint numbered rings where later modules can go (the target is the pad itself)
  for (let i = 1; i < 13; i++) {
    if (base.modules.some((m) => m.slot === i) || (app.mission && i === app.mission.slot)) continue;
    const [sx, sz] = slotPos(i);
    add(new THREE.Mesh(new THREE.RingGeometry(2.6, 3.0, 28).rotateX(-Math.PI / 2), slotMat), sx - target[0], sz - target[1], 0.12, 0, null);
  }
}

const _bq = new THREE.Quaternion(), _by = new THREE.Quaternion(), _bv = new THREE.Vector3();
/** keep the base on the (curved, turning) planet and its labels on screen */
export function placeBase(): void {
  if (!baseGroup.children.length) return;
  camera.updateMatrixWorld();
  for (const o of baseGroup.children) {
    const u = o.userData.sim;
    world.toRender(u.x, S.terrainHeight(u.x, u.z) + u.lift, u.z, o.position, _bq);
    o.quaternion.copy(_bq).multiply(_by.setFromAxisAngle(_bv.set(0, 1, 0), u.rot));
    const el: HTMLElement | undefined = o.userData.label;
    if (!el) continue;
    _bv.copy(o.position); _bv.y += (o.userData.h ?? 2) * 0.6 + 1.5;
    const d = _bv.distanceTo(camera.position);
    _bv.project(camera);
    const vis = app.mode !== 'menu' && _bv.z < 1 && Math.abs(_bv.x) < 1 && Math.abs(_bv.y) < 1 && d < 2500;
    el.hidden = !vis;
    if (vis) {
      el.style.transform = screenTranslate(_bv);
      el.style.opacity = String(Math.max(0.35, Math.min(1, 1.6 - d / 600)));
    }
  }
}
