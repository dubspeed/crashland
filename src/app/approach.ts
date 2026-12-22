// The approach briefing: the lander and this flight's parameters (height, site, wind, fuel), then Start. The
// parameters are the saved settings, so the next approach starts the same way. Also handles the clicks in the line
// under the builder's title, for both briefings. Entry points: openApproach, setupBriefingClicks.
import * as S from '../sim/index.ts';
import * as E from '../game/economy.ts';
import { $, closest } from './dom.ts';
import { start } from './flight-start.ts';
import { builder, openBuilder } from './lander-builder.ts';
import { parkShip, showSite, usePlanet } from './planet-view.ts';
import { settingsBonus } from './rating.ts';
import { world } from './scene.ts';
import { app, cam } from './state.ts';
import { KEYS, loadCareer, saveCareer, saveJson, saveText } from './storage.ts';
import type { RingId } from '../game/base.ts';
import type { Planet } from './sim-types.ts';
import type { SlotId } from './types.ts';

/** one choice of a row: value, name, tooltip */
type Option = [string | number, string, string?];
const APPROACH_SITES: Option[] = [['rand', 'Zufall'], ...S.SITE_IDS.map((id): Option => [id, S.SITES[id as keyof typeof S.SITES].name])];
/** the rows of buttons, HTML */
function approachRows(p: Planet): string {
  const { settings } = app;
  const seg = (k: string, opts: Option[], cur: string | number) => `<span class="ring-seg">${opts.map(([v, name, note]) => `<button class="ringsel aset${v === cur ? ' on' : ''}" data-k="${k}" data-v="${v}"${note ? ` title="${note}"` : ''}>${name}</button>`).join('')}</span>`;
  const row = (icon: string, label: string, html: string) => `<span class="aset-row"><i title="${label}">${icon}</i><small>${label}</small>${html}</span>`;
  const x = (k: number) => `×${k.toLocaleString('de-DE')}`;
  return '<span class="aset-box">'
    + row('📏', 'Starthöhe', seg('alt', S.ALT_LEVELS.map((a, i): Option => [i, a.name, `${a.k === 1 ? 'wie gewohnt' : `${a.k.toLocaleString('de-DE')}× Höhe`} · ${x(a.bonus)}`]), settings.alt ?? 1))
    + row('↗', 'Anflug', seg('drift', [[1, 'Seitlich', 'mit Seitwärtsfahrt, das Kreuz liegt daneben'], [0, 'Gerade', `von oben wie früher · ${x(S.STRAIGHT_BONUS)}`]], settings.drift === false ? 0 : 1))
    + row('⛰', 'Gelände', seg('site', APPROACH_SITES, settings.siteSel ?? 'rand'))
    + (p.rho > 0 ? row('🌬', 'Wind', seg('wind', S.WIND_LEVELS.map((w, i): Option => [i, w.name, i ? x(w.bonus) : '']), app.windLevel)) : '')
    + row('⛽', 'Treibstoff', seg('fuel', S.FUEL_LEVELS.map((f, i): Option => [i, f.name, `${Math.round(f.k * 100)} % · ${x(f.bonus)}`]), settings.fuel))
    + '</span>';
}

/** open the approach briefing for planet p */
export function openApproach(p: Planet): void {
  const { settings, approachOpen } = app;
  app.approachP = p; approachOpen.clear();
  $('menu').hidden = true; cam.pitch = 0;
  usePlanet(p);
  showSite(settings.siteSel && settings.siteSel !== 'rand' ? settings.siteSel : 'plain');
  parkShip();
  openBuilder({
    title: `Anflug · ${p.name}`,
    planets: [p],
    open: approachOpen,
    onStart: () => {
      app.approachP = null;
      // an empty optional slot flies without that part (required ones block Start)
      if (approachOpen.size) { for (const sl of approachOpen) app.build[sl as SlotId] = 'none'; approachOpen.clear(); saveJson(KEYS.build, app.build); }
      start(p);
    },
    // (the score factor of these settings in the folded line)
    status: () => {
      const bonus = (p.rho > 0 && app.windLevel ? S.WIND_LEVELS[app.windLevel].bonus : 1) * settingsBonus(settings, true);
      return { sub: approachRows(p), brief: `<span class="bb-k" title="Punkte-Faktor dieser Einstellungen"><i>Punkte</i><b class="${bonus > 1.001 ? 'ok' : bonus < 0.999 ? 'cost' : ''}">×${bonus.toLocaleString('de-DE', { maximumFractionDigits: 2 })}</b></span>`, canStart: true, startLabel: 'Start ▶' };
    },
  });
}

/** a button of the rows was pressed: k = the setting, v = its new value */
function setApproach(k: string, v: string): void {
  const { settings } = app;
  if (k === 'wind') { app.windLevel = +v; saveText(KEYS.wind, v); }
  else if (k === 'site') {
    settings.siteSel = v;
    const site = v !== 'rand' ? v : 'plain'; // (the backdrop shows the chosen site)
    S.setSite(site); world.setSite(S.SITE_IDS.indexOf(site));
  } else if (k === 'drift') settings.drift = v === '1';
  else settings[k as 'alt' | 'fuel'] = +v;
  saveJson(KEYS.settings, settings);
  builder.refresh();
}

/** clicks under the builder's title: approach parameters, the ring of a base mission, the emergency credit
 *  (only offered when even the cheapest lander is too expensive) */
export function setupBriefingClicks(): void {
  $('build-sub').addEventListener('click', (e) => {
    const as = closest(e, '.aset');
    if (as && app.approachP) { setApproach(as.dataset.k!, as.dataset.v!); return; }
    const rs = closest(e, '.ringsel');
    if (rs && app.editMission) { app.editMission.pick.ring = rs.dataset.ring! as RingId; builder.refresh(); return; }
    if (!closest(e, '.loan')) return;
    const c = loadCareer(); c.money += E.LOAN; c.debt += E.LOAN; saveCareer(c);
    builder.refresh();
  });
}
