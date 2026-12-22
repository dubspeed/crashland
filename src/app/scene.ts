// The three.js side of the page: renderer, scene, camera, the loaded models and the objects of src/render made
// from them. Loads the models with a top-level await, so everything importing this file runs after that.
// Must be the first import of main.ts. Also adapts the resolution to the frame time (governResolution).
import * as THREE from 'three';
import { loadModels } from '../render/models.ts';
import { createWorld } from '../render/world.ts';
import { createShip } from '../render/ship.ts';
import { createDebris } from '../render/debris.ts';
import { createReentry } from '../render/reentry.ts';

export const renderer = new THREE.WebGLRenderer({ antialias: true });
// resolution: phones start at 1.5x, then a simple governor lowers/raises it with the frame time
const coarse = matchMedia('(pointer: coarse)').matches;
const maxRatio = Math.min(devicePixelRatio, coarse ? 1.5 : 2);
let pixelRatio = maxRatio;
renderer.setPixelRatio(pixelRatio);
const perf = { acc: 0, n: 0 };
/** once a second: lower or raise the pixel ratio by the average frame time; raw = this frame's time in s */
export function governResolution(raw: number): void {
  perf.acc += raw; perf.n++;
  if (perf.acc < 1) return;
  const avg = perf.acc / perf.n; perf.acc = 0; perf.n = 0;
  const next = avg > 0.024 ? Math.max(0.75, pixelRatio - 0.25) : avg < 0.015 ? Math.min(maxRatio, pixelRatio + 0.25) : pixelRatio;
  if (next !== pixelRatio) { pixelRatio = next; renderer.setPixelRatio(pixelRatio); renderer.setSize(innerWidth, innerHeight); }
}
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
document.body.prepend(renderer.domElement);
export const scene = new THREE.Scene();
export const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 6000);

const models = await loadModels();
/** the planet: ground, sky, sun, wind dust */
export const world = createWorld(scene, models);
/** the lander */
export const ship = createShip(models);
scene.add(ship.group);
/** explosions, dust and flying parts */
export const debris = createDebris(scene);
/** re-entry glow */
export const reentry = createReentry(scene);

/** the world's fog; world.setPlanet always sets a linear one */
export const fog = () => scene.fog as THREE.Fog;

/** keep picture and camera at the window's size */
export function setupResize(): void {
  addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });
}
