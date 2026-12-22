// The landing window bars (sink rate, drift, tilt) with the lander's limits, hidden high up in orbit.
// Also hands new limits to the touchdown gauge. Main entry point: createLandingWindow.
import * as S from '../../sim/index.ts';
import { byId, child } from '../dom.ts';
import { fmt } from '../format.ts';
import type { SimState, Spec } from '../sim-types.ts';
import type { TouchdownGauge } from './touchdown.ts';

/** A lander's touchdown limits per value. */
export type Land = Spec['land'];
type Key = keyof Land;
interface Bar { val: HTMLElement; num: HTMLElement; mark: HTMLElement; bar: HTMLElement; unit: string; max: number }
/** The values the landing window judges (sink and drift m/s, tilt °). */
export type Live = Record<Key, number>;
/** Grade index per value (0 = best, see S.GRADES). */
export type Grades = Record<Key, number>;

/** Builds the bars once; update(state, tilt in °) each frame, updateVisibility(state) later in the frame. */
export function createLandingWindow(touchdown: TouchdownGauge) {
  // landing window bars
  const lw: Record<string, Bar> = {};
  const lwDefs: [key: Key, label: string, unit: string, max: number][] = [
    ['vy', 'Sinkrate', 'm/s', 10], ['vx', 'Drift', 'm/s', 6], ['tilt', 'Neigung', '°', 25],
  ];
  const tierColors = ['var(--ok)', 'var(--warn)', 'var(--amber)', 'rgba(255,93,82,0.75)'];
  const glyphs = { vy: '↓', vx: '↔', tilt: '∠' };
  for (const [key, label, unit, max] of lwDefs) {
    const lim = S.LAND[key];
    const stops = [0, ...lim.map((l) => (l / max) * 100), 100];
    const grad = tierColors.map((c, i) => `${c} ${stops[i]}% ${stops[i + 1]}%`).join(', ');
    const el = document.createElement('div');
    el.className = 'lw';
    el.innerHTML = `<i class="glyph" aria-hidden="true">${glyphs[key]}</i><div class="lw-head"><span>${label}</span><b></b></div><div class="lw-bar" style="background: linear-gradient(90deg, ${grad})"><i></i></div><b class="lw-num"></b>`;
    byId('landing').append(el);
    lw[key] = { val: child(el, '.lw-head b'), num: child(el, '.lw-num'), mark: child(el, '.lw-bar i'), bar: child(el, '.lw-bar'), unit, max };
  }
  let landFor: Land | null = null;
  function applyLand(land: Land): void {
    if (landFor === land) return;
    landFor = land;
    for (const [key, , , max] of lwDefs) {
      const stops = [0, ...land[key].map((l) => (l / max) * 100), 100];
      lw[key].bar.style.background = `linear-gradient(90deg, ${tierColors.map((c, i) => `${c} ${stops[i]}% ${stops[i + 1]}%`).join(', ')})`;
    }
    touchdown.setLimits(land);
  }

  function update(s: SimState, tilt: number): { live: Live; gr: Grades; L: Land } {
    const live = { vy: Math.max(0, -s.vy), vx: S.drift(s), tilt };
    if (s.touch) Object.assign(live, { vy: s.touch.vy, vx: s.touch.vx, tilt: s.touch.tilt });
    applyLand(s.spec.land);
    const L = s.spec.land;
    const gr = { vy: S.grade(live.vy, L.vy), vx: S.grade(live.vx, L.vx), tilt: S.grade(live.tilt, L.tilt) };
    for (const k of Object.keys(lw) as Key[]) {
      const g = S.GRADES[gr[k]];
      lw[k].val.textContent = `${fmt(live[k], 1)} ${lw[k].unit} · ${g.name.split(' ')[0]}`;
      lw[k].val.style.color = g.color;
      lw[k].num.textContent = k === 'tilt' ? `${fmt(live[k], 0)}°` : fmt(live[k], 1);
      lw[k].num.style.color = g.color;
      lw[k].mark.style.left = `${Math.min(1, live[k] / lw[k].max) * 100}%`;
    }
    return { live, gr, L };
  }

  function updateVisibility(s: SimState): void {
    // the landing window only near the ground (high up in orbit it would only show "Crash" in red)
    const farUp = S.altitude(s) > 1000 && s.status === 'flying';
    byId('h-landing').hidden = farUp; byId('landing').hidden = farUp;
  }

  return { update, updateVisibility };
}
