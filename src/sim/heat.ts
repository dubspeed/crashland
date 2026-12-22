// Aerodynamic heating: how much of the flux a part takes (exposure) and the hint that the heat shield can be
// dropped. The temperatures are advanced in step/heating.ts. Reads the state only.
import { density } from './atmosphere.ts';
import { BODY_CDA, HEAT_COOL, HEAT_K, T_AMB } from './constants.ts';
import { altitude } from './geometry.ts';
import { massProps } from './mass.ts';
import { hasPart } from './ship-parts.ts';
import type { Component, SimState } from './types/index.ts';

/** how much of the heat flux a part takes: orbit levels by how well the engine end leads (shieldF), normal
 *  levels by the tilt (sa, sb); folded panels and a heat shield facing the airflow (facing) protect */
export function exposure(s: SimState, c: Component, shieldF: number, facing: number, sa: number, sb: number): number {
  let exp = s.planet.orbit
    ? c.heat[0] * (c.id === 'engine' ? 1 : (1 - (c.id === 'legs' ? 0.5 : 0.85) * shieldF) * (1 + 1.5 * (1 - shieldF)))
    : Math.max(0, c.heat[0] * (1 + Math.sign(c.pos[0]) * sa * 2.5 - Math.sign(c.pos[2]) * sb * 2.5));
  if (c.id === 'solarL' || c.id === 'solarR') exp *= 1 - 0.88 * s.panelFold; // folded panels sit in the lee of the frame
  if (facing > 0 && c.id !== 'shield') exp *= 1 - (c.id === 'legs' ? 0.45 : 0.75) * facing;
  return exp;
}
/** heat shield hint: re-entry is over (or there is none to come), the shield is only dead weight now */
export function shieldDropHint(s: SimState): 'vacuum' | 'over' | 'safe' | null {
  if (!hasPart(s, 'shield') || s.status !== 'flying' || s.t < 2) return null;
  const p = s.planet;
  if (p.rho === 0) return 'vacuum';
  // worst case from here on: the speed (current or terminal) all the way down into the densest air. If no part would get
  // past 70 % of its limit without the shield (in the current attitude), the shield has done its job.
  // still falling faster? the speed can grow up to the terminal speed of the air around the lander now
  const vt = Math.sqrt((2 * massProps(s).m * p.g) / (Math.max(1e-6, density(s)) * BODY_CDA));
  const v0 = Math.hypot(s.vx - s.windX, s.vy, s.vz - s.windZ), fall = Math.sqrt(v0 * v0 + 2 * p.g * Math.max(0, altitude(s)));
  const v = Math.max(v0, Math.min(vt, fall)); // (and never more than free fall to the ground gives)
  const fMax = Math.sqrt(p.rho) * (v / 100) ** 3 * HEAT_K * (p.heatK ?? 1);
  const sa = Math.sin(s.a), sb = Math.sin(s.b);
  for (const c of s.spec.comps) {
    if (s.lost[c.id] || s.dropped[c.id] || !c.heat || c.id === 'shield') continue;
    if (T_AMB + (fMax * exposure(s, c, s.heatShield ?? 0, 0, sa, sb)) / HEAT_COOL > T_AMB + (c.heat[1] - T_AMB) * 0.7) return null;
  }
  return s.peakFlux > 8 ? 'over' : 'safe';
}
