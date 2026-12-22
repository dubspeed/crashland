// The result window after a flight: title, stars and points (or money), three tiles, notes, and the button that
// opens it. The touchdown / points table and the money table are in result-details.ts.
// Entry points: showResult when the end timer runs out, setupResultButtons once.
import * as S from '../sim/index.ts';
import * as RS from '../game/rescue.ts';
import * as E from '../game/economy.ts';
import { $ } from './dom.ts';
import { start } from './flight-start.ts';
import { cargoOf } from './lookups.ts';
import { showMenu } from './menu/menu.ts';
import { BASE_REACH, CONTRACT_REACH, bestKey, precision, rate, settingsBonus } from './rating.ts';
import { deMax2, f1, fillMoneyTable, fillScoreTable, gradeName, worstGrade } from './result-details.ts';
import { app, delivered } from './state.ts';
import { best, loadBase, saveBest } from './storage.ts';

const starsHtml = (stars: number) => `<span class="r-stars">${'<i class="on">★</i>'.repeat(stars)}${'<i>★</i>'.repeat(3 - stars)}</span>`;

/** what happened, in two or three words */
function titleText(): string {
  const { s, mission, rescue } = app, ok = s.status === 'landed', { grade, crash } = s.touch!;
  if (rescue && ok) return rescue.result === 'saved' ? (rescue.sc.O.module ? 'Modul geborgen' : rescue.sc.L.agency ? 'Lander geborgen' : 'Crew gerettet') : rescue.result === 'nomodule' ? 'Ohne Modul' : 'Basis verfehlt';
  if (mission && !cargoOf(mission.type).crew) return { intact: 'Fracht abgesetzt', damaged: 'Fracht beschädigt', far: 'Zu weit weg', lost: 'Fracht verloren' }[mission.result!];
  return ok ? ['Butterweich gelandet', 'Gelandet', 'Harte Landung'][grade]
    : !crash!.crew ? 'Totalverlust' : crash!.kind === 'wreck' ? 'Bruchlandung' : 'Explosion';
}

/** kicker (where, and the difficulty bonus as one figure) and title */
function renderHead(): void {
  const { s, planet } = app, ok = s.status === 'landed', { grade, crash } = s.touch!;
  const bonus = (s.wind.speed && planet.rho > 0 ? s.wind.bonus : 1) * settingsBonus(s.settings!, !planet.orbit);
  const siteInfo = S.SITES[(s.settings?.site ?? 'plain') as keyof typeof S.SITES];
  $('r-kicker').textContent = `${planet.name} · ${siteInfo.icon} ${siteInfo.name}${s.wind.speed && planet.rho > 0 ? ` · Wind ${s.wind.name}` : ''}${Math.abs(bonus - 1) > 0.001 ? ` · Bonus ×${deMax2(bonus)}` : ''}`;
  $('r-title').textContent = titleText();
  $('r-title').style.color = ok ? S.GRADES[grade].color : crash!.kind === 'wreck' && crash!.crew ? 'var(--amber)' : 'var(--bad)';
}

/** stars and points, with the best so far (saves a new record) */
function renderScore(stars: number, score: number): void {
  const { planet, mission, rescue } = app;
  // (base flights carry cargo: their scores don't mix with the free levels)
  const prev = mission || rescue ? null : best(bestKey(planet.id));
  const record = !mission && !rescue && score > 0 && (!prev || score > prev.score);
  $('r-score').innerHTML = starsHtml(stars)
    + `<span class="r-pts"><b id="r-pts">0</b>Punkte</span>`
    + (record ? (prev ? '<em class="r-best new">Neuer Bestwert</em>' : '') : prev ? `<em class="r-best">Bestwert ${prev.score.toLocaleString('de-DE')}</em>` : '')
    // where the points come from: behind a button (like the money), the result stays short
    + '<button id="r-score-more" class="r-more">Details</button>';
  if (record) saveBest(bestKey(planet.id), { stars, score });
  // count the points up
  const pts = $('r-pts'), t0 = performance.now();
  const tick = () => { const k = Math.min(1, (performance.now() - t0) / 900); pts.textContent = Math.round(score * (1 - (1 - k) ** 3)).toLocaleString('de-DE'); if (k < 1) requestAnimationFrame(tick); };
  if (score) tick();
  if (mission) {
    // base mode counts money, not points: the result shows the balance (career) or just what was built (sandbox)
    $('r-score').innerHTML = (mission.pay ? '<span id="r-money-slot"></span>' : starsHtml(stars)) + '<button id="r-score-more" class="r-more">Details</button>';
  }
}

/** three tiles: the landing (its worst value: sink rate, drift or tilt), the aim, the fuel; the rest in the details */
function renderTiles(): void {
  const { s } = app, touch = s.touch!;
  const tone = (k: number) => ['ok', 'warn', 'amber', 'bad'][k];
  const tile = (label: string, val: string, sub: string, cls = '') => `<div class="r-tile"><span>${label}</span><b class="${cls}">${val}</b><small class="${cls}">${sub}</small></div>`;
  const pr = precision(s), fuelPct = Math.round((S.fuel(s) / s.fuel0) * 100);
  const worst = worstGrade(touch);
  $('r-tiles').innerHTML =
    tile(worst.grade > 0 ? worst.label : 'Landung', worst.grade > 0 ? worst.value : `${f1(touch.vy)}<u>m/s</u>`, gradeName(worst.grade), tone(worst.grade)) +
    tile('Ziel', `${pr.d < 10 ? f1(pr.d) : Math.round(pr.d).toLocaleString('de-DE')}<u>m</u>`, pr.label, pr.tone) +
    tile('Treibstoff', `${fuelPct}<u>%</u>`, `${Math.round(S.fuel(s))} kg`, fuelPct < 10 ? 'bad' : fuelPct < 25 ? 'warn' : '');
}

/** notes [text, colour class] only for what went wrong (or the crash's outcome); base missions: what happened to the cargo */
function collectNotes(): [string, string][] {
  const { s, mission, rescue } = app, ok = s.status === 'landed', crash = s.touch!.crash;
  const notes: [string, string][] = [];
  if (mission) {
    const base = loadBase(mission.planetId), c = cargoOf(mission.type);
    if (mission.result === 'intact') notes.push([mission.contract ? `✓ ${c.name} geliefert · 📦 ${base.supplies ?? 0}` : `✓ ${c.name} · ${base.modules.length}/${S.MISSIONS.length}`, 'ok']);
    if (mission.pay?.sci) notes.push([`🔬 +${mission.pay.sci} Forschungspunkte · ${mission.pay.sp} 🔬`, 'sci']);
    if (mission.result === 'damaged') notes.push([`⚠ ${c.name} beschädigt (${s.cargoDamaged}) · ${base.modules.length}/${S.MISSIONS.length}`, 'warn']);
    if (mission.result === 'far') notes.push([`⚠ mehr als ${mission.contract ? CONTRACT_REACH : BASE_REACH} m vom Ziel – nicht geliefert`, 'warn']);
    if (mission.result === 'lost' && !c.crew) notes.push([`${c.name} verloren`, 'bad']);
  }
  if (rescue) {
    const sc = rescue.sc;
    if (rescue.result === 'saved') notes.push([`✓ ${sc.title} · ${RS.LEVELS[sc.level].name}`, 'ok']);
    if (rescue.pay) notes.push([`💰 +${E.cr(rescue.pay.fee)} Rettungsprämie${rescue.pay.repay ? ` (−${E.cr(rescue.pay.repay)} Kredit)` : ''} · ${E.cr(rescue.pay.money)}`, 'ok']);
    if (rescue.pay?.sci) notes.push([`🔬 +${rescue.pay.sci} Forschungspunkt · ${rescue.pay.sp} 🔬`, 'sci']);
    if (rescue.result === 'far') notes.push([`⚠ mehr als ${BASE_REACH} m von der Basis`, 'warn']);
    if (rescue.result === 'nomodule') notes.push(['⚠ Modul nicht angedockt', 'warn']);
  }
  if (!ok && s.crew.length) notes.push(crash!.crew ? ['Crew gerettet', 'ok'] : ['Crew verloren', 'bad']);
  if (ok && s.unevenDamage) notes.push([`Boden uneben (${s.unevenDamage.toFixed(1).replace('.', ',')} m): Fahrwerk beschädigt`, 'warn']);
  if (!ok && crash!.kind === 'explosion') notes.push([`${Math.round(crash!.fuelBurned)} kg Treibstoff explodiert`, 'bad']);
  for (const c of s.crew) if (c.fainted) notes.push([`${c.name} ${c.fainted}× ohnmächtig`, 'warn']);
  for (const c of s.spec.comps) if (s.lost[c.id]) notes.push([`${c.name} verglüht`, 'bad']);
  if (s.chute === 'torn' || s.chute === 'burned') notes.push([`Fallschirm ${s.chute === 'torn' ? 'gerissen' : 'verglüht'}`, 'warn']);
  return notes;
}

/** fill the result window and offer it with a button */
export function showResult(): void {
  const { s, rescue } = app, ok = s.status === 'landed';
  const { stars, score, parts, mult } = rate(s);
  renderHead();
  renderScore(stars, score);
  $('r-reason').hidden = ok;
  if (!ok) $('r-reason').textContent = `Aufschlag: ${s.reason}.`;
  renderTiles();
  fillScoreTable(score, parts, mult);
  const notes = collectNotes();
  let money = fillMoneyTable();
  $('r-again').innerHTML = delivered() ? 'Zur Basis <kbd>R</kbd>' : rescue?.result === 'saved' ? 'Nächster Notruf <kbd>R</kbd>' : 'Nochmal <kbd>R</kbd>';
  if ($('r-money-slot')) { $('r-money-slot').outerHTML = money.replace('class="r-money', 'class="r-money big'); money = ''; }
  $('r-notes').innerHTML = money + notes.map(([t, c]) => `<em class="${c}">${t}</em>`).join('');
  $('r-money')?.addEventListener('click', () => { $('money-detail').hidden = false; });
  $('r-score-more')?.addEventListener('click', () => { $('score-detail').hidden = false; });
  $('r-notes').hidden = !notes.length;
  // don't pop up: offer a button so the scene can be looked at first
  $('result-open').innerHTML = `<b style="color:${$('r-title').style.color}">${$('r-title').textContent}</b>${ok ? ` ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}` : ''} · Ergebnis ansehen`;
  $('result-open').hidden = false;
}

/** R or the button after a flight: fly again; after a delivered module back to the base cards (choose the next one) */
export function again(): void {
  if (delivered()) { showMenu(); return; }
  start(app.planet);
}

/** the result window's buttons and its two detail windows */
export function setupResultButtons(): void {
  $('r-again').addEventListener('click', again);
  $('result-open').addEventListener('click', () => { $('result').hidden = false; $('result-open').hidden = true; $('r-again').focus(); });
  $('money-close').addEventListener('click', () => { $('money-detail').hidden = true; });
  $('score-close').addEventListener('click', () => { $('score-detail').hidden = true; });
  $('score-detail').addEventListener('click', (e) => { if (e.target === $('score-detail')) $('score-detail').hidden = true; });
  $('money-detail').addEventListener('click', (e) => { if (e.target === $('money-detail')) $('money-detail').hidden = true; });
  $('r-close').addEventListener('click', () => { $('result').hidden = true; $('result-open').hidden = false; });
  $('r-menu').addEventListener('click', showMenu);
}
