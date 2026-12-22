// Per planet: Δv and thrust-to-weight of the build. Free building: bars against the standard lander in
// #build-planets. Mission: Δv against what the flight needs, returned as HTML for the budget card.
// Main entry point: renderPlanetFigures(session, now, std, warn).
import type { BuildWarnings } from '../../game/sim-types.ts';
import { $, f } from './dom.ts';
import type { Figures } from './figures.ts';
import type { Session } from './session.ts';

/** dvCard: the unfolded Δv block, dvBrief: the Δv marks of the folded line (both '' outside missions) */
export function renderPlanetFigures(session: Session, now: Figures, std: Figures, warn: BuildWarnings) {
  const { state } = session;
  let dvCard = '', dvBrief = '';
  if (state.ctx?.dvNeed) {
    // mission: Δv against what the flight takes (tick = needed, green from 25 % reserve), thrust-to-weight;
    // in the mission card next to the budget, not between the part figures
    $('build-planets').innerHTML = '';
    dvBrief = now.per.map((r) => {
      const need = state.ctx!.dvNeed!(r.p, r.dry);
      if (!need) return '';
      const cls = Number.isNaN(r.dv) ? '' : r.dv >= need * 1.25 ? 'ok' : r.dv >= need ? 'warn' : 'bad';
      const mark = Number.isNaN(r.dv) ? '—' : r.dv >= need * 1.25 ? '✓' : r.dv >= need ? 'knapp' : '✗';
      return `<span class="bb-k" title="Δv ${Number.isNaN(r.dv) ? '—' : f(r.dv)} von ${f(need)} m/s nötig"><i>Δv</i><b class="${cls}">${mark}</b></span>`;
    }).join('');
    dvCard = now.per.map((r) => {
      const need = state.ctx!.dvNeed!(r.p, r.dry);
      if (!need) return '';
      if (Number.isNaN(r.dv)) return `<div class="bp need"><span class="bp-n">Δv ${r.p.name.replace(' Orbit', '')}</span><div class="g-bar empty"></div><span class="bp-v"><span class="dv">—</span><small>/ ${f(need)} m/s</small></span></div>`;
      const cls = r.dv >= need * 1.25 ? ' up' : r.dv >= need ? ' warn' : ' down';
      const twr = r.twr < 1 ? 'bad' : r.twr < 1.3 ? 'warn' : '';
      return `<div class="bp need" title="Δv ${f(r.dv)} m/s, nötig etwa ${f(need)} m/s (grün ab 25 % Reserve); Schub/Gewicht ${f(r.twr, 1)}"><span class="bp-n">Δv ${r.p.name.replace(' Orbit', '')}</span><div class="g-bar${cls}"><i style="width:${Math.min(100, (r.dv / (need * 2)) * 100).toFixed(1)}%"></i><b style="left:50%"></b></div>`
        + `<span class="bp-v"><span class="dv">${f(r.dv)}</span><small>/ ${f(need)} m/s</small></span>`
        + (Number.isNaN(r.twr) ? '' : `<span class="bb-twr ${twr}" title="Schub/Gewicht: ab 1,3 genug Reserve">Schub ${f(r.twr, 1)}× Gewicht</span>`) + '</div>';
    }).join('');
    dvCard = `<div class="bb-dv"><h4>Antrieb</h4>${dvCard}</div>`;
  } else $('build-planets').innerHTML = now.per.map((r, i) => {
    const s0 = std.per[i].dv, k = r.dv / s0;
    const cls = k > 1.02 ? ' up' : k < 0.98 ? ' down' : '';
    const twr = r.twr < 1 ? 'bad' : r.twr < 1.3 ? 'warn' : '';
    const w = warn.per[r.p.id];
    return `<div class="bp${w ? ` w-${w}` : ''}" title="${r.p.name}: Δv ${f(r.dv)} m/s, Schub/Gewicht ${f(r.twr, 1)}"><span class="bp-n">${w ? '<i>⚠</i>' : ''}${r.p.name.replace(' Orbit', ' ◯')}</span><div class="g-bar${cls}"><i style="width:${Math.min(100, (k / 1.5) * 100).toFixed(1)}%"></i><b style="left:66.7%"></b></div>`
      + `<span class="bp-v"><span class="dv">${f(r.dv)}</span><small class="${twr}" title="Schub/Gewicht">${f(r.twr, 1)}g</small></span></div>`;
  }).join('');
  return { dvCard, dvBrief };
}
