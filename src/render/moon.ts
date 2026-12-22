// Barrel for the planet relief and its renderer; kept so sim.ts and world.ts import paths stay valid.
// No code here: the relief lives in src/sim/terrain/, shader and terrain mesh in src/render/moon/.
// Must stay loadable in Node (no runtime import of three.js).

export { OCTAVES, moonFeatures, moonRelief } from '../sim/terrain/relief.ts';
export { MOON_GLSL } from './moon/glsl.ts';
export { createMoonTerrain } from './moon/terrain.ts';
