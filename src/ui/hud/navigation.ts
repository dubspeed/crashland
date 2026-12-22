// Navigation lines: wind (direction and gusts) and where the pad and the predicted cross are.
// Arrows are relative to the camera (yaw). Main entry point: updateNavigation.
import { byId } from '../dom.ts';
import { fmt } from '../format.ts';
import type { SimState } from '../sim-types.ts';

/** Arrow glyph for a world direction (x, z) as seen on screen (up = away from the camera). */
function screenArrow(dx: number, dz: number, yaw: number): string {
  const right = dx * Math.cos(yaw) - dz * Math.sin(yaw), fwd = -dx * Math.sin(yaw) - dz * Math.cos(yaw);
  const i = Math.round(Math.atan2(right, fwd) / (Math.PI / 4));
  return ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'][(i + 8) % 8];
}

/** Wind and pad lines; alt in m, yaw = camera heading in rad. */
export function updateNavigation(s: SimState, alt: number, yaw: number): void {
  const p = s.planet;
  // navigation: wind and where the pad is
  const vw = byId('v-wind');
  if (p.rho > 0 && s.wind.speed) {
    const w = s.windNow, gust = Math.abs(w) > s.wind.speed * (0.35 + 0.65 * Math.min(1, Math.max(0, alt) / 300)) * 1.25;
    vw.innerHTML = `Wind <b>${screenArrow(s.windX, s.windZ, yaw)} ${fmt(Math.abs(w), 0)} m/s</b>${gust ? ' <em>Böe</em>' : ''}`;
    vw.hidden = false;
  } else vw.hidden = true;
  const padDist = Math.hypot(s.x, s.z);
  const vp = byId('v-pad');
  vp.innerHTML = padDist < 10 ? 'Landeplatz <b>unter dir</b>' : `Landeplatz <b>${screenArrow(-s.x, -s.z, yaw)} ${fmt(padDist, 0)} m</b>`;
  vp.className = padDist < 10 ? 'ok' : padDist > 70 ? 'warn' : '';
  if (s.pred && s.status === 'flying' && padDist >= 10) {
    const miss = Math.hypot(s.pred.x, s.pred.z);
    vp.innerHTML += ` <span class="aim">· Kreuz ${miss < 4 ? 'auf dem Pad' : `${fmt(miss, 0)} m daneben`}</span>`;
  }
}
