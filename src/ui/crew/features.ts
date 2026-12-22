// The face's features: eyes, glasses, brows and mouth. Called by the portrait after the head is drawn.
// Only draws. Main entry point: drawFeatures.
import { shade } from './draw-util.ts';
import type { Expression } from './expression.ts';
import type { Look } from './looks.ts';
import type { FaceState } from './portrait.ts';

/** Draw eyes to mouth; stretch = g-load pull on the face, jaw() applies it to a y coordinate. */
export function drawFeatures(ctx: CanvasRenderingContext2D, L: Look, f: Expression, st: FaceState, stretch: number, jaw: (y: number) => number): void {
  // eyes
  const ey = 49;
  ctx.lineCap = 'round';
  for (const ex of [40, 60]) {
    ctx.strokeStyle = '#1a1210'; ctx.fillStyle = '#1a1210'; ctx.lineWidth = 2.4;
    if (f.eyes === 'open' || f.eyes === 'wide') {
      const ry = f.eyes === 'wide' ? 6 : 4.5 * (f.open ?? 1);
      ctx.beginPath(); ctx.ellipse(ex, ey, f.eyes === 'wide' ? 6 : 5, Math.max(0.8, ry), 0, 0, Math.PI * 2);
      ctx.fillStyle = '#f4f1ea'; ctx.fill();
      ctx.beginPath(); ctx.arc(ex + st.look, ey + (f.eyes === 'wide' ? 0 : 0.5), f.eyes === 'wide' ? 1.6 : 2.3, 0, Math.PI * 2);
      ctx.fillStyle = '#1a1210'; ctx.fill();
    } else if (f.eyes === 'squint') {
      ctx.beginPath(); ctx.moveTo(ex - 6, ey - 1); ctx.lineTo(ex, ey + 1.5); ctx.lineTo(ex + 6, ey - 1); ctx.stroke();
    } else if (f.eyes === 'closed') {
      ctx.beginPath(); ctx.arc(ex, ey - 1, 5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    } else if (f.eyes === 'happy') {
      ctx.beginPath(); ctx.arc(ex, ey + 2, 5, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke();
    } else if (f.eyes === 'dizzy') {
      ctx.beginPath();
      for (let a = 0; a < 10; a += 0.4) ctx.lineTo(ex + Math.cos(a + st.t * 6) * a * 0.5, ey + Math.sin(a + st.t * 6) * a * 0.5);
      ctx.lineWidth = 1.4; ctx.stroke();
    }
  }
  if (L.glasses) {
    ctx.strokeStyle = '#d8dde6'; ctx.lineWidth = 1.6;
    for (const ex of [40, 60]) { ctx.beginPath(); ctx.arc(ex, ey, 8, 0, Math.PI * 2); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(48, ey); ctx.lineTo(52, ey); ctx.stroke();
  }
  // brows: positive = raised/worried, negative = furrowed
  ctx.strokeStyle = shade(L.hair === '#c8642a' ? '#a04d1c' : L.hair, 1); ctx.lineWidth = 2.6;
  for (const [ex, dir] of [[40, 1], [60, -1]]) {
    ctx.beginPath();
    ctx.moveTo(ex - 6 * dir, 41 - f.brow * 0.3);
    ctx.lineTo(ex + 5 * dir, 41 - f.brow);
    ctx.stroke();
  }
  // mouth
  const my = jaw(68);
  ctx.strokeStyle = '#3a1712'; ctx.fillStyle = '#3a1712'; ctx.lineWidth = 2.4;
  ctx.beginPath();
  if (f.mouth === 'smile') { ctx.arc(50, my - 5, 8, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke(); }
  else if (f.mouth === 'grin') { ctx.arc(50, my - 3, 9, 0, Math.PI); ctx.fill(); ctx.fillStyle = '#f4f1ea'; ctx.fillRect(43, my - 3, 14, 3); }
  else if (f.mouth === 'grimace') {
    const w = 9 + stretch * 8;
    ctx.fillRect(50 - w, my - 3, w * 2, 7); ctx.fillStyle = '#f4f1ea'; ctx.fillRect(50 - w + 1.5, my - 1.5, w * 2 - 3, 4);
    ctx.strokeStyle = '#3a1712'; ctx.lineWidth = 0.8;
    for (let x = 50 - w + 5; x < 50 + w - 2; x += 4) { ctx.beginPath(); ctx.moveTo(x, my - 1.5); ctx.lineTo(x, my + 2.5); ctx.stroke(); }
  } else if (f.mouth === 'o') { ctx.ellipse(50, my, 3.5, 4.5 + stretch * 6, 0, 0, Math.PI * 2); ctx.fill(); }
  else if (f.mouth === 'wavy') { ctx.moveTo(42, my); for (let x = 42; x <= 58; x += 2) ctx.lineTo(x, my + Math.sin(x * 0.9) * 1.6); ctx.stroke(); }
  else { ctx.moveTo(44, my); ctx.lineTo(56, my); ctx.stroke(); }
}
