// Rescue missions: a lander that is not yours, an orbit you did not choose, and one of your bases to reach.
// Nothing is really random: a scenario is one of a few predefined landers and orbits, picked by a seed,
// and every combination offered is flown by the test pilot (tests/rescue.test.mjs). Pure data.
// No DOM, no storage. Main entry points: LANDERS, ORBITS, combos, scenario, orbitFor, targetFor.
import * as S from '../sim/index.ts';
import type { Build, OrbitPlanet } from './sim-types.ts';

/** a lander that needs help (see LANDERS) */
export interface RescueLander { name: string; agency?: string; icon: string; d: number; fuelK: number; build: Build; note: string }
/** where a rescue starts: alt / dr / vK are factors on the planet's own orbit (see ORBITS) */
export interface RescueOrbit { name: string; d: number; alt?: number; dr?: number; vK?: number; miss?: boolean; station?: boolean; aero?: boolean; module?: boolean }
/** settings.orbit: alt / pe in m above ground, downrange / deorbitAt in m along the ground */
export interface OrbitOverride { alt: number; downrange: number; pe?: number; deorbitAt?: number; vK?: number }
/** settings.target: station: ahead / up in m; module: phase in rad, up in m */
export type RescueTarget =
  | { type: 'station'; ahead: number; up: number; name?: string }
  | { type: 'module'; phase: number; up: number };
/** one rescue call: d = difficulty points, level = index into LEVELS, pay = reward factor */
export interface RescueScenario {
  n: number; lander: string; orbit: string; L: RescueLander; O: RescueOrbit; d: number; level: number;
  where: string; story: string; title: string; build: Build; fuelK: number; orbitSet: OrbitOverride;
  target: RescueTarget | null; pay: number;
}

/** landers that need help. agency: someone else's (flown by remote control), else your own crew vehicle.
 *  d: how much harder it makes the flight; fuelK: fuel left; planets: where it can be (null = everywhere) */
export const LANDERS: Record<string, RescueLander> = {
  shuttle: { name: 'Fähre Pelikan', icon: '🚀', d: 0, fuelK: 1,
    build: { capsule: 'hab', engine: 'std', tanks: 'large', solar: 'std', battery: 'std', chute: 'std', shield: 'light', legs: 'wide' }, note: '4 Plätze, breite Beine' },
  kestrel: { name: 'Kestrel', agency: 'Agentur Nordlicht', icon: '🦅', d: 1, fuelK: 1,
    build: { capsule: 'duo', engine: 'mini', tanks: 'large', solar: 'std', battery: 'std', chute: 'small', shield: 'none', legs: 'light' }, note: 'leicht, schwaches Triebwerk, empfindliche Beine' },
  brick: { name: 'Bulldog', agency: 'Orion Mining', icon: '🚜', d: 1, fuelK: 1,
    build: { capsule: 'armored', engine: 'strong', tanks: 'large', solar: 'small', battery: 'large', chute: 'large', shield: 'light', legs: 'heavy' }, note: 'schwer und stark, kleine Paneele' },
  leaky: { name: 'Albatros', agency: 'Union Spatiale', icon: '💧', d: 2, fuelK: 0.8,
    build: { capsule: 'std', engine: 'eco', tanks: 'std', solar: 'std', battery: 'small', chute: 'std', shield: 'none', legs: 'std' }, note: 'Tankleck: nur 80 % Treibstoff' },
};
/** where it starts: factors on the planet's own orbit. vK < 1: slower than circular, the orbit already falls */
export const ORBITS: Record<string, RescueOrbit> = {
  // miss: the orbit runs past the base (a sideways burn, Seite, swings it over)
  low: { name: 'Parkbahn', d: 0, alt: 1, dr: 1, miss: true },
  station: { name: 'Station', d: 1, alt: 1.5, dr: 1.2, station: true, miss: true },
  high: { name: 'Hoher Orbit', d: 1, alt: 2.2, dr: 1.6, miss: true },
  late: { name: 'Spät abgedockt', d: 2, alt: 1, dr: 0.65 },
  falling: { name: 'Absturzbahn', d: 2, alt: 1.3, dr: 0.9, vK: 0.97 },
  // planets with air: arriving on a long ellipse whose low point grazes the air; each pass brakes a little
  // (aerobraking, a few laps with the time warp) - or burn the whole way down with the engine
  aero: { name: 'Einfangbahn', d: 1, aero: true },
  // a supply module drifts ahead in the orbit: dock it (attitude mode Ziel), then bring both down
  module: { name: 'Modul im Orbit', d: 1, alt: 1.2, dr: 1.6, module: true },
};
/** where a module waits in orbit: Luna for now (in air the waiting laps decay the lander's orbit, not the module's, and the plans drift) */
export const MODULE_PLANETS = ['luna-orbit'];
/** the object in orbit for a scenario (settings.target): the station you undock from, or the module to fetch */
export function targetFor(id: string, name?: string, r: (() => number) | null = null): RescueTarget | null {
  if (id === 'station') return { type: 'station', ahead: 32, up: 3, name };
  // the module: 4-8 km ahead or behind on the same orbit plane, a little higher or lower (meeting plans)
  if (id === 'module') {
    const ph = r ? (0.35 + r() * 0.35) * (r() < 0.6 ? 1 : -1) : 0.5, up = r ? (80 + r() * 120) * (r() < 0.5 ? 1 : -1) : 120;
    return { type: 'module', phase: Math.round(ph * 1000) / 1000, up: Math.round(up) };
  }
  return null;
}
/** aerobraking orbits: [high point, low point] in m above the ground (2-4 passes; planet.aero.land: low enough to land) */
export const AERO: Record<string, [number, number]> = { 'mars-orbit': [6500, 4300], 'terra-orbit': [20000, 7000], 'brontes-orbit': [22000, 8200] };
const STATIONS = ['Kepler', 'Halley', 'Vega', 'Tycho'];
/** difficulty names with their CSS class, indexed by scenario.level */
export const LEVELS = [{ name: 'Leicht', cls: 'ok' }, { name: 'Mittel', cls: 'warn' }, { name: 'Schwer', cls: 'bad' }];

/** the orbit override (settings.orbit) for a planet */
export function orbitFor(planet: OrbitPlanet, id: string, sign = 1): OrbitOverride {
  const o = ORBITS[id];
  if (o.aero) return { alt: AERO[planet.id][0], pe: AERO[planet.id][1], downrange: planet.downrange!, ...(planet.deorbitAt ? { deorbitAt: planet.deorbitAt } : {}) };
  const out: OrbitOverride = { alt: Math.round(planet.alt * o.alt!), downrange: Math.round(planet.downrange! * o.dr!) };
  if (planet.deorbitAt) out.deorbitAt = Math.round(planet.deorbitAt * Math.min(o.dr!, 1 + (o.alt! - 1) * 0.5));
  if (o.vK) out.vK = o.vK;
  // the module waits above the air (laps of waiting must not decay the orbits)
  if (o.module && planet.aero) out.alt = Math.max(out.alt, planet.aero.top + 800);
  // the module: docking takes a couple of minutes, all of it before the braking point
  // the meeting happens where the plan burn is (the start, k laps later): mid-day, ~30° before the pad
  if (o.module) out.downrange = Math.round(0.55 * planet.R!);
  // (not where the deorbit point is so far out that there is no room for the side burn before it: Brontes, high)
  if (o.miss && (out.deorbitAt ?? 0) + 6000 < 0.9 * Math.PI * planet.R!) Object.assign(out, S.missOrbit({ ...planet, alt: out.alt, deorbitAt: out.deorbitAt }, sign, 12));
  return out;
}

/** every combination a planet offers (the test pilot lands each one; SKIP: the ones that run dry) */
export const SKIP = new Set(['terra-orbit:leaky:late', 'brontes-orbit:shuttle:late', 'brontes-orbit:brick:late', 'brontes-orbit:leaky:late', 'luna-orbit:brick:station', 'luna-orbit:leaky:module']);
/** all [lander id, orbit id] pairs a planet offers */
export function combos(planetId: string): [string, string][] {
  const out: [string, string][] = [];
  for (const l of Object.keys(LANDERS)) for (const o of Object.keys(ORBITS)) if (!SKIP.has(`${planetId}:${l}:${o}`) && (!ORBITS[o].aero || AERO[planetId]) && (!ORBITS[o].module || MODULE_PLANETS.includes(planetId))) out.push([l, o]);
  return out;
}

const rand = (seed: number) => S.seededRandom((seed * 7919 + 13) >>> 0);
/** the scenario number n of a planet: lander, orbit, story, difficulty, reward factor */
export function scenario(planet: OrbitPlanet, n: number): RescueScenario {
  const h = [...planet.id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  // the first call on a planet is an easy one
  const all = combos(planet.id), easy = all.filter(([l, o]) => LANDERS[l].d + ORBITS[o].d <= 1);
  const list = n === 0 && easy.length ? easy : all, r = rand((n * 131 + h) >>> 0);
  const [lid, oid] = list[Math.floor(r() * list.length)];
  const L = LANDERS[lid], O = ORBITS[oid], d = L.d + O.d, level = d <= 1 ? 0 : d <= 2 ? 1 : 2;
  const where = O.station ? `Station ${STATIONS[Math.floor(r() * STATIONS.length)]}` : O.name;
  const story = O.module ? `Ein Versorgungsmodul (${S.ORBIT_OBJECTS.module.mass} kg) treibt einige Kilometer entfernt auf deiner Bahn. Wähle einen Treffplan (1–3 Runden), Lageregler auf Ziel und Schub halten: erst der Plan, dann Annäherung und Andocken. Danach ab zur Basis.`
    : O.aero && !L.agency ? `Die ${L.name} kommt aus dem All und streift die Atmosphäre. Brems sie über ein paar Runden in der Luft ab (Zeitraffer) und lande an der Basis.`
    : L.agency
    ? `${L.agency} hat den Kontakt zu ihrem Lander ${L.name} verloren (${where}). Übernimm per Fernsteuerung und bring ihn zu unserer Basis.`
    : O.station ? `Die Crew der ${where} muss evakuiert werden. Die ${L.name} dockt ab, bring sie zur Basis.`
      : `Eine Crew sitzt im ${O.name} fest. Hol sie mit der ${L.name} runter zur Basis.`;
  return { n, lander: lid, orbit: oid, L, O, d, level, where, story, title: O.module ? 'Modul bergen' : L.agency ? `${L.name} bergen` : O.station ? 'Station evakuieren' : 'Crew abholen',
    build: S.normalizeBuild(L.build), fuelK: L.fuelK, orbitSet: orbitFor(planet, oid, r() < 0.5 ? 1 : -1), target: targetFor(oid, where, r), pay: 1 + d * 0.35 };
}
