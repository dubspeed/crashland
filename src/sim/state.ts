// createState: builds the complete start state of a flight (SimState, explained in types/state.ts) for a planet
// and a build. Orbit levels start on a circular orbit, approach levels falling towards the pad.
// A normal game round is started through round.ts newRound, which adds settings, terrain and pads.
import { WIND_LEVELS } from './atmosphere.ts';
import { BAT_CAP, CARGO_MARGIN, G0, T_AMB } from './constants.ts';
import { CREW, CREW_EXTRA } from './crew.ts';
import { orbitSpeed } from './orbit/frame.ts';
import { makeSpec } from './parts/spec.ts';
import type { BuildInput, Planet, SimState } from './types/index.ts';

/** what createState can be told; whatever is missing and random comes from rnd */
export interface StateOptions {
  build?: BuildInput;
  /** factor on the fuel */
  fuelK?: number;
  /** random source 0..1 (default Math.random; rounds pass a seeded one) */
  rnd?: () => number;
  /** index into WIND_LEVELS */
  wind?: number;
  /** rad, direction the wind blows to */
  windHeading?: number;
  /** old form of windHeading: along +x or -x */
  windDir?: number;
  windSeed?: number;
  /** rad, start pitch */
  pitch0?: number;
  /** m/s, start speed along z */
  vz0?: number;
}

/** the start state; planet: a record from planets.ts (possibly with an orbit override mixed in) */
export function createState(planet: Planet, opts: StateOptions = {}): SimState {
  const lvl = WIND_LEVELS[opts.wind ?? 0] ?? WIND_LEVELS[0];
  // wind heading: opts.windHeading (rad), or the old ±1 along x, or random
  const heading = opts.windHeading ?? (opts.windDir === -1 ? Math.PI : opts.windDir === 1 ? 0 : Math.random() * Math.PI * 2);
  const rnd = opts.rnd ?? Math.random;
  const off = planet.rho > 0 ? lvl.speed * planet.drift : 0;
  const t0 = (planet.tilt * Math.PI) / 180, b0 = opts.pitch0 ?? (rnd() - 0.5) * 0.06;
  const side = rnd() < 0.5 ? -1 : 1;
  const spec = makeSpec(opts.build);
  const fuelK = (opts.fuelK ?? 1) * spec.tankK;
  if (planet.orbit) {
    // circular orbit, lying on the side with the engine pointing retrograde, burn limited to a crew-friendly 50 %
    // pe: start at the high point of an ellipse whose low point is pe above the ground (aerobraking orbits)
    const rA = planet.R! + planet.alt, rP = planet.R! + (planet.pe ?? planet.alt);
    const v = orbitSpeed(planet, planet.alt) * (planet.pe !== undefined ? Math.sqrt((2 * rP) / (rA + rP)) : 1);
    const s = createState({ ...planet, orbit: false }, { ...opts, wind: planet.rho > 0 ? opts.wind : 0, pitch0: 0, vz0: 0 });
    // the starting limiter: crew-friendly, and for a light cargo low enough that the burn stays below its g limit
    let limit0 = planet.limit0 ?? 0.5;
    if (spec.payload) {
      const m = spec.comps.reduce((a, c) => a + c.mass, 0) + s.fuel0;
      limit0 = Math.min(limit0, Math.floor(((spec.payload.g * CARGO_MARGIN * G0 * m) / spec.fMax) * 20) / 20);
    }
    // miss: the orbit is a great circle that passes this far to the side of the pad (+ = north of it, +z)
    let z0 = 0, vx0 = v * (planet.vK ?? 1), vz0 = 0;
    if (planet.miss) {
      const td = Math.tan(planet.miss / planet.R!), l0 = -planet.downrange! / planet.R!, b0 = Math.atan(td * Math.cos(l0));
      const dbdl = (-td * Math.sin(l0)) / (1 + td * td * Math.cos(l0) ** 2), psi = Math.atan2(dbdl / Math.cos(b0), 1);
      z0 = b0 * planet.R!; vz0 = vx0 * Math.sin(psi); vx0 *= Math.cos(psi);
    }
    return Object.assign(s, { planet, x: -planet.downrange!, z: z0, y: planet.alt, vx: vx0, vy: 0, vz: vz0,
      a: Math.PI / 2, holdA: Math.PI / 2, b: 0, holdB: 0, sas: 'retro', limit: limit0, limit0 });
  }
  return {
    planet, t: 0,
    wind: { level: WIND_LEVELS.indexOf(lvl), name: lvl.name, speed: lvl.speed, gust: lvl.gust, bonus: lvl.bonus,
      heading, dir: Math.cos(heading) >= 0 ? 1 : -1, seed: opts.windSeed ?? rnd() * 100 },
    windNow: 0, windX: 0, windZ: 0, windTorque: 0, windTorqueB: 0,
    // start upwind so the wind carries the lander roughly towards the pad
    x: -Math.cos(heading) * off, z: -Math.sin(heading) * off, y: planet.alt,
    vx: planet.vx, vy: planet.vy, vz: opts.vz0 ?? side * Math.abs(planet.vx) * 0.7,
    a: t0, w: 0, b: b0, wb: 0,
    spec, fuel0: planet.fuel * fuelK, fuelL: (planet.fuel * fuelK) / 2, fuelR: (planet.fuel * fuelK) / 2, battery: BAT_CAP,
    limit: 1, throttle: 0, sas: 'hold', holdA: t0, holdB: b0, sasI: 0, sasIB: 0,
    gNow: 0, maxG: 0, gStress: 0, gOverTime: 0, powered: true, blackout: false,
    crew: [...CREW, CREW_EXTRA].filter((c) => spec.crew.includes(c.id)).map((c) => ({ ...c, stress: 0, out: false, fainted: 0 })),
    torqueCom: 0, torqueComB: 0, sasTorque: 0, temp: Object.fromEntries(spec.comps.map((c) => [c.id, T_AMB])), lost: {}, dropped: {}, peakFlux: 0, events: [], obstacles: [], cargoOver: 0, cargoDamaged: null,
    panels: 'out', panelFold: 0,
    chute: 'stowed', chuteT: 0, chuteInflate: 0, chuteOpen: 0, q: 0, maxQ: 0, drag: 0,
    status: 'flying', reason: '', touch: null, log: [],
  };
}
