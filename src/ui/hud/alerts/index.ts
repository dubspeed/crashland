// The message line (#alert): picks the most important message of the frame and shows it.
// Order: warnings, then guidance, then advisories. Must not change the sim.
// Main entry point: createAlertLine.
import * as S from '../../../sim/index.ts';
import { byId } from '../../dom.ts';
import type { SimState } from '../../sim-types.ts';
import type { LossWatch } from '../heat.ts';
import { modeInfo } from '../modes.ts';
import { advisory } from './advisories.ts';
import { guidance } from './guidance.ts';
import type { AlertContext, AlertMemory } from './types.ts';
import { warning } from './warnings.ts';

/** The values the HUD already computed this frame. */
export type AlertFrame = Omit<AlertContext, 's' | 'hints' | 'fh'>;

/** Returns update(state, frame values) for the message line. */
export function createAlertLine(loss: LossWatch) {
  const mem: AlertMemory = { sasMsg: { mode: undefined, text: '', until: 0 }, loss };

  return function update(s: SimState, frame: AlertFrame): void {
    const { sasMsg } = mem;
    // alerts, most important first
    const al = byId('alert');
    // hints (advice) can be switched off in the start menu; warnings always show
    const hints = s.settings?.hints !== false && !s.settings?.realistic; // realistic: instruments, no instructions (warnings stay)
    // a newly active attitude mode is named once in the message line
    if (s.sas !== sasMsg.mode) {
      if (sasMsg.mode !== undefined && s.t > 0.5 && s.status === 'flying') {
        sasMsg.text = `LAGEREGLER: ${modeInfo(s, s.sas).name.toUpperCase()}`;
        sasMsg.until = s.t + 2;
      }
      sasMsg.mode = s.sas;
    }
    if (s.t < 0.05) sasMsg.until = 0;
    const fh = hints && !s.settings?.autoFine ? S.fineHint(s) : null;
    const ctx: AlertContext = { ...frame, s, hints, fh };
    const a = warning(ctx, mem) ?? guidance(ctx) ?? advisory(ctx);
    if (s.chute !== 'torn') mem.tornAt = undefined;
    if (!s.cargoDamaged) mem.cargoAt = undefined;
    al.hidden = !a?.msg || s.status !== 'flying';
    if (a?.msg) { al.textContent = a.msg; al.style.color = a.color; al.classList.toggle('pulse', a.pulse); }
  };
}
