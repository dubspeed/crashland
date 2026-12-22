// The option tray: the variants of the chosen slot as cards, the note about locked parts, and the first-time
// hint. Only writes #build-opts; a tap on a card goes to choose().
// Main entry point: createOptionCards(session, figures) -> render, bind.
import type { Build, BuildWarnings } from '../../game/sim-types.ts';
import { $ } from './dom.ts';
import type { Figures } from './figures.ts';
import { compareCards, emptySlotCards } from './option-badges.ts';
import type { Session } from './session.ts';
import type { BuilderActions } from './types.ts';

/** the option cards of one builder */
export function createOptionCards(session: Session, figures: (build: Build) => Figures) {
  const { S, state, getBuild, getFuelK, planetsNow, refBuild, isOpen } = session;
  let lockOpen = false; // the locked-parts note is unfolded
  function render() {
    const box = $('build-opts');
    const { slot } = state;
    if (!slot) {
      // the hint only until the first part was picked (then the tray stays as small as its content)
      let seen = false; try { seen = localStorage.getItem('crashland.bhint') === '1'; } catch { /* show it */ }
      box.innerHTML = seen ? '' : '<p class="bo-hint">Tippe auf ein Bauteil am Lander oder unten auf ein Symbol.</p>';
      return;
    }
    try { localStorage.setItem('crashland.bhint', '1'); } catch { /* storage unavailable */ }
    const build = getBuild(), sl = S.BUILD_SLOTS.find((x) => x.id === slot)!;
    const cur = figures(build);
    const planets = planetsNow(), wCur: BuildWarnings = S.buildWarnings(build, planets, getFuelK(), refBuild());
    // parts that are not unlocked yet: not as cards, one note says what brings them
    const locked = sl.options.filter((o) => o.id !== 'none' && state.ctx?.locked?.(slot, o.id));
    // ctx.locked gives what a part still needs (career: its research price)
    const lockText = locked.map((o) => `${o.name} ${state.ctx!.locked!(slot, o.id)}`).join(' · ');
    const lockNote = locked.length ? `<button class="bo bo-lock${lockOpen ? ' open' : ''}" title="${lockText} – im Hauptmenü unter Forschung"><b>🔒 ${locked.length} weitere</b>${lockOpen ? `<small>${lockText}</small><span class="bo-b"><em class="b-cur">🔬 Forschung im Hauptmenü</em></span>` : ''}</button>` : '';
    const shown = sl.options.filter((o) => o.id !== 'none' && !locked.includes(o));
    if (isOpen(slot) || build[slot] === 'none') {
      box.innerHTML = emptySlotCards(session, slot, build, shown) + lockNote;
      return;
    }
    box.innerHTML = compareCards(session, figures, slot, sl, build, shown, cur, wCur) + lockNote;
  }
  const bind = (choose: BuilderActions['choose']) => {
    $('build-opts').addEventListener('click', (e) => {
      if ((e.target as Element).closest('.bo-lock')) { lockOpen = !lockOpen; render(); return; }
      const b = (e.target as Element).closest<HTMLButtonElement>('.bo'); if (!b || !state.slot || b.disabled) return;
      choose(state.slot, b.dataset.id!);
    });
  };

  return { render, bind };
}
