// predictImpact: where the lander touches down without thrust. The flight computer, the cross on the ground and
// the orbit map use it; advance() refreshes s.pred with it. Repeats the drag, wind and curvature laws of
// step/aero.ts and orbit/frame.ts in a coarser loop: change them together. Does not change the state.
import { windAt } from './atmosphere.ts';
import { CHUTE_MAX_ALT } from './chute.ts';
import { BODY_CDA, CHUTE_QMAX, CHUTE_SAFE, G0 } from './constants.ts';
import { massProps } from './mass.ts';
import { gLimitOf, hasPart } from './ship-parts.ts';
import { terrainHeight } from './terrain/height.ts';
import type { Impact, SimState } from './types/index.ts';

/** Where the lander would touch down if nothing changes from now on (no thrust): gravity, drag with the
 *  current canopy, wind and its shear included. Returns { x, z, t } or null if it never gets there.
 *  path: if given, the flown points are added as x, y, x, y, ... (m) */
export function predictImpact(s: SimState, path: number[] | null = null): Impact | null {
  const { m } = massProps(s);
  let chuteK = s.chute === 'open' && s.planet.rho > 0 ? s.chuteInflate : 0;
  // orbit levels with thick air: assume the chute opens as soon as it is safe (that is what the HUD asks
  // for), otherwise the cross lies kilometres long and a burn "until the cross is on the pad" falls short
  const planChute = s.planet.orbit && s.planet.rho > 0.5 && s.chute === 'stowed' && hasPart(s, 'chute');
  const mustBrake = (m * s.planet.g) / BODY_CDA > CHUTE_QMAX * CHUTE_SAFE; // terminal pressure above the canopy limit
  const gSafe = gLimitOf(s) * 0.95 * G0;
  let lastQ = Infinity;
  let x = s.x, y = s.y, z = s.z, vx = s.vx, vy = s.vy, vz = s.vz, t = 0;
  const h = s.planet.orbit ? 0.2 : 0.1;
  const P = s.planet, air = P.rho > 0, orb = !!(P.orbit && P.R), R = P.R!;
  for (let i = 0, n = s.planet.orbit ? 2000 : 1200; i < n; i++) {
    if (path && i % 5 === 0) path.push(x, y);
    const ground = s.planet.orbit && y > 600 ? -1e9 : terrainHeight(x, z);
    if (y <= ground) { if (path) path.push(x, y); return { x, z, t }; }
    const alt = ground < -1e8 ? y : y - ground;
    // air drag (and the planned chute / braking burn); in vacuum all of it is exactly zero
    let k = 0, rx = vx, rz = vz;
    if (air) {
      const w = windAt(s, alt, s.t + t);
      rx = vx - w.x; rz = vz - w.z;
      const v = Math.hypot(rx, vy, rz);
      const rho = s.planet.rho * Math.exp(-Math.max(0, y) / s.planet.H);
      const q = 0.5 * rho * v * v;
      const qRate = lastQ === Infinity ? 0 : (q - lastQ) / h;
      // (where the canopy is never safe at terminal speed, Brontes, the HUD asks you to brake with the engine
      // below the chute altitude until it is safe, then open it)
      if (planChute && chuteK === 0 && vy < -10 && alt < CHUTE_MAX_ALT(s.planet) && q + Math.max(0, qRate) * 3 <= CHUTE_QMAX * CHUTE_SAFE) chuteK = 1;
      lastQ = q;
      // ...and until then the braking burn the HUD asks for (current thrust limit, against the airflow)
      const Fd = q * BODY_CDA + Math.min(q * s.spec.chuteCda * chuteK, chuteK > 0 ? s.spec.chuteFmax : 0);
      // the braking burn at the thrust the HUD recommends (crew-safe together with the air drag)
      const brake = planChute && mustBrake && chuteK === 0 && vy < -10 && alt < CHUTE_MAX_ALT(s.planet)
        ? Math.max(0.05 * s.spec.fMax / m, Math.min(s.spec.fMax / m, gSafe - Fd / m)) : 0; // not the current limiter
      k = v > 0.01 ? -Fd / v / m - brake / v : 0;
    }
    // curvature (as curvature(), written out: no object per step)
    let gy = P.g, ax = 0, az = 0, kx = 1, kz = 1;
    if (orb) {
      const r = R + y, tb = Math.tan(z / R), kk = R / r;
      gy = P.g * (R / r) ** 2 - (vx * vx + vz * vz) / r; ax = (-vx * vy + vx * vz * tb) / r; az = (-vz * vy - vx * vx * tb) / r;
      kz = kk; kx = kk / Math.cos(z / R);
    }
    vx += (k * rx + ax) * h; vy += (k * vy - gy) * h; vz += (k * rz + az) * h;
    x += vx * kx * h; y += vy * h; z += vz * kz * h; t += h;
  }
  return null;
}
