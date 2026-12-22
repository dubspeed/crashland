// newRound: starts a round from planet, wind level, seed, settings and build. Everything random comes from the
// seed, so the same arguments and inputs give the same flight (replays). Also sets up the terrain.
// Do not change the order of the random calls: it would change every recorded flight.
import { createState } from './state.ts';
import { predictImpact } from './predict.ts';
import { seededRandom } from './random.ts';
import { makeTarget } from './rendezvous/target.ts';
import { ALT_LEVELS, DEFAULT_SETTINGS, FUEL_LEVELS } from './settings.ts';
import { setPads, setSite, setupTerrain } from './terrain/height.ts';
import { makePads } from './terrain/pads.ts';
import type { BuildInput, Planet, Settings, SimState } from './types/index.ts';

// approach layout 2: sideways speed at the start (m/s) and the extra fuel it costs (fraction of the planet's)
export const APPROACH_SIDE: Record<string, { v: number; fuel: number }> = { luna: { v: 14, fuel: 0.25 }, mars: { v: 24, fuel: 0.2 }, terra: { v: 32, fuel: 0.1 }, brontes: { v: 32, fuel: 0.1 } };
/** a new round: everything random comes from the seed */
export function newRound(planet: Planet, wind = 0, seed = 1, settings: Partial<Settings> = {}, build: BuildInput = {}): SimState {
  const rnd = seededRandom(seed);
  setupTerrain(planet);
  const set: Settings = { ...DEFAULT_SETTINGS, ...settings };
  // rescue missions: another orbit (height, distance to the pad, speed factor), part of the settings for replays
  if (set.orbit && planet.orbit) planet = { ...planet, ...set.orbit };
  // approach levels: the chosen start height
  // (lower: also slower, by the ratio free fall from that height would give, so it stays an easier start)
  if (!planet.orbit && ALT_LEVELS[set.alt] && ALT_LEVELS[set.alt].k !== 1) {
    const k = ALT_LEVELS[set.alt].k;
    planet = { ...planet, alt: Math.round(planet.alt * k), vy: k < 1 ? Math.round(planet.vy * k) : planet.vy };
  }
  setSite(set.site ?? 'plain'); // landing site (part of the settings, so replays get it)
  // approach layout 2: side pads on rough ground, a start beside the pad with sideways speed
  const lay2 = set.layout === 2 && !planet.orbit;
  const pads = lay2 ? makePads(seed) : null;
  setPads(pads);
  // (half the fall speed: time to pick a pad and get there)
  // (settings.drift false: straight in, the planet's own start, the pads still there)
  const side = lay2 && set.drift !== false;
  if (side) planet = { ...planet, vy: Math.round(planet.vy * 0.5), fuel: Math.round(planet.fuel * (1 + (APPROACH_SIDE[planet.id]?.fuel ?? 0.25))) };
  const s = createState(planet, { wind, rnd, windHeading: rnd() * Math.PI * 2, fuelK: (FUEL_LEVELS[set.fuel]?.k ?? 1) * (set.base?.fuel ?? 1) * (set.fuelMult ?? 1), build });
  s.settings = set;
  if (set.target && planet.orbit) s.target = makeTarget(s, set.target);
  // base flights: the modules already there (obstacles) and what they give
  if (set.base) { s.obstacles = set.base.obstacles ?? []; s.spec.solarK *= set.base.solar ?? 1; }
  if (lay2) { s.pads = pads; s.obstacles = pads!.flatMap((p) => p.rocks ?? []); if (side) sideStart(s, seed); }
  return s;
}
/** sideways start: speed in a random direction, the start shifted so that the free fall would touch down
 *  120–300 m past the main pad and 40–130 m to one side (the cross starts long and off: brake, steer, pick a pad) */
function sideStart(s: SimState, seed: number): void {
  const rnd = seededRandom(seed * 17 + 3), v = APPROACH_SIDE[s.planet.id]?.v ?? 15;
  const h = rnd() * Math.PI * 2, over = 120 + rnd() * 180, side = (rnd() < 0.5 ? -1 : 1) * (40 + rnd() * 90), ux = Math.cos(h), uz = Math.sin(h);
  s.vx = ux * v; s.vz = uz * v;
  const tx = ux * over - uz * side, tz = uz * over + ux * side; // past the pad and off to one side
  for (let i = 0; i < 4; i++) {
    const p = predictImpact(s);
    if (!p) break;
    s.x += tx - p.x; s.z += tz - p.z;
  }
  s.pred = predictImpact(s);
}
