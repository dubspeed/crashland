// Types of the planet records (data in planets.ts). One interface covers both level kinds: approach levels
// (start 900-1800 m up, times 0.5 or 2 by ALT_LEVELS; no curvature, the ground itself has relief) and orbit
// levels (`orbit: true`, sphere of radius R).
// Types only, no code. Units: m, m/s, kg, degrees where noted.

/** Aerobraking heights of an orbit planet with air (m above the surface), see orbit/info.ts aeroState. */
export interface AeroLevels {
  /** low point (periapsis) that brakes in a few passes */
  pe: number;
  /** where the air starts to brake noticeably */
  top: number;
  /** high point (apoapsis) low enough to land from */
  land: number;
}

export interface Planet {
  id: string;
  /** display name (German UI) */
  name: string;
  /** short menu text (German UI) */
  text: string;

  // --- kind of level and geometry ---
  /** true: orbit level (start on a circular orbit, curved surface) */
  orbit?: boolean;
  /** m, radius of the sphere; only orbit levels have one */
  R?: number;
  /** m from the pad where the landing-zone relief fades into the planet's own relief */
  edge?: number;
  /** approach levels: id of the orbit planet whose surface layout is drawn */
  surface?: string;

  // --- gravity and air ---
  /** m/s², gravity at the surface */
  g: number;
  /** kg/m³, air density at the surface (0 = vacuum) */
  rho: number;
  /** m, scale height of the air */
  H: number;
  /** factor on the aerodynamic heating (default 1) */
  heatK?: number;
  /** air description (German UI) */
  atmo: string;
  /** s, start offset upwind per m/s of wind speed */
  drift: number;
  aero?: AeroLevels;

  // --- start of the flight ---
  /** m, start height */
  alt: number;
  /** m/s, vertical start speed (approach levels, negative = falling) */
  vy: number;
  /** m/s, sideways start speed (approach levels) */
  vx: number;
  /** degrees, start tilt */
  tilt: number;
  /** kg, fuel for the standard tanks */
  fuel: number;
  /** 0..1, sunlight on the ground */
  solar: number;

  // --- orbit levels only ---
  /** m, distance before the pad at the start */
  downrange?: number;
  /** m before the pad where the short deorbit burn starts (thick air); its presence marks "thick air" planets */
  deorbitAt?: number;
  /** s, how much earlier than the default the braking cue comes */
  cueLead?: number;
  /** 0..1, thrust limiter at the start (default 0.5) */
  limit0?: number;
  /** m, low point of the start orbit if it is an ellipse (orbit override) */
  pe?: number;
  /** m, how far the orbit passes to the side of the pad, + = north / +z (orbit override) */
  miss?: number;
  /** factor on the circular orbit speed at the start (orbit override) */
  vK?: number;

  // --- colours for the renderer (0xrrggbb) ---
  sky: number;
  fog: number;
  ground: number;
  ground2: number;
  sun: number;
  /** stars visible (no air) */
  stars?: boolean;
}

/** settings.orbit: another start orbit than the planet's own (base and rescue missions) */
export type OrbitOverride = Partial<Pick<Planet, 'alt' | 'pe' | 'miss' | 'downrange' | 'deorbitAt' | 'vK'>>;
