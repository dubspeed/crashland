// The orbit map's frame: canvas sizing (device pixels), the free screen area between the HUD panels and
// the card background. Draws no orbit content. Main entry point: createMapCard.

/** A screen rectangle in CSS px. */
export interface Area { left: number; right: number; top: number; bottom: number }
/** 'side': the orbit seen from the side, 'top': the ground track from above. */
export type MapView = 'side' | 'top';

/** Card and canvas sizing for one map canvas. */
export function createMapCard(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
  function size(): number {
    const dpr = Math.min(2, devicePixelRatio || 1);
    const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    return dpr;
  }

  /** the map card: the screen area left free by the panels around it (measured, so it fits any layout:
   *  phone, tablet portrait / landscape, desktop) */
  let card: Area | null = null;
  function freeArea(dpr: number): Area {
    const W = canvas.width / dpr, H = canvas.height / dpr, phone = W < 560;
    const box = (id: string): DOMRect | null => { const e = document.getElementById(id); if (!e || e.hidden) return null; const b = e.getBoundingClientRect(); return b.width > 4 && b.height > 4 ? b : null; };
    let left = 10, right = W - 10, top = phone ? 150 : 70;
    if (phone) { const rd = box('radar'); if (rd) top = Math.max(top, rd.bottom + 6); } // below the compass
    if (!phone) {
      const lc = box('leftcol'); if (lc && lc.right < W * 0.45) left = lc.right + 12;
      for (const id of ['burn', 'side']) { const b = box(id); if (b && b.left > W * 0.55 && b.top < H * 0.5) right = Math.min(right, b.left - 12); }
      const ro = box('readout'); if (ro && ro.left < right && ro.right > left) top = Math.max(top, ro.bottom + 10);
    }
    const ctrl = document.getElementById('controls')?.getBoundingClientRect();
    let bottom = ctrl && ctrl.top > top + 160 ? ctrl.top - 10 : H - 10;
    const pc = box('plan-chips'); if (pc && pc.top > top + 160) bottom = Math.min(bottom, pc.top - 8); // room for the plan chips
    card = { left, right, top, bottom };
    // the content inside the card: a row at the top for the view switch
    return { left: left + 8, right: right - 8, top: top + 46, bottom: bottom - 6 };
  }
  /** the card's frame (both views) */
  function drawCard(view: MapView): void {
    if (!card) return;
    const { left, right, top, bottom } = card, r = 12;
    ctx.fillStyle = 'rgba(9,13,22,0.72)'; ctx.strokeStyle = 'rgba(160,200,255,0.16)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(left, top, right - left, bottom - top, r) : ctx.rect(left, top, right - left, bottom - top);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(215,244,255,0.55)'; ctx.font = '700 10px "Chakra Petch", sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(view === 'top' ? 'DRAUFSICHT · BODENSPUR' : 'BAHN', left + 12, top + 24);
  }

  return { size, freeArea, drawCard, get card() { return card; } };
}
