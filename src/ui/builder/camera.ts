// The builder's camera: flies to the chosen part, keeps the lander in the free space between the top panel
// and the dock, and moves the label next to the part (#build-tag).
// Main entry point: createBuilderCamera(session, ghosts) -> view, placeCamera.
import * as THREE from 'three';
import { $ } from './dom.ts';
import type { LanderPos } from './highlight.ts';
import { PARTS_OF } from './parts.ts';
import type { Session } from './session.ts';

/** camera for one builder */
export function createBuilderCamera(session: Session, ghosts: Record<string, THREE.Object3D>) {
  const { S, ship, camera, state, getBuild, isOpen } = session;
  // tgt: look-at point, dist in m, zoom factor, pitch in rad
  const view = { tgt: new THREE.Vector3(0, 2.8, 0), dist: 17, zoom: 1, pitch: 0.28 };
  const box = new THREE.Box3(), tmp = new THREE.Vector3(), size = new THREE.Vector3();

  /** camera around the chosen part, framed in the free space between the top figures and the dock */
  function placeCamera(s: LanderPos, yaw: number, pitchIn: number, dt: number, lookAt: THREE.Vector3) {
    const { slot } = state;
    const ids = (PARTS_OF[slot!] ?? []).map((id) => (ship.parts[id].parent === ship.group ? ship.parts[id] : ghosts[id]?.parent ? ghosts[id] : null)).filter(Boolean) as THREE.Object3D[];
    let tx = s.x, ty = s.y + 2.9, tz = s.z, d = 14;
    if (ids.length) {
      box.makeEmpty();
      for (const o of ids) box.expandByObject(o);
      box.getCenter(tmp); box.getSize(size);
      tx = tmp.x; ty = tmp.y; tz = tmp.z;
      d = Math.max(7.5, size.length() * 1.6);
    }
    const W = innerWidth, H = innerHeight;
    const top = $('build-top').getBoundingClientRect().bottom, bottom = H - $('build-dock').getBoundingClientRect().top;
    const free = Math.max(120, H - top - bottom);
    // narrow screens: the lander must fit the width too
    d *= Math.max(1, (H / free) * 0.85) / Math.min(1, (W / free) * 0.9);
    const k = 1 - Math.exp(-dt * 4);
    view.tgt.x += (tx - view.tgt.x) * k; view.tgt.y += (ty - view.tgt.y) * k; view.tgt.z += (tz - view.tgt.z) * k;
    view.dist += (d * view.zoom - view.dist) * k;
    const e = Math.max(-0.05, Math.min(1.35, view.pitch + pitchIn));
    camera.position.set(view.tgt.x + Math.sin(yaw) * Math.cos(e) * view.dist, view.tgt.y + Math.sin(e) * view.dist, view.tgt.z + Math.cos(yaw) * Math.cos(e) * view.dist);
    lookAt.copy(view.tgt);
    // shift the image so the lander sits in the middle of the free area
    const dy = H / 2 - (top + free / 2);
    camera.setViewOffset(W, H, 0, Math.round(dy), W, H);
    placeTag();
  }

  // label next to the chosen part, following it on screen
  function placeTag() {
    const tag = $('build-tag');
    const { slot } = state;
    if (!slot) { tag.hidden = true; return; }
    const sl = S.BUILD_SLOTS.find((x) => x.id === slot)!, o = sl.options.find((x) => x.id === getBuild()[slot])!;
    const built = (PARTS_OF[slot] ?? []).some((id) => ship.parts[id].parent === ship.group);
    tmp.set(view.tgt.x, view.tgt.y + (box.isEmpty() ? 0 : size.y * 0.5), view.tgt.z).project(camera);
    const x = (tmp.x * 0.5 + 0.5) * innerWidth, y = (-tmp.y * 0.5 + 0.5) * innerHeight;
    tag.hidden = false;
    if (isOpen(slot) || !built) { tag.hidden = true; return; } // (the dashed slot and the ghost say it already)
    const html = `${sl.name}<b>${o.name}</b>`;
    if (tag.innerHTML !== html) tag.innerHTML = html;
    tag.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  }

  return { view, placeCamera };
}
