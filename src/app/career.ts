// Career or sandbox: what is unlocked and what a rescue pays. Money rules are in game/economy.ts, the saved
// account in storage.ts. Changes no app state; loadCareer saves an account that has no research list yet (a new
// one, or an old one it migrates).
import * as B from '../game/base.ts';
import { planetPay } from './lookups.ts';
import { app } from './state.ts';
import { loadCareer } from './storage.ts';
import type { Planet } from './sim-types.ts';

/** money and research count (career money (prototype): one account for all bases; "sandbox" = everything free) */
export const career = () => app.economy === 'career';
/** the research done (sandbox: everything) */
export const researched = () => new Set<string>(career() ? loadCareer().done : B.RESEARCH.map((n) => n.id));

const RESCUE_FEE = 15000;
/** what a rescue on planet p pays, Cr; sc.pay = the scenario's difficulty factor */
export const rescueFee = (p: Planet, sc: { pay: number }) => Math.round((RESCUE_FEE * sc.pay * planetPay(p.id)) / 500) * 500;
