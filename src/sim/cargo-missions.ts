// Base building as data: the cargo types with size, limits and what they give a base (CARGO), the order of the
// missions, where module k stands and the combined bonus of a base. No flight code, no economy (src/game).

/** a cargo type; bonus text and names are German UI */
export interface CargoType {
  name: string;
  /** kg, payload mass (cargo flights) */
  mass?: number;
  /** m, height and radius of the footprint */
  h?: number;
  r: number;
  /** g, the most it takes */
  g?: number;
  /** m/s, the sink rate at touchdown it survives */
  touch?: number;
  bonus?: string;
  /** factors a base with this module gives later flights */
  solar?: number;
  fuel?: number;
  score?: number;
  /** delivered by a crewed lander (habitat capsule), not as payload */
  crew?: boolean;
  /** supply contract: unloaded, does not stay as a module */
  supply?: boolean;
}

// ---------- base building: cargo instead of crew ----------
// A cargo flight has no capsule: an uncrewed core flies the lander and the payload sits on the frame where the
// capsule was (bottom at 3.65 m). h / r: size (the centre of mass goes up with h, r is its footprint at the
// base), g: the most it takes (longer than 0.3 s and it is damaged), touch: the sink rate it survives.
export const CARGO: Record<string, CargoType> = {
  beacon: { name: 'Funkbake', mass: 150, h: 2.2, r: 0.9, g: 12, touch: 12, bonus: 'Basis gegründet' },
  solar: { name: 'Solarfarm', mass: 600, h: 1.0, r: 2.2, g: 6, touch: 8, bonus: '+50 % Solarleistung', solar: 1.5 },
  depot: { name: 'Treibstoffdepot', mass: 1400, h: 1.9, r: 1.4, g: 8, touch: 9, bonus: '+15 % Treibstoff', fuel: 1.15 },
  lab: { name: 'Forschungsstation', mass: 900, h: 1.6, r: 1.6, g: 3, touch: 3, bonus: '+20 % Punkte', score: 1.2 },
  rover: { name: 'Rover', mass: 700, h: 1.5, r: 1.5, g: 5, touch: 5, bonus: '+10 % Punkte', score: 1.1 },
  refinery: { name: 'Raffinerie', mass: 1800, h: 2.6, r: 1.6, g: 6, touch: 6, bonus: '+25 % Treibstoff', fuel: 1.25 },
  rocket: { name: 'Rückkehrrakete', mass: 1600, h: 5.5, r: 0.8, g: 5, touch: 5, bonus: 'Crew-Mission frei' },
  crew: { name: 'Crew-Habitat', crew: true, r: 2.6, bonus: 'Basis bemannt' },
  // supply contracts for a finished base (unloaded at the base, they don't stay as modules)
  fuel: { name: 'Treibstoff-Nachschub', mass: 2000, h: 1.8, r: 1.4, g: 9, touch: 9, supply: true },
  parts: { name: 'Ersatzteile', mass: 800, h: 1.3, r: 1.2, g: 6, touch: 6, supply: true },
  science: { name: 'Messgeräte', mass: 600, h: 1.2, r: 1.1, g: 3, touch: 2.5, supply: true },
  crewswap: { name: 'Crew-Wechsel', crew: true, r: 2.6, supply: true },
};
/** the building missions of a base in their order (keys of CARGO) */
export const MISSIONS = ['beacon', 'solar', 'depot', 'lab', 'rover', 'refinery', 'rocket', 'crew'];
/** where mission k puts its module, in base coordinates (the beacon is the centre; the rest on rings) */
export function baseSlot(k: number): [number, number] {
  if (k === 0) return [0, 0];
  const ring = k <= 6 ? 16 : 30, a = ((k - 1) % 6) * (Math.PI / 3) + (k <= 6 ? 0.5 : 0.9);
  return [Math.round(Math.cos(a) * ring * 10) / 10, Math.round(Math.sin(a) * ring * 10) / 10];
}
/** what the intact modules of a base give the following flights there */
export function baseBonus(modules: { type: string; damaged?: boolean }[] = []): { fuel: number; solar: number; score: number } {
  const b = { fuel: 1, solar: 1, score: 1 };
  for (const m of modules) {
    if (m.damaged) continue;
    const c = CARGO[m.type];
    if (c?.fuel) b.fuel *= c.fuel;
    if (c?.solar) b.solar *= c.solar;
    if (c?.score) b.score *= c.score;
  }
  return b;
}
