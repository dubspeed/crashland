// The orbit map card (orbit levels): K or the button opens it, two views (side: the orbit, top: the ground track
// around the base). Drawing is in ui/orbitmap.ts. Entry points: setupMap once, toggleMap, orbitMap.
import { setLabel } from '../ui/hud.ts';
import { createOrbitMap } from '../ui/orbitmap.ts';
import { $, tap } from './dom.ts';
import { app } from './state.ts';
import { KEYS, loadText, saveText } from './storage.ts';

/** the map itself; draw(s) every frame while flying */
export const orbitMap = createOrbitMap($('orbitmap'));

/** open or close the map (force: true / false); always closed on approach levels */
export function toggleMap(force?: boolean): void {
  if (!app.planet.orbit) { orbitMap.visible = false; return; }
  orbitMap.visible = force ?? !orbitMap.visible;
  $('c-map').classList.toggle('on', orbitMap.visible);
  $('map-view').hidden = !orbitMap.visible;
  document.body.classList.toggle('mapopen', orbitMap.visible);
}
const viewButtons = () => $('map-view').querySelectorAll('button');
// map view: side (the orbit) or top (the ground track around the base); remembered
function setMapView(v: string): void {
  orbitMap.view = v;
  for (const b of viewButtons()) b.classList.toggle('on', b.dataset.v === orbitMap.view);
  saveText(KEYS.mapView, orbitMap.view);
}

/** the map button and the view switch */
export function setupMap(): void {
  tap($('c-map'), () => toggleMap());
  orbitMap.view = loadText(KEYS.mapView) ?? 'side';
  setMapView(orbitMap.view);
  for (const b of viewButtons()) tap(b, () => setMapView(b.dataset.v!));
  setLabel($('c-map'), 'Karte', 'K', 'Bahnkarte', '');
}
