// What a crash looks like: explosion or wreck, does the crew survive, how much fuel burns. Whether a touchdown
// is a crash is decided in step/touchdown.ts.
import { fuel } from './mass.ts';
import type { CrashInfo, SimState } from './types/index.ts';

/** Below WRECK_V the lander breaks up without fire; above it the tanks rupture and burn
 *  whatever fuel is left. The capsule survives up to CAPSULE_V unless a big fuel fire engulfs it. */
export const WRECK_V = 15;
export const CAPSULE_V = 24;
/** kind of the crash for sink rate and drift in m/s */
export function classifyCrash(s: SimState, sink: number, drift: number): CrashInfo {
  const fuelLeft = fuel(s);
  const rupture = sink > WRECK_V || (sink > s.spec.land.vy[2] + 3 && drift > 6);
  const fire = rupture && fuelLeft > 10;
  const crew = sink <= CAPSULE_V && !(fire && fuelLeft > 120 && sink > WRECK_V + 4);
  return { kind: fire ? 'explosion' : 'wreck', crew, fuelBurned: fire ? fuelLeft : 0 };
}
