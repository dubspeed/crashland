// The help window: tabs, the icon legend and the landing window figures (its other text is in index.html).
// Entry points: setupHelp once, openHelp, closeHelp, renderWindowInfo.
import * as S from '../../sim/index.ts';
import { ICONS } from '../../ui/hud.ts';
import { $, closest } from '../dom.ts';

/** the touchdown limits of the standard legs, taken from the sim */
export function renderWindowInfo(): void {
  const L = S.LAND, f = (n: number) => n.toLocaleString('de-DE');
  $('window-info').innerHTML = `<h3>Landefenster (Standardbeine, ↓ · ↔ · ∠)</h3>
    <span><b class="ok">Sanft</b> ${f(L.vy[0])} m/s · ${f(L.vx[0])} m/s · ${L.tilt[0]}°</span>
    <span><b class="warn">Hart</b> ${f(L.vy[1])} · ${f(L.vx[1])} · ${L.tilt[1]}°</span>
    <span><b style="color: var(--amber)">Fahrwerk</b> ${f(L.vy[2])} · ${f(L.vx[2])} · ${L.tilt[2]}° <small>(breite / gefederte Beine mehr)</small></span>
    <span><b class="bad">Bruchlandung</b> darüber: Lander Schrott, Crew überlebt bis ${S.CAPSULE_V} m/s</span>
    <span><b class="bad">Explosion</b> ab ${f(S.WRECK_V)} m/s mit Treibstoff im Tank</span>`;
}

/** show the help */
export function openHelp(): void { $('help').hidden = false; $('help-close').focus(); }
/** hide the help */
export function closeHelp(): void { $('help').hidden = true; }

// help: the switches are icons only, this says what they do
const LEGEND: [keyof typeof ICONS, string, string][] = [
  ['chute', '<b>Fallschirm</b> öffnen, offen: abwerfen · leuchtet orange, wenn er jetzt geht', 'P'],
  ['panels', '<b>Solarpaneele</b> ein-/ausklappen · rot, wenn sie zu heiß werden', 'E'],
  ['shield', '<b>Hitzeschild</b> abwerfen (nur wenn verbaut) · leuchtet, wenn die Hitze vorbei ist', 'J'],
  ['sas', '<b>Lageregler</b> wechseln (Modi siehe unten)', 'T'],
  ['view', '<b>Kamera</b>: hinter dem Lander oder Ziel-Ansicht', 'V'],
  ['map', '<b>Bahnkarte</b> (nur aus dem Orbit)', 'K'],
  ['dock', '<b>RCS-Feinsteuerung</b> zum Andocken (nur wenn ein Modul wartet): Steuerkreuz verschiebt den Lander, Hebel = vor / zurück, kein Haupttriebwerk', 'G'],
  ['warp', '<b>Zeitraffer</b> 1× → 2× → 3× → 10×; Schub schaltet zurück auf 1×', '. ,'],
];

/** buttons, tabs and the legend */
export function setupHelp(): void {
  $('help-btn').addEventListener('click', openHelp);
  // help tabs
  $('help').querySelector('.help-tabs')!.addEventListener('click', (e) => {
    const b = closest(e, '[data-tab]'); if (!b) return;
    for (const x of $('help').querySelectorAll('[data-tab]')) x.classList.toggle('on', x === b);
    for (const p of $('help').querySelectorAll<HTMLElement>('.help-pane')) p.hidden = p.dataset.pane !== b.dataset.tab;
    $('help').querySelector('.help-sheet')!.scrollTop = 0;
  });
  $('help-close').addEventListener('click', closeHelp);
  $('help').addEventListener('click', (e) => { if (e.target === $('help')) closeHelp(); });
  $('icon-legend').innerHTML = LEGEND.map(([ic, txt, key]) => `<dt><svg viewBox="0 0 24 24">${ICONS[ic]}</svg></dt><dd>${txt} <kbd class="key-only">${key}</kbd></dd>`).join('');
}
