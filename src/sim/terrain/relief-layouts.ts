// Data only: the hand-placed relief features of each orbit planet (rilles, canyons, volcano, hero crater).
// No code and no dependencies; changing a number changes the terrain the flight model lands on.
// Entry point: LAYOUTS (keyed by planet id), read by relief-features.ts.

/** one canyon / rille / graben in flat metres: end points (x0, z0)-(x1, z1), half width, depth, meander amplitude */
export type ArcDef = [x0: number, z0: number, x1: number, z1: number, width: number, depth: number, meander: number];
/** hand-placed features of one planet; style picks the colouring, mount the height of the ranges (m) */
export interface PlanetLayout {
  style: number; mount: number; craterK?: number;
  arcs: ArcDef[];
  volcano: [x: number, z: number, radius: number, height: number, caldera: number, depth: number] | null;
  hero: [x: number, z: number, radius: number, depth: number] | null;
}

// ---- hand-placed features per planet (flat coords: x, z = arc length from the pad; the approach runs
// along -x at z = 0) ----
export const LAYOUTS: Record<string, PlanetLayout> = {
  'luna-orbit': {
    style: 0, mount: 170,
    // [x0, z0, x1, z1, width, depth, meander amplitude]
    arcs: [[-3650, -2900, -3250, 3100, 110, 40, 70],      // sinuous rille across the approach
           [-9500, -3800, -1800, -8800, 320, 70, 0],     // long graben to the south
           [2500, 4200, 9500, 900, 160, 45, 90],         // rille beyond the pad
           [-11000, 2600, -4200, 5600, 240, 55, 30]],    // graben to the north
    volcano: null,
    hero: [-7400, -1500, 480, 70],                       // fresh rayed crater: x, z, radius, depth
  },
  'mars-orbit': {
    style: 1, mount: 140,
    arcs: [[-8200, -3600, -2500, 3400, 430, 130, 140],   // "Valles": wide canyon across the approach
           [-13000, 1200, -6000, 7600, 170, 60, 60],
           [1500, -5200, 8000, -1200, 220, 70, 80],
           [-4200, -9000, 2600, -6800, 120, 40, 50]],
    volcano: [-7600, 3600, 1900, 380, 320, 90],          // x, z, base radius, height, caldera radius, depth
    hero: null,
  },
  'terra-orbit': {
    style: 2, mount: 300, craterK: 0.15,
    arcs: [[-12000, -2600, -5200, 3400, 210, 38, 170],   // river valley across the approach
           [-6000, -9000, 1800, -4800, 260, 45, 190],
           [2600, 3400, 11000, 6400, 180, 30, 150],
           [-15000, 5200, -9000, 9800, 240, 40, 160]],
    volcano: null, hero: null,
  },
  'brontes-orbit': {
    style: 3, mount: 230, craterK: 0.35,
    arcs: [[-14000, -4200, -6400, 3000, 520, 160, 90],   // deep rift across the approach
           [-4200, 4600, 4800, 8800, 200, 70, 60],
           [-9000, -10000, -1200, -6800, 160, 55, 70],
           [3000, -3000, 9800, -7600, 260, 80, 40]],
    volcano: [-10500, 4800, 2400, 450, 420, 120],
    hero: null,
  },
};
