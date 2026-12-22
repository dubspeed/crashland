// Physical constants of the flight model that several files share: engine, side jets, air drag, parachute,
// heating, control tuning. No functions and no imports, so any file can use them. Constants that only one
// topic needs live with that topic (e.g. crash.ts, rendezvous/target.ts). Tuning data of the parts: parts/.

// --- time ---
/** s, the fixed simulation step */
export const STEP = 1 / 120;

// --- engine, mass, energy ---
export const G0 = 9.81;
export const F_MAX = 185000;      // N, main engine
export const ISP = 290;           // s
export const FUEL_MAX = 600;     // kg capacity per tank (each mission loads planet.fuel in total)
export const FOOT_X = 2.0;        // m, half span of landing legs
export const BAT_CAP = 100;       // %
// cargo: the computer plans below the limit (the air and the canopy's jerk overshoot by ~15 %)
export const CARGO_MARGIN = 0.87;

// --- attitude control ---
export const RCS_TORQUE = 14000;  // N·m
export const MAX_RATE = 0.4;      // rad/s, turn rate at full pad deflection in attitude-hold mode
/** s the attitude switch has to rest before the chosen mode takes over */
export const SAS_DELAY = 1.5;
export const SIDE_DONE = 0.1; // m/s: the orbit plane runs over the base (Seite is done)
/** rad, the most Landen (retro2) leans */
export const RETRO2_MAX = 0.35;
/** m/s over ground at full pad deflection (Retro 2) */
export const VCMD = 8;
export const RCS_TRANS = 2400; // N: the side thrusters pushing sideways (Landen mode), ~0.4 m/s² on the standard lander

// Atmosphere & parachute
export const BODY_CDA = 11;        // m², lander broadside drag area × Cd
export const CHUTE_CDA = 110;      // m², fully inflated canopy
export const CHUTE_INFLATE = 2.2;  // s to full inflation
export const CHUTE_QMAX = 5500;    // Pa, canopy tears above this dynamic pressure
export const CHUTE_FMAX = 70000;   // N, reefing limits the riser load
export const CHUTE_ARM = 3.5;      // m, riser attachment above the centre of mass (righting torque)
export const CHUTE_GLIDE = 5;      // m/s, steerable canopy: max glide speed through the air
export const CHUTE_SAFE = 0.95; // deploy hint/button below this share of CHUTE_QMAX

// Aerodynamic heating (game-scaled Sutton–Graves): flux ∝ sqrt(rho) · v³
export const HEAT_K = 55;           // K/s at rho = 1, v = 100 m/s, exposure 1
export const HEAT_COOL = 0.12;      // 1/s, cooling towards ambient
/** °C, ambient temperature */
export const T_AMB = 20;
