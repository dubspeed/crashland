// iOS: keeps long presses and double taps from selecting text or opening the copy / share menu, everywhere except
// in text fields. No game logic. Entry points: setupSelectionGuards, setupTouchGuards.
import { $ } from '../dom.ts';
import { renderer } from '../scene.ts';

/** is the event's target a text field */
const editable = (e: { target: unknown }) => (e.target as Element).closest?.('input, textarea, [contenteditable]');

// iOS: long presses would still select text or open the copy / share menu (also on the canvas)
/** no text selection and no context menu */
export function setupSelectionGuards(): void {
  addEventListener('selectstart', (e) => { if (!editable(e)) e.preventDefault(); });
  addEventListener('contextmenu', (e) => { if (!editable(e)) e.preventDefault(); });
  document.addEventListener('selectionchange', () => { const sel = getSelection(); if (sel && !sel.isCollapsed && !editable({ target: sel.anchorNode?.parentElement ?? document.body })) sel.removeAllRanges(); });
}

// iOS: a long press or double tap in the flight HUD or on the 3D view would start a text selection or the
// copy / look-up menu. Swallowing the touches there stops that (pointer events still arrive).
/** swallow touches in the HUD and on the scene (so no click follows a tap there: use tap() from dom.ts) */
export function setupTouchGuards(): void {
  const swallow = (e: TouchEvent) => { if (!editable(e)) e.preventDefault(); };
  $('hud').addEventListener('touchstart', swallow, { passive: false });
  renderer.domElement.addEventListener('touchstart', swallow, { passive: false });
  $('hud').addEventListener('touchend', swallow, { passive: false });
}
