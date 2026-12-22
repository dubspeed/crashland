// How the flight controls look: throttle lever, attitude button with its mode picker toast, steering pad.
// Only reflects state and input; input handling is elsewhere. Main entry points: updateControls, updateBalance.
import * as S from '../../sim/index.ts';
import { byId, child, cls } from '../dom.ts';
import { fmt } from '../format.ts';
import type { Input, SimState } from '../sim-types.ts';
import { setLabel } from './labels.ts';
import { modeInfo, SAS_MODES } from './modes.ts';

/** Centre of mass (cx in m, shown in cm; cy in m) and the torque it causes. */
export function updateBalance(s: SimState, cx: number, cy: number): void {
  byId('v-com').textContent = `x ${cx >= 0 ? '+' : '−'}${fmt(Math.abs(cx * 100), 1)} cm · y ${fmt(cy, 2)} m`;
  const tq = byId('v-torque');
  tq.textContent = `${fmt(s.torqueCom / 1000, 1)} kNm`;
  cls(tq, Math.abs(s.torqueCom) > S.RCS_TORQUE * 0.7 ? 'bad' : Math.abs(s.torqueCom) > 2500 ? 'warn' : '');
}

/** Lever, attitude button and toast, pad knob. */
export function updateControls(s: SimState, input: Input): void {
  // controls state
  const lever = byId('c-lever');
  child(lever, '.fill').style.height = `${s.throttle * 100}%`;
  child(lever, '.mark').style.bottom = `${s.limit * 100}%`;
  { const ms = child(lever, '.mark span'), txt = `${fmt(s.limit * 100)} %`; if (ms.textContent !== txt) ms.textContent = txt; }
  lever.setAttribute('aria-valuenow', String(Math.round(s.limit * 100)));
  const sas = byId('c-sas');
  {
    // a mode that is still waiting (switch must rest) blinks in the badge
    const pend = s.sasPending !== undefined, mode = (pend ? s.sasPending : s.sas) || 'off';
    const M = modeInfo(s, mode);
    setLabel(sas, M.name, 'T', `Lageregler: ${M.name} – ${M.what}${pend ? ' (gleich aktiv)' : ''}`, M.badge);
    sas.classList.toggle('pending', pend);
    // the choice in big, above the controls (the thumb covers the button): every mode in a row, the chosen
    // one lit, and a bar that fills until it takes over
    const toast = byId('sas-toast');
    toast.hidden = !pend;
    if (pend) {
      const order = s.planet.orbit ? ['hold', 'retro', ...(s.target?.dock && !s.target.docked ? ['target'] : []), 'side', 'retro2', 'off'] : ['hold', 'retro', 'retro2', 'off'];
      const html = order.map((k) => `<span class="${k === mode ? 'on' : ''}">${SAS_MODES[k].name}</span>`).join('');
      if (toast.dataset.m !== mode) { toast.dataset.m = mode; byId('st-modes').innerHTML = html; byId('st-desc').textContent = SAS_MODES[mode].what; }
      byId('st-fill').style.width = `${Math.min(100, (1 - (s.sasAt! - s.t) / S.SAS_DELAY) * 100)}%`;
      const tg = document.querySelector('#controls .toggles')!.getBoundingClientRect();
      toast.style.bottom = `${Math.round(innerHeight - tg.top + 10)}px`;
    }
  }
  sas.classList.toggle('on', !!s.sas);
  lever.classList.toggle('on', s.throttle > 0);
  const rcs = byId('c-rcs');
  rcs.classList.toggle('on', !!(input.padX || input.padY));
  const reach = rcs.clientWidth / 2 - 20;
  child(rcs, '.knob').style.transform = `translate(${(input.padX || 0) * reach}px, ${-(input.padY || 0) * reach}px)`;
}
