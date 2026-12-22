// step: advances the flight by one time step. It only fixes the order of the phases; each phase is a file in
// this folder and works directly on the state. The order of the phases and of the arithmetic inside them must
// not change: recorded flights (tests/golden.json) are bit-exact.
import { upVector } from '../geometry.ts';
import { massProps } from '../mass.ts';
import { moveTarget } from '../rendezvous/docking.ts';
import type { Input, SimState } from '../types/index.ts';
import { applyAir } from './aero.ts';
import { steerAttitude } from './attitude.ts';
import { runEngine } from './engine.ts';
import { heatParts } from './heating.ts';
import { loadCrewAndCargo } from './loads.ts';
import { move, wrapAround } from './motion.ts';
import { runPower } from './power.ts';
import { touchDown } from './touchdown.ts';

/** input: { thrust: bool, rcs: -1..1 (roll, + tips the top to -x), rcsZ: -1..1 (pitch, + tips the top to +z) }.
 *  dt: s, always STEP in the game. Does nothing once the flight is over. */
export function step(s: SimState, input: Input, dt: number): void {
  if (s.status !== 'flying') return;
  s.t += dt;
  s.powered = s.battery > 0 && !s.lost.battery;
  s.computerOK = s.powered && !s.lost.computer;
  s.blackout = s.crew[0]?.out ?? false;

  const { thr, autoDock } = runEngine(s, input, dt);
  const mp = massProps(s), F = thr * s.spec.fMax; // after the burn: kg, N
  const u = upVector(s); // thrust axis before this step's rotation
  const { rcsUse, trans } = steerAttitude(s, input, thr, F, mp, dt);
  const air = applyAir(s, mp.I, dt);
  move(s, input, { F, m: mp.m, u, air, trans, autoDock }, dt);
  moveTarget(s, dt);
  wrapAround(s);
  loadCrewAndCargo(s, F, mp.m, u, air, dt);
  runPower(s, thr, rcsUse, dt);
  heatParts(s, air, dt);
  touchDown(s);
}
