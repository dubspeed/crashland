// Short chips with icons instead of sentences (planet cards and briefings), as HTML strings. Pure, no DOM.
import type { CargoType } from './sim-types.ts';

/** one chip; cls = colour class (ok, warn, sci), title = tooltip */
export const chip = (icon: string, txt: string, cls = '', title = '') => `<span class="ch ${cls}"${title ? ` title="${title}"` : ''}><i>${icon}</i>${txt}</span>`;
/** what a cargo weighs and survives (or its crew) */
export const cargoChips = (c: CargoType) => (c.crew ? chip('👩‍🚀', '4 Crew') : chip('⚖', `${c.mass} kg`, '', 'Masse') + chip('', `max ${c.g} g`, '', 'verträgt höchstens diese Beschleunigung') + chip('', `≤ ${c.touch} m/s`, '', 'Aufsetzen höchstens so schnell'));
/** what the base's modules add to a flight (factors, 1 = nothing) */
export const bonusChips = (bon: { fuel: number; solar: number; score: number }) => [bon.fuel > 1 ? chip('⛽', `+${Math.round((bon.fuel - 1) * 100)} %`, 'ok', 'Treibstoff') : '', bon.solar > 1 ? chip('☀', `+${Math.round((bon.solar - 1) * 100)} %`, 'ok', 'Solar') : '', bon.score > 1 ? chip('★', `+${Math.round((bon.score - 1) * 100)} %`, 'ok', 'Punkte') : ''].join('');
