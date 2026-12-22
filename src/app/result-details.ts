// The two tables behind the result window: every touchdown value with the points and where they come from, and the
// mission's money. Fills #score-rows and #money-rows. Used only by result.ts, which owns the window itself.
import * as S from '../sim/index.ts';
import * as E from '../game/economy.ts';
import { $ } from './dom.ts';
import { app } from './state.ts';
import type { SimState } from './sim-types.ts';

/** German number with exactly one decimal */
export const f1 = (n: number) => n.toLocaleString('de-DE', { maximumFractionDigits: 1, minimumFractionDigits: 1 });
/** German number with at most two decimals (factors) */
export const deMax2 = (n: number) => n.toLocaleString('de-DE', { maximumFractionDigits: 2 });
/** a touchdown grade (0..3) as one word */
export const gradeName = (k: number) => S.GRADES[k].name.split(' ')[0];

/** the touchdown value with the worst grade: sink rate, drift or tilt (the first one if equal) */
export function worstGrade(touch: NonNullable<SimState['touch']>): { label: string; value: string; grade: number } {
  const gr = touch.grades;
  const all: { label: string; value: string; grade: number }[] = [{ label: 'Aufsetzen', value: `${f1(touch.vy)}<u>m/s</u>`, grade: gr.vy }, { label: 'Drift', value: `${f1(touch.vx)}<u>m/s</u>`, grade: gr.vx }, { label: 'Neigung', value: `${Math.round(touch.tilt)}<u>°</u>`, grade: gr.tilt }];
  return all.reduce((a, b) => (b.grade > a.grade ? b : a));
}

/** the details window: the points (parts, bonus, total) and every touchdown value */
export function fillScoreTable(score: number, parts: [string, number][], mult: number): void {
  const { s } = app, touch = s.touch!, gr = touch.grades;
  const n = (v: number) => Math.round(v).toLocaleString('de-DE'), row = (k: string, v: string, cls = '') => `<tr class="${cls}"><td>${k}</td><td>${v}</td></tr>`;
  const rows = app.mission ? '' : parts.map(([k, v]) => row(k, `${v < 0 ? '−' : '+'}${n(Math.abs(v))}`, v < 0 ? 'bad' : 'ok')).join('')
    + (Math.abs(mult - 1) > 0.001 ? row('Bonus (Schwierigkeit, Wind, Basis)', `×${deMax2(mult)}`, 'warn') : '')
    + `<tr class="sum"><td>Punkte</td><td>${n(score)}</td></tr>`;
  const tv = (k: string, v: string, g?: number) => row(k, `${v}${g !== undefined ? ` · ${gradeName(g)}` : ''}`, g !== undefined ? ['ok', 'warn', 'warn', 'bad'][g] : '');
  $('score-rows').innerHTML = rows + '<tr class="head"><td colspan="2">Aufsetzen</td></tr>'
    + tv('Sinkrate', `${f1(touch.vy)} m/s`, gr.vy) + tv('Drift', `${f1(touch.vx)} m/s`, gr.vx) + tv('Neigung', `${Math.round(touch.tilt)}°`, gr.tilt)
    + tv('Max. G', `${f1(s.maxG)} g ${s.spec.payload ? `(Fracht max ${s.spec.payload.g})` : s.maxG > S.G_LIMIT ? '(zu hoch)' : '(Crew ok)'}`)
    + tv('Flugzeit', `${Math.floor(s.t / 60)}:${String(Math.round(s.t % 60)).padStart(2, '0')}`);
}

/** money: one figure on the result (returned as a button's HTML, '' without a career mission), the breakdown in
 *  its own window */
export function fillMoneyTable(): string {
  const { mission } = app;
  if (!mission?.pay) return '';
  const P = mission.pay, cost = mission.cost!, net = P.total - cost.total;
  const money = `<button id="r-money" class="r-money ${net >= 0 ? 'ok' : 'bad'}">${net >= 0 ? '+' : '−'}${E.cr(Math.abs(net))} <small>💰 ${E.cr(P.money)} · Details</small></button>`;
  const row = (k: string, v: number, cls: string) => `<tr class="${cls}"><td>${k}</td><td>${v >= 0 ? '+' : '−'}${E.cr(Math.abs(v))}</td></tr>`;
  $('money-rows').innerHTML = P.lines.map(([k, v]) => row(k, v, 'ok')).join('')
    + row(`Kosten (Teile ${E.cr(cost.parts)}, Treibstoff ${E.cr(cost.fuel)})`, -cost.total, 'bad')
    + (P.repay ? row('Kredit getilgt', -P.repay, 'warn') : '')
    + `<tr class="sum ${net >= 0 ? 'ok' : 'bad'}"><td>Saldo</td><td>${net >= 0 ? '+' : '−'}${E.cr(Math.abs(net))}</td></tr><tr class="sum"><td>Konto</td><td>${E.cr(P.money)}</td></tr>`;
  return money;
}
