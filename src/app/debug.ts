// Debug overlay (frame rate, draw calls, seed): F3, ?debug, or three taps on the title (phone). Also the
// centre-of-mass marker, which is only offered while the overlay is on.
// Entry points: setupDebug once, debugFrame every frame, setDebug, toggleCom.
import { $ } from './dom.ts';
import { renderer, ship, world } from './scene.ts';
import { app } from './state.ts';
import { KEYS, loadText, saveText } from './storage.ts';

/** overlay switch and the sums since its last refresh (s of real time, frames, sim steps) */
export const dbg = { on: false, frames: 0, acc: 0, worst: 0, steps: 0, at: 0 };

/** show or hide the centre-of-mass marker and the thrust axis, remembered */
export function toggleCom(): void { app.showCom = !app.showCom; ship.helpers.visible = app.showCom; $('c-com').classList.toggle('on', app.showCom); saveText(KEYS.com, app.showCom ? '1' : '0'); }
/** switch the overlay, remembered */
export function setDebug(on: boolean): void { if (!on && app.showCom) toggleCom(); dbg.on = on; $('debug').hidden = !on; document.body.classList.toggle('dbg', on); saveText(KEYS.debug, on ? '1' : ''); }

/** restore the overlay (or ?debug) and listen for the three taps */
export function setupDebug(): void {
  $('c-com').classList.toggle('on', app.showCom);
  if (new URLSearchParams(location.search).has('debug') || loadText(KEYS.debug)) setDebug(true);
  if (!dbg.on && app.showCom) toggleCom(); // (the centre-of-mass marker is only offered in debug mode)
  let taps: number[] = [];
  for (const el of document.querySelectorAll('.brand, #menu h1')) {
    el.addEventListener('pointerdown', () => {
      const now = performance.now(); taps = taps.filter((x) => now - x < 700); taps.push(now);
      if (taps.length >= 3) { taps = []; setDebug(!dbg.on); }
    });
  }
}

/** count this frame (raw = its time in s, steps = sim steps in it) and refresh the text twice a second */
export function debugFrame(raw: number, steps: number): void {
  if (!dbg.on) return;
  const { time } = app;
  dbg.frames++; dbg.acc += raw; dbg.worst = Math.max(dbg.worst, raw); dbg.steps += steps;
  if (time - dbg.at < 0.5 && time >= dbg.at) return;
  const info = renderer.info.render, n = Math.max(1, dbg.frames);
  $('debug').textContent =
    `${(n / dbg.acc).toFixed(0)} fps  ${(dbg.acc / n * 1000).toFixed(1)} ms (max ${(dbg.worst * 1000).toFixed(0)})\n` +
    `${info.calls} calls  ${(info.triangles / 1000).toFixed(1)}k tris  ${world.stats().tiles} tiles\n` +
    `px ${renderer.getPixelRatio().toFixed(2)}  ${(dbg.steps / n).toFixed(1)} steps/frame  x${app.timeScale}\n` +
    `${app.planet.id}  seed ${app.rec?.seed ?? '-'}  t ${app.s.t.toFixed(1)}`;
  dbg.frames = 0; dbg.acc = 0; dbg.worst = 0; dbg.steps = 0; dbg.at = time;
}
