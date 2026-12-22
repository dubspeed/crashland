// Attitude mode button: simple = tap through the modes; realistic = a picker with every mode (tap one, it applies
// at once). The modes themselves are the sim's (S.act 'sas' and 'sas:<mode>').
import * as S from '../sim/index.ts';
import { REAL_MODES } from '../ui/hud.ts';
import { $, closest, placeAboveToggles } from './dom.ts';
import { doAct } from './recording.ts';
import { app } from './state.ts';

/** the button or T: next mode, or open / close the picker */
export function cycleSas(): void {
  const { s } = app;
  if (!s.settings?.realistic) { doAct('sas'); return; }
  const el = $('sas-pick');
  if (!el.hidden) { el.hidden = true; return; }
  const avail = S.REAL_MODES.filter((m) => !((m === 'tgt' || m === 'atgt') && !s.target) && !((m === 'nrm' || m === 'anrm') && !app.planet.orbit));
  const cur = s.sas || 'off';
  el.innerHTML = avail.map((m) => { const M = (REAL_MODES as Record<string, { name: string; what: string; ic: string; col?: string }>)[m as string]; return `<button data-m="${m}" class="${m === cur ? 'on' : ''}" title="${M.name}: ${M.what}"><svg viewBox="0 0 24 24" style="color:${M.col ?? 'currentColor'}">${M.ic}</svg><span>${M.name}</span></button>`; }).join('');
  placeAboveToggles(el);
  el.hidden = false;
}

/** taps on the picker; a tap anywhere else closes it */
export function setupSasPicker(): void {
  for (const ev of ['pointerdown', 'click'] as const) $('sas-pick').addEventListener(ev, (e) => {
    const b = closest(e, 'button[data-m]'); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    if (ev === 'click' && e.detail !== 0) return;
    doAct(`sas:${b.dataset.m}`); $('sas-pick').hidden = true;
  });
  addEventListener('pointerdown', (e) => { if (!$('sas-pick').hidden && !closest(e, '#sas-pick, #c-sas')) $('sas-pick').hidden = true; }, true);
}
