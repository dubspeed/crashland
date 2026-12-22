// The slot bar at the bottom: one icon button per build slot (chosen, changed, empty, required).
// Only writes #build-slots.
// Main entry point: createSlotBar(session) -> render, bind.
import type { SlotId } from '../../game/sim-types.ts';
import { $ } from './dom.ts';
import { icon, REQUIRED } from './parts.ts';
import type { Session } from './session.ts';
import type { BuilderActions } from './types.ts';

/** the slot bar of one builder */
export function createSlotBar(session: Session) {
  const { S, state, getBuild, refBuild, isOpen } = session;
  function render() {
    const { slot } = state;
    const build = getBuild();
    $('build-slots').innerHTML = S.BUILD_SLOTS.filter((sl) => !state.ctx?.hideSlots?.includes(sl.id)).map((sl) => {
      const changed = build[sl.id as SlotId] !== refBuild()[sl.id as SlotId], open = isOpen(sl.id) || build[sl.id as SlotId] === 'none';
      return `<button class="bs${slot === sl.id ? ' on' : ''}${changed && !open ? ' mod' : ''}${open ? ` open${REQUIRED.includes(sl.id) ? ' req' : ''}` : ''}" data-slot="${sl.id}" aria-pressed="${slot === sl.id}" title="${sl.name}">${icon(sl.id)}<span>${sl.short ?? sl.name}</span></button>`;
    }).join('');
  }
  const bind = (select: BuilderActions['select']) => {
    $('build-slots').addEventListener('click', (e) => {
      const b = (e.target as Element).closest<HTMLElement>('.bs'); if (!b) return;
      select(state.slot === b.dataset.slot ? null : b.dataset.slot as SlotId);
    });
  };

  return { render, bind };
}
