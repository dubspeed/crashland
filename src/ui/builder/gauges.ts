// The part gauges (mass, thrust, Isp, solar, battery, chute, landing) against the standard build.
// Only writes #build-gauges.
// Main entry point: renderGauges(session, figures, now, std).
import { $, f } from './dom.ts';
import type { createFigures, Figures } from './figures.ts';
import type { Session } from './session.ts';

/** draw the gauges of `now` with ticks at `std` */
export function renderGauges(session: Session, { bar, landK }: ReturnType<typeof createFigures>, now: Figures, std: Figures) {
  const { isOpen } = session;
  const sp = now.spec, ss = std.spec;
  const g = (label: string, val: string, barHtml: string) => `<div class="g"><span class="g-l">${label}</span>${barHtml}<span class="g-v">${val}</span></div>`;
  const empty = '<div class="g-bar empty"></div>';
  const og = (sl: string, label: string, val: string, barHtml: string) => (isOpen(sl) ? g(label, '—', empty) : g(label, val, barHtml));
  $('build-gauges').innerHTML =
    g('Masse', `${f(now.dry / 1000, 2)} t`, bar(now.dry, 'dry', std.dry, false)) +
    og('engine', 'Schub', `${f(sp.fMax / 1000)} kN`, bar(sp.fMax, 'fMax', ss.fMax, true)) +
    og('engine', 'Isp', `${sp.isp} s`, bar(sp.isp, 'isp', ss.isp, true)) +
    og('solar', 'Solar', sp.solarK ? `×${f(sp.solarK, 2)}` : '—', bar(sp.solarK, 'solar', ss.solarK, true)) +
    og('battery', 'Batterie', `×${f(sp.batK, 1)}`, bar(sp.batK, 'bat', ss.batK, true)) +
    og('chute', 'Schirm', sp.ids.has('chute') ? `${f(sp.chuteCda)} m²` : '—', bar(sp.ids.has('chute') ? sp.chuteCda : 0, 'chute', ss.chuteCda, true)) +
    og('legs', 'Landung', `${f(landK(sp) * 100)} %`, bar(landK(sp), 'land', 1, true));
}
