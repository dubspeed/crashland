// Typed look-ups in the rule tables by a plain string id (cargo type, ring, planet, builder option), and what a
// base's modules add up to. One place for the casts the tables need; no rules of its own, reads no state.
import * as S from '../sim/index.ts';
import * as E from '../game/economy.ts';
import * as B from '../game/base.ts';
import type { CargoType, Planet } from './sim-types.ts';
import type { Base, BaseEconomy } from './types.ts';

/** a cargo type (key of S.CARGO) */
export const cargoOf = (type: string) => (S.CARGO as Record<string, CargoType>)[type];
/** what a delivered cargo pays, Cr */
export const feeOf = (type: string) => (E.FEES as Record<string, number>)[type];
/** price of one builder option in Cr (0 if it has none) */
export const partPrice = (slot: string, opt: string | undefined) => (E.PRICES as Record<string, Record<string, number>>)[slot]?.[opt!] ?? 0;
/** how much more missions on this planet pay (factor) */
export const planetPay = (id: string) => (E.PLANET_PAY as Record<string, number>)[id] ?? 1;

/** a ring of module places ('near', 'far'); undefined for 'center' and supply drops */
export const ringOf = (ring: string | null | undefined): { bonus: number; name: string; note: string } | undefined => (B.RINGS as Record<string, { bonus: number; name: string; note: string }>)[ring!];
/** position of a place, [x, z] in m from the base centre */
export const slotPos = (slot: number) => B.slotPos(slot) as [number, number];
/** the landing site a planet's base stands on */
export const baseSite = (id: string) => (B.BASE_SITES as Record<string, string>)[id] ?? 'plain';
/** the planet whose base must be finished before this one opens */
export const planetNeeded = (id: string) => S.ORBIT_PLANETS.find((x) => x.id === (B.PLANET_NEEDS as Record<string, string | null>)[id])!;

/** factors the base's intact modules give a flight (fuel, solar power, score) */
export const bonusOf = (base: Base) => S.baseBonus(base.modules as never[]) as { fuel: number; solar: number; score: number };
/** what the base's intact modules do for the money */
export const economyOf = (base: Base): BaseEconomy => E.baseEconomy(base.modules as never[]);
/** science points a delivery to this base brings */
export const scienceOf = (type: string, planetId: string, base: Base, damaged = false): number => B.sciencePoints(type, planetId, base.modules as never[], damaged);

/** the planet's name without the kind of level */
export const shortName = (p: Planet): string => p.name.replace(' Orbit', '');
