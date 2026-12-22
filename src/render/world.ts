// The world around the lander: composes sky, lights, ground, pad, rocks and track (src/render/world/) and
// drives them each frame. Contains no gameplay or flight logic.
// Entry point: createWorld(scene, models).

import * as THREE from 'three';
import { terrainHeight, surfaceR, surfaceId, surfaceEdge, terrainPadList, terrainRoughOn } from '../sim/index.ts';
import { createMoonTerrain } from './moon/terrain.ts';
import type { Planet } from './sim-types.ts';
import type { Models } from './models.ts';
import { createLights } from './world/lights.ts';
import { createStars } from './world/stars.ts';
import { createDust } from './world/dust.ts';
import { createSky } from './world/sky.ts';
import { createAtmosphere } from './world/atmosphere.ts';
import { createCurve, type GroundFrame } from './world/curve.ts';
import { flatGround } from './world/flat-ground.ts';
import { buildPad } from './world/pad.ts';
import { fadeBeams, swingSock, blinkLamps, type Wind } from './world/pad-effects.ts';
import { createRocks } from './world/rocks.ts';
import { buildSidePads, type Obstacle } from './world/side-pads.ts';
import { createTrack } from './world/track.ts';

/** adds everything to the scene; models = loadModels() result (needs the rock) */
export function createWorld(scene: THREE.Scene, models: Models) {
  const lights = createLights(scene);
  const stars = createStars(scene);
  const dust = createDust(scene);
  const { sky, skyUni } = createSky(scene);
  const atmosphere = createAtmosphere(scene, { lights, stars, dust, sky, skyUni });
  // ground = the planet's group; curveR (orbit level): radius of the moon it is bent onto (0 = flat world)
  const frame: GroundFrame = { curveR: 0, ground: null };
  const curve = createCurve(frame);
  const { curveQuat, curvePoint } = curve;
  const rocks = createRocks(models, curve, frame);
  const setTrack = createTrack(frame);
  const _cam = new THREE.Vector3(), _up = new THREE.Vector3();

  let sideGroup: THREE.Group | null = null; // approach side pads (setSite)
  let moon: ReturnType<typeof createMoonTerrain> | null = null; // orbit level terrain (GPU-displaced grid that follows the lander)

  function buildGround(p: Planet) {
    if (frame.ground) { scene.remove(frame.ground); frame.ground.traverse((o) => { (o as THREE.Mesh).geometry?.dispose(); }); }
    const ground = frame.ground = new THREE.Group(); sideGroup = null;

    const curveR = frame.curveR = surfaceR(p);
    moon = null;
    if (curveR) {
      moon = createMoonTerrain(THREE, curveR, surfaceEdge(p), p.ground, p.ground2, surfaceId(p));
      ground.add(moon.mesh);
    } else {
      const terrain = new THREE.Mesh(flatGround(p), new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.95 }));
      terrain.receiveShadow = true;
      ground.add(terrain);
    }
    buildPad(ground, p, curveR);
    ground.add(rocks.build(p));
    scene.add(ground);
  }

  /** per frame: focus = lander (render coords), t / dt in seconds, wind in m/s */
  function update(camera: THREE.PerspectiveCamera, focus: THREE.Vector3, t: number, wind: Wind = { x: 0, z: 0 }, dt = 0) {
    const { curveR, ground } = frame;
    dust.drift(wind, dt);
    fadeBeams(camera, frame, sideGroup);
    swingSock(frame, wind, t);
    lights.follow(focus, frame);
    stars.position.copy(camera.position);
    // all round (orbit: also below the horizon), fixed in space: they turn with the planet's frame
    if (curveR && ground) stars.quaternion.copy(ground.quaternion); else stars.quaternion.identity();
    // just inside the far plane, so the planet (nearer) always covers them, also its far limb from high up
    stars.scale.setScalar((camera.far * 0.9) / 4000);
    sky.position.copy(camera.position);
    dust.points.visible = !curveR || camera.position.y < 400; // speed dust only near the ground, not in orbit
    // orbit level: pick the terrain tiles for this camera (camera in the moon's frame, from its centre)
    if (moon) { ground!.updateMatrixWorld(); moon.update(ground!.worldToLocal(_cam.copy(camera.position)).add(_up.set(0, curveR, 0))); }
    dust.wrap(camera);
    blinkLamps(frame, t);
  }

  const _g = new THREE.Vector3();
  /** orbit level: turn the moon under the lander so the ground point below it sits at (x, 0, z) facing up.
   *  The lander and camera keep using the flat sim coordinates. */
  function align(x: number, z: number, alt = 0) {
    const { ground, curveR } = frame;
    if (!ground) return;
    if (!curveR) { ground.position.set(0, 0, 0); ground.quaternion.identity(); return; }
    curveQuat(x, z, ground.quaternion).invert();
    curvePoint(x, 0, z, _g).applyQuaternion(ground.quaternion);
    ground.position.set(x - _g.x, -_g.y, z - _g.z);
    ground.updateMatrixWorld(true);
  }
  /** flat sim point -> render position (and the local "up" orientation there) */
  function toRender(x: number, h: number, z: number, out: THREE.Vector3, quat?: THREE.Quaternion) {
    const { ground } = frame;
    curvePoint(x, h, z, out);
    if (ground) out.applyMatrix4(ground.matrixWorld);
    if (quat) { curveQuat(x, z, quat); if (ground) quat.premultiply(ground.quaternion); }
    return out;
  }
  /** switch to planet p: colours, then a new ground */
  function setPlanet(p: Planet) {
    atmosphere.setLook(p);
    buildGround(p);
  }
  /** landing site: the GPU relief follows the flight model's (S.setSite, S.setPads), the rocks too; obstacles =
   *  the boulders of a rock-field pad (sim obstacles) */
  function setSite(i: number, obstacles: readonly Obstacle[] = []) {
    moon?.setSite(i);
    const pads = terrainPadList();
    moon?.setPads(pads, terrainRoughOn());
    sideGroup = buildSidePads(frame.ground, sideGroup, pads, obstacles, frame.curveR, curve, rocks.mesh);
    rocks.place();
  }
  return { setPlanet, setSite, setSun: lights.setSun, setTrack, update, align, toRender, setAir: atmosphere.setAir, stats: () => ({ tiles: moon ? moon.tiles() : 0 }) };
}
