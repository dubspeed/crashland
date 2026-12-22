// The crew / cargo card: current g, the faces (or the cargo's state on cargo flights) and tunnel vision.
// Shows the state only. Main entry point: createCrewPanel.
import * as S from '../../sim/index.ts';
import { createCrew } from '../crew.ts';
import { byId, cls } from '../dom.ts';
import { fmt } from '../format.ts';
import type { SimState } from '../sim-types.ts';
import type { Grades } from './landing-window.ts';

/** update(state, alt in m, grades) returns the g limit that applies; reset() for a new flight. */
export function createCrewPanel() {
  let crewTick = 0;
  const crew = createCrew(byId('crew-faces'), byId('crew-say'));

  function update(s: SimState, alt: number, gr: Grades): number {
    // crew: faces, g-load, tunnel vision from the pilot's strain
    const g = byId('v-g'); g.textContent = `${fmt(s.status === 'flying' ? s.gNow : 0, 2)} g`;
    const minLimit = S.gLimitOf(s);
    cls(g, s.gNow > S.G_LIMIT ? 'bad' : s.gNow > minLimit ? 'warn' : '');
    // faces at ~30 fps are plenty
    if (!(crewTick = (crewTick + 1) % 2) || s.status !== 'flying') crew.update(s, alt, gr.vy === 3, performance.now() / 1000);
    const pilot = s.crew[0];
    byId('tunnel').style.opacity = String(s.status === 'flying' && pilot ? Math.min(0.97, pilot.out ? 0.97 : pilot.stress ** 1.3 * 0.9) : 0);
    // cargo flights: a cargo card instead of the faces (g-load against what it takes, intact / damaged)
    const pl = s.spec.payload;
    byId('cargo').hidden = !pl; byId('crew-faces').hidden = !!pl; byId('crew-h').textContent = pl ? 'Fracht · G-Last' : 'Crew · G-Last'; byId('crew').classList.toggle('cargo-mode', !!pl);
    if (pl) {
      const c = S.CARGO[pl.id as keyof typeof S.CARGO];
      byId('cg-name').textContent = c.name;
      const st = s.status === 'crashed' ? ['verloren', 'bad'] : s.cargoDamaged ? [`beschädigt (${s.cargoDamaged})`, 'bad'] : ['intakt', 'ok'];
      byId('cg-state').textContent = st[0]; byId('cg-state').className = st[1];
      const gk = Math.min(1, (s.status === 'flying' ? s.gNow : 0) / (pl.g * 1.25));
      byId('cg-g').style.width = `${gk * 100}%`;
      byId('cg-g').style.background = s.gNow > pl.g ? 'var(--bad)' : s.gNow > pl.g * 0.8 ? 'var(--warn)' : 'var(--cyan)';
      byId('cg-lim').style.left = `${(1 / 1.25) * 100}%`;
      byId('cg-info').textContent = `max ${pl.g} g · Aufsetzen ≤ ${pl.touch} m/s`;
    }
    return minLimit;
  }

  return { update, reset: crew.reset };
}
