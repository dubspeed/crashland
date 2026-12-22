// The shader uniforms of one planet's terrain: size, colours, features, pads, detail texture.
// Values only; camera, tiles and pads are updated by terrain.ts. Entry point: createUniforms.

import type { MoonFeatures } from '../../sim/terrain/relief-features.ts';
import { detailTexture } from './detail-texture.ts';

/** R, edge in metres; c1, c2 = ground colours (0xrrggbb) */
export function createUniforms(THREE: typeof import('three'), R: number, edge: number, c1: number, c2: number, F: MoonFeatures) {
  return {
    uCam: { value: new THREE.Vector3() }, uR: { value: R }, uEdge: { value: edge }, uSite: { value: 0 },
    uPads: { value: [new THREE.Vector4(), new THREE.Vector4()] }, uPadS: { value: [0, 0] }, uRough: { value: 0 },
    uC1: { value: new THREE.Color(c1) }, uC2: { value: new THREE.Color(c2) },
    uStyle: { value: F.style }, uMount: { value: F.mount }, uCraterK: { value: F.craterK },
    uArcN: { value: [0, 1, 2, 3].map((i) => F.arcs[i] ? new THREE.Vector4(...F.arcs[i].n, F.arcs[i].W) : new THREE.Vector4(0, 1, 0, 1)) },
    uArcC: { value: [0, 1, 2, 3].map((i) => F.arcs[i] ? new THREE.Vector4(...F.arcs[i].c, F.arcs[i].cosL) : new THREE.Vector4(0, 1, 0, 2)) },
    uArcT: { value: [0, 1, 2, 3].map((i) => F.arcs[i] ? new THREE.Vector4(...F.arcs[i].t, F.arcs[i].D) : new THREE.Vector4(1, 0, 0, 0)) },
    uArcM: { value: [0, 1, 2, 3].map((i) => F.arcs[i]?.M ?? 0) },
    uVol: { value: F.vol ? new THREE.Vector4(...F.vol.d, F.vol.r) : new THREE.Vector4() },
    uVolP: { value: F.vol ? new THREE.Vector4(F.vol.h, F.vol.cr, F.vol.cd, 0) : new THREE.Vector4() },
    uHero: { value: F.hero ? new THREE.Vector4(...F.hero.d, F.hero.r) : new THREE.Vector4() },
    uHeroD: { value: F.hero?.depth ?? 0 },
    uDetail: { value: detailTexture(THREE) },
    uNV: { value: new THREE.Matrix3() }, // planet frame -> view space (for the per-pixel normal)
    uDetailK: { value: [1.0, 0.8, 0.35, 0.6][F.style] ?? 1.0 },
  };
}

/** the uniform set of one terrain */
export type TerrainUniforms = ReturnType<typeof createUniforms>;
