// What each builder option (parts/slots.ts) means physically: model, mass, performance, attachment sizes.
// Data only; parts/layout.ts places the parts, parts/spec.ts turns a build into figures.
import { CHUTE_CDA, CHUTE_FMAX, F_MAX, ISP } from '../constants.ts';

/** units: masses kg (one part), sizes m, f N, isp s, cda m², fmax N; k = factor on the standard part */
interface CapsuleVariant { model: string; top: number; mass: number; crew: number; heat?: [number, number] }
interface EngineVariant { model: string; top: number; nozzle: number; exitR: number; comDy?: number; f: number; isp: number; mass: number; gen?: number }
interface TankVariant { model: string; r: number; k: number; mass: number }
interface SolarVariant { model: string; k: number; mass: number; heat: number }
interface BatteryVariant { model: string; k: number; mass: number }
interface ChuteVariant { model: string; half: number; cda?: number; fmax?: number; mass?: number }
interface ShieldVariant { mass: number; prot: number; heat: [number, number, number]; color?: number }
interface LegsVariant { model: string; foot: number; l: number[] }
/** option id -> variant, per slot; null = the part is left out */
export interface PartVariants {
  capsule: Record<string, CapsuleVariant>;
  engine: Record<string, EngineVariant>;
  tanks: Record<string, TankVariant>;
  solar: Record<string, SolarVariant | null>;
  battery: Record<string, BatteryVariant>;
  chute: Record<string, ChuteVariant>;
  shield: Record<string, ShieldVariant | null>;
  legs: Record<string, LegsVariant>;
}

// ---------- attachment points ----------
// Parts sit on nodes of the part they are attached to, so a bigger variant moves what hangs on it: tanks sit
// against the frame's side (x = FRAME_SIDE + their radius), the engine hangs from the frame's mount, the heat
// shield wraps the nozzle exit, the chute pack sits on the capsule's docking port, the legs carry the feet.
// Heights in m above the foot plane (= the part positions in COMPONENTS).
export const NODES = { frameSide: 0.6, engineMount: 2.5, capsuleY: 4.5 };
export const PART_VARIANTS: PartVariants = {
  // capsule: top = docking port seat above the capsule origin; crew; heat = [exposure, limit]
  capsule: { duo: { model: 'capsule_duo', top: 0.73, mass: 1000, crew: 2 }, std: { model: 'capsule', top: 0.88, mass: 1500, crew: 3 },
    armored: { model: 'capsule_armored', top: 0.88, mass: 1850, crew: 3, heat: [0.06, 3200] }, hab: { model: 'capsule_hab', top: 1.33, mass: 2200, crew: 4 } },
  // nozzle: exit below the part origin; exitR: exit radius (shield size, flame width); comDy: centre of mass shift
  engine: { mini: { model: 'engine_mini', top: 1.0, nozzle: -0.6, exitR: 0.5, f: 90000, isp: 300, mass: 700 },
    eco: { model: 'engine_eco', top: 1.0, nozzle: -1.15, exitR: 0.66, comDy: -0.12, f: 140000, isp: 320, mass: 880 },
    std: { model: 'engine', top: 1.0, nozzle: -0.8, exitR: 0.78, f: F_MAX, isp: ISP, mass: 950 },
    // gen: gas-generator engines drive an alternator on the turbopump (%/s of the standard battery at full thrust)
    strong: { model: 'engine_strong', top: 1.0, nozzle: -0.7, exitR: 0.98, f: 240000, isp: 280, mass: 1100, gen: 1.8 },
    cluster: { model: 'engine_cluster', top: 1.0, nozzle: -0.75, exitR: 0.95, f: 330000, isp: 275, mass: 1370, gen: 2.6 } },
  tanks: { mini: { model: 'tank_mini', r: 0.45, k: 0.45, mass: 110 }, small: { model: 'tank_small', r: 0.5, k: 0.7, mass: 150 },
    std: { model: 'tank', r: 0.55, k: 1, mass: 200 }, large: { model: 'tank_large', r: 0.66, k: 1.35, mass: 260 }, huge: { model: 'tank_huge', r: 0.75, k: 1.8, mass: 330 } },
  // solar: k = power, heat = exposure of each wing
  solar: { none: null, small: { model: 'solar_small', k: 0.55, mass: 60, heat: 1.3 }, std: { model: 'solar', k: 1, mass: 110, heat: 2.2 },
    large: { model: 'solar_large', k: 1.7, mass: 170, heat: 3.0 } },
  battery: { small: { model: 'battery_small', k: 0.5, mass: 220 }, std: { model: 'battery', k: 1, mass: 420 }, large: { model: 'battery_big', k: 2.2, mass: 670 } },
  chute: { none: { model: 'chutepack', half: 0.17 }, small: { model: 'chutepack_small', half: 0.13, cda: 70, fmax: 50000, mass: 70 },
    std: { model: 'chutepack', half: 0.17, cda: CHUTE_CDA, fmax: CHUTE_FMAX, mass: 120 }, large: { model: 'chutepack_large', half: 0.22, cda: 170, fmax: 95000, mass: 200 } },
  // shield: prot = how much of the standard shield's protection
  shield: { none: null, light: { mass: 120, prot: 0.5, heat: [1.2, 1800, 4], color: 0x8a6a48 }, shield: { mass: 240, prot: 1, heat: [1.2, 3000, 6] } },
  // legs: mass, sink / drift / tilt tolerance factors, uneven ground, foot span
  legs: { light: { model: 'legs_light', foot: 1.8, l: [260, 0.8, 1, 1, 0.65] }, std: { model: 'legs', foot: 2.0, l: [380, 1, 1, 1, 0.8] },
    wide: { model: 'legs_wide', foot: 2.5, l: [500, 1, 1.4, 1.3, 1.1] }, heavy: { model: 'legs_heavy', foot: 2.1, l: [600, 1.3, 1.1, 1.1, 0.9] } },
};
