// window.__crashland: the handle automated tests drive the game with (tests/e2e.mjs). Nothing in the game uses it.
// Keep its names and behaviour stable. Entry point: installTestHandle().
import * as S from '../sim/index.ts';
import { start } from './flight-start.ts';
import { builder } from './lander-builder.ts';
import { setWind } from './menu/difficulty.ts';
import { orbitObj } from './orbit-objects.ts';
import { doAct, flightRecord } from './recording.ts';
import { camera, renderer, ship, world } from './scene.ts';
import { app, cam, input } from './state.ts';
import { setWarp } from './warp.ts';
import type { Planet, Settings } from './sim-types.ts';

const handle = {
  renderer, camera, cam, input, S, builder, ship,
  get state() { return app.s; }, get mode() { return app.mode; }, get record() { return app.rec; }, get warp() { return app.warp; },
  get orbitObj() { return orbitObj; }, get world() { return world; },
  exportFlight: flightRecord, act: doAct,
  /** press the briefing's start button */
  go() { cam.flyGo = true; },
  setWarp(k: number) { setWarp(k); }, setTimeScale(k: number) { app.timeScale = Math.max(1, Math.min(50, k)); },
  setWind(i: number) { setWind(i); }, setSettings(o: Partial<Settings>) { Object.assign(app.settings, o); },
  setAutopilot(f: typeof app.autopilot) { app.autopilot = f; },
  startSeed(p: Planet, seed: number) { app.forceSeed = seed; start(p); },
  /** i: index of an approach level, id of an orbit level, or 'orbit' for the first one */
  start: (i: number | string) => start(i === 'orbit' ? S.ORBIT_PLANETS[0] : typeof i === 'string' ? S.ORBIT_PLANETS.find((p) => p.id === i)! : S.PLANETS[i]),
};
declare global { interface Window { __crashland: typeof handle } }

/** publish the handle; call last, tests wait for it */
export function installTestHandle(): void { window.__crashland = handle; }
