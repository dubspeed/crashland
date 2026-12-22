// The big touchdown gauge near the ground: sink-rate scale with the exact limits, placed clear of the
// controls. Shows the state only. Main entry point: createTouchdownGauge.
import * as S from '../../sim/index.ts';
import { byId } from '../dom.ts';
import { fmt } from '../format.ts';
import type { SimState } from '../sim-types.ts';
import type { Grades, Land, Live } from './landing-window.ts';

/** Paints the scale once; setLimits(land) on a new lander, update(state, alt in m, live, gr) each frame. */
export function createTouchdownGauge() {
  // big touchdown gauge: sink-rate scale with the exact limits, shown close to the ground
  const TD_MAX = 18;
  let tdStops = [0, ...S.LAND.vy, S.WRECK_V, TD_MAX];
  const tdNames = ['Sanft', 'Hart', 'Schaden', 'Bruch', 'Explosion'];
  const tdColors = ['var(--ok)', 'var(--warn)', 'var(--amber)', 'var(--bad)', '#8e1d16'];
  function paintScale(): void {
    byId('td-scale').style.background = `linear-gradient(90deg, ${tdColors.map((c, i) => `${c} ${(tdStops[i] / TD_MAX) * 100}% ${(tdStops[i + 1] / TD_MAX) * 100}%`).join(', ')})`;
    byId('td-ticks').innerHTML = tdStops.slice(1, -1).map((v) => `<span style="left:${(v / TD_MAX) * 100}%">${fmt(v, v % 1 ? 1 : 0)}</span>`).join('')
      + tdNames.map((n, i) => `<em style="left:${((tdStops[i] + tdStops[i + 1]) / 2 / TD_MAX) * 100}%">${n}</em>`).join('');
  }
  paintScale();

  function setLimits(land: Land): void {
    tdStops = [0, ...land.vy, S.WRECK_V, TD_MAX];
    paintScale();
  }
  function tdZone(v: number, fuelLeft: number): number {
    const i = [...tdStops.slice(1, 4), S.WRECK_V].findIndex((l) => v <= l);
    const k = i < 0 ? 4 : i;
    return k === 4 && fuelLeft <= 10 ? 3 : k; // no fuel, no explosion
  }

  // keep the touchdown bar clear of the controls: measure where they end and sit just above them
  const landscape = matchMedia('(max-height: 520px)');
  function placeGauge(td: HTMLElement): void {
    td.style.bottom = ''; td.style.top = '';
    if (landscape.matches) return; // landscape: the bar sits at the top centre
    const tr = td.getBoundingClientRect();
    let top = Infinity;
    for (const el of document.querySelectorAll('#controls .toggles, #controls .rcs, #controls .lever')) {
      const q = el.getBoundingClientRect();
      if (q.width && q.right > tr.left && q.left < tr.right && q.top < tr.bottom) top = Math.min(top, q.top);
    }
    if (!isFinite(top)) return;
    const bottom = innerHeight - top + 16;
    if (innerHeight - bottom - tr.height < innerHeight * 0.55) {
      // not enough room between lander and controls (small phones): right under the altitude readout
      const ro = byId('readout').getBoundingClientRect();
      td.style.bottom = 'auto';
      td.style.top = `${Math.round((ro.height ? ro.bottom : 118) + 8)}px`;
    } else {
      td.style.top = '';
      td.style.bottom = `${Math.round(bottom)}px`;
    }
  }

  function update(s: SimState, alt: number, live: Live, gr: Grades): void {
    // touchdown gauge
    const td = byId('td');
    const showTd = s.status === 'flying' && alt < 80 && s.vy < -0.2;
    td.hidden = !showTd;
    if (showTd) placeGauge(td);
    if (showTd) {
      const v = -s.vy, z = tdZone(v, S.fuel(s));
      byId('td-v').textContent = fmt(v, 1);
      byId('td-v').style.color = tdColors[z];
      byId('td-grade').textContent = tdNames[z].toUpperCase();
      byId('td-grade').style.color = tdColors[z];
      byId('td-mark').style.left = `${Math.min(1, v / TD_MAX) * 100}%`;
      td.classList.toggle('danger', z >= 3);
      const sub = (label: string, val: string, g: number) => `<span style="color:${S.GRADES[g].color}">${label} ${val}</span>`;
      byId('td-sub').innerHTML = `<span>${fmt(alt, alt < 10 ? 1 : 0)} m</span>` + sub('Drift', `${fmt(live.vx, 1)} m/s`, gr.vx) + sub('Neigung', `${fmt(live.tilt, 0)}°`, gr.tilt);
    }
  }

  return { setLimits, update };
}
/** The touchdown gauge's handle. */
export type TouchdownGauge = ReturnType<typeof createTouchdownGauge>;
