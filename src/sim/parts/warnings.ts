// Builder advice: how much Δv a base mission needs (dvNeed) and what a build cannot do or barely does on the
// chosen planets (buildWarnings, German UI texts). Uses the flight model's figures, changes nothing.
import { BAT_CAP, G0 } from '../constants.ts';
import { massProps } from '../mass.ts';
import { createState } from '../state.ts';
import type { BuildInput, Planet } from '../types/index.ts';
import { DEFAULT_BUILD } from './slots.ts';
import { makeSpec } from './spec.ts';

/** one warning: bad = cannot work, warn = gets tight; topic = what the builder shows it next to */
export interface BuildWarning { level: 'bad' | 'warn'; topic?: 'engine' | 'dv' | 'chute' | 'battery'; text: string }

/** Δv a base mission from orbit takes on this planet (what the test pilot uses with the missions' orbit, which
 *  misses the base a little): on Terra and Brontes more for a heavier lander (it hangs faster under the chute
 *  and has to brake more). dry = lander mass without fuel (kg), cargo included. null: no figure for that planet */
export const DV_NEED: Record<string, [number, number]> = { 'luna-orbit': [205, 0], 'mars-orbit': [300, 0], 'terra-orbit': [140, 15], 'brontes-orbit': [145, 28] };
export function dvNeed(p: Planet, dry: number): number | null {
  const n = DV_NEED[p.id];
  return n ? Math.round(n[0] + n[1] * Math.max(0, dry / 1000 - 3)) : null;
}

/** what a build can't do (or only barely), per planet and overall, for the builder's warnings.
 *  Built lander, full tanks: twr < 1 means it cannot stop a fall at all there. */
export function buildWarnings(build: BuildInput, planets: Planet[], fuelK = 1, ref: BuildInput = DEFAULT_BUILD) {
  const spec = makeSpec(build), out: BuildWarning[] = [], per: Record<string, 'bad' | 'warn' | ''> = {};
  const dv = (b: BuildInput, p: Planet) => {
    const s = createState(p, { build: b, fuelK, rnd: () => 0.5, windHeading: 0 }), sp = s.spec, m0 = massProps(s).m;
    // load per canopy area (decides the speed under the chute, and so the final burn in thick air)
    return { dv: sp.isp * G0 * Math.log(m0 / (m0 - s.fuel0)), twr: sp.fMax / (m0 * p.g), load: sp.ids.has('chute') ? (m0 - s.fuel0 * 0.5) / sp.chuteCda : Infinity };
  };
  const weak: string[] = [], short: string[] = [], heavy: string[] = [];
  for (const p of planets) {
    const now = dv(build, p), std = dv(ref, p); // ref: what "standard" means (with a cargo: the standard lander carrying it)
    const lowDv = now.dv < std.dv * 0.93, noChute = !spec.ids.has('chute') && p.rho > 0.5, noSun = !spec.solarK && p.orbit;
    const chuteLoad = p.rho > 0.5 && spec.ids.has('chute') && now.load > std.load * 1.048;
    per[p.id] = now.twr < 1 ? 'bad' : now.twr < 1.3 || lowDv || noChute || noSun || chuteLoad ? 'warn' : '';
    if (now.twr < 1) weak.push(p.name); else if (lowDv) short.push(p.name);
    if (chuteLoad) heavy.push(p.name);
  }
  const names = (l: string[]) => [...new Set(l.map((n) => n.replace(' Orbit', '')))].join(', ');
  if (weak.length) out.push({ level: 'bad', topic: 'engine', text: `Triebwerk zu schwach für ${names(weak)}` });
  if (short.length) out.push({ level: 'warn', topic: 'dv', text: `Weniger Δv als der Standard-Lander: ${names(short)} wird knapp` });
  if (heavy.length) out.push({ level: 'warn', topic: 'chute', text: `Schwer für den Schirm: auf ${names(heavy)} schneller unten, mehr Bremsen nötig` });
  const use = 0.2 + 0.1; // base load with attitude hold, %/s of the standard battery
  const mins = (BAT_CAP * spec.batK) / use / 60;
  if (!spec.solarK) out.push({ level: mins < 3 ? 'bad' : 'warn', topic: 'battery', text: `Ohne Solarpaneele: der Akku hält nur ~${String(Math.round(mins * 10) / 10).replace('.', ',')} min` });
  else if (spec.batK < 1 && spec.solarK < 1) out.push({ level: 'warn', topic: 'battery', text: 'Wenig Strom: kleine Batterie und kleine Paneele' });
  const thick = planets.filter((p) => p.rho > 0.5); // (only where the builder's planets have thick air)
  if (!spec.ids.has('chute') && thick.length) out.push({ level: 'warn', text: `Ohne Schirm: ${names(thick.map((p) => p.name))} sehr schwer` });
  return { list: out, per };
}
