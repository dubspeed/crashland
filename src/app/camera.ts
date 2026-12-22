// Where the camera is each frame: the view (chase, target, and the unused top / oblique ones), swipe pitch, ground
// clearance, shake, the free area on phones, and the overrides of the builder and the briefing.
// Entry point: placeCamera(dt), once per frame after the lander and the markers are placed.
import * as THREE from 'three';
import * as S from '../sim/index.ts';
import { flyoverCamera } from './flyover.ts';
import { builder } from './lander-builder.ts';
import { fogBase } from './planet-view.ts';
import { camera, fog, scene, ship, world } from './scene.ts';
import { app, cam } from './state.ts';

/** what the camera follows: the lander's middle (render frame, m) */
export const focus = new THREE.Vector3();
const _rand = new THREE.Vector3();

/** one frame of a view: d = camera distance (m), alt = height above ground (m), fwd = screen-up direction on the ground */
interface ViewFrame { dist: number; alt: number; fwdX: number; fwdZ: number; lookAt: THREE.Vector3; dt: number }

/** overhead: straight down onto the lander, screen-up = the camera's forward direction (matches the tilt pad) */
function topView({ dist, alt, fwdX, fwdZ, lookAt }: ViewFrame): void {
  camera.position.set(focus.x, focus.y + dist * 1.8, focus.z);
  camera.up.set(fwdX, 0, fwdZ);
  lookAt.y -= 10;
  fog().far = fogBase() + alt * 1.5 + dist * 2;
}
/** behind and above, ~50 degrees down: the lander plus a good stretch of ground ahead */
function obliqueView({ dist, alt, fwdX, fwdZ, lookAt }: ViewFrame): void {
  const d = dist * 1.3;
  camera.position.set(focus.x - fwdX * d * 0.65, focus.y + d * 0.8, focus.z - fwdZ * d * 0.65);
  lookAt.set(focus.x + fwdX * d * 0.15, focus.y - d * 0.25, focus.z + fwdZ * d * 0.15);
  fog().far = fogBase() + alt + dist * 2;
}
/** frame the lander and the predicted touchdown point (or the pad near the ground) together */
function targetView({ dist, alt, fwdX, fwdZ, lookAt, dt }: ViewFrame): void {
  const { s } = app;
  const raw = s.status === 'flying' && s.pred ? new THREE.Vector3(s.pred.x, 0, s.pred.z) : new THREE.Vector3(0, 0, 0);
  if (s.status !== 'flying') raw.set(s.x, 0, s.z);
  // close to the ground the prediction twitches with every short thrust pulse: lean on the spot below the lander
  const low = Math.min(1, alt / 40);
  raw.x = s.x + (raw.x - s.x) * low; raw.z = s.z + (raw.z - s.z) * low;
  // the prediction refreshes in steps (~12 Hz): follow it smoothly so the camera doesn't jerk
  if (!cam.tgt) cam.tgt = raw.clone();
  else cam.tgt.lerp(raw, 1 - Math.exp(-dt * 2.5));
  const tgt = world.toRender(cam.tgt.x, S.terrainHeight(cam.tgt.x, cam.tgt.z), cam.tgt.z, new THREE.Vector3(), undefined);
  // intro: start close on the lander, then pull back over ~3 s until the touchdown point is in frame too
  cam.intro = Math.min(1, (cam.intro ?? 1) + dt / 3);
  const ik = cam.intro < 1 ? Math.max(0, (cam.intro - 0.25) / 0.75) : 1;
  const k = ik * ik * (3 - 2 * ik);
  const mid = focus.clone().lerp(tgt, 0.5 * k);
  const span = focus.distanceTo(tgt);
  // distance so both fit: narrow (portrait) screens need more room
  const fit = 1.15 / Math.min(1, camera.aspect * 1.3);
  const near = dist * 1.2;
  const d = near + (Math.max(near, span * fit + 20) - near) * k;
  cam.tgtD = cam.tgtD ? cam.tgtD + (d - cam.tgtD) * Math.min(1, dt * (cam.intro < 1 ? 8 : 4)) : d; // ease the zoom
  camera.position.set(mid.x - fwdX * cam.tgtD * 0.55, mid.y + cam.tgtD * 0.75, mid.z - fwdZ * cam.tgtD * 0.55);
  lookAt.copy(mid);
  fog().far = fogBase() + cam.tgtD * 3;
}

/** free orbit pitch from vertical swipes: swing the camera up/down around the point it looks at,
 *  keeping the distance; the view's own height is the starting angle */
function applyPitch({ fwdX, fwdZ, lookAt }: ViewFrame, view: string): void {
  const off = camera.position.clone().sub(lookAt);
  const r = off.length(), h = Math.hypot(off.x, off.z);
  const bx = -fwdX, bz = -fwdZ; // horizontal "behind" direction (also defined for the straight-down top view)
  const e = Math.max(-0.12, Math.min(1.53, Math.atan2(off.y, h) + cam.pitch));
  const hx = h > 0.01 ? off.x / h : bx, hz = h > 0.01 ? off.z / h : bz;
  camera.position.set(lookAt.x + hx * r * Math.cos(e), lookAt.y + r * Math.sin(e), lookAt.z + hz * r * Math.cos(e));
  if (view === 'top') camera.position.set(lookAt.x + bx * r * Math.cos(e), lookAt.y + r * Math.sin(e), lookAt.z + bz * r * Math.cos(e));
}

/** flight on a phone: the controls cover the lower part, so the picture is centred on the free area above them
 *  (the lander and the touchdown cross are not hidden behind the buttons) */
function centreOnFreeArea(): void {
  if (app.mode !== 'menu' && innerWidth < 560) {
    const tg = document.querySelector('#controls .toggles')?.getBoundingClientRect();
    const free = tg?.height ? tg.top : innerHeight, dy = Math.round((innerHeight - free) / 2 * 0.6);
    if (camera.view?.offsetY !== dy) camera.setViewOffset(innerWidth, innerHeight, 0, dy, innerWidth, innerHeight);
  } else if (camera.view?.enabled && !builder.active) camera.clearViewOffset();
}

/** place the camera for this frame; dt in s */
export function placeCamera(dt: number): void {
  const { s, mode } = app;
  focus.set(s.x, s.y + 2.5, s.z);
  const dist = mode === 'menu' ? 22 : cam.dist * (camera.aspect < 0.8 ? 1.25 : 1);
  const view = mode === 'menu' ? 'chase' : cam.view;
  const fwdX = -Math.sin(cam.yaw), fwdZ = -Math.cos(cam.yaw); // screen-up direction on the ground (= tilt pad up)
  const lookAt = focus.clone();
  const alt = Math.max(0, S.altitude(s));
  camera.up.set(0, 1, 0);
  if (scene.fog) fog().far = fogBase();
  const frame: ViewFrame = { dist, alt, fwdX, fwdZ, lookAt, dt };
  if (view === 'top') topView(frame);
  else if (view === 'oblique') obliqueView(frame);
  else if (view === 'target') targetView(frame);
  else camera.position.set(focus.x + Math.sin(cam.yaw) * dist, focus.y + dist * 0.16, focus.z + Math.cos(cam.yaw) * dist);
  if (mode !== 'menu' && cam.pitch !== 0) applyPitch(frame, view);
  // canopy goes see-through when looking down so it doesn't hide the cross and the lander
  ship.setCanopyAlpha(view === 'top' ? 0.25 : view === 'chase' ? 1 : 0.45);
  const minY = S.terrainHeight(camera.position.x, camera.position.z) + 1.5;
  if (camera.position.y < minY) camera.position.y = minY;
  // buffeting in dense, fast airflow (and while the canopy jerks)
  if (mode === 'flight' && s.status === 'flying' && s.q > 300) camera.position.add(_rand.randomDirection().multiplyScalar(Math.min(0.35, s.q / 25000)));
  if (cam.shake > 0) {
    cam.shake = Math.max(0, cam.shake - dt);
    camera.position.add(new THREE.Vector3().randomDirection().multiplyScalar(cam.shake * 0.8));
  }
  if (builder.active) builder.placeCamera(s, cam.yaw, cam.pitch, dt, lookAt);
  else centreOnFreeArea();
  flyoverCamera(dt, lookAt);
  camera.lookAt(lookAt);
}

/** orbit level: the near plane moves out with the height (depth precision over kilometres) */
export function updateNearPlane(sphere: boolean): void {
  if (sphere) {
    const near = Math.min(3, Math.max(0.1, S.altitude(app.s) / 300));
    if (Math.abs(near - camera.near) > 0.05) { camera.near = near; camera.updateProjectionMatrix(); }
  } else if (camera.near !== 0.1) { camera.near = 0.1; camera.updateProjectionMatrix(); }
}
