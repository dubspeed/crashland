// Pointer, wheel, pinch and Escape input on the 3D view while the builder is open: tap selects a slot,
// mouse hover highlights, wheel / pinch zoom. Camera dragging is handled by the app.
// Main entry point: bindCanvasInput(session, hooks).
import type { createPicker } from './picking.ts';
import type { Session } from './session.ts';
import type { BuilderActions } from './types.ts';

/** what the input drives; view.zoom is the camera's zoom factor */
export interface InputHooks {
  pick: ReturnType<typeof createPicker>;
  view: { zoom: number };
  select: BuilderActions['select'];
  close: BuilderActions['close'];
}

/** attach the listeners (they stay; they do nothing while the builder is closed) */
export function bindCanvasInput(session: Session, { pick, view, select, close }: InputHooks) {
  const { canvas, state } = session;
  // tap = pick (a drag orbits the camera, handled in src/app); mouse hover highlights
  let down: { x: number; y: number; t: number; id: number } | null = null;
  canvas.addEventListener('pointerdown', (e) => { if (state.active) down = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId }; });
  canvas.addEventListener('pointerup', (e) => {
    if (!state.active || !down || down.id !== e.pointerId) return;
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y), dt = performance.now() - down.t;
    down = null;
    if (moved > 8 || dt > 600) return;
    const h = pick(e.clientX, e.clientY);
    // a part selects its slot (fixed parts and empty space go back to the overview)
    select(h?.slot ?? null);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!state.active || e.pointerType !== 'mouse') return;
    const h = pick(e.clientX, e.clientY, 0);
    state.hover = h?.slot ?? null;
    canvas.style.cursor = h ? (h.slot ? 'pointer' : 'not-allowed') : '';
  });
  // zoom: wheel and two-finger pinch
  canvas.addEventListener('wheel', (e) => { if (state.active) view.zoom = Math.min(1.8, Math.max(0.55, view.zoom * (1 + Math.sign(e.deltaY) * 0.1))); }, { passive: true });
  const touches = new Map<number, [number, number]>(); let pinch0: number | null = null;
  canvas.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') touches.set(e.pointerId, [e.clientX, e.clientY]); });
  addEventListener('pointermove', (e) => {
    if (!touches.has(e.pointerId)) return;
    touches.set(e.pointerId, [e.clientX, e.clientY]);
    if (!state.active || touches.size !== 2) { pinch0 = null; return; }
    const [a, b] = [...touches.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (pinch0) view.zoom = Math.min(1.8, Math.max(0.55, view.zoom * (pinch0 / d)));
    pinch0 = d; down = null; // a pinch is never a tap
  });
  const lift = (e: PointerEvent) => { touches.delete(e.pointerId); pinch0 = null; };
  addEventListener('pointerup', lift); addEventListener('pointercancel', lift);
  addEventListener('keydown', (e) => { if (state.active && e.code === 'Escape') { if (state.slot) select(null); else close(); } });
}
