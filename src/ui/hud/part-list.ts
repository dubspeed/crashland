// The parts panel: one row per component with value and bar (state, temperature, losses, dynamic pressure).
// Shows the state only. Main entry point: createPartList.
import * as S from '../../sim/index.ts';
import { byId, cls } from '../dom.ts';
import { fmt } from '../format.ts';
import type { SimState } from '../sim-types.ts';
import { heatFrac, hottest } from './heat.ts';

interface Row { val: HTMLElement; bar: HTMLElement; li: HTMLLIElement }

/** heat shield row: is the shield facing the airflow? */
function facingText(s: SimState): string {
  if (!s.spec.ids.has('shield')) return '';
  if (s.lost.shield) return 'verglüht';
  if (s.dropped.shield) return 'abgeworfen';
  const u = S.upVector(s), v = Math.hypot(s.vx, s.vy, s.vz) || 1;
  const f = -(s.vx * u.x + s.vy * u.y + s.vz * u.z) / v;
  return f > 0.85 ? 'vorn' : f > 0.4 ? 'schräg' : 'seitlich';
}

/** Builds the rows once; updateStatus(state) then updateHeat(state) each frame (heat overrides status). */
export function createPartList() {
  const list = byId('part-list');
  const rows: Record<string, Row> = {};
  const partRows = [
    ['capsule', 'Kommandokapsel'], ['engine', 'Antrieb'], ['tankL', 'Tank L'], ['tankR', 'Tank R'],
    ['battery', 'Batterien'], ['solar', 'Solarpaneele'], ['computer', 'Bordcomputer'], ['chute', 'Fallschirm'], ['legs', 'Landebeine'],
    ['shield', 'Hitzeschild'],
  ];
  for (const [id, label] of partRows) {
    const li = document.createElement('li');
    li.innerHTML = `<span>${label}</span><span></span><div class="bar"><i></i></div>`;
    list.append(li);
    rows[id] = { val: li.children[1] as HTMLElement, bar: li.querySelector('i')!, li };
  }
  const setRow = (id: string, text: string, frac: number, color?: string) => {
    rows[id].val.textContent = text;
    rows[id].bar.style.width = `${Math.max(0, Math.min(1, frac)) * 100}%`;
    rows[id].bar.style.background = color || 'var(--ok)';
  };

  function updateStatus(s: SimState): void {
    const p = s.planet;
    // components
    const awake = s.crew.filter((c) => !c.out).length;
    if (s.crew.length) setRow('capsule', `${awake}/${s.crew.length} wach`, awake / s.crew.length, awake < s.crew.length ? 'var(--bad)' : 'var(--ok)');
    setRow('engine', `${fmt(s.throttle * 100)} %`, s.throttle, 'var(--amber)');
    const half = s.fuel0 / 2;
    const fc = (f: number) => (f / half < 0.2 ? 'var(--bad)' : 'var(--amber)');
    setRow('tankL', `${fmt(s.fuelL)} kg`, s.fuelL / half, fc(s.fuelL));
    setRow('tankR', `${fmt(s.fuelR)} kg`, s.fuelR / half, fc(s.fuelR));
    setRow('battery', `${fmt(s.battery)} %`, s.battery / S.BAT_CAP, s.battery < 20 ? 'var(--bad)' : 'var(--cyan)');
    setRow('solar', s.panels === 'in' ? 'eingeklappt' : `${fmt(p.solar * 100)} % Licht`, s.panels === 'in' ? 0 : p.solar, 'var(--cyan)');
    setRow('computer', s.computerOK ? 'online' : 'offline', s.computerOK ? 1 : 0, 'var(--ok)');
    setRow('legs', 'ok', 1, 'var(--ok)');
    const air = p.rho > 0;
    const chuteText = !air ? 'keine Luft' : { burned: 'verglüht', stowed: s.q > S.CHUTE_QMAX ? 'zu schnell' : 'bereit', open: `offen ${fmt(s.chuteOpen * 100)} %`, cut: 'abgeworfen', torn: 'gerissen' }[s.chute];
    setRow('chute', chuteText, s.chute === 'open' ? s.chuteOpen : s.chute === 'stowed' && air ? Math.min(1, s.q / S.CHUTE_QMAX) : 0,
      s.chute === 'stowed' && s.q > S.CHUTE_QMAX ? 'var(--bad)' : 'var(--cyan)');
    const qEl = byId('v-q');
    qEl.textContent = air ? `${fmt(s.q / 1000, 1)} kPa` : '–';
    cls(qEl, s.q > S.CHUTE_QMAX ? 'bad' : s.q > S.CHUTE_QMAX * 0.8 ? 'warn' : '');
    // the parts panel only when something needs attention: a part hot, lost or failing, low power, the computer off
    const h0 = hottest(s), issue = Object.keys(s.lost).length > 0 || h0.f > 0.5 || s.battery < 20 || !s.computerOK || s.chute === 'torn' || (s.chute === 'stowed' && s.q > S.CHUTE_QMAX * 0.8 && p.rho > 0);
    byId('parts').classList.toggle('issue', issue);
  }

  function updateHeat(s: SimState): void {
    // heat: hot or destroyed components override their row
    const rowParts: Record<string, string[]> = { capsule: ['capsule'], engine: ['engine'], tankL: ['tankL'], tankR: ['tankR'], battery: ['battery'], solar: ['solarL', 'solarR'], computer: ['computer'], chute: ['chute'], legs: ['legs'], shield: ['shield'] };
    rows.shield.li.hidden = !s.spec.ids.has('shield');
    setRow('shield', facingText(s), 1, 'var(--ok)');
    for (const [row, ids0] of Object.entries(rowParts)) {
      const ids = ids0.filter((id) => s.spec.ids.has(id));
      if (!ids.length) { setRow(row, 'nicht verbaut', 0); rows[row].val.style.color = 'var(--mute)'; continue; }
      if (ids.every((id) => s.dropped[id])) { setRow(row, 'abgeworfen', 0); rows[row].val.style.color = 'var(--mute)'; continue; }
      const lost = ids.filter((id) => s.lost[id]);
      const hot = ids.filter((id) => !s.lost[id] && !s.dropped[id]).map((id) => ({ id, f: heatFrac(s, id) })).sort((a, b) => b.f - a.f)[0];
      if (lost.length) setRow(row, lost.length === ids.length ? 'verglüht' : `${lost.length}/${ids.length} verglüht`, 0, 'var(--bad)');
      else if (hot && hot.f > 0.3) {
        rows[row].val.textContent = `${fmt(s.temp[hot.id])} °C`;
        rows[row].bar.style.width = `${Math.min(1, hot.f) * 100}%`;
        rows[row].bar.style.background = hot.f > 0.8 ? 'var(--bad)' : 'var(--amber)';
      }
      rows[row].val.style.color = lost.length || (hot && hot.f > 0.8) ? 'var(--bad)' : hot && hot.f > 0.3 ? 'var(--amber)' : '';
    }
  }

  return { updateStatus, updateHeat };
}
