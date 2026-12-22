// Everything the app keeps in localStorage: keys, reading and writing. No DOM, no game state (state.ts holds the
// live values). Every access may fail (private window, blocked site data): reads then give null or the default,
// writes do nothing. The builder keeps three keys of its own (crashland.designs, .bdetails, .bhint) in src/ui.
// Entry points: loadBase, loadCareer, best, loadText / saveText with KEYS.
import * as S from '../sim/index.ts';
import * as E from '../game/economy.ts';
import * as B from '../game/base.ts';
import type { Build } from './sim-types.ts';
import type { Base, BestScore, Career } from './types.ts';

/** fixed keys; per planet / cargo / level ones are built by the functions below */
export const KEYS = {
  /** '1' = centre-of-mass marker on */
  com: 'crashland.com',
  view: 'crashland.view',
  wind: 'crashland.wind',
  settings: 'crashland.settings',
  build: 'crashland.build',
  startMode: 'crashland.orbit',
  /** 'career' | 'sandbox' */
  economy: 'crashland.economy',
  career: 'crashland.career',
  /** set once old saves got their research (loadCareer) */
  researchMigrated: 'crashland.rmig',
  debug: 'crashland.debug',
  mapView: 'crashland.mapview',
};

/** a saved string, null if missing or storage is unavailable */
export function loadText(key: string): string | null { try { return localStorage.getItem(key); } catch { return null; } }
/** save a string (nothing happens if storage is unavailable) */
export function saveText(key: string, v: string): void { try { localStorage.setItem(key, v); } catch { /* storage unavailable */ } }
/** a saved JSON value, null if missing, broken or unavailable */
function loadJson<T>(key: string): T | null { try { return JSON.parse(localStorage.getItem(key)!); } catch { return null; } }
/** save a value as JSON */
export function saveJson(key: string, v: unknown): void { saveText(key, JSON.stringify(v)); }

// ---------- landers ----------
const missionBuildKey = (type: string) => `crashland.mbuild.${type}`;
/** the last lander flown with a cargo type */
export const loadMissionBuild = (type: string) => loadJson<Build>(missionBuildKey(type));
/** has a lander been saved for this cargo type */
export const hasMissionBuild = (type: string) => !!loadText(missionBuildKey(type));
/** remember the lander for a cargo type (without the cargo itself) */
export function saveMissionBuild(type: string, build: Build): void {
  const save = { ...build }; delete save.payload;
  saveJson(missionBuildKey(type), save);
}

// ---------- best scores ----------
/** best result of a level; id = bestKey() in rating.ts (planet plus every difficulty setting) */
export const best = (id: string) => loadJson<BestScore>(`crashland.best.${id}`);
/** save a level's best result */
export const saveBest = (id: string, v: BestScore) => saveJson(`crashland.best.${id}`, v);

// ---------- bases: one per planet ----------
const baseKey = (id: string) => `crashland.base.${id}`;
/** a planet's base (older saves are migrated), empty if there is none */
export function loadBase(id: string): Base { try { return B.migrate(JSON.parse(localStorage.getItem(baseKey(id))!)); } catch { return { modules: [] }; } }
/** save a planet's base */
export function saveBase(id: string, b: Base): void { saveJson(baseKey(id), b); }
/** every module type built in any base: the career's unlocked parts */
const builtTypes = () => new Set<string>(S.ORBIT_PLANETS.flatMap((p) => loadBase(p.id).modules.map((m) => m.type)));

// ---------- career: one account for all bases ----------
// science points (sp) buy research (done: node ids), for every base; older saves keep the parts their modules had unlocked
/** the career account, a new one if nothing is saved */
export function loadCareer(): Career {
  let c: Partial<Career> = {};
  try { c = JSON.parse(localStorage.getItem(KEYS.career) ?? '{}') ?? {}; } catch { /* default */ }
  c = { money: E.START_MONEY, debt: 0, sp: 0, ...c };
  if (!Array.isArray(c.done)) {
    let old = false;
    try { old = !localStorage.getItem(KEYS.researchMigrated); localStorage.setItem(KEYS.researchMigrated, '1'); } catch { /* storage unavailable */ }
    c.done = old ? B.migratedResearch(builtTypes()) : [];
    saveCareer(c as Career);
  }
  return c as Career;
}
/** save the career account */
export function saveCareer(c: Career): void { saveJson(KEYS.career, c); }

// ---------- rescue: each planet has a scenario counter ----------
const rescueKey = (id: string) => `crashland.rescue.${id}`;
/** number of the planet's current emergency call */
export const rescueN = (id: string) => +(loadText(rescueKey(id)) ?? 0) || 0;
/** go on to the planet's next call */
export function nextRescue(id: string): void { saveText(rescueKey(id), String(rescueN(id) + 1)); }

// ---------- reset (settings panel) ----------
/** delete saved progress: the account, the bases, or everything incl. mission landers and best scores */
export function clearProgress(what: 'money' | 'bases' | 'all'): void {
  try {
    if (what !== 'bases') localStorage.removeItem(KEYS.career);
    if (what !== 'money') for (const p of [...S.PLANETS, ...S.ORBIT_PLANETS]) localStorage.removeItem(baseKey(p.id));
    if (what === 'all') for (const k of Object.keys(localStorage)) if (k.startsWith('crashland.mbuild.') || k.startsWith('crashland.best.')) localStorage.removeItem(k);
  } catch { /* storage unavailable */ }
}
