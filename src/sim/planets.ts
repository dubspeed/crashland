// The planets: PLANETS (approach levels) and ORBIT_PLANETS (orbit levels) as data, plus helpers that say which
// surface is drawn for a planet. New planets go here; the fields are explained in types/planet.ts.
// No flight code. Planet-specific tuning elsewhere: round.ts APPROACH_SIDE, parts/warnings.ts DV_NEED.
import type { Planet } from './types/index.ts';

/** approach levels: start 900-1800 m up (times 0.5 or 2 by ALT_LEVELS); no curvature (the ground itself has relief) */
export const PLANETS: Planet[] = [
  { id: 'luna', surface: 'luna-orbit', name: 'Luna', g: 1.62, alt: 900, vy: -60, vx: 3, tilt: 2, solar: 1.0, fuel: 175, rho: 0, H: 1, atmo: 'keine', drift: 0,
    text: 'Wenig Schwerkraft. Zum Üben.',
    sky: 0x05060c, fog: 0x05060c, ground: 0x9b9a96, ground2: 0x6c6b68, sun: 0xffffff, stars: true },
  { id: 'mars', surface: 'mars-orbit', name: 'Mars', g: 3.71, alt: 1500, vy: -110, vx: -4, tilt: -3, solar: 0.45, fuel: 305, rho: 0.02, H: 11000, atmo: 'sehr dünn', drift: 4,
    text: 'Schwache Sonne, Schirm hilft wenig.',
    sky: 0xd4a27c, fog: 0xc89670, ground: 0xb4552f, ground2: 0x7d3a22, sun: 0xffe2c4 },
  { id: 'terra', surface: 'terra-orbit', name: 'Terra', g: 9.81, alt: 1800, vy: -165, vx: 5, tilt: 4, solar: 0.75, fuel: 200, rho: 1.225, H: 8500, atmo: 'normal', drift: 17,
    text: 'Hitze beim Eintritt, Schirm hilft.',
    sky: 0x8ec5ff, fog: 0xa9d2ff, ground: 0x5f9a4c, ground2: 0x7a6145, sun: 0xffffff },
  { id: 'brontes', surface: 'brontes-orbit', name: 'Brontes', g: 15.2, alt: 1800, vy: -90, vx: -3, tilt: -2, solar: 0.3, fuel: 230, rho: 2.8, H: 7000, atmo: 'dicht', drift: 20,
    text: 'Supererde. Erst bremsen, dann Schirm.',
    sky: 0x3b2f5c, fog: 0x463868, ground: 0x2f6e6a, ground2: 0x1f4442, sun: 0xd8c8ff },
];

// orbit level (experimental): a small moon, start on a circular orbit, deorbit and land on the target
export const ORBIT = { R: 10000, alt: 1500, downrange: 6000, edge: 1250 };
export const ORBIT_PLANETS: Planet[] = [
  { id: 'luna-orbit', name: 'Luna Orbit', orbit: true, R: ORBIT.R, edge: ORBIT.edge, g: 1.62, alt: ORBIT.alt, downrange: ORBIT.downrange, vy: 0, vx: 0, tilt: 0, solar: 1.0, fuel: 430,
    rho: 0, H: 1, atmo: 'keine', drift: 0, text: 'Bahngeschwindigkeit abbauen, dann landen.',
    sky: 0x05060c, fog: 0x05060c, ground: 0x9b9a96, ground2: 0x6c6b68, sun: 0xffffff, stars: true },
  // Mars: the thin air is squeezed into a short scale height so it fits the small planet. High up the
  // orbit barely decays; lower down the air brakes (and warms) the lander and the chute helps a bit.
  { id: 'mars-orbit', name: 'Mars Orbit', orbit: true, R: ORBIT.R, edge: ORBIT.edge, g: 3.71, alt: 2500, downrange: 9000, cueLead: 2, vy: 0, vx: 0, tilt: 0, solar: 0.45, fuel: 650, aero: { pe: 4300, top: 4700, land: 5000 },
    rho: 0.02, H: 1100, atmo: 'sehr dünn', drift: 4, text: 'Dünne Luft bremst mit, Schirm hilft etwas.',
    sky: 0xd4a27c, fog: 0xc89670, ground: 0xb4552f, ground2: 0x7d3a22, sun: 0xffe2c4 },
  // Terra and Brontes: thick air squeezed into a thin shell so the orbit sits above it. Only a short
  // deorbit burn is needed (until the cross is on the pad), then the air brakes: heat, then parachute.
  { id: 'terra-orbit', name: 'Terra Orbit', orbit: true, R: ORBIT.R, edge: ORBIT.edge, g: 9.81, alt: 8000, downrange: 20000, deorbitAt: 13000, vy: 0, vx: 0, tilt: 0, solar: 0.75, fuel: 330, aero: { pe: 7000, top: 7600, land: 10400 },
    rho: 1.225, H: 1000, heatK: 0.6, atmo: 'normal', drift: 17, text: 'Wiedereintritt: Hitze, dann Schirm.',
    sky: 0x8ec5ff, fog: 0xa9d2ff, ground: 0x5f9a4c, ground2: 0x7a6145, sun: 0xffffff },
  { id: 'brontes-orbit', name: 'Brontes Orbit', orbit: true, R: ORBIT.R, edge: ORBIT.edge, g: 15.2, alt: 9000, downrange: 26000, deorbitAt: 18500, limit0: 0.75, vy: 0, vx: 0, tilt: 0, solar: 0.3, fuel: 420, aero: { pe: 8200, top: 8800, land: 11700 },
    rho: 2.8, H: 1000, heatK: 0.6, atmo: 'dicht', drift: 20, text: 'Glühender Eintritt, Schirm erst spät.',
    sky: 0x3b2f5c, fog: 0x463868, ground: 0x2f6e6a, ground2: 0x1f4442, sun: 0xd8c8ff },
];
/** the default orbit planet (Luna) */
export const ORBIT_PLANET = ORBIT_PLANETS[0];
/** radius of the sphere a planet is drawn on (orbit levels: their R; normal levels: the shared moon size,
 *  rendering only - their flight model stays flat) and the layout of its surface features */
export function surfaceR(p: Planet): number { return p.R || (p.surface ? ORBIT.R : 0); }
/** id of the surface layout (features) to use for a planet */
export function surfaceId(p: Planet): string { return p.surface ?? p.id; }
/** m from the pad where the landing-zone relief ends */
export function surfaceEdge(p: Planet): number { return p.edge ?? ORBIT.edge; }
