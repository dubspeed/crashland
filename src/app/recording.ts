// Recording a flight for replays: every pilot action and input change with the step it applies to. A round is fully
// determined by its seed, settings, build and this record (format and player: tests/replay-lib.mjs, which must
// give exactly the same flight). Actions must go through doAct, never through S.act directly.
import * as S from '../sim/index.ts';
import { $ } from './dom.ts';
import { app, input } from './state.ts';
import type { FlightRecord, PilotInput } from './types.ts';

// the values last written to the record
let lastRec: PilotInput & { limit: number };

/** start the record of a new flight (after app.s was created) */
export function beginRecord(rec: Omit<FlightRecord, 'v' | 'ev'>): void {
  app.rec = { v: 1, planet: rec.planet, wind: rec.wind, seed: rec.seed, settings: rec.settings, build: rec.build, ev: [] };
  lastRec = { thrust: false, rcs: 0, rcsZ: 0, limit: app.s.limit } as typeof lastRec;
}

/** player / autopilot action (chute, panels, shield, sas, sas:<mode>, plan:<laps>): applied to the state and
 *  recorded at the current step */
export function doAct(name: string): unknown {
  const { s } = app;
  if (app.mode !== 'flight' || s.status !== 'flying') return;
  app.rec?.ev.push([s.stepN ?? 0, 'a', name]);
  return S.act(s, name);
}

const q3 = (v: number | undefined) => Math.round((v || 0) * 1000) / 1000;
/** quantise this step's inputs (so the record is compact and the live flight equals the replay) and record
 *  whatever changed */
export function recordStep(): void {
  const { s } = app, rec = app.rec!;
  input.rcs = q3(input.rcs); input.rcsZ = q3(input.rcsZ);
  s.limit = Math.round(s.limit * 1000) / 1000;
  const th = !!input.thrust;
  if (th !== lastRec.thrust || input.rcs !== lastRec.rcs || input.rcsZ !== lastRec.rcsZ) {
    rec.ev.push([s.stepN ?? 0, 'i', th ? 1 : 0, input.rcs, input.rcsZ]);
    lastRec.thrust = th; lastRec.rcs = input.rcs; lastRec.rcsZ = input.rcsZ;
  }
  if (s.limit !== lastRec.limit) { rec.ev.push([s.stepN ?? 0, 'l', s.limit]); lastRec.limit = s.limit; }
  input.tx = q3(input.tx); input.ty = q3(input.ty); input.tz = q3(input.tz);
  if (input.tx !== (lastRec.tx ?? 0) || input.ty !== (lastRec.ty ?? 0) || input.tz !== (lastRec.tz ?? 0)) { rec.ev.push([s.stepN ?? 0, 't', input.tx, input.ty, input.tz]); lastRec.tx = input.tx; lastRec.ty = input.ty; lastRec.tz = input.tz; }
}

/** the record of the current flight so far, with its result (the replay file) */
export function flightRecord() {
  const { s } = app;
  return { ...app.rec, steps: s.stepN ?? 0, result: { status: s.status, t: +s.t.toFixed(3), x: +s.x.toFixed(3), z: +s.z.toFixed(3), vy: +s.vy.toFixed(3), fuel: +S.fuel(s).toFixed(3) } };
}

// flight export (replay file): download, or copy if downloads are blocked
/** the export button in the score details */
export function setupExport(): void {
  $('r-export').addEventListener('click', async () => {
    const json = JSON.stringify(flightRecord());
    const name = `crashland-${app.rec!.planet}-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.json`;
    let ok = false;
    try {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
      a.download = name; document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      ok = true;
    } catch { /* fall back to the clipboard */ }
    try { await navigator.clipboard.writeText(json); $('r-export').textContent = ok ? 'Exportiert und kopiert' : 'In die Zwischenablage kopiert'; }
    catch { $('r-export').textContent = ok ? 'Exportiert' : 'Export nicht möglich'; }
    setTimeout(() => { $('r-export').textContent = 'Flug exportieren'; }, 2500);
  });
}
