// Which way the nose should point in each attitude mode: modeTargets returns the target angles (roll a, pitch b)
// for Bremsen (retro), Seite, Ziel and the realistic modes; Landen (retro2) has its own file.
// Ziel and Seite switch themselves back to Bremsen when they are done (s.sas, events).
import { SIDE_DONE } from '../constants.ts';
import { altitude } from '../geometry.ts';
import { normalLocal } from '../orbit/frame.ts';
import { trackMiss } from '../orbit/ground-track.ts';
import { sunLocal } from '../orbit/sunlight.ts';
import { maneuver } from '../rendezvous/maneuver.ts';
import { targetRel } from '../rendezvous/target.ts';
import type { SimState, Vec3 } from '../types/index.ts';

/** attitude targets (a, b) that turn the nose toward unit vector D along the shortest way: the turn split onto
 *  the two tilt axes from where the nose is now (no absolute angles, so no jumps at the angles' ambiguities:
 *  near the axis where b hardly moves the nose, b first turns the a-axis round, then a does the turn) */
function attTarget(s: SimState, D: Vec3): [number, number] {
  const ca = Math.cos(s.a), sa = Math.sin(s.a), cb = Math.cos(s.b), sb = Math.sin(s.b);
  const N = { x: -sa, y: ca * cb, z: ca * sb };
  const Ja = { x: -ca, y: -sa * cb, z: -sa * sb }, sg = ca < 0 ? -1 : 1, Jb = { x: 0, y: -sb * sg, z: cb * sg };
  const nd = Math.max(-1, Math.min(1, N.x * D.x + N.y * D.y + N.z * D.z)), th = Math.acos(nd);
  let P = { x: D.x - N.x * nd, y: D.y - N.y * nd, z: D.z - N.z * nd };
  const pl = Math.hypot(P.x, P.y, P.z);
  if (pl < 1e-6) { if (th < 0.01) return [s.a, s.b]; P = Ja; } else P = { x: P.x / pl, y: P.y / pl, z: P.z / pl };
  const da = th * (P.x * Ja.x + P.y * Ja.y + P.z * Ja.z), db = (th * (P.x * Jb.x + P.y * Jb.y + P.z * Jb.z)) / Math.max(0.25, Math.abs(ca));
  return [s.a + da, s.b + db];
}
/** target angles [a, b] in rad for the current mode; thr = thrust 0..1, aThr = its acceleration in m/s² */
export function modeTargets(s: SimState, thr: number, aThr: number): [number, number] {
  const p = s.planet;
  // retro leans so the thrust's sideways part kills the drift in about a second
  const lean = (v: number) => Math.max(-0.17, Math.min(0.17, Math.asin(Math.max(-1, Math.min(1, (v * 0.8) / Math.max(aThr, 1))))));
  let tA = s.sas === 'retro' && thr > 0 ? lean(s.vx) : 0;
  let tB = s.sas === 'retro' && thr > 0 ? -lean(s.vz) : 0;
  if (s.sas === 'retro' && p.orbit) {
    // orbit level: point the engine against the velocity (any angle), so it can brake the orbital speed and
    // shield the lander on entry. Slow and low it becomes the normal capped retro lean again: near the end
    // of a burn the velocity direction is meaningless and would tip the lander over
    const vh = Math.hypot(s.vx, s.vz), v = Math.hypot(vh, s.vy);
    // (under an open canopy it hangs straight instead of fighting the chute)
    // only while there is real speed: when a burn overshoots, the velocity passes through zero and its direction
    // flips by up to 180° within a second, which would spin the lander around (then: the capped lean)
    if (v > 0.5 && (vh > 25 || altitude(s) > 400) && !(s.chute === 'open' && p.rho > 0)) {
      const rA = Math.atan2(s.vx, -s.vy), rB = -Math.asin(Math.max(-1, Math.min(1, s.vz / v)));
      if (v > 25 || Math.hypot(rA - s.a, rB - s.b) < 0.6) { tA = rA; tB = rB; }
    }
  }
  // realistic modes: the nose along a real direction (prograde, orbit normal, radial, the target); thrust is the pilot's
  if (s.settings?.realistic && ['pro', 'nrm', 'anrm', 'radout', 'radin', 'tgt', 'atgt'].includes(s.sas as string)) {
    let D: Vec3 | null = null;
    const v = Math.hypot(s.vx, s.vy, s.vz);
    if (s.sas === 'pro') D = v > 0.5 ? { x: s.vx / v, y: s.vy / v, z: s.vz / v } : null;
    else if (s.sas === 'nrm' || s.sas === 'anrm') { const n = normalLocal(s), k = s.sas === 'nrm' ? 1 : -1; D = n ? { x: n.x * k, y: n.y * k, z: n.z * k } : null; }
    else if (s.sas === 'radout') D = { x: 0, y: 1, z: 0 };
    else if (s.sas === 'radin') D = { x: 0, y: -1, z: 0 };
    else { const tr = targetRel(s), k = s.sas === 'tgt' ? 1 : -1; D = tr ? { x: tr.u.x * k, y: tr.u.y * k, z: tr.u.z * k } : null; }
    if (D) [tA, tB] = attTarget(s, D); else { tA = s.a; tB = s.b; }
  }
  if (s.sas === 'target' && p.orbit) {
    // Ziel: the nose along the speed change that brings the lander to the module
    const tr = targetRel(s);
    const mvp = tr?.far ? maneuver(s) : null;
    if (tr && tr.near) [tA, tB] = attTarget(s, tr.u); // close: the nose (our port) on the module, translate with RCS
    else if (tr?.far) {
      // the plan's burn; otherwise, waiting for the meeting: the panels (the nose) toward the sun, to charge
      if (mvp && mvp.mag > 0.1) { const l = mvp.mag; [tA, tB] = attTarget(s, { x: mvp.dv.x / l, y: mvp.dv.y / l, z: mvp.dv.z / l }); }
      else { const sl = (s.daylight ?? 1) > 0.5 ? sunLocal(s) : null; if (sl) [tA, tB] = attTarget(s, sl); else { tA = s.a; tB = s.b; } }
    }
    // middle: aim along the approach burn only when there is a real one to fly (no chasing small wobbles, which
    // costs the attitude jets' power); in between, keep the attitude
    else if (tr && (tr.dvMag > 0.5 || (s.throttle > 0 && tr.dvMag > 0.15))) { const l = tr.dvMag; [tA, tB] = attTarget(s, { x: tr.dv.x / l, y: tr.dv.y / l, z: tr.dv.z / l }); }
    else if (tr) { tA = s.a; tB = s.b; }
    else { tA = s.a; tB = s.b; }
    if (!tr && s.sasPending === undefined) s.sas = 'retro'; // docked (or gone): back to Bremsen
  }
  if (s.sas === 'side' && p.orbit) {
    // Seite: the nose (thrust) along the sideways speed change that swings the orbit plane over the base
    const tm = trackMiss(s);
    if (tm && tm.dvMag > SIDE_DONE) {
      const l = tm.dvMag, D = { x: tm.dv.x / l, y: tm.dv.y / l, z: tm.dv.z / l };
      [tA, tB] = attTarget(s, D);
    } else { tA = s.a; tB = s.b; }
    // done (the orbit runs over the base) and the engine off: back to Bremsen by itself
    if ((!tm || tm.dvMag <= SIDE_DONE) && thr === 0 && s.sasPending === undefined) { s.sas = 'retro'; s.events.push({ type: 'sideDone', t: s.t }); }
  }
  return [tA, tB];
}
