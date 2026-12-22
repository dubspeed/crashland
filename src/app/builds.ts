// The player's landers: the free one, one per cargo type, their names and what a mission flight costs with them.
// Reads state and storage, changes nothing. The builder screen itself is wired in lander-builder.ts.
import * as S from '../sim/index.ts';
import * as E from '../game/economy.ts';
import { cargoOf, economyOf, partPrice } from './lookups.ts';
import { app } from './state.ts';
import { loadMissionBuild } from './storage.ts';
import type { Build, Planet } from './sim-types.ts';
import type { Base, FlightCost, SlotId } from './types.ts';

const optName = (slot: string, id: string) => S.BUILD_SLOTS.find((x) => x.id === slot)!.options.find((o) => o.id === id)?.name ?? id;
/** the free lander's differences to the standard one ("Standard" if there are none) */
export function buildSummary(): string {
  const diff = S.BUILD_SLOTS.filter((sl) => app.build[sl.id as SlotId] !== S.DEFAULT_BUILD[sl.id as SlotId]).map((sl) => `${sl.name}: ${optName(sl.id, app.build[sl.id as SlotId]!)}`);
  return diff.length ? diff.join(' · ') : 'Standard';
}
/** mission briefing: the lander for one cargo, remembered per cargo type; fresh = the standard lander */
export function missionBuildFor(type: string, fresh = false): Build {
  let b: Build = { ...app.build };
  if (!fresh) { const saved = loadMissionBuild(type); if (saved) b = saved; } // default: the free build
  if (fresh) b = { ...S.DEFAULT_BUILD };
  b = S.normalizeBuild(b); delete b.payload;
  return cargoOf(type).crew ? { ...b, capsule: 'hab' } : { ...b, payload: type };
}

/** fuel factor of the chosen difficulty */
export const fuelLevelK = () => S.FUEL_LEVELS[app.settings.fuel]?.k ?? 1;

/** a mission flight's cost with what is built so far: empty optional slots fly without, empty required ones
 *  (engine, tanks, battery, legs) are not counted yet (no tanks: no fuel) */
export function missionCost(b: Build, p: Planet, base: Base, bon: { fuel: number }): FlightCost {
  const open = app.editMission?.open ?? new Set<SlotId>(), e = { ...b };
  for (const sl of open) if (['solar', 'chute', 'shield'].includes(sl)) e[sl] = 'none';
  const econ = economyOf(base), fk = fuelLevelK() * bon.fuel;
  const c = E.flightCost(e, p, fk, econ.fuelPrice);
  let parts = c.parts;
  for (const sl of open) if (!['solar', 'chute', 'shield'].includes(sl)) parts -= partPrice(sl, e[sl]);
  const fuel = open.has('tanks') ? 0 : c.fuel;
  return { parts, fuel, total: parts + fuel };
}
