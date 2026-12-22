// Side view lander symbol: an arrow at the lander's position, pointing along its velocity.
// Draws into a given context. Main entry point: drawLander.
import type { SimState } from '../sim-types.ts';
import type { Projection } from './projection.ts';

/** The lander arrow. */
export function drawLander(ctx: CanvasRenderingContext2D, s: SimState, { R, P }: Projection): void {
  // the lander, pointing along its velocity
  const th = s.x / R, [lx, ly] = P(th, R + s.y);
  const vxs = Math.cos(th) * s.vx * 1 + Math.sin(th) * s.vy, vys = Math.sin(th) * s.vx - Math.cos(th) * s.vy;
  const ang = Math.atan2(vys, vxs);
  ctx.save(); ctx.translate(lx, ly); ctx.rotate(ang);
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#0b1220'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(-6, 5); ctx.lineTo(-3, 0); ctx.lineTo(-6, -5); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}
