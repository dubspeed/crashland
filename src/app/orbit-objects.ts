// The object in orbit of a rescue mission (the station undocked from, or the module to fetch): its model, its
// label, and the module latched onto the lander after docking. The sim owns its position (s.target).
// Entry points: showOrbitObject at the start of a flight, placeOrbitObject every frame.
import * as THREE from 'three';
import * as S from '../sim/index.ts';
import { cargoModel } from '../render/cargo.ts';
import { $ } from './dom.ts';
import { camera, scene, ship, world } from './scene.ts';
import { screenTranslate } from './screen-marks.ts';
import { app } from './state.ts';

/** the free-flying object (null: none, or docked) */
export let orbitObj: { group: THREE.Object3D; label: HTMLElement } | null = null;
let dockedObj: THREE.Object3D | null = null;

/** show the current flight's object in orbit, removing the last flight's */
export function showOrbitObject(): void {
  if (orbitObj) { scene.remove(orbitObj.group); orbitObj.label.remove(); orbitObj = null; }
  if (dockedObj) { dockedObj.parent?.remove(dockedObj); dockedObj = null; }
  const o = app.s.target;
  if (!o) return;
  const group = cargoModel(o.type, true); scene.add(group);
  const label = document.createElement('div'); label.className = 'blabel'; $('base-labels').append(label);
  orbitObj = { group, label };
}

const _oq = new THREE.Quaternion(), _ov = new THREE.Vector3(), _by = new THREE.Quaternion(), _bv = new THREE.Vector3();
/** move the object and its label (name, distance, relative speed), or latch it on once docked */
export function placeOrbitObject(): void {
  const { s } = app, o = s.target;
  if (!orbitObj || !o) return;
  if (o.docked) {
    // latched on top of the capsule
    scene.remove(orbitObj.group); orbitObj.label.remove(); orbitObj = null;
    const obj: THREE.Object3D = dockedObj = cargoModel(o.type, true); obj.position.y = s.docked!.y + (o.size ?? 3) / 2; obj.rotation.x = Math.PI; ship.group.add(obj); // port to port
    return;
  }
  world.toRender(o.x, o.y, o.z, orbitObj.group.position, _oq);
  if (o.dock) orbitObj.group.quaternion.setFromUnitVectors(_bv.set(0, 1, 0), _ov.copy(ship.group.position).sub(orbitObj.group.position).normalize()); // its port faces us
  else orbitObj.group.quaternion.copy(_oq).multiply(_by.setFromAxisAngle(_bv.set(0, 1, 0), app.time * 0.05));
  const tr = S.targetRel(s), el = orbitObj.label;
  _ov.copy(orbitObj.group.position).addScaledVector(_bv.set(0, 1, 0).applyQuaternion(_oq), o.size * 0.7 + 2);
  const dcam = _ov.distanceTo(camera.getWorldPosition(_bv));
  _ov.project(camera);
  const vis = app.mode === 'flight' && _ov.z < 1 && Math.abs(_ov.x) < 1 && Math.abs(_ov.y) < 1 && dcam < 6000;
  el.hidden = !vis;
  if (vis) {
    el.innerHTML = `<b>${o.name}</b><small>${tr ? `${Math.round(tr.d)} m · ${tr.speed.toLocaleString('de-DE', { maximumFractionDigits: 1 })} m/s` : ''}</small>`;
    el.style.transform = screenTranslate(_ov);
  }
}
