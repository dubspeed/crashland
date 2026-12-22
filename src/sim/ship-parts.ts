// Parts of the flying lander: is it there, lose it (destroy), drop it (jettison), fold the panels; and the
// g limit the computer plans with. Changes lost / dropped / panels and pushes events; destroy also sets fuelL,
// fuelR, battery and chute.
import { CARGO_MARGIN } from './constants.ts';
import { G_LIMIT } from './crew.ts';
import type { SimState } from './types/index.ts';

/** a part is there: built in, not destroyed and not dropped */
export const hasPart = (s: SimState, id: string): boolean => s.spec.ids.has(id) && !s.lost[id] && !s.dropped[id];
/** the g-load the flight computer plans with: the most sensitive crew member, or the cargo */
export const gLimitOf = (s: SimState): number => (s.crew.length ? Math.min(...s.crew.map((c) => c.limit)) : (s.spec.payload?.g ?? G_LIMIT) * CARGO_MARGIN);
/** decoupler: drop a part on purpose (the heat shield). It leaves with its mass; unlike a part that burned
 *  off this is no damage. Returns true if something was dropped. */
export function jettison(s: SimState, id: string): boolean {
  if (!hasPart(s, id) || s.status !== 'flying') return false;
  s.dropped[id] = true;
  s.events.push({ type: 'drop', id, t: s.t });
  return true;
}

/** A component overheated: it explodes and breaks off, with consequences. */
export function destroy(s: SimState, id: string): void {
  if (s.lost[id]) return;
  s.lost[id] = true;
  s.events.push({ type: 'lost', id, t: s.t });
  if (id === 'tankL') s.fuelL = 0;
  if (id === 'tankR') s.fuelR = 0;
  if (id === 'battery') s.battery = 0;
  if (id === 'chute') s.chute = s.chute === 'open' ? 'torn' : 'burned';
}

/** Fold the solar panels in (protected from heat, no charging) or out again. */
export function togglePanels(s: SimState): void {
  if (s.status !== 'flying') return;
  s.panels = s.panels === 'out' ? 'in' : 'out';
}
