// The lander's parts: one holder group per component whose model is swapped to the chosen variant, and
// the rebuild for a lander spec. Effects (flame, chute, heat) live in their own files.
// Entry point: createParts(group, models) -> { parts, rebuild(spec) }.

import * as THREE from 'three';
import { COMPONENTS, SHIELD } from '../../sim/index.ts';
import { cargoModel } from '../cargo.ts';
import type { Models } from '../models.ts';
import type { Component, Spec } from '../sim-types.ts';
import { shieldModel } from './shield-model.ts';

/** a mesh of a part; material.userData.base keeps the un-heated emissive */
export type PartMesh = THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
/** part id -> holder group (userData.component = the Component) */
export type Parts = Record<string, THREE.Group>;

// placeholder for the cargo on base flights (its model depends on the cargo type)
const PAYLOAD: Pick<Component, 'id' | 'model' | 'pos'> & { name: string } = { id: 'payload', name: 'Fracht', model: 'payload:beacon', pos: [0, 4.75, 0] };
// (PAYLOAD has no mass / heat: rebuild replaces it with the spec's payload component. The casts here and
// in rebuild are needed because the sim's inferred types have pos as number[], not a triple.)
const ALL_PARTS = [...COMPONENTS, SHIELD, PAYLOAD] as unknown as Component[];

/** adds a holder for every possible part to `group` */
export function createParts(group: THREE.Group, models: Models) {
  const parts: Parts = {};
  // every part is a holder whose model is swapped for the chosen variant (src/sim.js PART_VARIANTS);
  // each model gets its own material copies so heat and the builder can tint them
  const variants: Record<string, THREE.Object3D> = {};
  function modelFor(id: string, name: string): THREE.Object3D {
    const key = `${id}:${name}`;
    if (variants[key]) return variants[key];
    const [, sr, sc] = name.split(':');
    const o = name.startsWith('shield') ? shieldModel(+sr || 0.78, sc ? +sc : undefined) : name.startsWith('payload') ? cargoModel(sr) : models[name].clone(true);
    o.traverse((node) => {
      const m = node as PartMesh;
      if (!m.isMesh) return;
      m.material = m.material.clone();
      m.material.userData.base = { color: m.material.emissive.clone(), i: m.material.emissiveIntensity };
    });
    return (variants[key] = o);
  }
  for (const c of ALL_PARTS) {
    const o = new THREE.Group();
    o.add(modelFor(c.id, c.model));
    o.position.set(...c.pos);
    if (c.mirror) o.rotation.y = Math.PI;
    o.userData.component = c;
    parts[c.id] = o;
    group.add(o);
  }

  /** parts that are not in the spec leave the group, the others get their variant's model and place */
  function rebuild(spec: Spec) {
    const nodes = spec.nodes;
    for (const c0 of ALL_PARTS) {
      const o = parts[c0.id];
      const c = (spec.comps as unknown as Component[]).find((k) => k.id === c0.id);
      if (!c) { o.parent?.remove(o); continue; }
      if (o.parent !== group) group.add(o);
      // the variant's model, placed on its attachment point
      const m = modelFor(c.id, c.id === 'payload' ? `payload:${spec.payload!.id}` : c.id === 'shield' ? `shield:${nodes.shieldR}${nodes.shieldColor ? `:${nodes.shieldColor}` : ''}` : c.model);
      if (o.children[0] !== m) { o.clear(); o.add(m); }
      o.userData.component = c;
      o.position.set(...c.pos);
      o.rotation.set(0, c.mirror ? Math.PI : 0, 0);
      o.visible = true;
      o.scale.set(1, 1, 1);
    }
  }
  return { parts, rebuild };
}
