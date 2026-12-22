// What the game calls every step: act (single pilot actions such as switching the mode, also recorded for
// replays) and advance (one fixed step including the refreshed touchdown prediction).
import { toggleChute } from './chute.ts';
import { SAS_DELAY, STEP } from './constants.ts';
import { predictImpact } from './predict.ts';
import { jettison, togglePanels } from './ship-parts.ts';
import { step } from './step/index.ts';
import type { Input, SasMode, SimState } from './types/index.ts';

/** player / autopilot actions between steps (recorded for replays).
 *  name: chute, panels, shield, sas (next mode), sas:<mode> (realistic), plan:<laps> (0 = none) */
export function act(s: SimState, name: string) {
  if (name === 'chute') return toggleChute(s);
  if (name === 'panels') return togglePanels(s);
  if (name === 'shield') return jettison(s, 'shield');
  // realistic: the mode picker sets a mode directly (no cycling, so no delay)
  if (name.startsWith('sas:')) { const m = name.slice(4); s.sas = m === 'off' ? false : m as SasMode; s.sasPending = undefined; s.holdA = s.a; s.holdB = s.b; return true; }
  if (name.startsWith('plan:')) { const k = +name.slice(5); s.plan = k ? { k, done: false } : null; return true; }
  if (name === 'sas') {
    // the next mode only takes over once the switch rests for SAS_DELAY (cycling past "Senkrecht" to get to
    // "Aus" must not flip the lander); before the flight really starts it switches at once
    const from = s.sasPending !== undefined ? s.sasPending : s.sas;
    // Halten → Bremsen (retro) → Landen (retro2) → Aus → Halten ('up', vertical, is no longer offered)
    // orbit levels: Bremsen → Seite (swing the orbit plane over the base) → Landen
    const tgt = s.target?.dock && !s.target.docked; // a module to fetch: Bremsen → Ziel → Seite
    const next = ((s.planet.orbit ? { hold: 'retro', retro: tgt ? 'target' : 'side', target: 'side', side: 'retro2', retro2: false, up: false } : { hold: 'retro', retro: 'retro2', retro2: false, up: false }) as Record<string, SasMode>)[from as string] ?? 'hold';
    if (s.t < 0.5) { s.sas = next; s.sasPending = undefined; s.holdA = s.a; s.holdB = s.b; }
    else { s.sasPending = next; s.sasAt = s.t + SAS_DELAY; }
  }
}
/** one fixed simulation step, including the touchdown prediction the flight computer uses (refreshed every
 *  0.1 s of sim time, independent of the frame rate, so a round replays exactly) */
export function advance(s: SimState, input: Input): void {
  s.stepN = s.stepN ?? 0;
  if (s.sasPending !== undefined && s.t >= s.sasAt!) { s.sas = s.sasPending; s.sasPending = undefined; s.holdA = s.a; s.holdB = s.b; }
  // during the deorbit fine control the cross moves hundreds of metres per m/s: refresh it 4x as often
  const fine = s.planet.deorbitAt && s.throttle > 0 && s.pred && Math.hypot(s.pred.x, s.pred.z) < 3000 && s.y > 4000;
  if (s.status === 'flying' && s.stepN % (fine ? 3 : 12) === 0) s.pred = predictImpact(s);
  step(s, input, STEP);
  s.stepN++;
}
