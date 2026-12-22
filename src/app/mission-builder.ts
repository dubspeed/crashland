// The briefing of a base mission: the builder with one cargo on board, the choice of the ring, and in the career
// the budget line (costs, account, fee). Entry point: openMissionBuilder. Start hands over to flight-start.ts.
// Prices and fees come from game/economy.ts, places and research from game/base.ts.
import * as S from '../sim/index.ts';
import * as E from '../game/economy.ts';
import * as B from '../game/base.ts';
import { fuelLevelK, missionBuildFor, missionCost } from './builds.ts';
import { career, researched } from './career.ts';
import { bonusChips, cargoChips, chip } from './chips.ts';
import { $ } from './dom.ts';
import { start } from './flight-start.ts';
import { openBuilder } from './lander-builder.ts';
import { baseSite, bonusOf, cargoOf, economyOf, feeOf, partPrice, planetPay, ringOf, scienceOf, shortName } from './lookups.ts';
import { parkShip, showSite, usePlanet } from './planet-view.ts';
import { app, cam } from './state.ts';
import { hasMissionBuild, loadBase, loadCareer, saveMissionBuild } from './storage.ts';
import type { Build, Planet } from './sim-types.ts';
import type { Base, Contract, EditMission, SlotId } from './types.ts';

/** what the texts of one open briefing need */
interface Briefing { p: Planet; type: string; contract: Contract | null; base: Base; bon: ReturnType<typeof bonusOf>; pick: EditMission['pick']; sub: string }

/** buttons for the near / far ring (a full one is disabled) */
function ringRow({ type, contract, base, pick }: Briefing): string {
  return type === 'beacon' || contract ? ''
    : `<span class="ring-seg">${(['near', 'far'] as const).map((r) => { const R = ringOf(r)!, free = B.freeSlot(base, r) !== null; return `<button class="ringsel${pick.ring === r ? ' on' : ''}" data-ring="${r}"${free ? '' : ' disabled'} title="${R.note}">${R.name}${free ? (r === 'near' ? ' <small>+20 %</small>' : '') : ' <small>voll</small>'}</button>`; }).join('')}</span>`;
}

/** career: the lines under the title for lander b: costs, account, what the mission pays, and whether Start is possible */
function careerStatus(br: Briefing, b: Build) {
  const { p, type, base, bon, pick, sub } = br;
  const cc = loadCareer(), econ = economyOf(base), fk = fuelLevelK() * bon.fuel;
  const cost = missionCost(b, p, base, bon), ok = cc.money >= cost.total;
  const broke = cc.money < E.cheapestCost(type, p, fk, econ.fuelPrice);
  const fee = feeOf(type) * (ringOf(pick.ring)?.bonus ?? 1) * planetPay(p.id);
  const parts = S.BUILD_SLOTS.filter((sl) => sl.id !== 'capsule' && !app.editMission?.open?.has(sl.id as SlotId) && partPrice(sl.id, b[sl.id as SlotId]) > 0)
    .map((sl) => `${sl.short ?? sl.name} ${E.cr(partPrice(sl.id, b[sl.id as SlotId]))}`).join(', ');
  const k = (v: number) => E.cr(v).replace(' Cr', ''); // (the unit once, in the heading)
  const tone = ok ? 'cost' : 'bad'; // orange: the account pays it; red: it does not (no start)
  const line = (label: string, v: string, cls = '', title = '') => `<span class="bb-l"${title ? ` title="${title}"` : ''}>${label}</span><b class="bb-v ${cls}">${v}</b>`;
  // unfolded: the account and what the lander costs, split into fuel and parts
  const budget = `<div class="bb-money"><h4>Budget · Cr</h4>`
    + line('Konto', `+${k(cc.money)}`)
    + line('Treibstoff', k(cost.fuel), tone)
    + line('Teile', k(cost.parts), tone, `${b.payload ? `Kern ${E.cr(E.CARGO_CORE)}` : `Kapsel ${E.cr(partPrice('capsule', b.capsule))}`}${parts ? `, ${parts}` : ''}`)
    + (broke ? `<button class="link loan">Notkredit +${E.cr(E.LOAN)}</button>` : '') + '</div>';
  // folded: what the lander costs
  const brief = `<span class="bb-k" title="Konto ${k(cc.money)} Cr"><i>Kosten</i><b class="${tone}">${k(cost.total)}</b></span>`;
  // what the mission pays: in the cargo line
  const sci = scienceOf(type, p.id, base);
  const feeChip = chip('', `Prämie +${k(fee)}`, 'ok', 'bei Lieferung') + (sci ? chip('🔬', `+${sci}`, 'sci', 'Forschungspunkte bei Lieferung') : '');
  return {
    sub: `${sub.replace(/<\/span>$/, `${feeChip}</span>`)}<span class="chips-row">${ringRow(br)}</span>`, budget, brief,
    canStart: ok, startLabel: ok ? 'Start ▶' : 'Zu teuer',
  };
}

/** open the briefing for a cargo type on planet p; contract = a supply flight instead of a new module.
 *  Does nothing if the base already has that module. */
export function openMissionBuilder(p: Planet, type: string | undefined, contract: Contract | null = null): void {
  const base = loadBase(p.id);
  if (!type || (!contract && base.modules.some((m) => m.type === type))) return;
  const c = cargoOf(type), bon = bonusOf(base), done = researched();
  // where it goes: the beacon in the centre, everything else on the near (bonus) or far ring
  const ring = contract ? null : type === 'beacon' ? 'center' : B.freeSlot(base, 'near') !== null ? 'near' : 'far';
  const pick: EditMission['pick'] = { ring }; // survives the briefing closing (Start)
  // start from the cargo alone: every slot empty (the last lander for this cargo is one tap away under Entwürfe)
  const open = new Set(S.BUILD_SLOTS.map((sl) => sl.id as SlotId).filter((id) => id !== 'capsule'));
  app.editMission = { planet: p, type, pick, fuel: bon.fuel, open };
  const last = missionBuildFor(type), hadLast = hasMissionBuild(type);
  app.missionBuild = missionBuildFor(type);
  if (career()) app.missionBuild = B.allowedBuild(app.missionBuild, done) as Build; // parts not researched yet
  $('menu').hidden = true; cam.pitch = 0;
  // the backdrop: this mission's planet and its base's landing site (not the planet flown last)
  usePlanet(p); showSite(baseSite(p.id));
  parkShip();
  const sub = `<span class="chips-row">${chip('🪐', shortName(p))}${cargoChips(c)}${bonusChips(bon)}${contract ? chip('📍', `neben ${cargoOf(contract.near).name}`) : ''}</span>`;
  const br: Briefing = { p, type, contract, base, bon, pick, sub };
  openBuilder({
    title: contract ? `Versorgung · ${c.name}` : c.name,
    sub,
    planets: [p], ref: missionBuildFor(type, true), hideSlots: ['capsule'],
    open,
    dvNeed: (pl: Planet, dry: number) => S.dvNeed(pl, dry),
    priceOf: career() ? (slot: string, opt: string) => E.cr(partPrice(slot, opt)) : null,
    designInfo: career() ? (b: Build) => E.cr(missionCost(b, p, base, bon).total) : null,
    lastDesign: hadLast ? { name: `Zuletzt: ${c.name}`, b: last } : null,
    onStart: () => {
      // an empty optional slot flies without that part (the builder is closed already: write the lander directly)
      if (open.size) {
        for (const sl of open) app.missionBuild![sl] = 'none';
        saveMissionBuild(type, app.missionBuild!);
      }
      start(p, { type, ring: pick.ring, contract });
    },
    locked: career() ? (slot: string, opt: string) => { const n = B.researchNode(slot, opt); return n && !done.has(n.id) ? `${n.cost} 🔬` : null; } : null,
    // the line under the title: limits, the slot choice, and in the career what it costs
    status: (b: Build) => (career() ? careerStatus(br, b)
      : { sub: `${sub}<span class="chips-row">${ringRow(br)}</span>`, canStart: true, startLabel: 'Start ▶' }),
    badge: career() ? (b: Build, alt: Build) => { const d = E.partsPrice(alt) - E.partsPrice(b); return Math.abs(d) >= 100 ? `<em class="${d < 0 ? 'b-up' : 'b-down'}">${d > 0 ? '+' : '−'}${E.cr(Math.abs(d))}</em>` : ''; } : null,
  });
}
