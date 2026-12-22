// Flight readouts: planet tag, altitude, thrust-to-weight, mass, the big altitude/speed block and the
// orbit computer line. Shows the state only. Main entry points: updateTitle, updateShip, updateReadout, updateOrbitLine.
import * as S from '../../sim/index.ts';
import { byId, cls } from '../dom.ts';
import { fmt, fmtAlt, fmtTime } from '../format.ts';
import type { OrbitInfo, Planet, SimState } from '../sim-types.ts';
import type { Land } from './landing-window.ts';

/** Planet tag and the small altitude value (alt in m). */
export function updateTitle(p: Planet, alt: number): void {
  byId('planet-tag').textContent = `${p.name} · ${fmt(p.g, 2)} m/s² · ${fmt(p.g / S.G0, 2)} g`;
  byId('v-alt').textContent = `${fmt(alt, alt < 100 ? 1 : 0)} m`;
}

/** Thrust-to-weight at the current limiter and mass; m in kg. */
export function updateShip(s: SimState, m: number): void {
  const p = s.planet;
  const twr = (s.spec.fMax * s.limit) / (m * p.g);
  const tw = byId('v-twr'); tw.textContent = fmt(twr, 2); cls(tw, twr > 1.15 ? '' : 'bad');
  byId('v-mass').textContent = `${fmt(m)} kg`;
}

/** The big readout, coloured by the landing limits L. */
export function updateReadout(s: SimState, alt: number, L: Land): void {
  // big readout: altitude above ground (large below 1000 m) and both speeds, coloured by the landing window
  {
    const ro = byId('readout');
    ro.hidden = s.status !== 'flying';
    const low = alt < 1000;
    ro.classList.toggle('low', low);
    const altTxt = alt >= 1000 ? `${fmt(alt / 1000, 1)} km` : `${fmt(Math.max(0, alt), alt < 100 ? 1 : 0)} m`;
    const tone = ['ok', 'warn', 'amber', 'bad'];
    const sink = -s.vy, vh = S.drift(s);
    const vyCls = low && sink > 0 ? tone[S.grade(sink, L.vy)] : '';
    const vhCls = low ? tone[S.grade(vh, L.vx)] : '';
    const vyTxt = `${s.vy <= 0 ? '↓' : '↑'} ${fmt(Math.abs(s.vy), Math.abs(s.vy) < 100 ? 1 : 0)} m/s`, vhTxt = `→ ${fmt(vh, vh < 100 ? 1 : 0)} m/s`;
    const key = altTxt + vyTxt + vhTxt + vyCls + vhCls;
    if (ro.dataset.k !== key) {
      ro.dataset.k = key;
      byId('ro-alt').textContent = altTxt;
      const a = byId('ro-vy'), b = byId('ro-vh');
      a.textContent = vyTxt; a.className = vyCls; b.textContent = vhTxt; b.className = vhCls;
    }
  }
}

/** Apoapsis / periapsis line on orbit levels. */
export function updateOrbitLine(s: SimState, alt: number): void {
  const p = s.planet;
  // orbit computer line (orbit levels): apoapsis / periapsis while still high and fast
  const vo = byId('v-orbit');
  const oi = p.orbit && s.status === 'flying' && (alt > 600 || Math.hypot(s.vx, s.vz) > 40) ? S.orbitInfo(s) as OrbitInfo | null : null;
  vo.hidden = !oi;
  if (oi) {
    const txt = oi.escape ? 'Fluchtbahn' : `Ap <b>${fmtAlt(oi.ap)}</b> · Pe <b>${oi.pe < 0 ? 'Boden' : fmtAlt(oi.pe)}</b>${oi.pe > 0 && isFinite(oi.tAp!) ? ` · Ap in ${fmtTime(oi.tAp!)}` : ''}`;
    if (vo.dataset.t !== txt) { vo.dataset.t = txt; vo.innerHTML = txt; }
  }
}
