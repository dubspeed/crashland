// Side view background: atmosphere, planet, night shadow with the sun, and the pad marker.
// Draws into a given context using the side view's projection. Main entry point: drawScenery.
import * as S from '../../sim/index.ts';
import type { Planet } from '../sim-types.ts';
import type { Area } from './card.ts';
import type { Projection } from './projection.ts';

/** Planet and surroundings; rMax = largest radius (m) that fits the card. */
export function drawScenery(ctx: CanvasRenderingContext2D, p: Planet, A: Area, { R, k, cx, cy, P }: Projection, rMax: number): void {
  // atmosphere (density above ~2 % of the surface value) and planet
  if (p.rho > 0) {
    const top = R + p.H * 4;
    const g = ctx.createRadialGradient(cx, cy, R * k, cx, cy, top * k);
    const sky = '#' + p.sky.toString(16).padStart(6, '0');
    g.addColorStop(0, sky + 'aa'); g.addColorStop(1, sky + '00');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, top * k, 0, Math.PI * 2); ctx.fill();
  }
  const c1 = '#' + p.ground.toString(16).padStart(6, '0'), c2 = '#' + p.ground2.toString(16).padStart(6, '0');
  const pg = ctx.createRadialGradient(cx - R * k * 0.3, cy - R * k * 0.3, R * k * 0.1, cx, cy, R * k);
  pg.addColorStop(0, c1); pg.addColorStop(1, c2);
  ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(cx, cy, R * k, 0, Math.PI * 2); ctx.fill();

  // night: the planet's shadow behind it (map plane: longitude around the pad), and where the sun is
  {
    const sx = S.SUN[0], sy = S.SUN[1], l = Math.hypot(sx, sy) || 1, ux = sx / l, uy = -sy / l, nx = -uy, ny = ux, L = rMax * 3 * k;
    ctx.fillStyle = 'rgba(0,0,10,0.55)'; ctx.beginPath();
    ctx.moveTo(cx + nx * R * k, cy + ny * R * k); ctx.lineTo(cx + nx * R * k - ux * L, cy + ny * R * k - uy * L);
    ctx.lineTo(cx - nx * R * k - ux * L, cy - ny * R * k - uy * L); ctx.lineTo(cx - nx * R * k, cy - ny * R * k); ctx.closePath(); ctx.fill();
    const sr = Math.min(A.right - cx, cx - A.left, (A.bottom - A.top) / 2) - 14, px2 = cx + ux * sr, py2 = cy + uy * sr;
    ctx.fillStyle = '#fff3b0'; ctx.font = '16px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('☀', px2, py2 + 5);
  }
  // pad
  const [px, py] = P(0, R);
  ctx.fillStyle = '#f2c230'; ctx.beginPath(); ctx.arc(px, py, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.font = '600 11px "IBM Plex Mono", monospace'; ctx.textAlign = 'center';
  ctx.fillText('ZIEL', px, py - 9);
}
