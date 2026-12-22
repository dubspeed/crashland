// The cards of the chosen slot's variants as HTML: for an empty slot weight and price, else badges against
// the current build (mass, Δv, warnings, price, research lock). Returns strings; writes no DOM.
// Main entry points: emptySlotCards(...), compareCards(...).
import type { Build, BuildWarnings, SlotId } from '../../game/sim-types.ts';
import { f, nb } from './dom.ts';
import type { Figures } from './figures.ts';
import { SLOT_OF } from './parts.ts';
import type { Session } from './session.ts';

/** one option of a build slot */
export interface SlotOption { id: string; name: string; desc: string }

/** cards for an empty slot: what each part weighs and costs */
export function emptySlotCards(session: Session, slot: SlotId, build: Build, shown: SlotOption[]) {
  const { S, state, effBuild } = session;
  // empty slot: what each part weighs and costs (no comparison yet)
  const base = effBuild(build);
  return shown.map((o) => {
    const sp = S.makeSpec({ ...base, [slot]: o.id }), m = sp.comps.filter((c) => SLOT_OF[c.id] === slot).reduce((a, c) => a + c.mass, 0);
    const price = state.ctx?.priceOf?.(slot, o.id);
    return `<button class="bo" data-id="${o.id}"><b>${o.name}</b><small>${nb(o.desc.replace(/ · [+−]\d+ kg/, '')) || '&nbsp;'}</small><span class="bo-b">${m ? `<em>${f(m)} kg</em>` : ''}${price !== undefined && price !== null ? `<em class="b-price">${price}</em>` : ''}</span></button>`;
  }).join('');
}

/** cards for a filled slot: what each choice would change against `cur` */
export function compareCards(session: Session, figures: (build: Build) => Figures, slot: SlotId, sl: { options: SlotOption[] }, build: Build, shown: SlotOption[], cur: Figures, wCur: BuildWarnings) {
  const { S, state, planetsNow, getFuelK, refBuild } = session;
  const planets = planetsNow();
  const flagged = (w: BuildWarnings) => Object.values(w.per).filter(Boolean).length, cantCur = Object.values(wCur.per).filter((x) => x === 'bad').length;
  return shown.map((o) => {
    const alt = o.id === build[slot] ? cur : figures({ ...build, [slot]: o.id });
    // what this choice would change, as small badges against the current build
    const dm = alt.dry - cur.dry;
    const dv = alt.per.reduce((a, r, i) => a + r.dv / cur.per[i].dv, 0) / alt.per.length - 1;
    // and whether it makes the lander unflyable somewhere (or more planets tricky)
    const w: BuildWarnings = o.id === build[slot] ? wCur : S.buildWarnings({ ...build, [slot]: o.id }, planets, getFuelK(), refBuild());
    const cant = Object.values(w.per).filter((x) => x === 'bad').length;
    const warnBadge = cant > cantCur ? `<em class="b-bad">⚠ ${cant} zu schwach</em>` : flagged(w) > flagged(wCur) ? '<em class="b-warn">⚠ knapper</em>' : '';
    const canOff = !!state.ctx?.open || sl.options.some((x) => x.id === 'none');
    const badges = o.id === build[slot] ? `<em class="b-cur" title="${canOff ? 'nochmal tippen: abbauen' : ''}">gewählt</em>${cant ? `<em class="b-bad">⚠ ${cant} zu schwach</em>` : ''}`
      : `${warnBadge}${state.ctx?.badge ? state.ctx.badge(build, { ...build, [slot]: o.id }) : ''}${Math.abs(dm) > 0.5 ? `<em class="${dm < 0 ? 'b-up' : 'b-down'}">${dm > 0 ? '+' : '−'}${f(Math.abs(dm))} kg</em>` : ''}${Math.abs(dv) > 0.005 ? `<em class="${dv > 0 ? 'b-up' : 'b-down'}">Δv ${dv > 0 ? '+' : '−'}${f(Math.abs(dv) * 100)} %</em>` : ''}`;
    // career: a part not researched yet
    const lock = state.ctx?.locked?.(slot, o.id);
    if (lock) return `<button class="bo locked" data-id="${o.id}" disabled><b>${o.name}</b><small>${nb(o.desc.replace(/ · [+−]\d+ kg/, '')) || '&nbsp;'}</small><span class="bo-b"><em class="b-lock" title="im Hauptmenü unter Forschung">🔒 ${lock}</em></span></button>`;
    return `<button class="bo${o.id === build[slot] ? ' on' : ''}" data-id="${o.id}" aria-pressed="${o.id === build[slot]}"><b>${o.name}</b><small>${nb(o.desc.replace(/ · [+−]\d+ kg/, '')) || '&nbsp;'}</small><span class="bo-b">${badges}</span></button>`;
  }).join('');
}
