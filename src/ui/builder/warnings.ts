// The builder's warning lines (what is odd about this build). Only writes #build-warn.
// Main entry point: renderWarnings(session, warn).
import type { BuildWarnings } from '../../game/sim-types.ts';
import { $ } from './dom.ts';
import type { Session } from './session.ts';

/** show the warnings that matter for the slots filled so far */
export function renderWarnings(session: Session, warn: BuildWarnings) {
  const { state, isOpen } = session;
  // what is odd about this build (it can still be flown: a challenge)
  // (nothing about empty slots yet: no power warning before there is a battery, no thrust one before an engine)
  // (Δv in a mission: the need display says it better; engine / tanks / battery warnings once those are in)
  const list = warn.list.filter((x) => !(x.topic === 'dv' && state.ctx?.dvNeed) && !(x.topic === 'dv' && isOpen('tanks')) && !(x.topic && isOpen(x.topic)));
  $('build-warn').innerHTML = list.map((x) => `<em class="${x.level}">⚠ ${x.text}</em>`).join('');
  $('build-warn').hidden = !list.length;
}
