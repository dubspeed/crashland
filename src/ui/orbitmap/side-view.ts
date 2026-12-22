// Side view of the orbit map: chooses the scale and draws planet, paths, markers, lander and readout.
// No state of its own. Main entry point: drawSide.
import type { OrbitInfo, SimState } from '../sim-types.ts';
import type { Area } from './card.ts';
import { drawLander } from './lander.ts';
import { drawMarkers } from './markers.ts';
import type { Projection } from './projection.ts';
import { readout } from './readout.ts';
import { drawScenery } from './scenery.ts';
import { drawTrajectory } from './trajectory.ts';

/** The whole side view inside area A; W = canvas width in CSS px. */
export function drawSide(ctx: CanvasRenderingContext2D, s: SimState, o: OrbitInfo, A: Area, W: number): void {
  const p = s.planet;
  const R: number = o.R;
  // scale: planet plus the orbit (apoapsis capped), plus a margin for labels
  const rMax = Math.min(R + Math.max(isFinite(o.ap) ? o.ap : 0, s.y, 2500) * 1.05, R * 3);
  const k = Math.min(A.right - A.left, A.bottom - A.top - 40) / 2 / (rMax * (W < 560 ? 1.22 : 1.1)); // room for labels
  const cx = (A.left + A.right) / 2, cy = (A.top + A.bottom - 40) / 2 + 4;
  const P = (theta: number, r: number): [number, number] => [cx + Math.sin(theta) * r * k, cy - Math.cos(theta) * r * k];
  const proj: Projection = { R, k, cx, cy, P };

  drawScenery(ctx, p, A, proj, rMax);
  drawTrajectory(ctx, s, o, proj);
  drawMarkers(ctx, s, o, A, proj);
  drawLander(ctx, s, proj);

  readout(ctx, s, o, A, cx);
}
