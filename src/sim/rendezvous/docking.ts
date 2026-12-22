// Docking with a module: the computer's final approach with the side jets, latching on, bumping off.
// Changes the target, s.docked and (after a bump) the speed; pushes events. Called by step().
import type { SimState } from '../types/index.ts';
import { coast, DOCK_ANGLE, DOCK_DIST, DOCK_SPEED, PORT_Y, targetRel, type TargetRel } from './target.ts';

/** -1..1 side jets east / up / north, like Input.tx / ty / tz */
export interface JetCommand { tx: number; ty: number; tz: number }

/** the computer's final approach with the RCS jets (Ziel, thrust held): toward the module's ring, slower the
 *  closer (under DOCK_SPEED at the ring); if the rings are off to the side up close, first stop and line up */
export function dockApproach(tr: TargetRel): JetCommand {
  const p = tr.port, pd = Math.max(0.01, Math.hypot(p.x, p.y, p.z));
  const sp = Math.min(2, 0.12 + tr.portDist * 0.06) * (tr.offDist > 1.5 && tr.along < 6 ? 0 : 1);
  const c = (v: number) => Math.max(-1, Math.min(1, v));
  return { tx: c(((p.x / pd) * sp - tr.vrel.x) * 2), ty: c(((p.y / pd) * sp - tr.vrel.y) * 2), tz: c(((p.z / pd) * sp - tr.vrel.z) * 2) };
}

/** one step of the object in orbit: it coasts; a module latches on when the lander is close and slow */
export function moveTarget(s: SimState, dt: number): void {
  const p = s.planet;
  // the object in orbit coasts; a module latches on when the lander is close and slow
  if (s.target && !s.target.docked) {
    coast(p, s.target, dt);
    if (s.target.dock) {
      const tr = targetRel(s);
      if (tr && tr.portDist < DOCK_DIST && tr.speed < DOCK_SPEED && tr.aim < DOCK_ANGLE) {
        s.target.docked = true;
        s.docked = { mass: s.target.mass, y: PORT_Y };
        s.events.push({ type: 'docked', t: s.t });
      } else if (tr && tr.portDist < 0.3 && tr.closing > 0) {
        // bumped into it (too fast or crooked): bounce back a little
        const k = tr.closing * 1.4;
        s.vx -= tr.u.x * k; s.vy -= tr.u.y * k; s.vz -= tr.u.z * k;
        s.events.push({ type: 'bump', t: s.t, v: tr.closing });
      }
    }
  }
}
