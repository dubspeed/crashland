// The research window (career): parts bought once with science points, for every base. The tree and its rules are
// game/base.ts (RESEARCH). Entry points: setupResearch once, openResearch, researchBtn for the menu line.
import * as S from '../../sim/index.ts';
import * as B from '../../game/base.ts';
import { $, closest } from '../dom.ts';
import { loadCareer, saveCareer } from '../storage.ts';
import { nav } from './nav.ts';
import type { Career } from '../types.ts';

/** builder slot and option behind a node id ("engine.eco") */
const optOf = (id: string) => { const [sl, o] = id.split('.'), slot = S.BUILD_SLOTS.find((x) => x.id === sl)!; return { slot, opt: slot.options.find((x) => x.id === o)! }; };
/** the menu's button with the points; highlighted when something can be bought */
export function researchBtn(c: Career): string {
  const can = B.RESEARCH.some((n) => B.researchState(n.id, new Set(c.done)) === 'open' && n.cost <= c.sp);
  return `<button id="sp-btn" class="sp-btn${can ? ' can' : ''}" title="Forschung: Teile für alle Basen freischalten">🔬 ${c.sp}<small>Forschung</small></button>`;
}
function renderResearch(): void {
  const c = loadCareer(), done = new Set(c.done);
  $('rs-sp').textContent = c.sp as unknown as string; // (a number; the DOM turns it into text)
  $('rs-tree').innerHTML = Object.entries(B.BRANCHES).map(([br, name]) => {
    const nodes = B.RESEARCH.filter((n) => n.branch === br);
    return `<div class="rs-branch"><h4>${name}</h4><div class="rs-row">${nodes.map((n, i) => {
      const need0: string[] = n.need;
      const st = B.researchState(n.id, done), { slot, opt } = optOf(n.id), short = opt.desc.replace(/ · [+−]\d+ kg/, '');
      const chain = i && need0.includes(nodes[i - 1].id) ? '<i class="rs-arrow" aria-hidden="true">›</i>' : '';
      const need = need0.filter((x) => !done.has(x)).map((x) => optOf(x).opt.name).join(', ');
      const foot = st === 'done' ? '<em class="ok">✓ erforscht</em>' : st === 'locked' ? `<em>🔒 nach ${need}</em>` : `<em class="${n.cost <= c.sp ? 'buy' : 'bad'}">${n.cost} 🔬${n.cost <= c.sp ? ' erforschen' : ''}</em>`;
      return `${chain}<button class="rs-node ${st}${st === 'open' && n.cost > c.sp ? ' poor' : ''}" data-id="${n.id}"${st === 'open' && n.cost <= c.sp ? '' : ' disabled'}>${slot.short !== name ? `<small>${slot.short}</small>` : ''}<b>${opt.name}</b><span>${short}</span>${foot}</button>`;
    }).join('')}</div></div>`;
  }).join('');
}
/** show the window */
export function openResearch(): void { renderResearch(); $('research').hidden = false; }

/** buying a node, and closing the window */
export function setupResearch(): void {
  $('rs-tree').addEventListener('click', (e) => {
    const b = closest<HTMLButtonElement>(e, '.rs-node'); if (!b || b.disabled) return;
    const c = loadCareer(), next = B.research(c, b.dataset.id!);
    if (!next) return;
    saveCareer({ ...c, ...next }); renderResearch(); nav.buildMenu();
  });
  $('rs-close').addEventListener('click', () => { $('research').hidden = true; });
  $('research').addEventListener('click', (e) => { if (e.target === $('research')) $('research').hidden = true; });
}
