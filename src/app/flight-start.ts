// Starting a flight: which mission, seed, lander and settings it has, then the scene, record and HUD for it.
// Entry point: start(planet, request). Everything that decides the flight goes into the settings and the build, so
// the recorded round replays exactly. The end of a flight is flight-end.ts.
import * as S from '../sim/index.ts';
import * as E from '../game/economy.ts';
import * as B from '../game/base.ts';
import * as RS from '../game/rescue.ts';
import { showBase } from './base-view.ts';
import { fuelLevelK, missionBuildFor } from './builds.ts';
import { career } from './career.ts';
import { $ } from './dom.ts';
import { openBriefing } from './flyover.ts';
import { hud } from './instruments.ts';
import { baseSite, bonusOf, cargoOf, economyOf, slotPos } from './lookups.ts';
import { toggleMap } from './map.ts';
import { showOrbitObject } from './orbit-objects.ts';
import { usePlanet } from './planet-view.ts';
import { setRcs } from './rcs-mode.ts';
import { beginRecord } from './recording.ts';
import { debris, ship, world } from './scene.ts';
import { app, cam } from './state.ts';
import { loadBase, loadCareer, rescueN, saveCareer } from './storage.ts';
import { setWarp } from './warp.ts';
import type { Build, Planet, Settings } from './sim-types.ts';
import type { Base, Mission, MissionRequest, Rescue } from './types.ts';

/** the lander and the settings of one flight */
interface FlightPlan { build: Build; settings: Settings }

/** the base mission for a request: cargo, place and target; null if it cannot be flown (already built, no place) */
function missionFor(p: Planet, ms: MissionRequest): Mission | null {
  if (ms.contract) {
    // supply contract: the drop point next to a module (nothing stays there)
    return { planetId: p.id, type: ms.type, contract: ms.contract, slot: null, target: [ms.contract.x, ms.contract.z] };
  }
  const base = loadBase(p.id), slot: number | null = B.freeSlot(base, ms.type === 'beacon' ? 'center' : ms.ring ?? 'near') ?? B.freeSlot(base, 'far');
  return !base.modules.some((m) => m.type === ms.type) && slot !== null ? { planetId: p.id, type: ms.type, ring: ms.ring, slot, target: slotPos(slot) } : null;
}
/** rescue: the planet's current scenario; it lands next to the base (a free far slot), or on the empty pad */
function rescueFor(p: Planet): Rescue {
  const base = loadBase(p.id), slot: number | null = B.freeSlot(base, 'far') ?? B.freeSlot(base, 'near');
  return { sc: RS.scenario(p, rescueN(p.id)), planetId: p.id, target: base.modules.length ? (slot !== null ? slotPos(slot) : [44, 0]) : [0, 0] };
}
/** the base's modules as obstacles, in m from the flight's target */
const obstaclesOf = (base: Base, target: [number, number]) => base.modules.map((m) => ({ x: +(m.x - target[0]).toFixed(2), z: +(m.z - target[1]).toFixed(2), r: cargoOf(m.type).r, name: cargoOf(m.type).name }));

/** cargo flight: the payload replaces the capsule; the crew mission flies the habitat capsule. Pays for it. */
function planMission(p: Planet, mission: Mission, seed: number): FlightPlan {
  const base = loadBase(p.id), bon = bonusOf(base);
  const flightBuild = missionBuildFor(mission.type); // the lander set up in the mission briefing
  const obstacles = obstaclesOf(base, mission.target);
  // the orbit runs past the base: a sideways burn (Seite) first
  const settings = { ...app.settings, orbit: S.missOrbit(p, seed % 2 ? 1 : -1, 14), base: { fuel: bon.fuel, solar: bon.solar, score: bon.score, obstacles } };
  // career: the lander and its fuel are paid at the start
  if (career()) {
    const econ = economyOf(base), cost = E.flightCost(flightBuild, p, fuelLevelK() * bon.fuel, econ.fuelPrice);
    const cc = loadCareer(); cc.money -= cost.total; saveCareer(cc);
    Object.assign(mission, { career: true, cost, econ });
  }
  showBase(base, mission.target);
  return { build: flightBuild, settings };
}
/** someone else's lander, someone else's orbit: no base bonus, the base modules are obstacles */
function planRescue(p: Planet, rescue: Rescue): FlightPlan {
  const base = loadBase(p.id), sc = rescue.sc;
  const obstacles = obstaclesOf(base, rescue.target);
  showBase(base, rescue.target);
  return { build: sc.build, settings: { ...app.settings, orbit: sc.orbitSet, fuelMult: sc.fuelK, base: { obstacles }, ...(sc.target ? { target: sc.target } : {}) } };
}

/** start a flight on planet p; ms = the base mission from the menu (missing: "again" or a free flight) */
export function start(p: Planet, ms?: MissionRequest): void {
  const { mission: last, startMode } = app;
  // base mission: from the menu (ms) or "next mission" from the result (mission set, same planet)
  if (!ms && last && last.planetId === p.id && startMode === 'base') ms = { type: last.type, ring: last.ring, contract: last.contract }; // again
  const mission = app.mission = ms ? missionFor(p, ms) : null;
  const rescue = app.rescue = !ms && startMode === 'rescue' && p.orbit ? rescueFor(p) : null;
  usePlanet(p);
  debris.clear(); ship.reset();
  // a round is fully determined by its seed and the recorded inputs (replays, see tests/replay.mjs)
  const seed = (app.forceSeed ?? Math.floor(Math.random() * 2 ** 31)) >>> 0;
  app.forceSeed = null;
  let plan: FlightPlan = { build: app.build, settings: app.settings };
  if (mission) plan = planMission(p, mission, seed);
  else if (rescue) plan = planRescue(p, rescue);
  else showBase(null);
  // landing site: a base keeps its own, free flights get one from the seed (it is in the settings, so replays have it)
  const { siteSel } = app.settings;
  const pickSite = !p.orbit && siteSel && siteSel !== 'rand' ? siteSel : null; // (approach: chosen in the briefing)
  const site = mission || rescue ? baseSite(p.id) : pickSite ?? S.SITE_IDS[seed % S.SITE_IDS.length];
  // approach: side pads, sideways start (layout 2; old replays without it keep the old start)
  const settings: Settings = { ...plan.settings, site, ...(!p.orbit && !mission && !rescue ? { layout: 2 } : {}) };
  const s = app.s = S.newRound(app.planet, app.windLevel, seed, settings, plan.build);
  world.setSite(S.SITE_IDS.indexOf(site), s.pads ? s.obstacles : []);
  ship.reset(s.spec);
  showOrbitObject();
  beginRecord({ planet: app.planet.id, wind: app.windLevel, seed, settings: { ...settings }, build: { ...plan.build } });
  hud.reset();
  cam.tgtD = 0; cam.intro = 0; cam.tgt = null; cam.pitch = 0;
  app.mode = 'flight';
  setWarp(1); setRcs(false); $('sas-pick').hidden = true;
  openBriefing(settings);
  $('c-map').hidden = !p.orbit; toggleMap(false);
  $('menu').hidden = true; $('result').hidden = true; $('result-open').hidden = true; $('hud').hidden = false;
  ship.helpers.visible = app.showCom;
}
