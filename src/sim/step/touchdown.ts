// Step phase 8: touchdown. When the lowest foot reaches the ground: grade it, collect the reasons for a crash
// (German UI texts), check the cargo, end the flight. Sets touch, status, reason, cargo, unevenDamage.
import { classifyCrash } from '../crash.ts';
import { altitude, feet, tiltDeg } from '../geometry.ts';
import { grade, UNEVEN_TIP } from '../landing-grades.ts';
import type { SimState, TouchGrades } from '../types/index.ts';

/** does nothing while the lander is above the ground */
export function touchDown(s: SimState): void {
  const alt = altitude(s);
  if (alt <= 0) {
    const tilt = tiltDeg(s);
    const hs = feet(s).map((f) => f[3]);
    const sink = -s.vy, drift = Math.hypot(s.vx, s.vz);
    const L = s.spec.land;
    const g: TouchGrades = { vy: grade(sink, L.vy), vx: grade(drift, L.vx), tilt: grade(tilt, L.tilt) };
    const why: string[] = [];
    const r1 = (v: number) => +v.toFixed(1);
    if (g.vy === 3) why.push(`zu schnell (${sink.toFixed(1)} m/s, max ${r1(L.vy[2])})`);
    if (g.vx === 3) why.push(`seitliche Drift (${drift.toFixed(1)} m/s, max ${r1(L.vx[2])})`);
    if (g.tilt === 3) why.push(`zu schräg (${tilt.toFixed(0)}°, max ${Math.round(L.tilt[2])}°)`);
    // uneven ground: within the legs' range fine, up to UNEVEN_TIP times it the gear takes damage, beyond it tips over
    const spread = Math.max(...hs) - Math.min(...hs), fmt1 = (v: number) => String(Math.round(v * 10) / 10).replace('.', ',');
    if (spread > s.spec.uneven * UNEVEN_TIP) why.push(`Gelände zu uneben, umgekippt (${fmt1(spread)} m Höhenunterschied, max ${fmt1(s.spec.uneven * UNEVEN_TIP)})`);
    else if (spread > s.spec.uneven) { g.uneven = 2; s.unevenDamage = spread; }
    if (s.lost.legs) why.push('Landebeine verglüht');
    // base: landed on (or against) a module that is already there
    const hit = s.obstacles.find((o) => Math.hypot(s.x - o.x, s.z - o.z) < o.r + s.spec.footX * 0.85);
    if (hit) why.push(`auf ${hit.name} gelandet`);
    const overall = why.length ? 3 : Math.max(g.vy, g.vx, g.tilt, g.uneven ?? 0);
    // crash energy 0..1: how violent the impact was (drives debris and explosion size)
    const energy = Math.min(1, Math.max(0, (sink - L.vy[2]) / 18 + (drift - L.vx[2]) / 25 + 0.1));
    s.touch = { vy: sink, vx: drift, tilt, grades: g, grade: overall, energy };
    if (overall === 3) s.touch.crash = classifyCrash(s, sink, drift);
    s.status = overall === 3 ? 'crashed' : 'landed';
    if (s.spec.payload) {
      if (s.status === 'landed' && !s.cargoDamaged && sink > s.spec.payload.touch) s.cargoDamaged = 'Aufsetzen';
      s.cargo = s.status !== 'landed' ? 'lost' : s.cargoDamaged ? 'damaged' : 'intact';
    }
    s.reason = why.join(', ');
    s.y -= alt; // snap to ground
  }
}
