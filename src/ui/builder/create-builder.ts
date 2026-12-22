// Fullscreen 3D lander editor: the lander on a turntable, parts are picked in 3D (or from the slot bar
// at the bottom), the camera flies to the chosen part and its variants appear as cards. Key figures are
// bars against the standard build instead of a table.
// This file only wires the modules of this folder together and holds open / close / select / choose.
// It must not compute figures or build HTML itself. createBuilder(deps) builds the builder; the folder's public
// entry is ../builder.ts.
import type { SlotId } from '../../game/sim-types.ts';
import { createBuilderCamera } from './camera.ts';
import { bindCanvasInput } from './canvas-input.ts';
import { createDesigns } from './designs.ts';
import { $ } from './dom.ts';
import { createFiguresPanel } from './figures-panel.ts';
import { createFigures } from './figures.ts';
import { createGhosts } from './ghosts.ts';
import { bindClearReset, bindHeader, showMenu } from './header.ts';
import { createHighlight } from './highlight.ts';
import { createOptionCards } from './option-cards.ts';
import { PARTS_OF } from './parts.ts';
import { createPicker } from './picking.ts';
import { createSession } from './session.ts';
import { createSlotBar } from './slot-bar.ts';
import type { BuilderActions, BuilderContext, BuilderDeps } from './types.ts';

/** set up the builder on the markup in index.html; call open(context) to show it */
export function createBuilder(deps: BuilderDeps) {
  const { S, ship, camera, canvas, getBuild, setBuild, openSlot, onClose } = deps;
  const session = createSession(deps);
  const { state, isOpen } = session;
  const root = $('builder');
  const actions: BuilderActions = { select, choose, refresh, close };

  const figures = createFigures(session);
  const panel = createFiguresPanel(session, figures);
  const slotBar = createSlotBar(session);
  const cards = createOptionCards(session, figures.figures);
  const designs = createDesigns(session, { clearPops: () => highlight.clearPops(), refresh });

  // (the order of the listeners is the order they run in)
  slotBar.bind(select);
  cards.bind(choose);
  bindHeader(session, actions);
  panel.bindToggle();
  bindClearReset(session, actions, () => highlight.clearPops());
  designs.bind();

  function choose(sl: SlotId, id: string) {
    if (getBuild()[sl] === id && !isOpen(sl)) {
      // tapped again: take it off
      if (openSlot?.(sl)) { state.pulse = { ids: PARTS_OF[sl], t: 0 }; refresh(); return; }
      if (S.BUILD_SLOTS.find((x) => x.id === sl)!.options.some((o) => o.id === 'none')) { setBuild(sl, 'none'); highlight.clearPops(); refresh(); }
      return;
    }
    setBuild(sl, id); highlight.clearPops();
    state.pulse = { ids: PARTS_OF[sl], t: 0 };
    refresh();
  }
  function select(sl: SlotId | null) {
    const changed = sl !== state.slot;
    state.slot = sl;
    slotBar.render(); cards.render(); ghosts.update();
    $('build-opts').classList.toggle('enter', changed);
    if (changed) { void $('build-opts').offsetWidth; } // restart the cards' slide-in
  }
  function refresh() {
    $('build-opts').classList.remove('enter'); // a choice re-renders the cards without sliding them in again
    panel.render(); slotBar.render(); cards.render(); ghosts.update(); designs.render();
  }

  // ---------- 3D: ghosts for parts that are not built in, picking, highlight ----------
  const ghosts = createGhosts(session);
  const pick = createPicker(session, ghosts.ghosts);
  const { view, placeCamera } = createBuilderCamera(session, ghosts.ghosts);
  bindCanvasInput(session, { pick, view, select, close });
  const highlight = createHighlight(session, ghosts);
  const { frame, beforeUpdate } = highlight;

  function open(context: BuilderContext | null = null) {
    state.active = true; state.slot = null; state.hover = null; view.zoom = 1; panel.reset(); const ctx = state.ctx = context;
    root.hidden = false;
    $('build-designs').hidden = true; $('build-designs-btn').setAttribute('aria-expanded', 'false'); designs.clearNote(); showMenu(false);
    $('build-title').textContent = ctx?.title ?? 'Lander bauen';
    $('build-sub').hidden = !ctx?.sub; $('build-sub').innerHTML = ctx?.sub ?? '';
    $('build-done').innerHTML = ctx?.onStart ? 'Start ▶' : 'Fertig';
    $('build-clear').hidden = !ctx?.open; // (clearing needs empty slots: missions and the approach briefing)
    root.classList.toggle('mission', !!ctx?.onStart);
    document.body.classList.add('building');
    refresh();
  }
  function close(starting = false) {
    if (!state.active) return;
    state.ctx = null;
    state.active = false; state.slot = null; state.hover = null;
    root.hidden = true;
    document.body.classList.remove('building');
    camera.clearViewOffset();
    canvas.style.cursor = '';
    highlight.removeDeck();
    ghosts.update();
    ship.reset(S.makeSpec(getBuild()));
    onClose(starting);
  }

  return { open, close, refresh, frame, beforeUpdate, placeCamera, pick, get active() { return state.active; }, select, choose, get slot() { return state.slot; } };
}
