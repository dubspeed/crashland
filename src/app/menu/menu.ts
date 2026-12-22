// The start menu: start mode, planet cards, career line, and going back to it from anywhere.
// Entry points: showMenu (leave a flight), buildMenu (draw it again after a choice), setupMenu once.
// Cards are in planet-cards.ts, the difficulty panel in difficulty.ts, research and help in their own files.
import * as S from '../../sim/index.ts';
import * as E from '../../game/economy.ts';
import { showBase } from '../base-view.ts';
import { career } from '../career.ts';
import { $, closest } from '../dom.ts';
import { updateBuildBtn } from '../lander-builder.ts';
import { parkShip } from '../planet-view.ts';
import { debris, world } from '../scene.ts';
import { app } from '../state.ts';
import { KEYS, loadCareer, saveText } from '../storage.ts';
import { renderDifficulty, renderDifficultyButton } from './difficulty.ts';
import { renderWindowInfo } from './help.ts';
import { nav } from './nav.ts';
import { baseCard, planetCard, rescueCard } from './planet-cards.ts';
import { openResearch, researchBtn } from './research.ts';
import type { StartMode } from '../types.ts';

/** the line above the base and rescue cards: career or sandbox, account, research */
function renderBaseInfo(): void {
  const c = loadCareer();
  $('base-info').innerHTML = `<span class="eco-row"><span class="eco-seg"><button data-eco="career" class="${career() ? 'on' : ''}">Karriere</button><button data-eco="sandbox" class="${career() ? '' : 'on'}">Sandbox</button></span>`
    + (career() ? `<b class="money">💰 ${E.cr(c.money)}</b>${c.debt > 0 ? ` <small class="debt">Kredit ${E.cr(c.debt)}</small>` : ''}${researchBtn(c)}` : '<small>alles kostenlos</small>') + '</span>';
  $('sp-btn')?.addEventListener('click', openResearch);
  $('base-info').querySelectorAll<HTMLElement>('[data-eco]').forEach((b) => b.addEventListener('click', () => { app.economy = b.dataset.eco!; saveText(KEYS.economy, app.economy); buildMenu(); }));
}

/** draw the whole menu from the current choices */
export function buildMenu(): void {
  const { startMode } = app;
  const wrap = $('planets');
  wrap.innerHTML = '';
  renderDifficulty();
  updateBuildBtn();
  for (const b of $('start-select').querySelectorAll('button')) {
    const on = b.dataset.orbit === startMode;
    b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on));
  }
  renderDifficultyButton();
  const missions = startMode === 'base' || startMode === 'rescue';
  $('base-info').hidden = !missions;
  $('build-btn').hidden = startMode === 'rescue' || startMode === '0'; // rescue: the lander is given; approach: built in its briefing
  if (missions) renderBaseInfo();
  // base missions start from orbit (deorbit, re-entry, then down to the base)
  const card = startMode === 'rescue' ? rescueCard : startMode === 'base' ? baseCard : planetCard;
  for (const p of startMode === '0' ? S.PLANETS : S.ORBIT_PLANETS) wrap.append(card(p));
}

/** back to the start menu, whatever was on screen */
export function showMenu(): void {
  renderWindowInfo();
  app.mode = 'menu';
  $('menu').hidden = false; $('result').hidden = true; $('result-open').hidden = true; $('hud').hidden = true;
  buildMenu();
  debris.clear();
  showBase(null); app.mission = null; app.rescue = null; world.setTrack(null); app.trackAt = null; $('track-chip').hidden = true;
  S.setSite('plain'); S.setPads(null); world.setSite(0);
  parkShip();
}

/** the start mode buttons; must run before anything uses nav */
export function setupMenu(): void {
  nav.buildMenu = buildMenu; nav.showMenu = showMenu;
  $('start-select').addEventListener('click', (e) => {
    const b = closest(e, 'button'); if (!b) return;
    app.startMode = b.dataset.orbit as StartMode;
    saveText(KEYS.startMode, app.startMode);
    buildMenu();
  });
}
