// Burn gauge: altitude against stopping distance on one scale, with the braking cue label.
// Shows the state only. Main entry point: createBurnGauge.
import * as S from '../../sim/index.ts';
import { byId, cls } from '../dom.ts';
import { fmt } from '../format.ts';
import type { SimState } from '../sim-types.ts';

/** update(state, alt, stopping distance d, burn altitude) with all lengths in m. */
export function createBurnGauge() {
  const ttb: { at?: number; v: number } = { at: undefined, v: 0 };

  return function update(s: SimState, alt: number, d: number, burnAlt: number): void {
    const p = s.planet;
    const gradeCls = ['ok', 'warn', 'warn', 'bad'];
    const scale = Math.max(p.alt, alt) * 1.05;
    const gauge = byId('burn-gauge');
    gauge.style.opacity = String(s.computerOK ? 1 : 0.25);
    byId('burn-stop').style.height = `${Math.min(1, burnAlt / scale) * 100}%`;
    byId('burn-alt').style.bottom = `calc(${Math.min(1, alt / scale) * 100}% - 1px)`;
    const bl = byId('burn-label');
    let label = '', lc = 'mute';
    if (s.status === 'landed') { label = S.GRADES[s.touch!.grade].name.split(' ')[0].toUpperCase(); lc = gradeCls[s.touch!.grade]; }
    else if (s.status === 'crashed') { label = 'AUFSCHLAG'; lc = 'bad'; }
    else if (!s.computerOK) { label = 'OFFLINE'; lc = 'bad'; }
    else if (s.vy >= -0.5) { label = 'SCHWEBT'; lc = ''; }
    else if (!isFinite(d)) { label = 'ZU WENIG SCHUB'; lc = 'bad'; }
    else if (alt <= burnAlt) { label = 'BURN!'; lc = 'bad'; }
    else { if (!(s.t - (ttb.at ?? -1) < 0.2 && ttb.at! <= s.t)) { ttb.v = S.timeToBurn(s); ttb.at = s.t; } const tb = ttb.v; if (tb < 3) { label = 'BEREIT'; lc = 'warn'; } else { label = `in ${fmt(tb, 0)} s`; lc = 'ok'; } }
    bl.textContent = label; cls(bl, lc);
  };
}
