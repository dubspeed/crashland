// The top panel: redraws gauges, per-planet figures, warnings and the budget card for the current build,
// and remembers whether the details are unfolded (localStorage).
// Main entry point: createFiguresPanel(session, figures) -> render, reset, bindToggle.
import type { BuildWarnings } from '../../game/sim-types.ts';
import { renderBriefing, renderBudgetCard } from './budget-card.ts';
import { $ } from './dom.ts';
import type { createFigures, Figures } from './figures.ts';
import { renderGauges } from './gauges.ts';
import { renderPlanetFigures } from './planet-figures.ts';
import type { Session } from './session.ts';
import { renderWarnings } from './warnings.ts';

/** the figures panel of one builder */
export function createFiguresPanel(session: Session, figs: ReturnType<typeof createFigures>) {
  const { S, getBuild, getFuelK, planetsNow, refBuild, effBuild } = session;
  let std: Figures | null = null; // figures of the standard build (bar ticks)
  // the details (the whole budget, the engine figures, the part gauges) fold away; one line stays
  let details = false;
  try { details = localStorage.getItem('crashland.bdetails') === '1'; } catch { /* default: folded */ }
  function render() {
    const build = getBuild();
    const now = figs.figures(build);
    std ??= figs.figures(refBuild());
    renderGauges(session, figs, now, std);
    // per planet: Δv against the standard lander (tick at 2/3), thrust-to-weight as a coloured figure;
    // a planet the builder warns about gets a ⚠ (red: cannot land there at all)
    const warn: BuildWarnings = S.buildWarnings(effBuild(build), planetsNow(), getFuelK(), refBuild());
    const dv = renderPlanetFigures(session, now, std, warn);
    renderWarnings(session, warn);
    const texts = renderBriefing(session, build);
    renderBudgetCard(session, now, details, texts, dv);
    return now;
  }
  /** forget the standard figures (the builder is opened anew, maybe for another mission) */
  const reset = () => { std = null; };
  const bindToggle = () => {
    $('build-budget').addEventListener('click', (e) => {
      if (!(e.target as Element).closest('.bb-more')) return;
      details = !details;
      try { localStorage.setItem('crashland.bdetails', details ? '1' : '0'); } catch { /* storage unavailable */ }
      render();
    });
  };

  return { render, reset, bindToggle };
}
