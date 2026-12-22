// Component heat and losses: how close each part is to its limit, and which part just burned off.
// No DOM. Main entry points: heatFrac, hottest, createLossWatch.
import * as S from '../../sim/index.ts';
import type { SimState } from '../sim-types.ts';

/** The hottest part: f = share of its heat limit (0 ambient, 1 lost). */
export interface Hottest { f: number; name: string; solar?: boolean }

/** A part's temperature as a share of the way from ambient to its limit. */
export const heatFrac = (s: SimState, id: string): number => { const c = s.spec.comps.find((k) => k.id === id); return c ? (s.temp[id] - S.T_AMB) / (c.heat[1] - S.T_AMB) : 0; };

/** The hottest part still on the lander. */
export function hottest(s: SimState): Hottest {
  let best: Hottest = { f: 0, name: '' };
  for (const c of s.spec.comps) if (c.heat && !s.lost[c.id] && !s.dropped[c.id]) { const f = heatFrac(s, c.id); if (f > best.f) best = { f, name: c.name, solar: c.id === 'solarL' || c.id === 'solarR' }; }
  return best;
}

/** Remembers when each part was lost: recentLoss(state) names one lost in the last 3 s. */
export function createLossWatch() {
  const lostAt: Record<string, number> = {};
  /** forget the old flight's losses at the start of a new one */
  function reset(s: SimState): void {
    if (s.t < 0.05) for (const k in lostAt) delete lostAt[k];
  }
  function recentLoss(s: SimState): string | null {
    for (const c of s.spec.comps) if (s.lost[c.id] && s.t - (lostAt[c.id] ??= s.t) < 3) return c.name;
    return null;
  }
  return { reset, recentLoss };
}
/** The loss watch's handle. */
export type LossWatch = ReturnType<typeof createLossWatch>;
