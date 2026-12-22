// Scoring: the multiplier of the difficulty settings, how close to a pad the lander came down, stars and points of
// a finished flight. No DOM, changes nothing. Entry points: settingsBonus, bestKey, precision, rate.
import * as S from '../sim/index.ts';
import { buildSummary } from './builds.ts';
import { app } from './state.ts';
import type { Settings, SimState } from './sim-types.ts';
import type { SlotId } from './types.ts';

const altBonus = (set: Settings, approach: boolean) => (approach ? S.ALT_LEVELS[set.alt ?? 1]?.bonus ?? 1 : 1); // the start height only exists in approach
/** score multiplier of the chosen settings (wind is applied separately, only where there is air) */
export const settingsBonus = (set: Settings, approach = false) => altBonus(set, approach) * (approach && set.drift === false ? S.STRAIGHT_BONUS : 1) * (S.FUEL_LEVELS[set.fuel]?.bonus ?? 1) * (set.hints ? 1 : S.HINTS_OFF_BONUS) * (set.autoFine && !set.realistic ? S.AUTO_FINE_BONUS : 1) * (set.realistic ? S.REALISTIC_BONUS : 1);
// wind only counts where there is air to blow
/** key of a level's best score: the planet plus everything that changes the difficulty */
export function bestKey(id: string): string {
  const { settings, windLevel, startMode, build } = app;
  return `${id}${windLevel && [...S.PLANETS, ...S.ORBIT_PLANETS].find((p) => p.id === id)!.rho > 0 ? `.wind${windLevel}` : ''}${settings.fuel !== 1 ? `.fuel${settings.fuel}` : ''}${startMode === '0' && (settings.alt ?? 1) !== 1 ? `.alt${settings.alt}` : ''}${startMode === '0' && settings.drift === false ? '.straight' : ''}${settings.hints ? '' : '.nohints'}${settings.autoFine ? '.auto' : ''}${settings.realistic ? '.real' : ''}${buildSummary() === 'Standard' ? '' : '.b' + S.BUILD_SLOTS.map((sl) => build[sl.id as SlotId]).join('-')}`;
}

/** the cross lies on a pad (the main one, or a side pad) */
export const onAnyPad = (p: { x: number; z: number }) => { const a = S.padAt(app.s, p.x, p.z)!; return a.d <= a.pad.r; };
/** m: a supply drop has to land next to its module */
export const CONTRACT_REACH = 25;
/** m from the target: closer, the base can use the cargo */
export const BASE_REACH = 60;
// the side pads' names on the result ("auf dem Felsfeld")
const PAD_ON: Record<string, string> = { main: 'auf dem Pad', rocks: 'auf dem Felsfeld', spire: 'auf der Felsnadel' };
/** distance (m) to the nearest pad (approach layout 2: the main pad or a side pad) and how good that is */
export function precision(st: SimState) {
  const { pad, d } = S.padAt(st)!, R = pad.r;
  const on = d <= R;
  const [label, tone] = d <= R / 4 ? [pad.kind === 'main' ? 'Volltreffer' : `Volltreffer, ${PAD_ON[pad.kind].slice(4)}`, 'ok'] : on ? [PAD_ON[pad.kind], 'ok'] : d <= 40 ? ['knapp daneben', 'warn']
    : d <= 200 ? ['nah dran', 'warn'] : d <= 1000 ? ['daneben', 'amber'] : ['weit daneben', 'bad'];
  return { d, label, tone, pad, on };
}
/** 300 for a bullseye, 150 on the pad, then fading with the distance (~70 at 100 m, ~35 at 200 m) */
function precisionBonus(st: SimState) { const { d, pad } = precision(st); return d <= pad.r / 4 ? 300 : d <= pad.r ? 150 : 120 * Math.exp(-(d - pad.r) / 160); }
/** a side pad's multiplier, landed on it */
function padMult(st: SimState) { const { pad, on } = precision(st); return st.status === 'landed' && on ? pad.k : 1; }

/** stars 0..3, points, and the points in parts [label, points] with their multiplier */
export interface Rating { stars: number; score: number; parts: [string, number][]; mult: number }
/** rate a finished flight */
export function rate(st: SimState): Rating {
  const { rescue } = app, touch = st.touch!;
  const mult = (st.planet.rho > 0 ? st.wind.bonus : 1) * settingsBonus(st.settings ?? app.settings, !st.planet.orbit) * (st.settings?.base?.score ?? 1) * padMult(st);
  if (st.status !== 'landed' && st.spec.payload) return { stars: 0, score: 0, parts: [], mult: 1 }; // cargo lost
  if (st.status !== 'landed') {
    // crashed, but the crew got out: no stars, but the crew, the aim and the planet still count
    // only a wreck without fire still counts (crew, aim, planet); an explosion scores nothing
    if (!st.touch?.crash?.crew || st.touch.crash.kind !== 'wreck') return { stars: 0, score: 0, parts: [], mult: 1 };
    const parts: [string, number][] = [['Crew', st.crew.length * 70], ['Ziel', precisionBonus(st)], ['Planet', st.planet.g * 20]];
    return { stars: 0, score: Math.round(parts.reduce((a, p) => a + p[1], 0) * mult), parts: parts.filter((p) => Math.round(p[1]) !== 0), mult };
  }
  const fuelPct = S.fuel(st) / st.fuel0;
  let stars = 3 - touch.grade;
  const fainted = st.crew.some((c: { fainted: number }) => c.fainted > 0);
  const lost = Object.keys(st.lost).length;
  if (fainted || fuelPct < 0.1 || lost) stars--;
  stars = Math.max(1, stars);
  // the score in parts (shown on the result screen); their sum times the bonus is the score
  const parts: [string, number][] = [
    ['Treibstoff', fuelPct * 1000],
    ['Landung', (st.spec.land.vy[2] - touch.vy) * 60 + (st.spec.land.tilt[1] - touch.tilt) * 10 - touch.grade * 150],
    ['Ziel', precisionBonus(st)],
    ['Crew', st.crew.filter((c: { fainted: number }) => !c.fainted).length * 70],
    ['Planet', st.planet.g * 20],
    ['Schäden', -lost * 120],
    ['Fracht', st.spec.payload ? (st.cargo === 'intact' ? 500 : 150) : 0],
    ['Rettung', rescue?.result === 'saved' ? 300 + rescue.sc.d * 200 : 0],
  ];
  const base = parts.reduce((a, p) => a + p[1], 0);
  const score = Math.max(0, Math.round(base * mult));
  return { stars, score, parts: parts.filter((p) => Math.round(p[1]) !== 0), mult };
}
