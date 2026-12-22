// Time warp (2×, 3×, 10×): the player decides any speed at any time; only thrust drops it back to 1×. The loop
// turns app.warp into more fixed sim steps per frame. Entry points: setWarp, stepWarp, checkWarp.
import { setLabel } from '../ui/hud.ts';
import { $ } from './dom.ts';
import { app, inBriefing, input, keys } from './state.ts';

const WARPS = [1, 2, 3, 10];

// the player decides: any speed, any time; only thrust drops it back to 1× (a burn at 10× can't be steered)
/** a reason to leave the time warp, or null */
function warpStop(): string | null {
  if (input.thrust || keys.has('Space')) return 'Schub';
  return null;
}
/** set the warp factor; why = reason shown in the HUD (German UI) */
export function setWarp(k: number, why = ''): void {
  app.warp = k;
  const b = $('c-warp'), { s } = app;
  setLabel(b, `${k}×`, '.', `Zeitraffer ${k}× (antippen: schneller)`, '');
  b.classList.toggle('on', k > 1);
  if (why && s) s.uiMsg = { text: `ZEITRAFFER ${k > 1 ? `${k}×` : 'AUS'}: ${why.toUpperCase()}`, until: s.t + 2 }; // shown by the HUD (not part of the flight model)
}
/** the fastest warp up to k that nothing objects to */
function safeWarp(k: number): number { let w = k; while (w > 1 && warpStop()) w = WARPS[WARPS.indexOf(w) - 1]; return w; }
/** next warp step (dir +1 / -1); refused (stays 1×, with the reason) when something needs the pilot */
export function stepWarp(dir: number): void {
  if (app.mode !== 'flight' || app.s.status !== 'flying' || inBriefing()) return;
  const i = WARPS.indexOf(app.warp) + dir, k = dir > 0 ? WARPS[i % WARPS.length] : WARPS[Math.max(0, i)];
  const ok = safeWarp(k);
  setWarp(ok, ok < k ? warpStop()! : '');
}
/** every frame: drop back when something needs the pilot */
export function checkWarp(): void {
  if (app.warp > 1 && app.s.status === 'flying') { const why = warpStop(); if (why) setWarp(safeWarp(app.warp), why); }
}
