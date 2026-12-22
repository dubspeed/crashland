#!/usr/bin/env node
// End-to-end run in the real game (headless Chromium): every level flown by the test autopilot at 10x
// speed, with the HUD messages logged, the orbit map opened once, console errors collected, and the
// exported flight replayed in node, which must end identically.
//   npm run e2e            (builds, serves dist/ on a free port, needs Playwright with Chromium)
// Takes for granted: the flights work headless (npm test). Takes about 1-3 minutes; pictures in e2e-out/.
//   npm run e2e -- terra luna-orbit   (only these levels; E2E_JOBS=n pages at once, default 3)
import { readFileSync, mkdirSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import type { Settings } from '../src/sim/index.ts';
import { loadChromium } from './browser.ts';
import { startPreview } from './preview-server.ts';
import { replay, summary } from './replay-lib.ts';
import type { Recording } from './replay-lib.ts';

declare global { interface Window {
  /** HUD messages logged by this run: [sim time, text] */
  __alerts: [number, string][];
} }

const chromium = loadChromium();
const OUT = new URL('./e2e-out/', import.meta.url);
mkdirSync(OUT, { recursive: true });
const URL_BASE = await startPreview();

// level id, wind, seed, HUD messages expected in this order (substrings). Only messages that last longer
// than a frame at 10x: the autopilot reacts within one step, so e.g. "FALLSCHIRM MÖGLICH" may never show.
type Case = [id: string, wind: number, seed: number, expect: string[], settings?: Partial<Settings>, forbid?: string[]];
const CASES: Case[] = [
  ['terra', 0, 4, []],
  ['luna-orbit', 0, 1, ['BREMSEN IN', 'BREMSEN ·']],
  ['mars-orbit', 0, 1, ['BREMSEN IN', 'BREMSEN ·']],
  ['terra-orbit', 0, 1, ['BREMSEN IN', 'KURS STIMMT']],
  ['brontes-orbit', 0, 1, ['BREMSEN IN', 'KURS STIMMT']], // the chute braking burn lasts < 1 s: may not show at 10x
  // hints off: none of the advice may appear (warnings still may)
  ['terra-orbit', 0, 2, [], { hints: false }, ['BREMSEN IN', 'JETZT BREMSEN', 'FEIN', 'KURS STIMMT', 'FALLSCHIRM MÖGLICH', 'BURN!']],
];
// the browser gets the pilot as plain JS: types stripped (they become blanks), no export, no imports
const pilotSrc = stripTypeScriptTypes(readFileSync(new URL('./pilots.ts', import.meta.url), 'utf8')).replace(/^export /m, '');

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] });
let failures = 0;
// a selection: npm run e2e -- terra luna-orbit (level ids; default all); E2E_JOBS pages at once (default 3)
const only = process.argv.slice(2), JOBS = Math.max(1, +(process.env.E2E_JOBS ?? 3) || 3);
const cases = only.length ? CASES.filter(([id]) => only.includes(id)) : CASES;
async function runCase([id, wind, seed, expect, settings = {}, forbid = []]: Case) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(`${URL_BASE}?speed=10`);
  await page.waitForFunction(() => window.__crashland);
  await page.evaluate(([id, wind, seed, src, settings]: [string, number, number, string, Partial<Settings>]) => {
    const c = window.__crashland, S = c.S;
    const P = [...S.PLANETS, ...S.ORBIT_PLANETS].find((p) => p.id === id)!;
    c.setWind(wind);
    c.setSettings({ ...S.DEFAULT_SETTINGS, ...settings });
    c.startSeed(P, seed);
    const makePilot = new Function(`${src}; return makePilot;`)() as typeof import('./pilots.ts').makePilot;
    c.setAutopilot(makePilot(S, P, {}));
    // log every HUD message with the sim time it appeared
    window.__alerts = [];
    const al = document.getElementById('alert')!;
    // one entry per kind of message (numbers ignored), so a countdown is logged once
    const kind = (txt: string) => txt.replace(/[\d.,:]+/g, '#');
    const log = () => { if (!al.hidden) { const txt = al.textContent!; const last = window.__alerts.at(-1); if (!last || kind(last[1]) !== kind(txt)) window.__alerts.push([+c.state.t.toFixed(1), txt]); } };
    new MutationObserver(log).observe(al, { childList: true, characterData: true, subtree: true, attributes: true });
  }, [id, wind, seed, pilotSrc, settings]);
  const t0 = Date.now();
  let mapShot = false;
  while (Date.now() - t0 < 6 * 60 * 1000) {
    const st = await page.evaluate(() => ({ t: window.__crashland.state.t, status: window.__crashland.state.status, orbit: !!window.__crashland.state.planet.orbit }));
    if (st.orbit && !mapShot && st.t > 30) {
      await page.keyboard.press('KeyK'); await page.waitForTimeout(400);
      await page.screenshot({ path: new URL(`${id}-map.png`, OUT).pathname });
      await page.keyboard.press('KeyK'); mapShot = true;
    }
    if (st.status !== 'flying') break;
    await page.waitForTimeout(250);
  }
  // the result window opens a few seconds after touchdown
  await page.waitForFunction(() => !document.getElementById('result')!.hidden || !document.getElementById('result-open')!.hidden, null, { timeout: 15000 }).catch(() => {});
  const res = await page.evaluate(() => ({ rec: window.__crashland.exportFlight() as unknown as Recording, alerts: window.__alerts, resultShown: !document.getElementById('result-open')!.hidden || !document.getElementById('result')!.hidden }));
  await page.screenshot({ path: new URL(`${id}-end.png`, OUT).pathname });
  await page.close();

  // checks
  const problems = [];
  const r = res.rec.result!;
  if (r.status !== 'landed') problems.push(`status ${r.status}`);
  if (Math.hypot(r.x, r.z) > 30) problems.push(`${Math.hypot(r.x, r.z).toFixed(0)} m from the pad`);
  if (!res.resultShown) problems.push('no result shown');
  if (errors.length) problems.push(`console errors: ${errors.slice(0, 3).join(' | ')}`);
  let k = 0;
  for (const [, txt] of res.alerts) if (k < expect.length && txt.includes(expect[k])) k++;
  if (k < expect.length) problems.push(`HUD message missing or out of order: "${expect[k]}"`);
  for (const f of forbid) if (res.alerts.some(([, txt]) => txt.includes(f))) problems.push(`hint shown although hints are off: "${f}"`);
  const again = summary(replay(res.rec));
  if (JSON.stringify(again) !== JSON.stringify(r)) problems.push(`replay differs: ${JSON.stringify(again)} vs ${JSON.stringify(r)}`);
  failures += problems.length ? 1 : 0;
  const lines = [];
  lines.push(`${problems.length ? 'FAIL' : 'ok  '} ${(id + (Object.keys(settings).length ? ' ' + JSON.stringify(settings) : '')).padEnd(14)} ${r.status} ${Math.hypot(r.x, r.z).toFixed(1)} m, ${r.t.toFixed(0)} s sim in ${((Date.now() - t0) / 1000).toFixed(0)} s, ${res.rec.ev.length} events${problems.length ? '\n     ' + problems.join('\n     ') : ''}`);
  lines.push('     HUD: ' + res.alerts.map(([t, a]) => `${t}s ${a}`).join(' → ').slice(0, 600));
  console.log(lines.join('\n')); // (one block per level: the levels run side by side)
}
// a few pages side by side (each level is its own page; the sim is deterministic, only the wall time is shared)
const queue = [...cases];
await Promise.all(Array.from({ length: Math.min(JOBS, queue.length) }, async () => {
  while (queue.length) {
    const c = queue.shift()!;
    try { await runCase(c); } catch (e) { failures++; console.log(`FAIL ${c[0]}: ${(e as Error).message.split('\n')[0]}`); }
  }
}));
await browser.close();
console.log(failures ? `\n${failures} level(s) failed` : '\nall levels ok');
process.exit(failures ? 1 : 0);
