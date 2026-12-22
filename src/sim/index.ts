// Public API of the flight simulation. Other layers import the sim only through this file
// (import * as S from '../sim/index.ts'). It lists every exported name and where it lives; there is no code here.
// Anything not listed is internal to the sim. The types to start with: SimState, Planet, Build, Spec, Input,
// Settings, Component (all explained in types/).

export type * from './types/index.ts';

// --- constants and data ---
export {
  STEP, G0, F_MAX, ISP, FUEL_MAX, FOOT_X, BAT_CAP, CARGO_MARGIN, RCS_TORQUE, MAX_RATE, SAS_DELAY, SIDE_DONE,
  RETRO2_MAX, VCMD, RCS_TRANS, BODY_CDA, CHUTE_CDA, CHUTE_INFLATE, CHUTE_QMAX, CHUTE_FMAX, CHUTE_ARM, CHUTE_GLIDE,
  CHUTE_SAFE, HEAT_K, HEAT_COOL, T_AMB,
} from './constants.ts';
export { PLANETS, ORBIT, ORBIT_PLANETS, ORBIT_PLANET, surfaceR, surfaceId, surfaceEdge } from './planets.ts';
export {
  FUEL_LEVELS, HINTS_OFF_BONUS, AUTO_FINE_BONUS, DEFAULT_SETTINGS, STRAIGHT_BONUS, ALT_LEVELS, REALISTIC_BONUS,
  REAL_MODES,
} from './settings.ts';
export { G_LIMIT, CREW, WAKE, CREW_EXTRA } from './crew.ts';
export { LAND, GRADES, grade, UNEVEN_TIP } from './landing-grades.ts';
export { CARGO, MISSIONS, baseSlot, baseBonus } from './cargo-missions.ts';
export type { CargoType } from './cargo-missions.ts';

// --- lander: parts and builder ---
export { COMPONENTS, SHIELD } from './parts/components.ts';
export { BUILD_SLOTS, DEFAULT_BUILD, normalizeBuild } from './parts/slots.ts';
export type { BuildOption, BuildSlot } from './parts/slots.ts';
export { NODES, PART_VARIANTS } from './parts/variants.ts';
export type { PartVariants } from './parts/variants.ts';
export { layout } from './parts/layout.ts';
export { makeSpec } from './parts/spec.ts';
export { DV_NEED, dvNeed, buildWarnings } from './parts/warnings.ts';
export type { BuildWarning } from './parts/warnings.ts';

// --- terrain ---
export { SITES, SITE_IDS } from './terrain/sites.ts';
export type { Site } from './terrain/sites.ts';
export { PAD_KINDS, SPIRE_H, padAt } from './terrain/pads.ts';
export {
  setTerrainEdge, setupTerrain, setSite, currentSite, setPads, terrainPadList, terrainRoughOn, terrainHeight,
} from './terrain/height.ts';
export type { TerrainPad } from './terrain/height.ts';

// --- round and steps ---
export { seededRandom } from './random.ts';
export { APPROACH_SIDE, newRound } from './round.ts';
export { createState } from './state.ts';
export type { StateOptions } from './state.ts';
export { act, advance } from './actions.ts';
export { step } from './step/index.ts';

// --- reading the state ---
export { upVector, tiltDeg, drift, PIVOT_Y, feet, altitude, groundSpread } from './geometry.ts';
export { massProps, fuel } from './mass.ts';
export type { MassProps } from './mass.ts';
export { hasPart, gLimitOf, jettison, destroy, togglePanels } from './ship-parts.ts';
export { density, WIND_LEVELS, WIND_ARM, WIND_ARM_PANELS, windAt } from './atmosphere.ts';
export type { Wind } from './atmosphere.ts';
export { predictImpact } from './predict.ts';
export { stoppingDistance, burnAltitude, timeToBurn } from './descent.ts';
export { CHUTE_MAX_ALT, toggleChute, brakeForChute, chuteBrakeLimit, chuteSafe } from './chute.ts';
export { shieldDropHint } from './heat.ts';
export { WRECK_V, CAPSULE_V } from './crash.ts';

// --- orbit levels ---
export { orbitSpeed, inertial, normalLocal } from './orbit/frame.ts';
export type { InertialFrame, Curvature } from './orbit/frame.ts';
export { orbitInfo, padAhead, aeroState, missOrbit } from './orbit/info.ts';
export type { OrbitInfo, AeroState } from './orbit/info.ts';
export { SUN, daylight, sunLocal, shadowInfo } from './orbit/sunlight.ts';
export { groundTrack, trackMiss } from './orbit/ground-track.ts';
export type { GroundTrack, TrackMiss } from './orbit/ground-track.ts';
export { orbitGuide, fineHint } from './orbit/guide.ts';
export type { OrbitGuide } from './orbit/guide.ts';

// --- objects in orbit ---
export {
  ORBIT_OBJECTS, PORT_Y, DOCK_DIST, DOCK_SPEED, DOCK_ANGLE, NEAR, FAR, targetRel,
} from './rendezvous/target.ts';
export type { TargetRel } from './rendezvous/target.ts';
export { meetPlan, closestApproach } from './rendezvous/meeting.ts';
export type { MeetPlan } from './rendezvous/meeting.ts';
