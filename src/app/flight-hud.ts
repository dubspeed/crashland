// The HUD parts the app places itself while a flight is on screen: RCS button, meeting plan chips, ground track and
// its "how far beside the base" chip, map switch position. Then the HUD panels and the navball (src/ui).
// Entry point: updateFlightHud(), every frame outside the menu.
import * as S from '../sim/index.ts';
import { $, placeAboveToggles } from './dom.ts';
import { hud, navball } from './instruments.ts';
import { orbitMap } from './map.ts';
import { updatePlanChips } from './meeting-plans.ts';
import { setRcs } from './rcs-mode.ts';
import { world } from './scene.ts';
import { app, cam, input } from './state.ts';

/** the ground track (orbit levels, up in orbit): redrawn 4× a second, so a sideways burn swings it live */
function updateTrack(): void {
  const { s } = app;
  if (app.planet.orbit && s.status === 'flying' && S.altitude(s) > 250) {
    if (app.time - (app.trackAt ?? -1) > 0.25) { app.trackAt = app.time; world.setTrack(S.groundTrack(s)?.pts ?? null); }
  } else if (app.trackAt !== null) { app.trackAt = null; world.setTrack(null); }
}
/** the track-miss readout: always (an instrument, also without hints) while the track misses the base */
function updateTrackChip(): void {
  const { s } = app;
  const tm = app.planet.orbit ? S.trackMiss(s) : null, gt = tm && Math.abs(tm.miss) >= 40 && tm.ahead * s.planet.R! > 2500 ? S.groundTrack(s, 4) : null;
  $('track-chip').hidden = !gt || !$('plan-chips').hidden || !$('sas-toast').hidden || !$('sas-pick').hidden || orbitMap.visible; // (the map shows the miss itself)
  // the view switch sits in the map card's top right corner
  if (orbitMap.visible && orbitMap.card) { const c = orbitMap.card, mv = $('map-view'); mv.style.left = `${Math.round(c.right - mv.offsetWidth - 8)}px`; mv.style.top = `${Math.round(c.top + 6)}px`; }
  if (!gt) return;
  placeAboveToggles($('track-chip'));
  $('track-chip').innerHTML = `↔ Basis <b>${(Math.abs(tm!.miss) / 1000).toLocaleString('de-DE', { maximumFractionDigits: 2, minimumFractionDigits: 2 })} km</b> neben der Bahn · <span class="${gt.side > 0 ? 'nrm' : 'anrm'}">${gt.side > 0 ? '▲' : '▼'}-Seite</span>`;
}

/** refresh everything shown over the scene during a flight and after it */
export function updateFlightHud(): void {
  const { s } = app;
  const canDock = !!(app.planet.orbit && s.target?.dock && !s.target.docked && s.status === 'flying');
  $('c-dock').hidden = !canDock; if (!canDock && app.rcsMode) setRcs(false);
  s.uiRcs = app.rcsMode;
  updatePlanChips();
  // tablet / desktop: a long HUD message (wrapped) pushes the altitude readout down instead of covering it
  const al = $('alert'), ro = $('readout');
  const ab = !al.hidden ? al.getBoundingClientRect() : null;
  ro.style.top = ab && innerWidth > 720 && ab.top < 200 && ab.bottom > 0 ? `${Math.round(ab.bottom + 8)}px` : '';
  updateTrack();
  updateTrackChip();
  hud.update(s, input, cam.yaw); navball.draw(s, cam.yaw);
}
