// Which crew line each flight event triggers (start, g-load, chute, heat, losses, touchdown).
// Reads the state and speaks through the bubble; must not change the state. Main entry point: crewEvents.
import * as S from '../../sim/index.ts';
import type { CrewMember, SimState } from '../sim-types.ts';
import type { Bubble } from './bubble.ts';
import { LINES } from './lines.ts';
import type { Line } from './lines.ts';

/** Crew and chute as they were in the previous update, to notice changes. */
export interface Snapshot { crew: CrewMember[]; chute: SimState['chute'] }

/** Say what this frame's state calls for; alt in m, crashGrade = a touchdown now would be a crash. */
export function crewEvents(s: SimState, alt: number, crashGrade: boolean, prev: Snapshot | null, bubble: Bubble): void {
  const { say } = bubble;
  const t = s.t;
  if (s.status === 'landed') {
    const [w, txt] = LINES[`land${s.touch!.grade}` as 'land0' | 'land1' | 'land2'];
    say('land', w, txt.replace('{p}', s.planet.name), t);
    return;
  }
  if (s.status === 'crashed' && s.touch!.crash!.crew) {
    say('crash', ...(s.touch!.crash!.kind === 'wreck' ? ['kira', 'Alle in Ordnung? … Der Lander ist Schrott.'] as Line : ['bo', 'Raus hier, es brennt!'] as Line), t);
    return;
  }
  if (s.status !== 'flying') { bubble.clear(); return; }
  if (t < 3) say('start', ...(s.wind.speed >= 15 && s.planet.rho > 0 ? ['kira', `${s.wind.name} heute. Gegenhalten!`] as const : LINES.start), t);
  if (s.planet.rho > 0 && s.wind.speed && t > 4 && Math.abs(s.windNow) > s.wind.speed * 1.3) say(`gust-${Math.floor(t / 15)}`, 'ines', 'Böe!', t);
  if (s.panels === 'in' && s.heatFlux! < 4 && s.t > 8 && s.battery < 70 && (S.hasPart(s, 'solarL') || S.hasPart(s, 'solarR'))) say('unfold', 'bo', 'Hitze ist vorbei. Paneele wieder ausklappen, die Batterie leert sich.', t);
  else if (t > 4 && t < 8 && s.gNow < 0.3 && !bubble.has('ignite')) say('float', ...LINES.float, t);
  if (s.throttle > 0) say('ignite', ...LINES.ignite, t);
  if (prev && s.chute !== prev.chute) {
    if (s.chute === 'open') say('chute-open', ...(s.planet.rho > 0 ? LINES.chuteOpen : LINES.chuteUseless), t);
    if (s.chute === 'torn') say('chute-torn', ...LINES.chuteTorn, t);
    if (s.chute === 'cut') say('chute-cut', ...LINES.chuteCut, t);
  }
  const solarHot = s.panels === 'out' && ['solarL', 'solarR'].some((id) => S.hasPart(s, id) && s.temp[id] > s.spec.comps.find((c) => c.id === id)!.heat[1] * 0.35);
  if (solarHot) say('heat', ...LINES.heat, t);
  for (const id of Object.keys(s.lost)) if (LINES.lost[id]) say(`lost-${id}`, ...LINES.lost[id], t);
  s.crew.forEach((c, i) => {
    const p = prev?.crew[i];
    if (s.gNow > c.limit) say(`overG-${c.id}`, c.id, LINES.overG[c.id], t);
    if (c.stress > 0.6 && !c.out) say(`dark-${c.id}-${c.fainted}`, c.id, LINES.dark[c.id], t);
    if (c.out && p && !p.out) { const [w, txt] = LINES.out[c.id]; bubble.forget(`out-${c.id}`); say(`out-${c.id}-${c.fainted}`, w, txt, t); }
    if (!c.out && p?.out) say(`wake-${c.id}-${c.fainted}`, c.id, LINES.wake[c.id], t);
  });
  if (alt < 60 && crashGrade && s.throttle < 0.3) say('brake', ...LINES.brake, t);
  if (S.fuel(s) / s.fuel0 < 0.12 && s.throttle > 0) say('fuel', ...LINES.fuel, t);
  if (!s.powered) say('power', ...LINES.power, t);
  bubble.expire(t);
}
