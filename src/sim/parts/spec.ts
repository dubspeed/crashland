// makeSpec: the lander as built, i.e. its parts with masses and heat limits plus the performance figures the
// flight model uses (thrust, Isp, tank / battery / solar factors, landing limits, crew).
// New figures of a part: add them to parts/variants.ts, pass them on here, type them in types/build.ts Spec.
import { CARGO } from '../cargo-missions.ts';
import { CHUTE_CDA, CHUTE_FMAX } from '../constants.ts';
import { CREW, CREW_EXTRA } from '../crew.ts';
import { LAND } from '../landing-grades.ts';
import type { BuildInput, Component, Spec } from '../types/index.ts';
import { COMPONENTS, SHIELD } from './components.ts';
import { layout, variantOf } from './layout.ts';
import { normalizeBuild } from './slots.ts';
import type { PartVariants } from './variants.ts';

/** the lander as built: parts (masses, which exist) and performance figures. The default build gives
 *  exactly the original constants, so its flights are unchanged. */
export function makeSpec(build: BuildInput = {}): Spec {
  const b = normalizeBuild(build);
  const V = <K extends keyof PartVariants>(slot: K) => variantOf(b, slot);
  const cap = V('capsule'), eng = V('engine'), tank = V('tanks'), sol = V('solar'), bat = V('battery'), ch = V('chute'), sh = V('shield'), legs = V('legs').l;
  const cargo = b.payload ? CARGO[b.payload] : null;
  const comps: Component[] = [];
  for (const c0 of COMPONENTS) {
    if ((c0.id === 'solarL' || c0.id === 'solarR') && !sol) continue;
    if (c0.id === 'chute' && b.chute === 'none') continue;
    if (c0.id === 'capsule' && cargo) continue; // cargo flight: no capsule, no crew
    const c: Component = { ...c0 };
    if (c.id === 'capsule') { c.mass = cap.mass; if (cap.heat) c.heat = [...cap.heat]; }
    if (c.id === 'engine') c.mass = eng.mass;
    if (c.id === 'tankL' || c.id === 'tankR') c.mass = tank.mass;
    if (c.id === 'solarL' || c.id === 'solarR') { c.mass = sol!.mass; if (sol!.heat !== c.heat[0]) c.heat = [sol!.heat, c.heat[1], c.heat[2]]; }
    if (c.id === 'battery') c.mass = bat.mass;
    if (c.id === 'chute') c.mass = ch.mass!;
    if (c.id === 'legs') c.mass = legs[0];
    comps.push(c);
  }
  if (sh) comps.push({ ...SHIELD, mass: sh.mass, heat: [...sh.heat], prot: sh.prot });
  if (cargo) comps.push({ id: 'payload', name: cargo.name, model: 'payload', mass: cargo.mass!, pos: [0, 0, 0], heat: [0.1, 2000] }); // in a fairing, like the capsule
  const lay = layout(b);
  for (const c of comps) {
    if (lay.pos[c.id]) c.pos = lay.pos[c.id]!;
    if (lay.com[c.id]) c.com = lay.com[c.id];
    c.model = lay.models[c.id] ?? c.model;
  }
  const crew = cargo ? [] : [...CREW, CREW_EXTRA].slice(0, cap.crew).map((c) => c.id);
  return {
    build: b, comps, ids: new Set(comps.map((c) => c.id)), crew, payload: cargo ? { id: b.payload!, g: cargo.g!, touch: cargo.touch! } : null,
    fMax: eng.f, isp: eng.isp, engineGen: eng.gen ?? 0, tankK: tank.k, batK: bat.k, solarK: sol?.k ?? 0,
    chuteCda: ch.cda ?? CHUTE_CDA, chuteFmax: ch.fmax ?? CHUTE_FMAX,
    land: { vy: LAND.vy.map((v) => v * legs[1]), vx: LAND.vx.map((v) => v * legs[2]), tilt: LAND.tilt.map((v) => v * legs[3]) },
    uneven: legs[4], footX: lay.nodes.footX, nodes: lay.nodes,
  };
}
