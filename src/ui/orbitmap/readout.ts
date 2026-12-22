// The text lines under the orbit map (both views): time to touchdown, miss distance, closest approach.
// Draws only text boxes. Main entry point: readout.
import * as S from '../../sim/index.ts';
import { fmtAlt, fmtTime } from '../format.ts';
import type { OrbitInfo, SimState } from '../sim-types.ts';
import type { Area } from './card.ts';

/** the one-line orbit computer readout under the map (both views) */
export function readout(ctx: CanvasRenderingContext2D, s: SimState, o: OrbitInfo, A: Area, cx: number): void {
  const p = s.planet;
  // one line: Ap/Pe are on the map already; time to touchdown and how far the cross is off the pad
  const lines: string[] = [];
  if (o.escape) lines.push('Fluchtbahn');
  else if (s.pred) lines.push(`⏱ ${fmtTime(s.pred.t)} · 🎯 ${s.pred.x < 0 ? '−' : '+'}${fmtAlt(Math.abs(Math.hypot(s.pred.x, s.pred.z)))}`);
  else lines.push(p.rho > 0 ? '⏱ – · Luft bremst langsam' : '⏱ – · stabiler Orbit');
  const tm = S.trackMiss(s);
  if (tm && Math.abs(tm.miss) >= 40) lines[lines.length - 1] += ` · ↔ ${fmtAlt(Math.abs(tm.miss))} neben der Basis`;
  const ca = s.target?.dock && !s.target.docked ? S.closestApproach(s) : null;
  if (ca) lines[lines.length - 1] = `⇄ Begegnung ${fmtAlt(ca.d)}${ca.t > 1 ? ` in ${fmtTime(ca.t)}` : ''}`;
  ctx.textAlign = 'center'; ctx.font = '600 12px "IBM Plex Mono", monospace';
  const by = A.bottom - 6 - (lines.length - 1) * 16;
  lines.forEach((l, i) => {
    ctx.fillStyle = 'rgba(5,8,14,0.7)';
    const w = ctx.measureText(l).width + 14;
    ctx.fillRect(cx - w / 2, by + i * 16 - 12, w, 16);
    ctx.fillStyle = i === 0 ? '#d7f4ff' : 'rgba(215,244,255,0.8)';
    ctx.fillText(l, cx, by + i * 16);
  });
  ctx.textAlign = 'left';
}
