// Mass properties of the lander: total mass, centre of mass, inertia, fuel left. Reads the state only.
import { COMPONENTS } from './parts/components.ts';
import type { SimState } from './types/index.ts';

/** m in kg, centre of mass (cx, cy, cz) in m above the foot plane, inertia I in kg·m² (both tilt axes) */
export interface MassProps { m: number; cx: number; cy: number; cz: number; I: number }

/** mass, centre of mass and inertia now (lost and dropped parts gone, a docked module included) */
export function massProps(s: SimState): MassProps {
  let m = 0, mx = 0, my = 0, mz = 0;
  const parts = (s.spec?.comps ?? COMPONENTS).filter((c) => !s.lost?.[c.id] && !s.dropped?.[c.id]).map((c) => {
    const mass = c.mass + (c.fuel ? s[c.fuel] : 0);
    const [px, py, pz = 0] = c.com || c.pos;
    m += mass; mx += mass * px; my += mass * py; mz += mass * pz;
    return [mass, px, py];
  });
  if (s.docked) { // a module docked on top of the capsule
    const [px, py] = [0, s.docked.y];
    m += s.docked.mass; mx += s.docked.mass * px; my += s.docked.mass * py;
    parts.push([s.docked.mass, px, py]);
  }
  const cx = mx / m, cy = my / m, cz = mz / m;
  let I = 0; // same inertia assumed about both tilt axes
  for (const [mass, px, py] of parts) I += mass * ((px - cx) ** 2 + (py - cy) ** 2 + 0.4);
  return { m, cx, cy, cz, I };
}

/** kg, fuel in both tanks */
export function fuel(s: SimState): number { return s.fuelL + s.fuelR; }
