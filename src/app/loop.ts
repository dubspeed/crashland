// The frame loop: input, fixed simulation steps, then lander, effects, HUD, world, camera and drawing, in this
// order. Entry point: startLoop(). Each part lives in its own file; only the order and the sim stepping are here.
// The sim always runs in steps of S.STEP, however long a frame takes, so a flight replays exactly.
import * as THREE from 'three';
import * as S from '../sim/index.ts';
import { placeBase } from './base-view.ts';
import { focus, placeCamera, updateNearPlane } from './camera.ts';
import { debugFrame } from './debug.ts';
import { finish } from './flight-end.ts';
import { updateFlightHud } from './flight-hud.ts';
import { readInput } from './input/read-input.ts';
import { builder } from './lander-builder.ts';
import { orbitMap } from './map.ts';
import { updateMarkers } from './markers.ts';
import { placeOrbitObject } from './orbit-objects.ts';
import { doAct, recordStep } from './recording.ts';
import { showResult } from './result.ts';
import { camera, debris, governResolution, reentry, renderer, scene, ship, world } from './scene.ts';
import { placePredMark, placeShipMark } from './screen-marks.ts';
import { app, cam, inBriefing, input } from './state.ts';
import { checkWarp } from './warp.ts';

const { STEP } = S;
let acc = 0; // s of sim time not yet simulated

/** what happened in the sim since the last frame: parts flying off, HUD messages */
function handleEvents(): void {
  const { s } = app;
  for (const ev of s.events.splice(0)) {
    if (ev.type === 'lost') {
      const pos = ship.blowOff(ev.id!, s);
      if (pos) { debris.burst(pos); cam.shake = Math.max(cam.shake, 0.35); }
    }
    if (ev.type === 'docked') s.uiMsg = { text: `MODUL ANGEDOCKT · +${s.docked!.mass} KG · ZURÜCK AUF BREMSEN`, until: s.t + 4 };
    if (ev.type === 'sideDone') s.uiMsg = { text: 'BAHN ÜBER DER BASIS · LAGEREGLER: BREMSEN', until: s.t + 3 };
    if (ev.type === 'drop') { ship.drop(ev.id!, s); cam.shake = Math.max(cam.shake, 0.12); } // pyro bolts: a short jolt
  }
}

/** one frame of flight; raw = real frame time, dt = the same capped (s). Returns the number of sim steps. */
function stepFlight(raw: number, dt: number): number {
  const { s } = app;
  readInput(dt);
  // the flight waits while the base fly-over / rescue briefing runs
  // time warp: more fixed steps per frame (the physics stays the same); it drops back to 1× by itself
  checkWarp();
  const k = app.timeScale * app.warp;
  if (!inBriefing()) acc += (k > 1 ? Math.min(raw, 0.25) : dt) * k; // fast-forward (tests): more steps per frame
  let steps = 0;
  while (acc >= STEP && s.status === 'flying') {
    steps++;
    const { autopilot } = app; // read per step: it may replace or remove itself
    if (autopilot) { const r = autopilot(s, doAct); if (r) Object.assign(input, r); }
    recordStep();
    S.advance(s, input);
    acc -= STEP;
  }
  if (s.status !== 'flying') acc = 0;
  handleEvents();
  if (s.status !== 'flying') finish();
  return steps;
}

const _hull = new THREE.Vector3();
/** re-entry glow around the hull centre, and the sky / haze by how much air is above */
function updateAir(dt: number): void {
  const { s, planet } = app;
  reentry.update(s, _hull.set(s.x, s.y + 2.8, s.z), dt, app.time);
  if (planet.rho > 0) {
    const air = Math.pow(Math.min(1, S.density(s) / planet.rho), 0.35);
    const R = S.surfaceR(planet) || 1e7, h = Math.max(0, S.altitude(s));
    world.setAir(app.mode === 'menu' ? 1 : air, Math.acos(Math.min(1, R / (R + h))));
  }
}

function frame(raw: number): void {
  governResolution(raw);
  const dt = Math.min(raw, 0.05);
  app.time += dt;

  let steps = 0;
  if (app.mode === 'flight') steps = stepFlight(raw, dt);
  else if (app.mode === 'end' && app.endTimer > 0) {
    app.endTimer -= raw;
    if (app.endTimer <= 0) showResult();
  }
  if (app.mode === 'menu' && !builder.active) cam.yaw += dt * 0.12;

  const { s, planet, mode, time } = app;
  builder.beforeUpdate();
  ship.update(s, time);
  builder.frame(s, dt, time);
  updateAir(dt);
  debris.update(dt);
  if (mode !== 'menu') updateFlightHud();
  world.setSun(!!planet.orbit && mode !== 'menu', s.daylight ?? 1);

  // orbit level: turn the moon under the lander (frozen once it is down, so debris and wreck stay put)
  const sphere = S.surfaceR(planet) > 0;
  if (sphere && (s.status === 'flying' || mode === 'menu')) world.align(s.x, s.z, S.altitude(s));
  updateNearPlane(sphere);
  updateMarkers();
  placeCamera(dt);
  placeShipMark(); placePredMark(); placeBase(); placeOrbitObject();
  if (mode === 'flight') orbitMap.draw(s);
  world.update(camera, focus, time, mode === 'menu' ? { x: 0, z: 0 } : { x: s.windX, z: s.windZ }, dt);
  renderer.render(scene, camera);
  debugFrame(raw, steps);
}

/** run the game from now on */
export function startLoop(): void {
  const timer = new THREE.Timer();
  renderer.setAnimationLoop(() => {
    timer.update();
    frame(timer.getDelta());
  });
}
