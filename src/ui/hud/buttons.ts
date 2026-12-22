// The action buttons: solar panels, parachute and heat shield (label, enabled, lit, warning, ready).
// Only sets their look; input handling is elsewhere. Main entry point: updateButtons.
import * as S from '../../sim/index.ts';
import { byId } from '../dom.ts';
import type { SimState } from '../sim-types.ts';
import { heatFrac } from './heat.ts';
import { setLabel } from './labels.ts';

/** Reflect the state on the three buttons. */
export function updateButtons(s: SimState): void {
  const air = s.planet.rho > 0;
  const pb = byId<HTMLButtonElement>('c-panels');
  const solarGone = !S.hasPart(s, 'solarL') && !S.hasPart(s, 'solarR');
  const noPanels = !s.spec.ids.has('solarL');
  setLabel(pb, s.panels === 'out' || noPanels || solarGone ? 'Paneele' : 'Eingekl.', 'E', noPanels ? 'Keine Paneele' : solarGone ? 'Paneele weg' : s.panels === 'out' ? 'Paneele einklappen' : 'Paneele ausklappen');
  pb.disabled = solarGone || noPanels;
  pb.classList.toggle('on', s.panels === 'in' && !solarGone);
  const solarHeat = Math.max(...['solarL', 'solarR'].filter((id) => !s.lost[id]).map((id) => heatFrac(s, id)), 0);
  pb.classList.toggle('warn', s.panels === 'out' && solarHeat > 0.3 && !solarGone);
  const cb = byId<HTMLButtonElement>('c-chute');
  const noChute = !s.spec.ids.has('chute');
  setLabel(cb, s.chute === 'open' && air ? 'Abwerfen' : 'Schirm', 'P', noChute ? 'Kein Schirm' : { burned: 'Schirm verglüht', stowed: 'Fallschirm öffnen', open: air ? 'Schirm abwerfen' : 'Schirm (nutzlos)', cut: 'Schirm weg', torn: 'Schirm gerissen' }[s.chute]);
  cb.disabled = noChute || s.chute === 'cut' || s.chute === 'torn' || s.chute === 'burned' || (s.chute === 'open' && !air);
  cb.classList.toggle('on', s.chute === 'open' && air);
  cb.classList.toggle('ready', s.chute === 'stowed' && air && s.status === 'flying' && S.chuteSafe(s) && s.t > 0.2);
  // decoupler: heat shield off (only with a shield built in); glows when the hint says it is time
  const sb = byId<HTMLButtonElement>('c-shield');
  sb.hidden = !s.spec.ids.has('shield');
  const dropHint = S.shieldDropHint(s);
  setLabel(sb, 'Schild ab', 'J', s.lost.shield ? 'Schild verglüht' : s.dropped.shield ? 'Schild weg' : 'Hitzeschild abwerfen');
  sb.disabled = !S.hasPart(s, 'shield') || s.status !== 'flying';
  sb.classList.toggle('ready', !!dropHint && s.settings?.hints !== false);
}
