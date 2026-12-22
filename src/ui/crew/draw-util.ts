// Canvas and colour helpers for the crew portraits (100×100 drawing units). No state.
// Main entry points: shade, mix, poly, ring.
import type { Look } from './looks.ts';

/** A #rrggbb colour brightened (f > 1) or darkened, as rgb(). */
export function shade(hex: string, f: number): string {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(Math.min(255, Math.max(0, v * f))));
  return `rgb(${c.join(',')})`;
}
/** Blend of two #rrggbb colours (k 0..1), as rgb(). */
export function mix(hex: string, to: string, k: number): string {
  const a = parseInt(hex.slice(1), 16), b = parseInt(to.slice(1), 16);
  const ch = (x: number, s: number) => (x >> s) & 255;
  return `rgb(${[16, 8, 0].map((s) => Math.round(ch(a, s) + (ch(b, s) - ch(a, s)) * k)).join(',')})`;
}
/** Fill a closed polygon. */
export function poly(ctx: CanvasRenderingContext2D, pts: number[][], fill: string): void {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
}

/** The helmet ring with the person's colour stripe. */
export function ring(ctx: CanvasRenderingContext2D, L: Look): void {
  ctx.lineWidth = 6; ctx.strokeStyle = '#d9dde4';
  ctx.beginPath(); ctx.arc(50, 50, 46, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = L.stripe; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(50, 50, 46, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke();
}
