// Longer message-line hints computed from the state: night and battery, module docking, orbit side miss.
// Returns text and colour only; no DOM. Main entry points: nightHint, targetHint, sideHint.
import * as S from '../../../sim/index.ts';
import { fmt, fmtAlt } from '../../format.ts';
import { ballFrame } from '../../navball.ts';
import type { SimState } from '../../sim-types.ts';

/** A message and its CSS colour. */
export interface Hint { msg: string; color: string }

/** orbit levels: night side ahead or now, and does the battery last through it */
export function nightHint(s: SimState, hints: boolean): Hint | null {
  const si = S.shadowInfo(s);
  if (!si || !isFinite(si.change)) return null;
  const mmss = (t: number) => `${Math.floor(t / 60)}:${String(Math.round(t % 60)).padStart(2, '0')}`;
  const drain = Math.max(1e-3, (s.powerUse ?? 0) - (s.powerGen ?? 0)), lasts = s.battery / drain;
  const need = si.in ? si.change : si.night;
  if (si.in && lasts < need) return { msg: `BATTERIE REICHT NICHT DURCH DIE NACHT (NOCH ${mmss(si.change)}) – LAGEREGLER AUS SPART STROM`, color: 'var(--warn)' };
  if (!hints) return null;
  if (si.in && si.change > 0 && s.t > 3) return { msg: `NACHTSEITE · KEIN SOLARSTROM · SONNE IN ${mmss(si.change)}`, color: 'var(--cyan)' };
  if (!si.in && si.change < 25) return { msg: `NACHT IN ${Math.round(si.change)} s · DAUERT ${mmss(si.night)}${lasts < si.night ? ' · BATTERIE REICHT NICHT' : ''}`, color: lasts < si.night ? 'var(--warn)' : 'var(--cyan)' };
  if (!si.in && s.battery < 60 && (s.sunFace ?? 1) < 0.4 && s.throttle === 0 && s.panels === 'out') return { msg: 'BATTERIE LADEN: NASE ZUR SONNE (☀ AUF DEM NAVBALL)', color: 'var(--cyan)' };
  return null;
}

/** a module to fetch: how far, how fast, what to do */
export function targetHint(s: SimState, yaw: number): Hint {
  const tr = S.targetRel(s)!, m = (v: number) => fmt(v, 1);
  const mmss = (t: number) => `${Math.floor(t / 60)}:${String(Math.round(t % 60)).padStart(2, '0')}`;
  if (tr.far) {
    // far: choose a meeting plan, fly its burn (Ziel, thrust held), then wait for the meeting (time warp)
    const ca = S.closestApproach(s), meet = ca ? ` · BEGEGNUNG ${fmtAlt(ca.d)} IN ${mmss(ca.t)}` : '';
    if (!s.plan) return { msg: `MODUL ${fmt(tr.d / 1000, 1)} km${meet} · TREFFPLAN WÄHLEN`, color: 'var(--amber)' };
    if (!s.plan.done) {
      const mp = S.meetPlan(s, s.plan.k), dir = mp && mp.dv < 0 ? 'BREMSEN' : 'BESCHLEUNIGEN';
      if (s.sas !== 'target' && s.sasPending !== 'target') return { msg: `PLAN ${s.plan.k} RUNDE${s.plan.k > 1 ? 'N' : ''}: LAGEREGLER AUF ZIEL (Z)`, color: 'var(--amber)' };
      return s.throttle > 0 ? { msg: `PLAN · NOCH ${m(Math.abs(mp?.dv ?? 0))} m/s`, color: 'var(--amber)' } : { msg: `PLAN: SCHUB HALTEN – ${m(Math.abs(mp?.dv ?? 0))} m/s ${dir}`, color: 'var(--cyan)' };
    }
    return { msg: `KURS STEHT${meet} · ⏩`, color: 'var(--ok)' };
  }
  if (tr.near && s.sas !== 'target' && s.sasPending !== 'target') return { msg: `MODUL ${fmt(tr.portDist)} m · LAGEREGLER AUF ZIEL (Z): NASE AUFS MODUL`, color: 'var(--amber)' };
  if (tr.near) {
    // docking display: ring distance, sideways offset on the navball's axes (↔ right, ↕ up), closing speed
    const { Br, Bu } = ballFrame(s, yaw), o = tr.off;
    const ox = o.x * Br.x + o.y * Br.y + o.z * Br.z, oy = o.x * Bu.x + o.y * Bu.y + o.z * Bu.z;
    const sgn = (v: number) => `${v >= 0 ? '+' : '−'}${m(Math.abs(v))}`;
    const fast = tr.closing > S.DOCK_SPEED && tr.portDist < 15, lined = tr.offDist < 0.8;
    if (!s.uiRcs) return { msg: `MODUL ${fmt(tr.portDist)} m · RCS EINSCHALTEN (FEINSTEUERUNG)`, color: 'var(--amber)' };
    return { msg: `ANDOCKEN ${m(tr.portDist)} m · ↔ ${sgn(ox)} ↕ ${sgn(oy)} · ${m(tr.closing)} m/s`, color: fast ? 'var(--bad)' : lined ? 'var(--ok)' : 'var(--cyan)' };
  }
  if (s.sas !== 'target') return { msg: `${s.target!.name.toUpperCase()} ${fmt(tr.d)} m · LAGEREGLER AUF ZIEL (Z)`, color: 'var(--amber)' };
  return s.throttle > 0 ? { msg: `ZIEL · ${fmt(tr.d)} m · ${m(tr.closing)} m/s`, color: 'var(--cyan)' } : { msg: `ZIEL: SCHUB HALTEN – DER COMPUTER DOSIERT (${fmt(tr.d)} m)`, color: 'var(--cyan)' };
}

/** the orbit misses the base: what to do about it (null when it runs over the base, or it is too late) */
export function sideHint(s: SimState): Hint | null {
  const tm = S.trackMiss(s);
  if (!tm || Math.abs(tm.miss) < 40 || tm.ahead * s.planet.R! < 2500 || S.aeroState(s)) return null;
  if (s.sas === 'retro' && s.throttle > 0) return null; // braking anyway: the braking hints
  const km = (v: number) => fmt(Math.abs(v) / 1000, 1), mps = (v: number) => fmt(v, 1);
  const side = tm.miss > 0 ? 'LINKS' : 'RECHTS';
  if (s.sas === 'side') return s.throttle > 0 ? { msg: `SEITE · NOCH ${mps(tm.dvMag)} m/s`, color: 'var(--amber)' } : { msg: `SEITE: SCHUB, BIS DIE BAHN ÜBER DER BASIS LIEGT (${mps(tm.dvMag)} m/s)`, color: 'var(--cyan)' };
  if (tm.best > 3) return { msg: `BAHN ${km(tm.miss)} KM NEBEN DER BASIS · SEITE IN ${fmt(tm.best)} s (${mps(tm.dvBest)} m/s)`, color: 'var(--cyan)' };
  return { msg: `JETZT: LAGEREGLER AUF SEITE (S) · ${mps(tm.dvMag)} m/s`, color: 'var(--amber)' };
}
