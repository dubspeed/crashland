// Wires the fullscreen 3D editor (src/ui/builder.ts) to the landers it edits: the free one, or the one of the open
// mission briefing (app.editMission). Every change is saved at once. Entry points: builder, setupBuildButton.
// What the briefings show around it is in mission-builder.ts and approach.ts.
import * as S from '../sim/index.ts';
import { createBuilder } from '../ui/builder.ts';
import { buildSummary, fuelLevelK, missionBuildFor } from './builds.ts';
import { $ } from './dom.ts';
import { nav } from './menu/nav.ts';
import { parkShip } from './planet-view.ts';
import { camera, renderer, ship } from './scene.ts';
import { app, cam } from './state.ts';
import { KEYS, saveJson, saveMissionBuild } from './storage.ts';
import type { Build } from './sim-types.ts';
import type { SlotId } from './types.ts';

/** choose option id for a slot */
function setBuild(slot: SlotId, id: string): void {
  if (app.editMission) {
    app.editMission.open?.delete(slot);
    app.missionBuild![slot] = id;
    saveMissionBuild(app.editMission.type, app.missionBuild!);
    parkShip();
    return;
  }
  app.approachOpen.delete(slot);
  app.build[slot] = id;
  saveJson(KEYS.build, app.build);
  if (app.mode === 'menu') parkShip();
  updateBuildBtn();
}
/** the start menu's builder button says whether the lander is the standard one */
export const updateBuildBtn = () => { $('build-btn').innerHTML = `Lander bauen<small>${buildSummary() === 'Standard' ? 'Standard' : 'Eigener Lander'}</small>`; };

/** the empty slots of the open briefing; null in the free builder, which has none */
const openSlots = (): Set<string> | null => app.editMission?.open ?? (app.approachP ? app.approachOpen : null);
/** back to the standard lander */
function resetBuild(): void {
  if (app.editMission) {
    const b = app.missionBuild = missionBuildFor(app.editMission.type, true);
    app.editMission.open?.clear(); setBuild('engine', b.engine);
  } else { app.build = { ...S.DEFAULT_BUILD } as Build; app.approachOpen.clear(); setBuild('engine', 'std'); }
}

/** fullscreen 3D editor (src/ui/builder.ts); the start menu steps aside while it is open */
export const builder = createBuilder({
  S, ship, camera, canvas: renderer.domElement,
  getBuild: () => (app.editMission ? app.missionBuild : app.build),
  setBuild,
  openSlot: (slot: string) => { const o = openSlots(); if (o) { o.add(slot); parkShip(); return true; } return false; },
  clearBuild: () => { const o = openSlots(); if (o) { for (const sl of S.BUILD_SLOTS) if (sl.id !== 'capsule') o.add(sl.id); parkShip(); } },
  resetBuild,
  getFuelK: () => fuelLevelK() * (app.editMission?.fuel ?? 1),
  onClose: (starting: boolean) => { app.editMission = null; app.approachP = null; if (!starting) nav.showMenu(); },
});

/** open the editor; ctx = what a briefing adds (title, planets, empty slots, prices, Start), see src/ui/builder.ts */
// TODO(types): the context's type comes from src/ui/builder.ts once that is typed (until then open() takes only null)
export const openBuilder = (ctx: object) => builder.open(ctx as never);

/** free building: only the planets of the chosen start mode in the figures */
export function setupBuildButton(): void {
  $('build-btn').addEventListener('click', () => { $('menu').hidden = true; cam.pitch = 0; openBuilder({ planets: app.startMode === '0' ? S.PLANETS : S.ORBIT_PLANETS }); });
}
