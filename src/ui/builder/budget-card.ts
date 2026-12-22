// The briefing line and budget card under the title (money, Δv or mass, the details toggle) and the state of
// the Start button. Writes #build-sub, #build-budget, #build-done; shows/hides the detail blocks.
// Main entry points: renderBriefing(session, build), renderBudgetCard(session, ...).
import type { Build } from '../../game/sim-types.ts';
import { $, f } from './dom.ts';
import type { Figures } from './figures.ts';
import type { Session } from './session.ts';

/** ask the mission for its texts: sets the line under the title and Start, returns budget and brief HTML */
export function renderBriefing(session: Session, build: Build) {
  const { state } = session;
  // mission briefing extras (money): the line under the title and whether Start is possible
  let budget = '', brief = '';
  if (state.ctx?.status) {
    const st = state.ctx.status(build);
    budget = st.budget ?? ''; brief = st.brief ?? '';
    $('build-sub').innerHTML = st.sub; $('build-sub').hidden = false;
    $<HTMLButtonElement>('build-done').disabled = !st.canStart; $('build-done').innerHTML = st.startLabel;
  }
  return { budget, brief };
}

/** the folded line, the unfolded cards, and Start blocked while required parts are missing */
export function renderBudgetCard(session: Session, now: Figures, details: boolean, { budget, brief }: { budget: string; brief: string }, { dvCard, dvBrief }: { dvCard: string; dvBrief: string }) {
  const { S, state, missing } = session;
  // one line: the key figures (money, Δv) or the mass, and the toggle; unfolded: the cards and the gauges
  const briefLine = `<div class="bb-brief">${brief || dvBrief ? brief + dvBrief : `<span class="bb-k"><i>Masse</i><b>${f(now.dry / 1000, 2)} t</b></span>`}`
    + `<button class="bb-more" aria-expanded="${details}">${details ? 'Weniger ▴' : 'Details ▾'}</button></div>`;
  $('build-budget').innerHTML = briefLine + (details ? budget + dvCard : '');
  $('build-budget').hidden = false;
  $('build-budget').classList.toggle('open', details && !!(budget || dvCard));
  $('build-gauges').hidden = !details; $('build-planets').hidden = !details; // (the per-planet bars belong to the details too)
  const miss = missing();
  $('build-done').classList.remove('missing');
  if (miss.length && state.ctx?.onStart) {
    $<HTMLButtonElement>('build-done').disabled = true; $('build-done').classList.add('missing');
    $('build-done').innerHTML = miss.length === 1 ? `${S.BUILD_SLOTS.find((x) => x.id === miss[0])!.short} fehlt` : `${miss.length} fehlen`;
    $('build-done').title = `Fehlt noch: ${miss.map((sl) => S.BUILD_SLOTS.find((x) => x.id === sl)!.name).join(', ')}`;
  }
}
