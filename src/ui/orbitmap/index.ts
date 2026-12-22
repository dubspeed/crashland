// Orbit map (orbit levels): a full-screen 2D view of the planet, the lander, its free (Kepler) orbit,
// the predicted path with air and chute, apoapsis / periapsis and the pad. Plane = the approach plane
// (arc x along the track, height y); the pad sits at the top of the planet.
// This file holds visibility and view state; it must not change the sim. Main entry point: createOrbitMap.
import * as S from '../../sim/index.ts';
import type { OrbitInfo, SimState } from '../sim-types.ts';
import { createMapCard } from './card.ts';
import type { MapView } from './card.ts';
import { drawSide } from './side-view.ts';
import { drawTop } from './top-view.ts';

/** The orbit map on the given canvas: draw(state) each frame, visible / view settable, card = its frame. */
export function createOrbitMap(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!;
  let visible = false, view: MapView = 'side'; // 'side': the orbit seen from the side, 'top': the ground track from above
  const frame = createMapCard(canvas, ctx);

  function draw(s: SimState): void {
    if (!visible) return;
    const o = S.orbitInfo(s) as OrbitInfo | null;
    if (!o) return;
    const dpr = frame.size();
    const W = canvas.width / dpr, H = canvas.height / dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const A = frame.freeArea(dpr);
    frame.drawCard(view);
    if (view === 'top') { drawTop(ctx, s, o, A); return; }
    drawSide(ctx, s, o, A, W);
  }

  return {
    draw,
    get visible() { return visible; },
    get view(): MapView { return view; },
    get card() { return frame.card; },
    set view(v: string) { view = v === 'top' ? 'top' : 'side'; },
    set visible(v: boolean) { visible = v; canvas.hidden = !v; if (!v) ctx.clearRect(0, 0, canvas.width, canvas.height); },
  };
}
