// Difficulty settings of a flight: the levels offered in the menu, their score multipliers and the defaults.
// Data only; round.ts applies them. The fields of a Settings record are explained in types/settings.ts.
import type { SasMode, Settings } from './types/index.ts';

// difficulty settings (start menu); defaults: normal fuel, hints on, no automatic fine control
export const FUEL_LEVELS = [
  { id: 'low', name: 'Knapp', k: 0.75, bonus: 1.25 },
  { id: 'normal', name: 'Normal', k: 1, bonus: 1 },
  { id: 'high', name: 'Reichlich', k: 1.25, bonus: 0.85 },
];
export const HINTS_OFF_BONUS = 1.15; // score multiplier without hints
export const AUTO_FINE_BONUS = 0.9;  // score multiplier with the automatic deorbit fine control
export const DEFAULT_SETTINGS: Settings = { fuel: 1, hints: true, autoFine: false, realistic: false, alt: 1, drift: true };
/** approach: straight in (no sideways speed, the old start) instead of the sideways start: a bit easier */
export const STRAIGHT_BONUS = 0.9;
// approach levels: the start height (a factor on the planet's own; the same fall speed)
export const ALT_LEVELS = [
  { id: 'low', name: 'Niedrig', k: 0.5, bonus: 0.9 },
  { id: 'normal', name: 'Normal', k: 1, bonus: 1 },
  { id: 'high', name: 'Hoch', k: 2, bonus: 1.15 },
];
export const REALISTIC_BONUS = 1.1; // score multiplier with the realistic attitude modes (no dosing, no side-jet help)
/** realistic attitude modes (settings.realistic): the nose along a real direction, nothing doses the thrust.
 *  hold = Stabil, retro2 = Landen (tilts against the drift, no side jets), off = Aus */
export const REAL_MODES: (Exclude<SasMode, false> | 'off')[] = ['hold', 'pro', 'retro', 'nrm', 'anrm', 'radout', 'radin', 'tgt', 'atgt', 'retro2', 'off'];
