// Draws one crew portrait: helmet, hair, head, sweat, tunnel vision and visor (100×100 drawing units).
// Only draws; which mood to show is decided elsewhere. Main entry point: drawFace.
import type { CrewMember } from '../sim-types.ts';
import { mix, poly, ring } from './draw-util.ts';
import { face } from './expression.ts';
import type { Mood } from './expression.ts';
import { drawFeatures } from './features.ts';
import { HEAD, LOOK } from './looks.ts';

/** What the portrait shows: g in g, stress 0..1, t in s, shake in drawing units, look = eye offset. */
export interface FaceState { mood: Mood; g: number; stress: number; out: boolean; t: number; shake: number; look: number }

/** Draw the portrait onto a square canvas of px device pixels. */
export function drawFace(ctx: CanvasRenderingContext2D, px: number, who: CrewMember, st: FaceState): void {
  const L = LOOK[who.id];
  ctx.setTransform(px / 100, 0, 0, px / 100, 0, 0);
  ctx.clearRect(0, 0, 100, 100);
  // helmet interior
  ctx.beginPath(); ctx.arc(50, 50, 47, 0, Math.PI * 2); ctx.fillStyle = '#0b1018'; ctx.fill();

  if (st.mood === 'nosignal') {
    for (let i = 0; i < 140; i++) {
      const v = Math.floor(Math.random() * 160);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(10 + Math.random() * 80, 10 + Math.random() * 80, 4, 2);
    }
    ctx.fillStyle = '#ff5d52'; ctx.font = '700 11px monospace'; ctx.textAlign = 'center';
    ctx.fillText('KEIN', 50, 48); ctx.fillText('SIGNAL', 50, 61);
    ring(ctx, L);
    return;
  }

  const f = face(st.mood);
  ctx.save();
  ctx.beginPath(); ctx.arc(50, 50, 45, 0, Math.PI * 2); ctx.clip();
  // engine vibration + zero-g bob
  const jx = (Math.random() - 0.5) * st.shake, jy = (Math.random() - 0.5) * st.shake;
  const bob = st.mood === 'float' ? Math.sin(st.t * 2 + who.limit * 7) * 2 : 0;
  ctx.translate(jx, jy + bob);
  if (f.tilt) { ctx.translate(50, 70); ctx.rotate(f.tilt); ctx.translate(-50, -70); }

  // g-load pulls the face down; zero-g puffs it up
  const g = st.g;
  const stretch = Math.max(-0.06, Math.min(0.32, (g - 1) * 0.12));
  const puff = g < 0.3 ? 1.06 : 1;
  const head: [number, number][] = HEAD.map(([x, y]) => [50 + (x - 50) * puff, y > 50 ? y + (y - 50) * stretch : y - (50 - y) * stretch * 0.25]);
  const jaw = (y: number) => (y > 50 ? y + (y - 50) * stretch : y);

  // hair behind the head (puff floats in zero-g)
  if (L.hairStyle === 'puff') {
    const lift = g < 0.3 ? 5 + Math.sin(st.t * 3) * 1.5 : -Math.min(4, stretch * 12);
    ctx.fillStyle = L.hair;
    for (const [x, y, r] of [[50, 20, 17], [33, 28, 12], [67, 28, 12], [42, 16, 10], [58, 16, 10]]) {
      ctx.beginPath(); ctx.arc(x, y - lift, r, 0, Math.PI * 2); ctx.fill();
    }
  }
  // head: two-tone low-poly facets, paler with stress (blood leaves the head)
  const pale = Math.min(1, st.stress * 0.8 + (st.out ? 0.3 : 0));
  const skin = mix(L.skin, '#a7a9ad', pale * 0.55);
  poly(ctx, head, skin);
  const right = head.filter(([x]) => x >= 50);
  poly(ctx, [[50, head[0][1]], ...right, [50, head[6][1]]], 'rgba(0,0,0,0.13)');
  poly(ctx, [[50, 50], head[9], head[10]], 'rgba(255,255,255,0.08)');
  if (L.hairStyle === 'short' || L.hairStyle === 'beard') {
    const up = g < 0.3 ? 3 : 0;
    poly(ctx, [[25, 40], [30, 26 - up], [42, 18 - up], [50, 16 - up * 1.5], [60, 18 - up], [70, 26 - up], [75, 40], [68, 31], [56, 28], [44, 28], [32, 31]], L.hair);
  }
  if (L.hairStyle === 'beard') {
    poly(ctx, [[27, 58], [33, jaw(72)], [42, jaw(81)], [50, jaw(84)], [58, jaw(81)], [67, jaw(72)], [73, 58], [66, jaw(66)], [58, jaw(73)], [42, jaw(73)], [34, jaw(66)]], L.hair);
  }

  drawFeatures(ctx, L, f, st, stretch, jaw);
  // sweat
  if (f.sweat || st.stress > 0.25) {
    ctx.fillStyle = '#9fd8ff';
    const sy = 36 + ((st.t * 14) % 16);
    ctx.beginPath(); ctx.moveTo(74, sy - 5); ctx.quadraticCurveTo(79, sy + 2, 74, sy + 3); ctx.quadraticCurveTo(69, sy + 2, 74, sy - 5); ctx.fill();
  }
  ctx.restore();

  // tunnel vision per person
  if (st.stress > 0.05) {
    const grd = ctx.createRadialGradient(50, 50, 12, 50, 50, 48);
    grd.addColorStop(0, 'rgba(0,0,0,0)');
    grd.addColorStop(1, `rgba(0,0,0,${Math.min(0.92, st.stress * 0.95)})`);
    ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(50, 50, 46, 0, Math.PI * 2); ctx.fill();
  }
  // visor reflection
  ctx.beginPath(); ctx.moveTo(22, 30); ctx.quadraticCurveTo(30, 14, 50, 9); ctx.lineTo(48, 15); ctx.quadraticCurveTo(33, 20, 27, 33); ctx.closePath();
  ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fill();
  ring(ctx, L);
}
