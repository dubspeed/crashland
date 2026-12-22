// The "Entwürfe" panel: save the current lander under a name, load or delete saved ones (parts not
// available in this context stay as they were). Writes #build-designs.
// Main entry point: createDesigns(session, hooks) -> render, clearNote, bind.
import type { Build, SlotId } from '../../game/sim-types.ts';
import { loadDesigns, storeDesigns } from './design-store.ts';
import { $, esc, f } from './dom.ts';
import { dryMass } from './figures.ts';
import { SLOT_OF } from './parts.ts';
import type { Session } from './session.ts';
import type { Design } from './types.ts';

/** what loading a design needs from the builder */
export interface DesignHooks { clearPops(): void; refresh(): void }

/** the saved designs panel of one builder */
export function createDesigns(session: Session, { clearPops, refresh }: DesignHooks) {
  const { S, state, getBuild, setBuild, effBuild, missing } = session;
  let designNote = ''; // feedback line: saved, or parts that could not be loaded
  const optName = (sl: string, id: string) => S.BUILD_SLOTS.find((x) => x.id === sl)!.options.find((o) => o.id === id)?.name ?? id;
  // a design flown with the current cargo (or capsule): mass, and in the career what it costs
  const summary = (b: Build) => {
    const cur = getBuild(), full = { ...b, payload: cur.payload, ...(cur.payload ? {} : { capsule: state.ctx?.hideSlots?.includes('capsule') ? cur.capsule : b.capsule }) };
    const info = state.ctx?.designInfo?.(full);
    return `${optName('engine', b.engine)} · Tanks ${optName('tanks', b.tanks)} · ${f(dryMass(S.makeSpec(full)) / 1000, 1)} t${info ? ` · ${info}` : ''}`;
  };
  function render() {
    const box = $('build-designs');
    if (box.hidden) return;
    const list = loadDesigns(), extra = state.ctx?.lastDesign ? [state.ctx.lastDesign] : [];
    const row = (d: Design, i: number, own: boolean) => `<div class="dz"><button class="dz-load" data-i="${i}" data-own="${own ? 1 : 0}"><b>${esc(d.name)}</b><small>${summary(d.b)}</small></button>${own ? `<button class="dz-del" data-i="${i}" title="${esc(d.name)} löschen" aria-label="${esc(d.name)} löschen">×</button>` : ''}</div>`;
    const canSave = !missing().length;
    let n = list.length + 1; while (list.some((d) => d.name === `Lander ${n}`)) n++;
    box.innerHTML = `<div class="dz-save"><input id="dz-name" maxlength="24" placeholder="Name" value="Lander ${n}" aria-label="Name des Landers"><button id="dz-save" class="bd-btn"${canSave ? '' : ' disabled'}>${canSave ? 'Speichern' : 'Erst fertig bauen'}</button></div>`
      + (designNote ? `<p class="dz-note">${designNote}</p>` : '')
      + extra.map((d) => row(d, 0, false)).join('') + list.map((d, i) => row(d, i, true)).join('')
      + (list.length || extra.length ? '' : '<p class="bo-hint">Noch nichts gespeichert.</p>');
  }
  function loadDesign(b: Build) {
    const skipped: string[] = [];
    for (const sl of S.BUILD_SLOTS) {
      if (state.ctx?.hideSlots?.includes(sl.id) || b[sl.id as SlotId] === undefined) continue;
      const lock = state.ctx?.locked?.(sl.id, b[sl.id as SlotId]);
      if (lock) { skipped.push(`${sl.short ?? sl.name} ${optName(sl.id, b[sl.id as SlotId])} (🔒 ${lock})`); continue; }
      setBuild(sl.id, b[sl.id as SlotId]);
    }
    clearPops(); state.pulse = { ids: Object.keys(SLOT_OF), t: 0 };
    designNote = skipped.length ? `Noch nicht freigeschaltet, bleibt wie es war: ${skipped.join(', ')}` : '';
    if (!skipped.length) { $('build-designs').hidden = true; $('build-designs-btn').setAttribute('aria-expanded', 'false'); }
    refresh();
  }
  /** drop the feedback line (the builder is opened anew) */
  const clearNote = () => { designNote = ''; };
  const bind = () => {
    $('build-designs-btn').addEventListener('click', () => {
      const box = $('build-designs'); box.hidden = !box.hidden; designNote = '';
      $('build-designs-btn').setAttribute('aria-expanded', String(!box.hidden));
      render();
    });
    $('build-designs').addEventListener('click', (e) => {
      const t = e.target as Element;
      if (t.closest('#dz-save')) {
        const name = ($<HTMLInputElement>('dz-name').value || '').trim().slice(0, 24) || 'Lander';
        const b = { ...effBuild(getBuild()) }; delete b.payload;
        const list = loadDesigns().filter((d) => d.name !== name);
        list.unshift({ name, b }); storeDesigns(list.slice(0, 30));
        designNote = `„${esc(name)}“ gespeichert.`;
        render(); return;
      }
      const del = t.closest<HTMLElement>('.dz-del');
      if (del) { const list = loadDesigns(); list.splice(+del.dataset.i!, 1); storeDesigns(list); designNote = ''; render(); return; }
      const ld = t.closest<HTMLElement>('.dz-load');
      if (ld) loadDesign(ld.dataset.own === '1' ? loadDesigns()[+ld.dataset.i!].b : state.ctx!.lastDesign!.b);
    });
    $('build-designs').addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.target as Element).id === 'dz-name') $('dz-save').click(); });
  };

  return { render, clearNote, bind };
}
