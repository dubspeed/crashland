// Highest-priority messages: blackout, g-load, mode and app messages, damage, heat, fuel and power.
// First match wins; no DOM. Main entry point: warning.
import * as S from '../../../sim/index.ts';
import { fmt } from '../../format.ts';
import { hottest } from '../heat.ts';
import { alert } from './types.ts';
import type { Alert, AlertContext, AlertMemory } from './types.ts';

/** The most urgent warning, or null. */
export function warning({ s, fuelFrac, minLimit }: AlertContext, mem: AlertMemory): Alert | null {
  const { sasMsg, loss: { recentLoss } } = mem;
  if (s.blackout) return alert('PILOTIN BEWUSSTLOS – KEINE STEUERUNG');
  // name the cause: only the engine can be throttled; air drag or the canopy's jerk can't
  if (s.gNow > S.G_LIMIT) return alert(s.throttle > 0 ? 'G-LAST ZU HOCH – SCHUB DROSSELN' : s.chute === 'open' ? 'G-LAST ZU HOCH – SCHIRM REISST AN' : 'G-LAST ZU HOCH – LUFTWIDERSTAND');
  if (sasMsg.until > s.t) return alert(sasMsg.text, 'var(--cyan)', false);
  if (s.uiMsg?.until! > s.t) return alert(s.uiMsg!.text, 'var(--cyan)', false);
  if (s.t < 4 && s.settings?.site && s.settings.site !== 'plain') { const si = S.SITES[s.settings.site]; return alert(`${si.icon} LANDEPLATZ: ${si.name.toUpperCase()}`, 'var(--cyan)', false); }
  if (s.cargoDamaged && s.t - (mem.cargoAt ??= s.t) < 3) return alert(`FRACHT BESCHÄDIGT (${s.cargoDamaged.toUpperCase()})`);
  if (s.gNow > minLimit && s.throttle > 0) return alert(s.crew.length ? 'G-LAST: CREW LEIDET' : 'G-LAST: FRACHT IN GEFAHR – DROSSELN', s.crew.length ? 'var(--warn)' : 'var(--bad)', !s.crew.length);
  if (recentLoss(s)) return alert(`${recentLoss(s)!.toUpperCase()} VERGLÜHT`);
  if (s.chute === 'torn' && s.t - (mem.tornAt ??= s.t) < 3) return alert('FALLSCHIRM GERISSEN');
  if (hottest(s).f > (hottest(s).solar && s.panels === 'out' ? 0.5 : 0.75)) { const h = hottest(s); return alert(`HITZE: ${h.name.toUpperCase()} ${fmt(h.f * 100)} %${h.solar && s.panels === 'out' ? ' – EINKLAPPEN!' : ''}`, h.f > 0.9 ? 'var(--bad)' : 'var(--warn)', h.f > 0.9); }
  if (S.fuel(s) <= 0) return alert('TREIBSTOFF LEER');
  if (fuelFrac < 0.12 && s.throttle > 0) return alert('TREIBSTOFF KNAPP', 'var(--warn)', false);
  if (!s.powered) return alert('BATTERIE LEER – PUMPEN AUS, MAX. 60 % SCHUB', 'var(--warn)');
  return null;
}
