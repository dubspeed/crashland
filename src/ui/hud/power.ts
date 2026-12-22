// Power panel: battery charge, panel input, consumption and time until empty or full.
// Shows the state only; smooths flickering rates for display. Main entry point: createPowerPanel.
import * as S from '../../sim/index.ts';
import { byId } from '../dom.ts';
import { fmt } from '../format.ts';
import type { SimState } from '../sim-types.ts';

/** Returns update(state) for the power panel. */
export function createPowerPanel() {
  const pw = { inp: 0, use: 0, gen: 0 };

  return function update(s: SimState): void {
    // power: charge, what the panels bring in, what the lander uses (smoothed: thrust and jets flicker)
    {
      const k = Math.min(1, 0.12 + (s.t < 0.1 ? 1 : 0));
      pw.inp += ((s.powerIn ?? 0) - pw.inp) * k; pw.use += ((s.powerUse ?? 0) - pw.use) * k; pw.gen += ((s.powerGen ?? 0) - pw.gen) * k;
      const net = pw.inp + pw.gen - pw.use, bat = s.battery;
      byId('pw-fill').style.width = `${bat}%`;
      byId('pw-fill').style.background = bat < 20 ? 'var(--bad)' : bat < 45 ? 'var(--warn)' : 'var(--cyan)';
      const pct = byId('pw-pct'); pct.textContent = `${fmt(bat)} %`; pct.className = bat < 20 ? 'bad' : bat < 45 ? 'warn' : '';
      const noPanels = !S.hasPart(s, 'solarL') && !S.hasPart(s, 'solarR');
      const pm = (x: number) => fmt(x * 60, x * 60 < 9.95 ? 1 : 0); // shown per minute: % of the battery
      byId('pw-in').textContent = noPanels ? '–' : `+${pm(pw.inp)}`;
      byId('pw-in').className = noPanels ? '' : pw.inp < 0.05 ? 'mute' : 'ok';
      byId('pw-out').textContent = `−${pm(pw.use)} %/min`;
      byId('pw-gen-w').hidden = !s.spec.engineGen; byId('pw-gen').textContent = `+${pm(pw.gen)}`;
      // net per second, and how long until empty (or full)
      const mmss = (x: number) => `${Math.floor(x / 60)}:${String(Math.floor(x % 60)).padStart(2, '0')}`;
      // phone: the bar alone says it, charging (stripes run right, ▲) or draining (stripes run left, ▼)
      const dir = net > 0.01 && bat < 99.5 ? 'chg' : net < -0.01 ? (bat / -net < 60 ? 'drain bad' : 'drain') : '';
      // the in / out rates only when power matters (below half, or running out within a minute)
      byId('power').classList.toggle('calm', bat >= 50 && !(net < -0.01 && bat / -net < 60));
      const bar = byId('pw-fill').parentElement!;
      if (bar.dataset.d !== dir) { bar.dataset.d = dir; bar.className = `pw-bar ${dir}`; const d = byId('pw-dir'); d.textContent = dir.startsWith('chg') ? '▲' : dir ? '▼' : ''; d.className = `pw-dir ${dir}`; }
      const el = byId('pw-net');
      if (net < -0.01) { el.textContent = `▼ ${pm(-net)} %/min · leer ${mmss(bat / -net)}`; el.className = `pw-net ${bat / -net < 60 ? 'bad' : 'warn'}`; }
      else if (net > 0.01 && bat < 99.5) { el.textContent = `▲ ${pm(net)} %/min · voll ${mmss((100 - bat) / net)}`; el.className = 'pw-net ok'; }
      else { el.textContent = bat >= 99.5 ? 'voll' : 'ausgeglichen'; el.className = 'pw-net'; }
    }
  };
}
