// Top view of the orbit map: the ground track around the base, stretched sideways so a miss is plain.
// Draws into a given context; no state of its own. Main entry point: drawTop.
import * as S from '../../sim/index.ts';
import { fmtAlt } from '../format.ts';
import type { OrbitInfo, SimState } from '../sim-types.ts';
import type { Area } from './card.ts';
import { readout } from './readout.ts';

/** top view: the ground track around the base, sideways stretched so a miss of a kilometre is plain to see */
export function drawTop(ctx: CanvasRenderingContext2D, s: SimState, o: OrbitInfo, A: Area): void {
  const gt = S.groundTrack(s, 512);
  const cx = (A.left + A.right) / 2, cy = (A.top + A.bottom - 40) / 2 + 4, w = A.right - A.left - 16, h = A.bottom - A.top - 70;
  const tm = S.trackMiss(s), miss = tm ? Math.abs(tm.miss) : 0;
  const L = Math.min(Math.PI * s.planet.R! * 0.95, Math.max(6000, Math.abs(s.x) * 1.15)); // along the track: base and lander in view
  const Z = Math.max(600, miss * 2.4, Math.abs(s.z) * 1.6); // across: the miss fills about half the height
  const X = (x: number) => cx + (x / L) * (w / 2), Y = (z: number) => cy - (z / Z) * (h / 2);
  const ex = Math.max(1, Math.round((h / 2 / Z) / (w / 2 / L)));
  // frame, the pad's east-west line, km ticks along it
  ctx.strokeStyle = 'rgba(160,200,255,0.18)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(X(-L), Y(0)); ctx.lineTo(X(L), Y(0)); ctx.stroke();
  const step = L > 15000 ? 5000 : 2000;
  ctx.fillStyle = 'rgba(215,244,255,0.45)'; ctx.font = '600 10px "IBM Plex Mono", monospace'; ctx.textAlign = 'center';
  for (let x = -Math.floor(L / step) * step; x <= L; x += step) { ctx.beginPath(); ctx.moveTo(X(x), Y(0) - 3); ctx.lineTo(X(x), Y(0) + 3); ctx.stroke(); if (x) ctx.fillText(`${x / 1000} km`, X(x), Y(0) + 15); }
  // the ground track (breaks where it wraps round the planet)
  if (gt) {
    ctx.strokeStyle = '#8fe3ff'; ctx.lineWidth = 2.5; ctx.beginPath();
    let pen = false, last: (typeof gt.pts)[number] | null = null;
    for (const q of gt.pts) {
      const ok = Math.abs(q.x) <= L * 1.05 && Math.abs(q.z) <= Z * 1.2 && (!last || Math.abs(q.x - last.x) < L);
      if (!ok) { pen = false; last = q; continue; }
      pen ? ctx.lineTo(X(q.x), Y(q.z)) : ctx.moveTo(X(q.x), Y(q.z)); pen = true; last = q;
    }
    ctx.stroke();
    // the miss: from the base square onto the track
    if (miss >= 40) {
      const c = gt.pts.reduce((b, q) => (Math.hypot(q.x, q.z) < Math.hypot(b.x, b.z) ? q : b));
      ctx.setLineDash([4, 4]); ctx.strokeStyle = '#c58bff'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(c.x), Y(c.z)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#c58bff'; ctx.font = '700 12px "IBM Plex Mono", monospace'; ctx.textAlign = 'left';
      ctx.fillText(`${fmtAlt(miss)} ${gt.side > 0 ? '▲' : '▼'}`, X(c.x) + 10, (Y(0) + Y(c.z)) / 2 + 4);
    }
  }
  // the base and the lander (arrow along its ground track, stretched like the map)
  ctx.fillStyle = '#f2c230'; ctx.beginPath(); ctx.arc(X(0), Y(0), 5, 0, Math.PI * 2); ctx.fill();
  ctx.font = '600 11px "IBM Plex Mono", monospace'; ctx.textAlign = 'right'; ctx.fillText('BASIS', X(0) - 9, Y(0) + 4);
  if (Math.abs(s.x) <= L) {
    const ang = Math.atan2(-(s.vz / Z) * (h / 2), (s.vx / L) * (w / 2));
    ctx.save(); ctx.translate(X(s.x), Y(s.z)); ctx.rotate(ang);
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#0b1220'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(-6, 5); ctx.lineTo(-3, 0); ctx.lineTo(-6, -5); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = 'rgba(215,244,255,0.6)'; ctx.font = '600 10px "IBM Plex Mono", monospace'; ctx.textAlign = 'left';
  ctx.fillText(`quer ×${ex} gestreckt`, A.left + 8, A.bottom - 30); // (the switch below says which view)
  readout(ctx, s, o, A, cx);
}
