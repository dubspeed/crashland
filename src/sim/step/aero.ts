// Step phase 3: aerodynamics, i.e. body drag and parachute against the airflow relative to the lander, and the
// torque they cause. Sets wind, q, drag, chute inflation; turns the lander (w, wb). The resulting force is
// returned and applied in step/motion.ts. predict.ts repeats the drag law.
import { density, WIND_ARM, WIND_ARM_PANELS, windAt, type Wind } from '../atmosphere.ts';
import { BODY_CDA, CHUTE_ARM, CHUTE_INFLATE, CHUTE_QMAX } from '../constants.ts';
import { upVector } from '../geometry.ts';
import { hasPart } from '../ship-parts.ts';
import type { SimState } from '../types/index.ts';

/** airflow of this step: wind, speed v through the air (m/s), air force dx / dy / dz (N) */
export interface AirFlow { wind: Wind; v: number; dx: number; dy: number; dz: number }

/** I: inertia, kg·m² */
export function applyAir(s: SimState, I: number, dt: number): AirFlow {
  const p = s.planet;
  const wind = windAt(s);
  s.windNow = wind.speed; s.windX = wind.x; s.windZ = wind.z;
  const rx = s.vx - wind.x, rz = s.vz - wind.z;
  const v = Math.hypot(rx, s.vy, rz);
  const qNew = 0.5 * density(s) * v * v;
  // trend of the dynamic pressure (Pa/s, smoothed): rising means the chute would see more than it does now
  s.qRate = (s.qRate ?? 0) + (((qNew - (s.q ?? qNew)) / dt) - (s.qRate ?? 0)) * Math.min(1, dt * 2);
  s.q = qNew;
  s.maxQ = Math.max(s.maxQ, s.q);
  if (s.chute === 'open') {
    s.chuteT += dt;
    const k = Math.min(1, s.chuteT / CHUTE_INFLATE);
    s.chuteInflate = k * k * (3 - 2 * k);
    if (s.planet.rho > 0 && s.q > CHUTE_QMAX && s.chuteInflate > 0.2) s.chute = 'torn';
  } else s.chuteInflate = Math.max(0, s.chuteInflate - dt * 2);
  // reefed canopy: opens only as far as the riser load allows
  const CDA = s.spec.chuteCda, FMX = s.spec.chuteFmax;
  const chuteCda = s.chute === 'open' && s.planet.rho > 0 ? Math.min(CDA * s.chuteInflate, FMX / Math.max(s.q, 1)) : 0;
  s.chuteOpen = chuteCda / CDA; // 0..1 how far the canopy is actually open
  const Fd = s.q * (BODY_CDA + chuteCda);
  s.drag = Fd;
  const k = v > 0.01 ? -Fd / v : 0;
  const dx = k * rx, dy = k * s.vy, dz = k * rz;
  s.dragX = dx; s.dragZ = dz; // horizontal air force, used by Retro 2 as feed-forward
  // side force acts above the CoM and tips the lander downwind (body drag only, the canopy hangs free)
  const ks = v > 0.01 ? (-s.q * BODY_CDA) / v : 0;
  const arm = WIND_ARM + (WIND_ARM_PANELS - WIND_ARM) * (1 - s.panelFold) * (hasPart(s, 'solarL') || hasPart(s, 'solarR') ? 1 : 0);
  // torque = arm * u x F_perp, with F_perp the part of the body drag across the lander's axis. Upright this is
  // exactly the old side-wind model; engine first into the flow (u against the airflow) it vanishes and is
  // stable, so a lander lying in the airstream from orbit doesn't tumble
  if (!p.orbit) {
    // normal levels: the original side-wind model (horizontal airflow only), tuned and played as is
    s.windTorque = -arm * ks * rx;
    s.windTorqueB = arm * ks * rz;
  } else {
    const u0 = upVector(s), Fx = ks * rx, Fy = ks * s.vy, Fz = ks * rz;
    const along = Fx * u0.x + Fy * u0.y + Fz * u0.z;
    const px = Fx - along * u0.x, py = Fy - along * u0.y, pz = Fz - along * u0.z;
    s.windTorque = arm * (u0.x * py - u0.y * px);  // z component of u x F_perp
    s.windTorqueB = arm * (u0.y * pz - u0.z * py); // x component
  }
  s.w += (s.windTorque / I) * dt;
  s.wb += (s.windTorqueB / I) * dt;
  if (s.chute === 'open' && s.planet.rho > 0 && s.chuteInflate > 0.05) {
    // canopy hangs above the CoM and pulls the lander upright
    const pull = s.q * CDA * Math.min(s.chuteInflate, FMX / Math.max(s.q, 1) / CDA) * CHUTE_ARM;
    s.w += ((-Math.sin(s.a) * pull - s.w * pull * 0.6) / I) * dt;
    s.wb += ((-Math.sin(s.b) * pull - s.wb * pull * 0.6) / I) * dt;
  }
  return { wind, v, dx, dy, dz };
}
