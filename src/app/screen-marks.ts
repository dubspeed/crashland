// Markers of fixed size drawn over the 3D view (HTML elements): the edge arrow to the predicted touchdown point
// and the triangle above a lander that is only a few pixels tall. Call both every frame after the camera moved.
import * as THREE from 'three';
import { $ } from './dom.ts';
import { impact } from './markers.ts';
import { onAnyPad } from './rating.ts';
import { camera } from './scene.ts';
import { app } from './state.ts';

/** a projected point (x, y in -1..1) as a CSS translate; digits = decimals of the pixels */
export const screenTranslate = (v: { x: number; y: number }, digits = 0) => `translate(${((v.x * 0.5 + 0.5) * innerWidth).toFixed(digits)}px, ${((-v.y * 0.5 + 0.5) * innerHeight).toFixed(digits)}px)`;

// the predicted touchdown point as a screen marker of fixed size when the 3D cross is only a few pixels
// (from orbit the ground is kilometres away); it turns green when the cross sits on the pad
const predMark = $('pred-mark');
const predV = new THREE.Vector3();
/** the arrow at the screen's edge towards the touchdown cross while that is off screen */
export function placePredMark(): void {
  const { s } = app;
  let show = app.mode === 'flight' && s.status === 'flying' && impact.visible;
  if (show) {
    camera.updateMatrixWorld(); // this frame's camera, not the last one
    predV.copy(impact.position);
    predV.project(camera);
    let nx = predV.x, ny = predV.y;
    if (predV.z > 1) { nx = -nx; ny = -ny; } // behind the camera: the direction flips
    const inside = predV.z < 1 && Math.abs(nx) < 0.92 && Math.abs(ny) < 0.92;
    show = !inside; // on screen the 3D cross itself is big enough now; the marker is only the edge arrow
    if (show) {
      // on screen: the cross itself; off screen: an arrow at the edge pointing to it
      let x = (nx * 0.5 + 0.5) * innerWidth, y = (-ny * 0.5 + 0.5) * innerHeight;
      if (!inside) {
        // the edge of the free area: not under the controls at the bottom
        const L = 34, R = innerWidth - 34, T = 48, B = innerHeight - (innerWidth < 560 ? 250 : 150);
        const cx = (L + R) / 2, cy = (T + B) / 2, dx = x - cx, dy = y - cy;
        const k = Math.min((R - cx) / Math.abs(dx || 1e-6), (B - cy) / Math.abs(dy || 1e-6));
        x = cx + dx * k; y = cy + dy * k;
        predMark.style.setProperty('--rot', `${Math.atan2(dy, dx)}rad`);
      }
      predMark.classList.toggle('edge', !inside);
      predMark.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      predMark.classList.toggle('on-pad', onAnyPad(s.pred!));
    }
  }
  if (predMark.hidden === show) predMark.hidden = !show;
}

// screen marker above the lander when it is only a few pixels tall (zoomed-out views)
const shipMark = $('ship-mark');
const markV = new THREE.Vector3();
/** the triangle above a far-away lander */
export function placeShipMark(): void {
  const { s } = app;
  let show = app.mode === 'flight' && s.status === 'flying';
  if (show) {
    markV.set(s.x, s.y + 2.5, s.z);
    const depth = markV.distanceTo(camera.position);
    const px = (7 / (2 * depth * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)))) * innerHeight; // lander height on screen
    markV.project(camera);
    show = px < 46 && markV.z < 1 && Math.abs(markV.x) < 1.05 && Math.abs(markV.y) < 1.05;
    if (show) {
      const x = (markV.x * 0.5 + 0.5) * innerWidth, y = (-markV.y * 0.5 + 0.5) * innerHeight;
      shipMark.style.transform = `translate(${x.toFixed(1)}px, ${(y - px * 0.5 - 6).toFixed(1)}px)`;
      shipMark.style.opacity = String(Math.min(1, (46 - px) / 16));
    }
  }
  if (shipMark.hidden === show) shipMark.hidden = !show;
}
