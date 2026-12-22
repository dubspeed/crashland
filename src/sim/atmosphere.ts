// The air: density by height and the wind (levels, gusts, shear near the ground).
// Drag and torque from it are computed in step/aero.ts. Temperatures advance in step/heating.ts; heat.ts only
// has exposure and the shield hint. Entry points: density, windAt.
import { altitude } from './geometry.ts';
import type { SimState } from './types/index.ts';

/** air velocity: components and speed, m/s */
export interface Wind { x: number; z: number; speed: number }

/** Air density at the lander's height, kg/m³. */
export function density(s: SimState): number { return s.planet.rho * Math.exp(-Math.max(0, s.y) / s.planet.H); }

// Wind: base speed at altitude per setting, gusts on top, weaker near the ground (shear)
export const WIND_LEVELS = [
  { id: 'off', name: 'Aus', speed: 0, gust: 0, bonus: 1 },
  { id: 'light', name: 'Leicht', speed: 5, gust: 0.25, bonus: 1.1 },
  { id: 'medium', name: 'Mittel', speed: 10, gust: 0.35, bonus: 1.25 },
  { id: 'strong', name: 'Stark', speed: 17, gust: 0.45, bonus: 1.5 },
  { id: 'storm', name: 'Sturm', speed: 26, gust: 0.55, bonus: 1.8 },
];
export const WIND_ARM = 0.45;       // m, side-force centre of pressure above the CoM (panels folded)
export const WIND_ARM_PANELS = 1.1; // m, with the solar wings out

/** Air velocity {x, z, speed} at the lander's position and time; W.heading = direction the wind blows to. */
export function windAt(s: SimState, alt = altitude(s), t = s.t): Wind {
  const W = s.wind;
  if (!W || !W.speed || s.planet.rho <= 0) return { x: 0, z: 0, speed: 0 };
  const k = W.seed;
  const gust = Math.sin(t * 0.55 + k) * 0.55 + Math.sin(t * 1.37 + k * 2.1) * 0.3 + Math.sin(t * 3.1 + k * 3.7) * 0.15;
  const shear = 0.35 + 0.65 * Math.min(1, Math.max(0, alt) / 300);
  const speed = W.speed * shear * (1 + W.gust * gust);
  const h = W.heading + Math.sin(t * 0.21 + k) * 0.12; // slow veer of a few degrees
  return { x: Math.cos(h) * speed, z: Math.sin(h) * speed, speed };
}
