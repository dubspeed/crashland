// Shared types of the message line: an alert and the per-frame values the alert rules read.
// Types and one constructor only. Main entry points: Alert, AlertContext, alert.
import type { SimState } from '../../sim-types.ts';
import type { LossWatch } from '../heat.ts';

/** A message line: text, CSS colour, whether it pulses. */
export interface Alert { msg: string; color: string; pulse: boolean }

/** Build an alert; by default red and pulsing. */
export const alert = (msg: string, color = 'var(--bad)', pulse = true): Alert => ({ msg, color, pulse });

/** What the rules need for one frame (lengths in m, yaw in rad, fuelFrac 0..1, minLimit in g). */
export interface AlertContext {
  s: SimState;
  yaw: number; alt: number; d: number; burnAlt: number; fuelFrac: number; minLimit: number;
  /** advice switched on (warnings always show) */
  hints: boolean;
  fh: { d: number; limit: number } | null;
}

/** What the rules remember between frames (times in sim s). */
export interface AlertMemory {
  tornAt?: number; cargoAt?: number;
  sasMsg: { mode: string | false | undefined; text: string; until: number };
  loss: LossWatch;
}
