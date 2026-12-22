// Side view paths: the free (Kepler) orbit and the predicted path with air and chute, with its impact.
// Draws into a given context. Main entry point: drawTrajectory.
import type { OrbitInfo, SimState } from '../sim-types.ts';
import type { Projection } from './projection.ts';

/** Both flight paths. */
export function drawTrajectory(ctx: CanvasRenderingContext2D, s: SimState, o: OrbitInfo, { R, P }: Projection): void {
  // free orbit (vacuum): dashed, faint where it runs below the surface
  const nuMax = o.e < 1 ? Math.PI : Math.acos(-1 / o.e) - 0.02;
  ctx.setLineDash([5, 5]); ctx.lineWidth = 1.5;
  let prevBelow: boolean | null = null;
  ctx.beginPath();
  for (let i = 0; i <= 240; i++) {
    const nu = -nuMax + (2 * nuMax * i) / 240, r = o.p / (1 + o.e * Math.cos(nu));
    if (!(r > 0) || r > R * 6) { prevBelow = null; continue; }
    const below = r < R;
    const [x, y] = P(o.omega + o.dir * nu, r);
    if (below !== prevBelow) {
      if (prevBelow !== null) { ctx.lineTo(x, y); ctx.stroke(); }
      ctx.beginPath(); ctx.strokeStyle = below ? 'rgba(143,227,255,0.18)' : 'rgba(143,227,255,0.75)'; ctx.moveTo(x, y);
      prevBelow = below;
    } else ctx.lineTo(x, y);
  }
  ctx.stroke(); ctx.setLineDash([]);

  // predicted path with air and chute (what will really happen without thrust), and the impact
  const path = s.predPath;
  if (path && path.length > 3) {
    ctx.strokeStyle = 'rgba(255,181,71,0.95)'; ctx.lineWidth = 2.2; ctx.beginPath();
    for (let i = 0; i < path.length; i += 2) { const [x, y] = P(path[i] / R, R + path[i + 1]); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.stroke();
    if (s.pred) {
      const [x, y] = P(s.pred.x / R, R);
      ctx.strokeStyle = '#ffb547'; ctx.lineWidth = 2.5; ctx.beginPath();
      ctx.moveTo(x - 5, y - 5); ctx.lineTo(x + 5, y + 5); ctx.moveTo(x + 5, y - 5); ctx.lineTo(x - 5, y + 5); ctx.stroke();
    }
  }
}
