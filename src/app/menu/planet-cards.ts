// The cards of the start menu, one per planet, in three kinds: free flight, base (progress and the missions it can
// fly now) and rescue (the current emergency call). Each function returns the finished element with its listeners.
// What a base offers comes from game/base.ts, the calls from game/rescue.ts.
import * as THREE from 'three';
import * as S from '../../sim/index.ts';
import * as E from '../../game/economy.ts';
import * as B from '../../game/base.ts';
import * as RS from '../../game/rescue.ts';
import { openApproach } from '../approach.ts';
import { career, rescueFee } from '../career.ts';
import { bonusChips, chip } from '../chips.ts';
import { start } from '../flight-start.ts';
import { bonusOf, cargoOf, feeOf, planetNeeded, planetPay, scienceOf, shortName } from '../lookups.ts';
import { openMissionBuilder } from '../mission-builder.ts';
import { bestKey } from '../rating.ts';
import { app } from '../state.ts';
import { best, loadBase, nextRescue, rescueN } from '../storage.ts';
import { nav } from './nav.ts';
import type { Planet } from '../sim-types.ts';
import type { Contract } from '../types.ts';

const cargoName = (type: string) => cargoOf(type).name;
/** a small ball in the planet's colours */
function orb(p: Planet): string {
  const sky = '#' + new THREE.Color(p.ground).getHexString(), sky2 = '#' + new THREE.Color(p.ground2).getHexString();
  return `<span class="orb" style="background: radial-gradient(circle at 35% 30%, ${sky}, ${sky2} 70%)"></span>`;
}

/** rescue card: who needs help, in what lander, from which orbit; 🎲 swaps the call */
export function rescueCard(p: Planet): HTMLElement {
  const sc = RS.scenario(p, rescueN(p.id)), lv = RS.LEVELS[sc.level];
  const agency = (sc.L as { agency?: string }).agency;
  const card = document.createElement('div');
  card.className = 'planet rescue-card'; card.tabIndex = 0; card.setAttribute('role', 'button');
  card.innerHTML = `${orb(p)}
        <span class="pname"><b>${shortName(p)}</b><span class="g ${lv.cls}">${lv.name}</span></span>
        <p><b>🆘 ${sc.title}</b>${agency ? ` · ${agency}` : ''}</p>
        <span class="chips-row">${chip(sc.L.icon, sc.L.name, '', sc.L.note)}${chip('◎', sc.where, '', 'Start')}${sc.fuelK < 1 ? chip('⛽', `${Math.round(sc.fuelK * 100)} %`, 'warn', 'Treibstoff') : ''}${career() ? chip('💰', E.cr(rescueFee(p, sc)), 'ok', 'Rettungsprämie') + chip('🔬', `+${B.RESCUE_SCIENCE}`, 'sci', 'Forschungspunkte') : ''}<button class="ch reroll" title="anderer Notruf" aria-label="anderer Notruf">🎲</button></span>`;
  card.querySelector('.reroll')!.addEventListener('click', (e) => { e.stopPropagation(); nextRescue(p.id); nav.buildMenu(); });
  card.addEventListener('click', () => start(p));
  card.addEventListener('keydown', (e) => { if (e.key === 'Enter') start(p); });
  return card;
}

/** base card: progress, the missions the base can fly now (tech tree), what is still locked */
export function baseCard(p: Planet): HTMLElement {
  const base = loadBase(p.id), ms = B.missions(base), card = document.createElement('div');
  card.className = 'planet base-card';
  const locked = career() && !B.planetOpen(p.id, loadBase), complete = B.isComplete(base);
  const offers: Contract[] = complete ? B.contracts(base) : [], pay = planetPay(p.id);
  const bon = bonusOf(base);
  const built = new Map(base.modules.map((m) => [m.type, m]));
  // one dot per mission: built, damaged, next, or what it still needs
  const dots = S.MISSIONS.map((m) => {
    const lock = ms.locked.find((l) => l.type === m);
    return `<i class="${built.has(m) ? (built.get(m)!.damaged ? 'dmg' : 'done') : ms.open.some((o) => o.type === m) ? 'next' : ''}" title="${cargoName(m)}${lock ? ` – braucht ${lock.need.map(cargoName).join(' + ')}` : ''}"></i>`;
  }).join('');
  const list = locked ? `<small class="plock">🔒 erst ${shortName(planetNeeded(p.id))}-Basis fertig bauen</small>`
    : complete ? offers.map((o, i) => { const sci = career() && scienceOf(o.type, p.id, base); return `<button class="mbtn sup" data-c="${i}" title="neben ${cargoName(o.near)}">${cargoName(o.type)}<small>+${E.cr(feeOf(o.type) * pay).replace(' Cr', '')}${sci ? ` · 🔬${sci}` : ''}</small></button>`; }).join('')
    : ms.open.map((o) => { const c = cargoOf(o.type); return `<button class="mbtn" data-type="${o.type}" title="${c.crew ? '4 Crew' : `${c.mass} kg · ${c.g} g`}">${c.name}</button>`; }).join('');
  const payChip = chip('×', pay.toLocaleString('de-DE'), 'ok', 'Prämien auf diesem Planeten');
  card.innerHTML = `${orb(p)}
        <span class="pname"><b>${shortName(p)}</b><span class="g">${ms.done}/${ms.total}</span></span>
        <span class="dots">${dots}</span>
        <span class="mlist">${list}</span>
        ${complete ? `<span class="chips-row">${chip('📦', `${base.supplies ?? 0} geliefert`, '', 'Versorgungsflüge')}${pay > 1 ? payChip : ''}</span>` : pay > 1 && !locked ? `<span class="chips-row">${payChip}</span>` : ''}
        <span class="chips-row">${bonusChips(bon)}</span>`;
  if (locked) card.classList.add('locked');
  card.querySelectorAll<HTMLElement>('.mbtn').forEach((mb) => mb.addEventListener('click', () => (mb.dataset.c !== undefined ? openMissionBuilder(p, offers[+mb.dataset.c].type, offers[+mb.dataset.c]) : openMissionBuilder(p, mb.dataset.type))));
  return card;
}

/** free flight card (approach or orbit): gravity, air, best score */
export function planetCard(p: Planet): HTMLElement {
  const b = document.createElement('button');
  b.className = 'planet';
  const rec = best(bestKey(p.id));
  b.innerHTML = `${orb(p)}
      <span class="pname"><b>${shortName(p)}</b><span class="g">${(p.g / S.G0).toLocaleString('de-DE', { maximumFractionDigits: 2 })} g</span></span>
      <p>${p.text}</p>
      <span class="chips-row">${chip('🌫', p.rho > 0 ? p.atmo : 'keine Luft', '', 'Atmosphäre')}${rec ? chip('★', `${rec.stars} · ${rec.score.toLocaleString('de-DE')}`, 'ok', 'Bestwert') : ''}</span>`;
  b.addEventListener('click', () => (app.startMode === '0' ? openApproach(p) : start(p)));
  return b;
}
