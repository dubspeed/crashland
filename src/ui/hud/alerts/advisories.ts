// Lowest-priority messages: rough touchdown ground, dead-weight heat shield, night, battery, panels, chute.
// First match wins; no DOM. Main entry point: advisory.
import * as S from '../../../sim/index.ts';
import { fmt } from '../../format.ts';
import { nightHint } from './hints.ts';
import { alert } from './types.ts';
import type { Alert, AlertContext } from './types.ts';

/** The advisory to show when nothing more important applies, or null. */
export function advisory({ s, alt, d, burnAlt, hints }: AlertContext): Alert | null {
  const p = s.planet;
  if (s.pred && alt < 150 && alt > 2 && S.groundSpread(s, s.pred.x, s.pred.z) > s.spec.uneven) {
    // the touchdown point is on rough ground (off the pad's flat zone): the gear would be damaged or tip over
    const k = S.groundSpread(s, s.pred.x, s.pred.z) / s.spec.uneven;
    return alert(k > S.UNEVEN_TIP ? 'BODEN ZU UNEBEN – ZUM PAD STEUERN' : 'BODEN UNEBEN – BESSER ZUM PAD', k > S.UNEVEN_TIP ? 'var(--bad)' : 'var(--warn)', k > S.UNEVEN_TIP);
  }
  if (hints && S.shieldDropHint(s)) {
    const why = { over: 'HITZE VORBEI', safe: 'KEINE HITZEGEFAHR', vacuum: 'KEINE LUFT' }[S.shieldDropHint(s)!];
    return alert(`${why} – HITZESCHILD ABWERFEN (−${fmt(S.SHIELD.mass)} kg)`, 'var(--cyan)', false);
  }
  if (nightHint(s, hints)) { const h = nightHint(s, hints)!; return alert(h.msg, h.color, false); }
  if (s.battery < 20) return alert('BATTERIE SCHWACH', 'var(--warn)', false);
  if (hints && s.panels === 'in' && (S.hasPart(s, 'solarL') || S.hasPart(s, 'solarR')) && s.heatFlux! < 4 && s.battery < 45 && s.t > 6) return alert('PANEELE AUSKLAPPEN – BATTERIE LÄDT NICHT', 'var(--cyan)', false);
  if (hints && s.chute === 'stowed' && p.rho > 0 && alt > 120 && alt < S.CHUTE_MAX_ALT(p) && s.vy < -15 && s.t > 0.2 && !(s.powered && isFinite(d) && alt <= burnAlt)) {
    if (S.chuteSafe(s)) return alert('FALLSCHIRM MÖGLICH', 'var(--cyan)', false);
  }
  return null;
}
