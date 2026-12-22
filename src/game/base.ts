// Base building, step B (prototype): a small tech tree instead of a fixed mission order, slots the player
// picks (near or far ring), and builder parts unlocked by what the bases have built. Pure data and functions.
// No DOM, no storage. Distances in m, science points (sp) as whole numbers.
// Main entry points: research tree (RESEARCH, research), slots (freeSlot, migrate), missions, contracts.
import * as S from '../sim/index.ts';
import type { Build, SlotId } from './sim-types.ts';

/** a module standing on a base: type = CARGO id, x/z in m from the beacon, rot in rad */
export interface BaseModule { type: string; slot?: number; x: number; z: number; rot?: number; damaged?: boolean }
/** one planet's base as saved: supplies = contracts delivered, cseed changes the offers, step only in old saves */
export interface BaseState { modules: BaseModule[]; supplies?: number; cseed?: number; step?: unknown }
/** a branch of the research tree */
export type Branch = 'drive' | 'tanks' | 'power' | 'land' | 'heat';
/** one research node: id = 'slot.option', cost in science points, need = node ids bought before */
export interface ResearchNode { id: string; branch: Branch; cost: number; need: string[] }
/** the research account: science points and the node ids bought */
export interface ResearchProgress { sp?: number; done?: string[] }
/** a mission of the tech tree with the modules it still waits for */
export interface MissionEntry { type: string; need: string[] }
/** one of the two module rings: radius in m, first slot index, fee factor */
export interface Ring { r: number; from: number; bonus: number; name: string; note: string }
export type RingId = 'near' | 'far';
/** a supply offer: cargo type, drop point (m), type of the module next to it */
export interface Contract { type: string; x: number; z: number; near: string }
/** the cargo table by id, as far as the contracts read it (r = footprint in m) */
type CargoTable = Record<string, { r?: number; supply?: boolean } | undefined>;

/** what has to stand in the base before a module can be flown in */
export const REQS: Record<string, string[]> = {
  beacon: [],
  solar: ['beacon'],
  depot: ['beacon'],
  lab: ['solar'],
  rover: ['lab'],
  refinery: ['depot', 'solar'],
  rocket: ['refinery'],
  crew: ['lab', 'rocket'],
};

// ---------- research (career): parts bought once with science points, for every base ----------
/** the research tree: one node per builder part; branches run left to right, need = nodes bought before */
export const RESEARCH: ResearchNode[] = [
  { id: 'engine.eco', branch: 'drive', cost: 3, need: [] },
  { id: 'engine.strong', branch: 'drive', cost: 5, need: ['engine.eco'] },
  { id: 'engine.cluster', branch: 'drive', cost: 8, need: ['engine.strong'] },
  { id: 'tanks.large', branch: 'tanks', cost: 3, need: [] },
  { id: 'tanks.huge', branch: 'tanks', cost: 6, need: ['tanks.large'] },
  { id: 'solar.large', branch: 'power', cost: 2, need: [] },
  { id: 'battery.large', branch: 'power', cost: 2, need: ['solar.large'] },
  { id: 'legs.wide', branch: 'land', cost: 2, need: [] },
  { id: 'legs.heavy', branch: 'land', cost: 5, need: ['legs.wide'] },
  { id: 'chute.large', branch: 'land', cost: 2, need: [] },
  { id: 'shield.light', branch: 'heat', cost: 3, need: [] },
  { id: 'shield.shield', branch: 'heat', cost: 6, need: ['shield.light'] },
];
/** branch names shown in the research screen */
export const BRANCHES: Record<Branch, string> = { drive: 'Antrieb', tanks: 'Tanks', power: 'Energie', land: 'Landung', heat: 'Hitzeschutz' };
const NODE: Record<string, ResearchNode> = Object.fromEntries(RESEARCH.map((n) => [n.id, n]));
/** the node that unlocks a builder option (null: free from the start) */
export const researchNode = (slot: string, option: string): ResearchNode | null => NODE[`${slot}.${option}`] ?? null;
/** a node's state: 'done', 'open' (buyable now, if the points suffice) or 'locked' (an earlier node is missing) */
export function researchState(id: string, done: Set<string>): 'done' | 'open' | 'locked' {
  if (done.has(id)) return 'done';
  return NODE[id].need.every((n) => done.has(n)) ? 'open' : 'locked';
}
/** buy a node: { sp, done } -> new state, or null if it cannot be bought */
export function research(state: ResearchProgress, id: string): { sp: number; done: string[] } | null {
  const n = NODE[id], done = new Set(state.done ?? []);
  if (!n || researchState(id, done) !== 'open' || (state.sp ?? 0) < n.cost) return null;
  return { sp: state.sp! - n.cost, done: [...done, id] };
}
/** is a builder option available, given the research done (a Set of node ids) */
export function isUnlocked(slot: string, option: string, done: Set<string>): boolean {
  const n = researchNode(slot, option);
  return !n || done.has(n.id);
}
/** a build with every locked choice replaced by the standard part */
export function allowedBuild(build: Partial<Build>, done: Set<string>): Partial<Build> {
  const b = { ...build };
  for (const sl of S.BUILD_SLOTS) if (!isUnlocked(sl.id, b[sl.id as SlotId]!, done)) b[sl.id as SlotId] = S.DEFAULT_BUILD[sl.id as SlotId];
  return b;
}
/** older saves: the parts their built modules unlocked count as researched */
const OLD_UNLOCKS: Record<string, string[]> = { beacon: ['legs.wide', 'chute.large'], solar: ['solar.large', 'battery.large'], depot: ['tanks.large'], lab: ['engine.eco', 'shield.light'], rover: ['legs.heavy'], refinery: ['engine.strong', 'engine.cluster', 'tanks.huge', 'shield.shield'] };
/** research node ids an old save gets for the module types it has built */
export const migratedResearch = (builtTypes: Iterable<string>): string[] => RESEARCH.map((n) => n.id).filter((id) => [...builtTypes].some((t) => OLD_UNLOCKS[t]?.includes(id)));

/** science points a delivered cargo brings (damaged: half); research labs and rovers on that base add one each */
export const SCIENCE: Record<string, number> = { beacon: 1, solar: 1, depot: 1, lab: 3, rover: 2, refinery: 2, rocket: 2, crew: 4, science: 3, parts: 1, crewswap: 2, fuel: 0 };
/** science factor per planet */
export const PLANET_SCIENCE: Record<string, number> = { 'luna-orbit': 1, 'mars-orbit': 1.5, 'terra-orbit': 2, 'brontes-orbit': 2 };
export const RESCUE_SCIENCE = 1; // science points a rescue brings
/** science points for delivering cargo `type` to a base with these modules */
export function sciencePoints(type: string, planetId: string, modules: BaseModule[] = [], damaged = false): number {
  const base = SCIENCE[type] ?? 0;
  if (!base) return 0;
  const extra = modules.filter((m) => !m.damaged && (m.type === 'lab' || m.type === 'rover')).length;
  const v = Math.round((base + extra) * (PLANET_SCIENCE[planetId] ?? 1));
  return damaged ? Math.floor(v / 2) : v;
}

// slots: the beacon in the centre, six on a near ring (16 m), six on a far ring (30 m)
export const RINGS: Record<RingId, Ring> = { near: { r: 16, from: 1, bonus: 1.2, name: 'Nah', note: '16 m · +20 % Prämie' }, far: { r: 30, from: 7, bonus: 1, name: 'Weit', note: '30 m · sicherer' } };
/** [x, z] in m of slot i (0 = centre, 1-6 near, 7-12 far) */
export function slotPos(i: number): [number, number] {
  if (i === 0) return [0, 0];
  const ring = i < 7 ? 16 : 30, a = ((i - 1) % 6) * (Math.PI / 3) + (i < 7 ? 0.5 : 0.9);
  return [Math.round(Math.cos(a) * ring * 10) / 10, Math.round(Math.sin(a) * ring * 10) / 10];
}
/** the next free slot on a ring (null if full) */
export function freeSlot(base: BaseState, ring: RingId | 'center'): number | null {
  if (ring === 'center') return base.modules.some((m) => m.slot === 0) ? null : 0;
  const from = RINGS[ring].from;
  for (let i = from; i < from + 6; i++) if (!base.modules.some((m) => m.slot === i)) return i;
  return null;
}
/** older saves: modules without a slot get the nearest one */
export function migrate(base?: Partial<BaseState> | null): BaseState {
  const b: BaseState = { ...(base ?? {}), modules: [...(base?.modules ?? [])] };
  delete b.step;
  b.modules = b.modules.map((m) => {
    if (m.slot !== undefined) return m;
    let best = 0, bd = Infinity;
    for (let i = 0; i < 13; i++) { const [x, z] = slotPos(i), d = Math.hypot(m.x - x, m.z - z); if (d < bd && !b.modules.some((o) => o.slot === i)) { bd = d; best = i; } }
    return { ...m, slot: best };
  });
  return b;
}

/** missions the base can fly now (prerequisites standing, not built yet), and the ones still locked */
export function missions(base: BaseState): { open: MissionEntry[]; locked: MissionEntry[]; done: number; total: number } {
  const built = new Set(base.modules.map((m) => m.type));
  const open: MissionEntry[] = [], locked: MissionEntry[] = [];
  for (const t of S.MISSIONS) {
    if (built.has(t)) continue;
    const need = REQS[t].filter((r) => !built.has(r));
    (need.length ? locked : open).push({ type: t, need });
  }
  return { open, locked, done: built.size, total: S.MISSIONS.length };
}

/** every base sits on its own kind of landing site */
export const BASE_SITES: Record<string, string> = { 'luna-orbit': 'crater', 'mars-orbit': 'canyon', 'terra-orbit': 'mesa', 'brontes-orbit': 'crater' };

// ---------- career across planets and supply contracts ----------
/** career order: Luna first, then Mars, then Terra and Brontes (either) */
export const PLANET_NEEDS: Record<string, string | null> = { 'luna-orbit': null, 'mars-orbit': 'luna-orbit', 'terra-orbit': 'mars-orbit', 'brontes-orbit': 'mars-orbit' };
/** every mission of the tech tree stands */
export const isComplete = (base: BaseState) => S.MISSIONS.every((t) => base.modules.some((m) => m.type === t));
/** may this planet's base be worked on yet (career); loadBase(id) gives a base */
export function planetOpen(id: string, loadBase: (id: string) => BaseState): boolean {
  const need = PLANET_NEEDS[id];
  return !need || isComplete(loadBase(need));
}

const SUPPLY = ['fuel', 'parts', 'science', 'crewswap'];
// deterministic small random from a seed
const rand = (seed: number) => { let x = (seed * 2654435761) >>> 0; return () => { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; };
/** three supply offers for a finished base: a cargo and a drop point right next to one of its modules.
 *  The offers change after every delivery (base.cseed). */
export function contracts(base: BaseState): Contract[] {
  const r = rand(1 + (base.cseed ?? 0) * 7919 + base.modules.length), out: Contract[] = [];
  const mods = base.modules.filter((m) => (S.CARGO as CargoTable)[m.type] && !(S.CARGO as CargoTable)[m.type]!.supply);
  for (let k = 0; k < 3 && mods.length; k++) {
    const left = SUPPLY.filter((t) => !out.some((o) => o.type === t)); // three different cargos
    const type = left[Math.floor(r() * left.length)];
    // a free spot ~9 m from a module, away from all the others
    let best: Contract | null = null;
    for (let tries = 0; tries < 40 && !best; tries++) {
      const m = mods[Math.floor(r() * mods.length)], a = r() * Math.PI * 2, d = 8.5 + r() * 2;
      const x = Math.round((m.x + Math.cos(a) * d) * 10) / 10, z = Math.round((m.z + Math.sin(a) * d) * 10) / 10;
      const clear = base.modules.every((o) => Math.hypot(o.x - x, o.z - z) > ((S.CARGO as CargoTable)[o.type]?.r ?? 2) + 5) && out.every((o) => Math.hypot(o.x - x, o.z - z) > 6);
      if (clear) best = { type, x, z, near: m.type };
    }
    if (best) out.push(best);
  }
  return out;
}
