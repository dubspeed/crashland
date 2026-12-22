// The ground height, terrainHeight(x, z), and the only settable module-level state of the sim (relief.ts keeps
// a cache): which terrain is set up right now (planet relief, site, pads), plus a small cache of asked points.
// newRound sets it up through setupTerrain / setSite / setPads; every setter clears the cache.
// The renderer draws the same shapes in GLSL (src/render): change both together.
import { moonRelief } from './relief.ts';
import { surfaceEdge, surfaceId, surfaceR } from '../planets.ts';
import type { Pad, Planet } from '../types/index.ts';
import { noise, PAD_R, rough, sstep } from './noise.ts';
import { SPIRE_H } from './pads.ts';
import { SITE_IDS } from './sites.ts';

/** a side pad that shapes the ground; h0 = ground height at its centre, m */
export type TerrainPad = Pad & { h0: number };

// ---------- the planet ----------
// orbit level: the landing-zone relief fades out to the smooth sphere beyond this radius (null = endless relief)
let terrainEdge: number | null = null, terrainR = 0, terrainId = '';
/** orbit level: landing-zone relief fades out at `r`, the planet's own relief (radius R, layout `id`) takes over */
export function setTerrainEdge(r: number | null, R = 0, id = 'luna-orbit'): void { terrainEdge = r; terrainR = R; terrainId = id; clearTerrainCache(); }
/** set up the terrain the flight model uses for a planet (the renderer draws the same) */
export function setupTerrain(p: Planet): void {
  const sr = surfaceR(p);
  setTerrainEdge(sr ? surfaceEdge(p) : null, sr, surfaceId(p));
}

// ---------- the site ----------
let terrainSite = 0;
/** choose the landing site (key of SITES; unknown = plain) */
export function setSite(id: string): void { terrainSite = Math.max(0, SITE_IDS.indexOf(id)); clearTerrainCache(); }
/** key of the site set up now */
export const currentSite = () => SITE_IDS[terrainSite];
/** height the site adds at (x, z), r = distance from the pad (mirrored in the renderer's GLSL siteHeight) */
function siteHeight(x: number, z: number, r: number): number {
  if (terrainSite === 1) return r < 330 ? 95 * sstep(140, 330, r) : 95 * Math.exp(-(((r - 330) / 180) ** 2));
  if (terrainSite === 2) return -65 * sstep(150, 185, r);
  if (terrainSite === 3) { const d = (x - 110) / 28; return -55 * Math.exp(-d * d) * (1 - sstep(500, 700, Math.abs(z))); }
  return 0;
}

// ---------- the side pads ----------
// the extra pads that shape the ground: [{ x, z, r, kind, h0 (ground height at the pad) }]; rough = the rough
// ground between the pads (mirrored in the renderer's GLSL padTerms / rough)
let terrainPads: TerrainPad[] = [], terrainRough = 0;
/** the pads' effect at (x, z): f = how much of the relief stays (0 on a pad), h = the flat pad height mixed in */
function padTerms(x: number, z: number) {
  let f = 1, h = 0, w = 0;
  for (const p of terrainPads) {
    const d = Math.hypot(x - p.x, z - p.z), k = 1 - sstep(p.r + 3, p.r + 18, d);
    if (k <= 0) continue;
    f = Math.min(f, 1 - k);
    h += p.h0 * k + (p.kind === 'spire' ? SPIRE_H * (1 - sstep(p.r + 2, p.r + 15, d)) : 0); w += k;
  }
  return { f, h, w };
}
/** relief of the landing zone (no pads, no fade to the planet's own relief) */
function zoneHeight(x: number, z: number, r: number): number {
  const t = Math.min(1, Math.max(0, (r - PAD_R) / 60)), blend = t * t * (3 - 2 * t);
  return (noise(x, z) + 6) * blend + siteHeight(x, z, r) + (terrainRough ? rough(x, z) * sstep(26, 45, r) : 0);
}
function zoneWithPads(x: number, z: number, r: number): number {
  const base = zoneHeight(x, z, r);
  if (!terrainPads.length) return base;
  const { f, h } = padTerms(x, z);
  return base * f + h; // (pads never overlap, so h already carries 1 - f of the pad's height)
}
/** extra pads (null: none), after setSite */
export function setPads(pads: Pad[] | null): void {
  terrainRough = pads ? 1 : 0; terrainPads = []; clearTerrainCache();
  terrainPads = (pads ?? []).filter((p) => p.kind !== 'main').map((p) => ({ ...p, h0: zoneHeight(p.x, p.z, Math.hypot(p.x, p.z)) }));
  clearTerrainCache();
}
/** the side pads that shape the ground now */
export const terrainPadList = () => terrainPads;
/** rough ground between the pads is on (approach layout 2) */
export const terrainRoughOn = () => terrainRough > 0;

// ---------- height and cache ----------
// the same points are asked for several times per step (the feet: altitude, contact, controller): a small
// ring of exact (x, z) hits; cleared whenever the terrain changes (site, pads, planet)
const TH_N = 16, thX = new Float64Array(TH_N).fill(NaN), thZ = new Float64Array(TH_N), thH = new Float64Array(TH_N);
let thI = 0;
function clearTerrainCache(): void { thX.fill(NaN); }
/** m, ground height at (x, z), cached */
export function terrainHeight(x: number, z = 0): number {
  for (let i = 0; i < TH_N; i++) if (thX[i] === x && thZ[i] === z) return thH[i];
  const h = terrainHeightRaw(x, z);
  thX[thI] = x; thZ[thI] = z; thH[thI] = h; thI = (thI + 1) % TH_N;
  return h;
}
function terrainHeightRaw(x: number, z: number): number {
  const r = Math.hypot(x, z);
  if (terrainEdge && r > terrainEdge - 250) {
    const e = Math.min(1, (r - (terrainEdge - 250)) / 250);
    const outer = terrainR ? moonRelief(x, z, terrainR, terrainEdge, terrainId) : 0;
    if (e >= 1) return outer;
    return zoneWithPads(x, z, r) * (1 - e * e * (3 - 2 * e)) + outer;
  }
  return zoneWithPads(x, z, r);
}
