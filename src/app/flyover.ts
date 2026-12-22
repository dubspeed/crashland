// The briefing at the start of base and rescue missions: a text card over a camera flight around the base and the
// lander, until the start button (or Enter / Space). The flight waits meanwhile (cam.fly, see loop.ts).
// Entry points: openBriefing at the start of a flight, setupFlyover once, flyoverCamera every frame.
import * as THREE from 'three';
import * as S from '../sim/index.ts';
import * as RS from '../game/rescue.ts';
import { $, closest } from './dom.ts';
import { cargoOf, ringOf, shortName } from './lookups.ts';
import { camera, world } from './scene.ts';
import { app, cam } from './state.ts';
import { loadBase } from './storage.ts';
import type { Settings } from './sim-types.ts';
import type { Mission, Rescue } from './types.ts';

const FLY_T = 7; // s per shot of the briefing (base, then lander)
const GO = '<button id="fly-go" class="fly-go">Start <kbd>⏎</kbd></button>';
/** how far the orbit passes beside the base, German UI; miss in m */
const missKm = (miss: number) => (Math.abs(miss) / 1000).toLocaleString('de-DE', { maximumFractionDigits: 1 });

function missionText(mission: Mission, set: Settings): string {
  const c = cargoOf(mission.type), n = loadBase(app.planet.id).modules.length;
  return `<b>Basis ${shortName(app.planet)}</b><span>${n ? `${n} Modul${n > 1 ? 'e' : ''} · ` : ''}Ziel: ${c.name}${mission.contract ? ` · neben ${cargoOf(mission.contract.near).name}` : mission.ring && mission.ring !== 'center' ? ` · ${ringOf(mission.ring)!.name}` : ''}</span><span>↔ Bahn ${missKm(set.orbit!.miss!)} km neben der Basis – erst Seite (S), dann Bremsen</span>${GO}`;
}
function rescueText(rescue: Rescue): string {
  const sc = rescue.sc, lv = RS.LEVELS[sc.level];
  return `<b>🆘 ${sc.title}</b><span class="story">${sc.story}</span><span>${sc.L.icon} ${sc.L.name} · ${sc.L.note} · ${lv.name}</span>${(sc.orbitSet as S.OrbitOverride).miss ? `<span>↔ Bahn ${missKm((sc.orbitSet as S.OrbitOverride).miss!)} km neben der Basis – erst Seite (S)</span>` : ''}${GO}`;
}

/** start of a flight: open the briefing for a base or rescue mission (none on free flights); set = the flight's settings */
export function openBriefing(set: Settings): void {
  const { mission, rescue } = app;
  // base mission: a short fly-over of the base and the new target before the flight (its start button or Enter / Space ends it)
  cam.fly = mission || rescue ? 0 : null; cam.flyGo = false; // the briefing waits for its start button
  $('flyover').classList.remove('rescue');
  if (mission) $('flyover').innerHTML = missionText(mission, set);
  if (rescue) {
    $('flyover').classList.add('rescue');
    $('flyover').innerHTML = rescueText(rescue);
  }
}

// the briefing ends only with its start button (or Enter / Space); other taps and keys do not skip it
/** the briefing's start button and keys */
export function setupFlyover(): void {
  for (const ev of ['pointerdown', 'click']) $('flyover').addEventListener(ev, (e) => { if (closest(e, '#fly-go')) { e.preventDefault(); e.stopPropagation(); cam.flyGo = true; } });
  addEventListener('keydown', (e) => { if (cam.fly !== null && cam.fly !== undefined && cam.fly > 0.3 && (e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Space')) cam.flyGo = true; }, true);
}

const _bq = new THREE.Quaternion(), _bv = new THREE.Vector3();
/** while the briefing runs: move the camera around base and lander and set lookAt; ends it after its start button.
 *  dt in s */
export function flyoverCamera(dt: number, lookAt: THREE.Vector3): void {
  if (cam.fly === null || cam.fly === undefined || app.mode !== 'flight') return;
  const { s } = app;
  // briefing: the camera circles the base, then the lander up in its orbit, and again, until Start
  cam.fly += dt;
  const done = !!cam.flyGo;
  $('flyover').hidden = done; document.body.classList.toggle('flyover', !done);
  if (done) cam.fly = null;
  else {
    const ph = cam.fly % (2 * FLY_T), onShip = ph >= FLY_T, u = onShip ? ph - FLY_T : ph;
    if (onShip) world.toRender(s.x, s.y + 2.5, s.z, _bv, _bq); else world.toRender(0, S.terrainHeight(0, 0), 0, _bv, _bq);
    const ang = 0.7 + u * 0.32 + (onShip ? 2 : 0), r = onShip ? 24 - u : 62 - u * 3;
    const off = new THREE.Vector3(Math.cos(ang) * r, onShip ? 4 + u * 0.5 : 30 + u * 2, Math.sin(ang) * r).applyQuaternion(_bq);
    camera.position.copy(_bv).add(off);
    camera.up.set(0, 1, 0).applyQuaternion(_bq);
    lookAt.copy(_bv);
  }
}
