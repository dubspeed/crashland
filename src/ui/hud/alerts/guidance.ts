// Flight guidance messages: deorbit and fine control, braking for the chute, docking, side miss,
// aerobraking, braking countdown, landing thrust. First match wins; no DOM. Main entry point: guidance.
import * as S from '../../../sim/index.ts';
import { fmt } from '../../format.ts';
import { sideHint, targetHint } from './hints.ts';
import { alert } from './types.ts';
import type { Alert, AlertContext } from './types.ts';

/** The current piece of guidance, or null. */
export function guidance({ s, yaw, alt, d, burnAlt, hints, fh }: AlertContext): Alert | null {
  const p = s.planet;
  if (hints && p.deorbitAt && s.pred && alt > 4000 && Math.hypot(s.pred.x, s.pred.z) < 60 && Math.hypot(s.vx, s.vz) > 80) { const lim0 = s.limit0 ?? p.limit0 ?? 0.5;
    const msg = s.throttle > 0 ? 'KREUZ AUF DEM PAD – SCHUB AUS' : s.limit < lim0 * 0.8 ? `KURS STIMMT – SCHUBGRENZE ZURÜCK AUF ${Math.round(lim0 * 100)} %` : 'KURS STIMMT – WIEDEREINTRITT, LAGEREGLER AUF BREMSEN'; return alert(msg, 'var(--ok)', s.throttle > 0); }
  if (s.fineBurn) return alert('FEINREGELUNG – KREUZ WANDERT ZUM PAD', 'var(--cyan)', false);
  if (fh) {
    // deorbit fine control as advice: the cross reacts to every m/s now
    const pct = Math.round(fh.limit * 100), long = s.pred!.x > 0;
    // within ~300 m the steerable canopy does the rest
    const close = fh.d < 300;
    let msg: string;
    if (s.throttle > 0) msg = s.limit > fh.limit + 0.015 ? `FEIN: SCHUB AUF ${pct} % – KREUZ NAHE AM ZIEL` : `FEIN: GUT · KREUZ ${fmt(fh.d)} m VOM ZIEL`;
    else if (close) msg = `KURS STIMMT – ${fmt(fh.d)} m MIT DEM SCHIRM STEUERN`;
    else msg = long ? `KREUZ ${fmt(fh.d)} m HINTER DEM ZIEL – WEITER BREMSEN (≤ ${pct} %)` : `ZU VIEL GEBREMST – KREUZ ${fmt(fh.d)} m VOR DEM ZIEL`;
    return alert(msg, s.throttle > 0 || long ? 'var(--cyan)' : close ? 'var(--ok)' : 'var(--warn)', false);
  }
  if (hints && S.brakeForChute(s)) {
    // hint only: the thrust that keeps the crew below their G limit (the air already brakes hard)
    const rec = S.chuteBrakeLimit(s), pct = Math.round(rec * 20) * 5;
    const how = pct >= 5 ? ` · SCHUB ≤ ${pct} %` : ' · LUFT BREMST GENUG';
    const msg = (s.throttle > 0 ? 'BREMSEN … BIS DER SCHIRM GEHT' : 'FÜR DEN SCHIRM BREMSEN') + how;
    return alert(msg, 'var(--amber)', s.throttle === 0);
  }
  if (s.target?.dock && S.targetRel(s)) { const h = targetHint(s, yaw); return alert(h.msg, h.color, false); }
  if (hints && sideHint(s)) { const h = sideHint(s)!; return alert(h.msg, h.color, false); }
  if (hints && S.aeroState(s)) {
    // too high to land from: lower the low point into the air and let it brake over a few laps (time warp)
    const ae = S.aeroState(s)!, km = (v: number) => fmt(v / 1000, 1);
    let msg: string;
    if (ae.phase === 'high') msg = s.throttle > 0 ? `TIEFPUNKT ${km(ae.pe)} KM → ${km(ae.target)} KM` : `HOHER ORBIT · TIEFPUNKT AUF ${km(ae.target)} KM SENKEN = LUFTBREMSE`;
    else msg = s.throttle > 0 ? `TIEFPUNKT ${km(ae.pe)} KM · HOCHPUNKT ${km(ae.ap)} KM` : `LUFTBREMSE · HOCHPUNKT ${km(ae.ap)} KM, LANDEN UNTER ${km(ae.land)} KM · ⏩`;
    return alert(msg, 'var(--cyan)', false);
  }
  if (hints && S.orbitGuide(s)) {
    // orbit level: count down to the braking burn, then keep burning until the orbit speed is gone
    const og = S.orbitGuide(s)!;
    if (s.throttle > 0) return alert(`BREMSEN · ${fmt(og.vh)} m/s`, 'var(--amber)', false);
    else if (og.brakeIn > 2.5) return alert(`ORBIT ${fmt(og.vh)} m/s · BREMSEN IN ${fmt(og.brakeIn)} s`, 'var(--cyan)', false);
    else return alert(og.brakeIn > -8 ? 'JETZT BREMSEN (LAGEREGLER: BREMSEN)' : 'ZU SPÄT – BREMSEN!', 'var(--amber)');
  }
  if (hints && s.chute === 'open' && p.rho > 0.5 && s.throttle === 0 && s.limit < (s.limit0 ?? p.limit0 ?? 0.5) * 0.8 && alt > 150) return alert(`SCHUBGRENZE FÜR DIE LANDUNG HOCHSETZEN (${Math.round((s.limit0 ?? p.limit0 ?? 0.5) * 100)} %)`, 'var(--cyan)', false);
  if (hints && s.powered && s.vy < -0.5 && isFinite(d) && alt <= burnAlt && s.throttle < 0.95 * s.limit) return alert('BURN!');
  return null;
}
