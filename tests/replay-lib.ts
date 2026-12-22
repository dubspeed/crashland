// Replay a recorded flight (the JSON from "Flug exportieren" in the result window, or exportFlight()).
// A round is fully determined by planet, wind level, seed and the recorded events:
//   [step, 'a', name]           action before that step (chute, panels, sas)
//   [step, 'i', thrust, rcs, rcsZ]  inputs from that step on
//   [step, 't', tx, ty, tz]          RCS translation (docking) from that step on
//   [step, 'l', limit]          thrust limiter from that step on
import * as S from '../src/sim/index.ts';
import type { Build, BuildInput, Planet, Settings, SimState } from '../src/sim/index.ts';
import type { Pilot } from './pilots.ts';

/** one recorded event, see the format above (thrust is 0 or 1) */
export type FlightEvent =
  | [step: number, kind: 'a', name: string]
  | [step: number, kind: 'i', thrust: number, rcs: number, rcsZ: number]
  | [step: number, kind: 't', tx: number, ty: number, tz: number]
  | [step: number, kind: 'l', limit: number];
/** how a flight ended */
export interface Summary { status: SimState['status']; t: number; x: number; z: number; vy: number; fuel: number }
/** the exported JSON of a flight */
export interface Recording {
  v: number;
  planet: string;
  wind: number;
  seed: number;
  settings?: Partial<Settings>;
  build?: BuildInput;
  ev: FlightEvent[];
  steps?: number;
  result?: Summary;
}
/** a flight recorded here: nothing missing */
export type FullRecording = Recording & { settings: Settings; build: Build; steps: number; result: Summary };

export function planetById(id: string): Planet | undefined {
  return [...S.PLANETS, ...S.ORBIT_PLANETS].find((p) => p.id === id);
}

/** planetById for the tests' own ids: a typo fails here */
export function mustPlanet(id: string): Planet {
  const planet = planetById(id);
  if (!planet) throw new Error(`unknown planet ${id}`);
  return planet;
}

/** run the record; onStep(s, n) is called after every step (for logs). Returns the final state. */
export function replay(record: Recording, onStep?: (s: SimState, n: number) => void): SimState {
  const planet = mustPlanet(record.planet);
  const s = S.newRound(planet, record.wind, record.seed, record.settings ?? {}, record.build ?? {});
  const input: S.Input = { thrust: false, rcs: 0, rcsZ: 0 };
  const ev = record.ev;
  let i = 0;
  const last = record.steps ?? Infinity;
  for (let n = 0; n < last && s.status === 'flying'; n++) {
    while (i < ev.length && ev[i][0] === n) {
      const e = ev[i++];
      if (e[1] === 'a') S.act(s, e[2]);
      else if (e[1] === 'i') { input.thrust = !!e[2]; input.rcs = e[3]; input.rcsZ = e[4]; }
      else if (e[1] === 't') { input.tx = e[2]; input.ty = e[3]; input.tz = e[4]; }
      else if (e[1] === 'l') s.limit = e[2];
    }
    S.advance(s, input);
    onStep?.(s, n);
  }
  return s;
}

/** the same summary the game stores in record.result */
export function summary(s: SimState): Summary {
  return { status: s.status, t: +s.t.toFixed(3), x: +s.x.toFixed(3), z: +s.z.toFixed(3), vy: +s.vy.toFixed(3), fuel: +S.fuel(s).toFixed(3) };
}

/** fly a pilot (tests/pilots.ts) like the game does and record it, without a browser */
export function recordPilot(planet: Planet, wind: number, seed: number, pilot: Pilot, maxT = 600, settings: Partial<Settings> = {}, build: BuildInput = {}): { record: FullRecording; s: SimState } {
  const s = S.newRound(planet, wind, seed, settings, build);
  const ev: FlightEvent[] = [];
  const head = { v: 1, planet: planet.id, wind, seed, settings: s.settings!, build: s.spec.build, ev };
  const input = { thrust: false, rcs: 0, rcsZ: 0, tx: undefined as number | undefined, ty: undefined as number | undefined, tz: undefined as number | undefined };
  const last: { thrust: boolean; rcs: number; rcsZ: number; limit: number; tx?: number; ty?: number; tz?: number } = { thrust: false, rcs: 0, rcsZ: 0, limit: s.limit };
  const q3 = (v: number | undefined) => Math.round((v || 0) * 1000) / 1000;
  const act = (name: string) => { ev.push([s.stepN ?? 0, 'a', name]); return S.act(s, name); };
  while (s.status === 'flying' && s.t < maxT) {
    const r = pilot(s, act);
    if (r) Object.assign(input, r);
    input.rcs = q3(input.rcs); input.rcsZ = q3(input.rcsZ);
    s.limit = Math.round(s.limit * 1000) / 1000;
    const th = !!input.thrust;
    if (th !== last.thrust || input.rcs !== last.rcs || input.rcsZ !== last.rcsZ) {
      ev.push([s.stepN ?? 0, 'i', th ? 1 : 0, input.rcs, input.rcsZ]);
      last.thrust = th; last.rcs = input.rcs; last.rcsZ = input.rcsZ;
    }
    if (s.limit !== last.limit) { ev.push([s.stepN ?? 0, 'l', s.limit]); last.limit = s.limit; }
    const tx = q3(input.tx), ty = q3(input.ty), tz = q3(input.tz);
    input.tx = tx; input.ty = ty; input.tz = tz;
    if (tx !== (last.tx ?? 0) || ty !== (last.ty ?? 0) || tz !== (last.tz ?? 0)) { ev.push([s.stepN ?? 0, 't', tx, ty, tz]); last.tx = tx; last.ty = ty; last.tz = tz; }
    S.advance(s, input);
  }
  const record: FullRecording = { ...head, steps: s.stepN!, result: summary(s) };
  return { record, s };
}
