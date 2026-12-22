// Small DOM helpers of the app layer: element lookup and the two ways controls listen to pointers.
// No game state here.

/** the element with this id; every id used is in index.html (or was just rendered), so it is not checked.
 *  Ids rendered only sometimes (r-money, r-money-slot, r-score-more, sp-btn) can be null: keep the guard at
 *  the caller */
export const $ = <T extends HTMLElement = HTMLElement>(id: string): T => document.getElementById(id) as T;

/** the closest ancestor of an event's target that matches the selector */
export const closest = <T extends HTMLElement = HTMLElement>(e: Event, sel: string): T | null => (e.target as Element).closest<T>(sel);

// switches fire on touch-down (iOS: the HUD swallows touches so nothing gets selected, see input/touch-guards.ts);
// a click without a pointer (keyboard: Enter / Space on a focused button) still works
/** call fn when a switch is pressed */
export function tap(el: HTMLElement, fn: () => void): void {
  el.addEventListener('pointerdown', (e) => { if (e.button > 0 || (el as HTMLButtonElement).disabled) return; e.preventDefault(); fn(); });
  el.addEventListener('click', (e) => { if (e.detail === 0) fn(); });
}

// Each control tracks its own pointer, so lever and rotate pad work with two thumbs at once.
/** follow one pointer from its press on el until it lifts; onMove gets the event and el's rectangle */
export function bindPointer(el: HTMLElement, onMove: (e: PointerEvent, r: DOMRect) => void, onEnd: () => void): void {
  let id: number | null = null;
  const move = (e: PointerEvent) => { if (e.pointerId === id) { e.preventDefault(); onMove(e, el.getBoundingClientRect()); } };
  const end = (e: PointerEvent) => { if (e.pointerId === id) { id = null; onEnd(); } };
  el.addEventListener('pointerdown', (e) => {
    if (id !== null) return;
    e.preventDefault(); id = e.pointerId;
    el.setPointerCapture?.(e.pointerId);
    onMove(e, el.getBoundingClientRect());
  });
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
  el.addEventListener('lostpointercapture', end);
  el.addEventListener('contextmenu', (e) => e.preventDefault());
}

/** put a bar (chips, picker) 10 px above the switches at the bottom of the HUD */
export function placeAboveToggles(el: HTMLElement): void {
  const tg = document.querySelector('#controls .toggles')?.getBoundingClientRect();
  if (tg) el.style.bottom = `${Math.round(innerHeight - tg.top + 10)}px`;
}
