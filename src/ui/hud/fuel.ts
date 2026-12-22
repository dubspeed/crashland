// Fuel readout: kg, percent, bar and how long it lasts at full thrust.
// Shows the state only. Main entry point: updateFuel.
import * as S from '../../sim/index.ts';
import { byId, cls } from '../dom.ts';
import { fmt } from '../format.ts';
import type { SimState } from '../sim-types.ts';

/** Updates the fuel block; returns the fuel share left (0..1). */
export function updateFuel(s: SimState): number {
  // fuel: amount and how long it lasts at full thrust
  const fuelNow = S.fuel(s), fuelFrac = fuelNow / s.fuel0;
  const fullBurn = fuelNow / (s.spec.fMax / (s.spec.isp * S.G0));
  const vf = byId('v-fuel'); vf.textContent = `${fmt(fuelNow)} kg`;
  cls(vf, `big ${fuelFrac < 0.1 ? 'bad' : fuelFrac < 0.25 ? 'warn' : ''}`);
  byId('v-fuelpct').textContent = `${fmt(fuelFrac * 100)} %`;
  byId('v-burntime').textContent = `reicht für ${fmt(fullBurn, 1)} s Vollschub`;
  const bf = byId('b-fuel');
  bf.style.width = `${fuelFrac * 100}%`;
  bf.style.background = fuelFrac < 0.1 ? 'var(--bad)' : fuelFrac < 0.25 ? 'var(--warn)' : 'var(--amber)';
  return fuelFrac;
}
