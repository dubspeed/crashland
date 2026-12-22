// The fold-out difficulty panel of the start menu: wind, fuel, hints, fine control, attitude modes, and the reset
// of the saved progress. Every choice is saved at once and redraws the menu.
// Entry points: renderDifficulty (from menu.ts), setupDifficulty once, setWind.
import * as S from '../../sim/index.ts';
import { $ } from '../dom.ts';
import { settingsBonus } from '../rating.ts';
import { app } from '../state.ts';
import { KEYS, clearProgress, saveJson, saveText } from '../storage.ts';
import { nav } from './nav.ts';
import type { Settings } from '../sim-types.ts';

/** choose a wind level (index into S.WIND_LEVELS) */
export function setWind(i: number): void {
  app.windLevel = i;
  saveText(KEYS.wind, String(i));
  nav.buildMenu();
}
function renderWind(): void {
  const box = $('wind-select');
  box.innerHTML = S.WIND_LEVELS.map((w, i) => `<button role="radio" aria-checked="${i === app.windLevel}" class="${i === app.windLevel ? 'on' : ''}" data-i="${i}">${w.name}${w.speed ? `<small>${w.speed} m/s · ×${w.bonus.toLocaleString('de-DE')}</small>` : '<small>ruhig</small>'}</button>`).join('');
  box.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => setWind(+b.dataset.i!)));
}

function setSetting<K extends keyof Settings>(k: K, v: Settings[K]): void {
  app.settings[k] = v;
  saveJson(KEYS.settings, app.settings);
  nav.buildMenu();
}
/** one row of buttons for a setting; opts = [value, name, small text] */
function row<K extends keyof Settings>(id: string, opts: [Settings[K], string, string][], cur: Settings[K], key: K): void {
  const box = $(id);
  box.innerHTML = opts.map(([v, name, sub], i) => `<button role="radio" aria-checked="${v === cur}" class="${v === cur ? 'on' : ''}" data-i="${i}">${name}<small>${sub}</small></button>`).join('');
  box.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => setSetting(key, opts[+b.dataset.i!][0])));
}
function renderSettings(): void {
  const { settings } = app;
  const x = (k: number) => `×${k.toLocaleString('de-DE')}`;
  row('fuel-select', S.FUEL_LEVELS.map((f, i): [number, string, string] => [i, f.name, `${Math.round(f.k * 100)} % · ${x(f.bonus)}`]), settings.fuel, 'fuel');
  row('hint-select', [[true, 'An', 'Tipps im HUD'], [false, 'Aus', `nur Warnungen · ${x(S.HINTS_OFF_BONUS)}`]], settings.hints, 'hints');
  row('auto-select', [[false, 'Von Hand', 'nach dem Hinweis'], [true, 'Automatisch', `Computer · ${x(S.AUTO_FINE_BONUS)}`]], settings.autoFine, 'autoFine');
  row('sasmode-select', [[false, 'Einfach', 'Bremsen · Seite · Ziel'], [true, 'Realistisch', `Pro/Retro/Normal … · ${x(S.REALISTIC_BONUS)}`]], !!settings.realistic, 'realistic');
}

/** the rows of the panel */
export function renderDifficulty(): void { renderWind(); renderSettings(); }
/** the button above the panel: the score factor and what differs from the standard */
export function renderDifficultyButton(): void {
  const { settings, windLevel, startMode } = app;
  const bonus = (windLevel ? S.WIND_LEVELS[windLevel].bonus : 1) * settingsBonus(settings, startMode === '0');
  const diff = [windLevel ? `Wind ${S.WIND_LEVELS[windLevel].name.toLowerCase()}` : '', startMode === '0' && (settings.alt ?? 1) !== 1 ? `Start ${S.ALT_LEVELS[settings.alt].name.toLowerCase()}` : '', startMode === '0' && settings.drift === false ? 'gerade' : '', settings.fuel !== 1 ? `Treibstoff ${S.FUEL_LEVELS[settings.fuel].name.toLowerCase()}` : '',
    settings.hints ? '' : 'ohne Hinweise', settings.autoFine && !settings.realistic ? 'Computer an' : '', settings.realistic ? 'Lageregler realistisch' : ''].filter(Boolean);
  $('diff-btn').innerHTML = `Schwierigkeit${Math.abs(bonus - 1) > 0.001 ? ` <em>×${bonus.toLocaleString('de-DE', { maximumFractionDigits: 2 })}</em>` : ''}<small>${diff.length ? diff.join(' · ') : 'Standard'}</small>`;
}

// settings: reset the game state while testing (money, bases, or everything incl. mission landers and best scores)
function resetGame(what: 'money' | 'bases' | 'all'): void {
  const label = { money: 'Geld, Kredit und Forschung zurücksetzen?', bases: 'Alle Basen zurücksetzen?', all: 'Alles zurücksetzen (Geld, Basen, Missions-Lander, Bestwerte)?' }[what];
  if (!confirm(label)) return;
  clearProgress(what);
  nav.buildMenu();
}

/** the fold-out button and the reset buttons */
export function setupDifficulty(): void {
  $('reset-toggle').addEventListener('click', () => { const r = $('reset-row'); r.hidden = !r.hidden; });
  $('reset-money').addEventListener('click', () => resetGame('money'));
  $('reset-bases').addEventListener('click', () => resetGame('bases'));
  $('reset-all').addEventListener('click', () => resetGame('all'));
  // difficulty: one summary button, the options fold out below it
  $('diff-btn').addEventListener('click', () => { const d = $('diff'); d.hidden = !d.hidden; $('diff-btn').setAttribute('aria-expanded', String(!d.hidden)); });
}
