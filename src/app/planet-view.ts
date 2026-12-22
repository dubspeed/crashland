// Which planet and landing site the scene shows, and the lander parked on the pad as a backdrop for the menu and
// the builder. Entry points: usePlanet, showSite, parkShip. Flights set their own site (flight-start.ts).
import * as S from '../sim/index.ts';
import { camera, fog, ship, world } from './scene.ts';
import { app } from './state.ts';
import type { Planet } from './sim-types.ts';

let ready = false; // the world has been built once
let fogFar = 1400; // m
/** the planet's own fog distance in m (the camera views move the fog further out) */
export const fogBase = () => fogFar;

/** the scene shows planet p (flights, and the mission builder's backdrop) */
export function usePlanet(p: Planet): void {
  if (p === app.planet && ready) return;
  app.planet = p;
  const sr = S.surfaceR(p); // every planet is drawn as a sphere now; only orbit levels fly on a curved planet
  S.setupTerrain(p); // before the ground is built from the terrain
  world.setPlanet(p); ready = true; fogFar = fog().far;
  camera.far = sr ? 45000 : 6000; camera.updateProjectionMatrix();
}
/** the first planet at load (terrain and camera are still on their defaults, which fit it) */
export function showFirstPlanet(): void {
  world.setPlanet(app.planet); ready = true; fogFar = fog().far;
}
/** backdrop: a landing site (id of S.SITES) without side pads */
export function showSite(site: string): void {
  S.setSite(site); S.setPads(null); world.setSite(S.SITE_IDS.indexOf(site));
}

/** ship parked on the pad as a backdrop (menu and builder) */
export function parkShip(): void {
  const s = app.s = S.createState(app.planet, { build: app.editMission ? app.missionBuild! : app.build });
  ship.reset(s.spec); ship.helpers.visible = app.showCom; s.x = 0; s.z = 0; s.y = 0; s.vy = 0; s.vx = 0; s.vz = 0; s.a = 0; s.b = 0; s.status = 'parked';
  ship.update(s, app.time);
}
