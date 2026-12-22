// The builder's key figures of a build (dry mass in kg, per planet Δv in m/s, thrust-to-weight) and the
// bars that show them against the range of all builds. Computes and returns strings; writes no DOM.
// Main entry point: createFigures(session) -> figures, landK, bar.
import type { Build, Planet, Spec } from '../../game/sim-types.ts';
import type { Session } from './session.ts';

/** figures of one build on one planet: dv in m/s (NaN while engine or tanks are missing), dry in kg */
export interface PlanetFigures { p: Planet; dv: number; twr: number; dry: number }
/** a build's figures: dry = mass without fuel in kg, without the empty slots' parts */
export interface Figures { spec: Spec; dry: number; per: PlanetFigures[] }
/** the figures that have a bar */
export type RangeKey = 'dry' | 'fMax' | 'isp' | 'solar' | 'bat' | 'chute' | 'land';

/** total mass of a spec's parts in kg */
export const dryMass = (spec: Spec) => spec.comps.reduce((a, c) => a + c.mass, 0);

/** set up the figure functions (the bar ranges over every build are computed once, here) */
export function createFigures(session: Session) {
  const { S, getFuelK, planetsNow, isOpen, effBuild, partOpen } = session;
  const figures = (build0: Build): Figures => {
    const build = effBuild(build0);
    const spec = S.makeSpec(build);
    const openMass = spec.comps.reduce((a, c) => a + (partOpen(c.id) ? c.mass : 0), 0);
    const noDv = isOpen('engine') || isOpen('tanks');
    const per = planetsNow().map((p) => {
      const st = S.createState(p, { build, fuelK: getFuelK(), rnd: () => 0.5, windHeading: 0 });
      const m0 = S.massProps(st).m, fuel = st.fuel0;
      return { p, dv: noDv ? NaN : spec.isp * S.G0 * Math.log(m0 / (m0 - fuel)), twr: isOpen('engine') ? NaN : spec.fMax / (m0 * p.g), dry: m0 - fuel };
    });
    return { spec, dry: dryMass(spec) - openMass, per };
  };
  // landing tolerance (sink rate, drift, tilt) against the standard legs
  const std0 = S.makeSpec(S.DEFAULT_BUILD).land;
  const landK = (sp: Spec) => (sp.land.vy[2] / std0.vy[2] + sp.land.vx[2] / std0.vx[2] + sp.land.tilt[2] / std0.tilt[2]) / 3;
  // ranges over every possible build, for the bar scales: each figure depends on one slot, except the mass,
  // which adds up (lightest / heaviest choice in every slot)
  const range: Record<RangeKey, number[]> = { dry: [0, 0], fMax: [Infinity, 0], isp: [Infinity, 0], solar: [0, 0], bat: [Infinity, 0], chute: [0, 0], land: [Infinity, 0] };
  const vals = (sp: Spec) => ({ fMax: sp.fMax, isp: sp.isp, solar: sp.solarK, bat: sp.batK, chute: sp.ids.has('chute') ? sp.chuteCda : 0, land: landK(sp) });
  {
    const base = dryMass(S.makeSpec(S.DEFAULT_BUILD));
    range.dry = [base, base];
    for (const sl of S.BUILD_SLOTS) {
      const d = sl.options.map((o) => { const sp = S.makeSpec({ [sl.id]: o.id }); const v = vals(sp);
        for (const k in v) { const key = k as keyof typeof v; range[key][0] = Math.min(range[key][0], v[key]); range[key][1] = Math.max(range[key][1], v[key]); }
        return dryMass(sp) - base; });
      range.dry[0] += Math.min(...d); range.dry[1] += Math.max(...d);
    }
  }

  // one bar: fill from the range's lower end (with a floor so the minimum is still visible), tick = standard
  const bar = (v: number, k: RangeKey, s: number, better: boolean) => {
    const [lo, hi] = range[k];
    const pos = (x: number) => (hi > lo ? Math.max(0, Math.min(100, 12 + ((x - lo) / (hi - lo)) * 88)) : 100); // (a bare cargo is lighter than any lander)
    const cls = Math.abs(v - s) < 1e-6 ? '' : (v > s) === better ? ' up' : ' down';
    return `<div class="g-bar${cls}"><i style="width:${pos(v).toFixed(1)}%"></i><b style="left:${pos(s).toFixed(1)}%"></b></div>`;
  };

  return { figures, landK, bar };
}
