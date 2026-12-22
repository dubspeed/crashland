// How a crew member feels, from the flight state (g-load against their limit, crash, touchdown).
// Pure. Main entry point: moodFor.
import type { CrewMember, SimState } from '../sim-types.ts';
import type { Mood } from './expression.ts';

/** The mood of crew member c; alt in m, crashGrade = a touchdown now would be a crash. */
export function moodFor(s: SimState, c: CrewMember, alt: number, crashGrade: boolean): Mood {
  if (s.status === 'crashed') return s.touch!.crash!.crew ? 'dizzy' : 'nosignal';
  if (c.out) return 'out';
  if (s.status === 'landed') return (['joy', 'relief', 'dizzy'] as const)[s.touch!.grade];
  if (alt < 80 && crashGrade && s.throttle < 0.5) return 'scared';
  if (s.gNow > c.limit) return 'strain';
  if (s.gNow > c.limit * 0.72) return 'effort';
  if (s.gNow < 0.15) return 'float';
  return 'focus';
}
