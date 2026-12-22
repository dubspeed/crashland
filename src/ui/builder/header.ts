// The header buttons: back, Start / Fertig, the overflow menu, clear and standard lander.
// Only wires buttons to the builder actions.
// Main entry points: bindHeader, bindClearReset, showMenu.
import { $ } from './dom.ts';
import { SLOT_OF } from './parts.ts';
import type { Session } from './session.ts';
import type { BuilderActions } from './types.ts';

/** open or close the header's overflow menu (Entwürfe, Leeren, Standard) */
export const showMenu = (open: boolean) => { $('build-menu').hidden = !open; $('build-more').setAttribute('aria-expanded', String(open)); };

/** back, done and the overflow menu */
export function bindHeader(session: Session, { close }: BuilderActions) {
  $('build-back').addEventListener('click', () => close(false)); // back to the menu, nothing started
  $('build-done').addEventListener('click', () => { const c = session.state.ctx; close(!!c?.onStart); c?.onStart?.(); }); // (the free builder also has a context: its planets)
  $('build-more').addEventListener('click', (e) => { e.stopPropagation(); showMenu($('build-menu').hidden as boolean); });
  $('build-menu').addEventListener('click', () => showMenu(false)); // (the item's own handler runs too)
  document.addEventListener('click', (e) => { if (!$('build-menu').hidden && !(e.target as Element).closest('.bd-more-wrap')) showMenu(false); });
}

/** the menu items "Leeren" and "Standard-Lander" */
export function bindClearReset(session: Session, { select, refresh }: BuilderActions, clearPops: () => void) {
  const { clearBuild, resetBuild } = session;
  $('build-clear').addEventListener('click', () => { clearBuild?.(); clearPops(); select(null); refresh(); });
  $('build-reset').addEventListener('click', () => { resetBuild(); clearPops(); session.state.pulse = { ids: Object.keys(SLOT_OF), t: 0 }; refresh(); });
}
