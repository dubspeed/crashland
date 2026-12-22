// The player's side of the camera: the view switch (chase / target) and drag, wheel and double tap on the scene.
// These only change `cam` in state.ts; turning that into a camera position is camera.ts.
import { setLabel } from '../ui/hud.ts';
import { $ } from './dom.ts';
import { builder } from './lander-builder.ts';
import { renderer } from './scene.ts';
import { VIEWS, cam } from './state.ts';
import { KEYS, saveText } from './storage.ts';
import type { CamState } from './types.ts';

/** next camera view (V or the button), remembered */
export function toggleView(): void {
  const order = Object.keys(VIEWS) as CamState['view'][];
  cam.view = order[(order.indexOf(cam.view) + 1) % order.length];
  cam.tgtD = 0; cam.intro = 0; cam.tgt = null; cam.pitch = 0;
  saveText(KEYS.view, cam.view);
  viewButton();
}
/** label of the view button */
export function viewButton(): void {
  const b = $('c-view');
  setLabel(b, VIEWS[cam.view]!, 'V', `Kamera: ${VIEWS[cam.view]} (umschalten)`, cam.view === 'target' ? 'Ziel' : '');
  b.classList.toggle('on', cam.view !== 'chase');
}

// camera orbit by dragging the canvas, zoom with the wheel
// sideways = around the lander, up/down = camera height (orbit pitch); only the finger that started on the canvas
/** drag, wheel and double tap on the scene */
export function setupCameraDrag(): void {
  const canvas = renderer.domElement;
  let drag: { id: number; x: number; y: number } | null = null;
  canvas.addEventListener('pointerdown', (e) => { drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
  const endDrag = (e: PointerEvent) => { if (drag && e.pointerId === drag.id) drag = null; };
  addEventListener('pointerup', endDrag);
  addEventListener('pointercancel', endDrag);
  addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    cam.yaw -= (e.clientX - drag.x) * 0.006;
    cam.pitch = Math.max(-1.6, Math.min(1.6, cam.pitch + (e.clientY - drag.y) * 0.005));
    drag.x = e.clientX; drag.y = e.clientY;
  });
  // double tap / double click on the scene: back to the view's own camera height
  canvas.addEventListener('dblclick', () => { cam.pitch = 0; });
  // touch: the browser's double tap is swallowed (see input/touch-guards.ts), so count it here
  let lastTap = 0;
  canvas.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'touch') return; const now = performance.now(); if (now - lastTap < 320) cam.pitch = 0; lastTap = now; });
  canvas.addEventListener('wheel', (e) => {
    if (builder.active) return; cam.dist = Math.min(90, Math.max(12, cam.dist * (1 + Math.sign(e.deltaY) * 0.1))); }, { passive: true });
}
