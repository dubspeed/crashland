// Side view markers: apoapsis / periapsis labels and the orbit of a module with the closest approach.
// Draws into a given context. Main entry point: drawMarkers.
import * as S from '../../sim/index.ts';
import { fmtAlt, fmtTime } from '../format.ts';
import type { OrbitInfo, SimState } from '../sim-types.ts';
import type { Area } from './card.ts';
import type { Projection } from './projection.ts';

/** Ap/Pe and meeting markers. */
export function drawMarkers(ctx: CanvasRenderingContext2D, s: SimState, o: OrbitInfo, A: Area, { k, cx, cy, P }: Projection): void {
  // apoapsis / periapsis markers
  ctx.font = '600 11px "IBM Plex Mono", monospace';
  const mark = (nu: number, label: string, alt: number, t: number) => {
    const r = o.p / (1 + o.e * Math.cos(nu));
    if (!(r > 0) || !isFinite(r)) return;
    const th = o.omega + o.dir * nu, [x, y] = P(th, r), [ox, oy] = P(th, r + 14 / k);
    ctx.fillStyle = '#8fe3ff'; ctx.beginPath(); ctx.moveTo(x, y - 4); ctx.lineTo(x + 4, y); ctx.lineTo(x, y + 4); ctx.lineTo(x - 4, y); ctx.fill();
    ctx.fillStyle = '#d7f4ff'; ctx.textAlign = 'center';
    const txt = `${label} ${fmtAlt(alt)}`, half = ctx.measureText(txt).width / 2 + 4;
    const lx2 = Math.min(A.right - half, Math.max(A.left + half, ox)); // keep the label on screen
    ctx.fillText(txt, lx2, oy - 2);
    if (isFinite(t)) { ctx.fillStyle = 'rgba(215,244,255,0.65)'; ctx.fillText(`in ${fmtTime(t)}`, lx2, oy + 11); }
  };
  if (o.e > 0.002) {
    if (o.e < 1) mark(Math.PI, 'Ap', o.ap, o.tAp!);
    mark(0, 'Pe', o.pe, o.tPe!);
  }

  // a module in orbit: its orbit, where it is, and the meeting markers (closest approach: both positions then)
  if (s.target?.dock && !s.target.docked) {
    const o = s.target, T = S.inertial(s, o.x, o.y, o.z, o.vx, o.vy, o.vz), rm = Math.hypot(...T.r);
    const ang = (r: number[]) => Math.atan2(r[0], r[1]);
    ctx.setLineDash([3, 6]); ctx.strokeStyle = 'rgba(255,181,71,0.45)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(cx, cy, rm * k, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    const [mx, my] = P(ang(T.r), rm);
    ctx.fillStyle = '#ffb547'; ctx.beginPath(); ctx.arc(mx, my, 4, 0, Math.PI * 2); ctx.fill();
    const ca = S.closestApproach(s);
    if (ca && ca.t > 1) {
      const [ax, ay] = P(ang(ca.rl), Math.hypot(...ca.rl)), [bx, by] = P(ang(ca.rm), Math.hypot(...ca.rm));
      ctx.strokeStyle = ca.d < 1500 ? '#5fe0a0' : '#ffb547'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
      ctx.beginPath(); ctx.arc(ax, ay, 6, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(bx, by, 6, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = ctx.strokeStyle; ctx.font = '600 11px "IBM Plex Mono", monospace'; ctx.textAlign = 'center';
      ctx.fillText(`${fmtAlt(ca.d)} · ${fmtTime(ca.t)}`, (ax + bx) / 2, Math.min(ay, by) - 12);
    }
  }
}
