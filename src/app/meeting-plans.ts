// Meeting plans (a module far away): chips "1 / 2 / 3 Runden" with the burn and the time; a tap chooses the plan.
// The plans come from the sim (S.meetPlan). Entry points: setupPlanChips once, updatePlanChips every frame.
import * as S from '../sim/index.ts';
import { $, closest, placeAboveToggles } from './dom.ts';
import { doAct } from './recording.ts';
import { app, inBriefing } from './state.ts';

let planKey = ''; // what the chips show now (they are only rebuilt when it changes)

/** show the chips while there is a module to plan for */
export function updatePlanChips(): void {
  const { s } = app;
  const el = $('plan-chips'), tr = app.mode === 'flight' && s.status === 'flying' && s.target?.dock ? S.targetRel(s) : null;
  const show = !!(tr?.far && !s.plan?.done && !s.settings?.realistic && !inBriefing() && $('sas-toast').hidden); // (realistic: no plans, fly it yourself)
  el.hidden = !show;
  if (!show) { planKey = ''; return; }
  const plans = [1, 2, 3].map((k) => S.meetPlan(s, k));
  const key = plans.map((m) => `${m?.ok}${m?.dv.toFixed(1)}${Math.round((m?.t ?? 0) / 10)}`).join() + (s.plan?.k ?? 0);
  if (key === planKey) return;
  planKey = key;
  el.innerHTML = '<span class="pc-l">Plan</span>' + plans.map((m) => m && `<button data-k="${m.k}" class="${s.plan?.k === m.k ? 'on' : ''}" ${m.ok ? '' : 'disabled'}><b>${m.k} ⟳</b><small>${m.ok ? `${Math.round(m.t / 60)} min · ${Math.abs(m.dv).toLocaleString('de-DE', { maximumFractionDigits: 1 })}${m.dv < 0 ? '▼' : '▲'}` : 'zu tief'}</small></button>`).join('');
  placeAboveToggles(el);
}

/** taps on the chips; the chosen one again = no plan */
export function setupPlanChips(): void {
  for (const ev of ['pointerdown', 'click'] as const) $('plan-chips').addEventListener(ev, (e) => {
    const b = closest<HTMLButtonElement>(e, 'button[data-k]'); if (!b || b.disabled) return;
    e.preventDefault(); e.stopPropagation();
    if (ev === 'click' && e.detail !== 0) return; // handled on pointerdown
    const k = +b.dataset.k!; doAct(`plan:${app.s.plan?.k === k ? 0 : k}`); planKey = '';
  });
}
