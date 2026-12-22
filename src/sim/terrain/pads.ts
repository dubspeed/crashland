// The landing pads of the approach levels (settings.layout 2): kinds, random placement from the seed, and which
// pad the lander is on. How they shape the ground: terrain/height.ts. Entry points: makePads, padAt.
import { seededRandom } from '../random.ts';
import type { Pad, PadKind, SimState } from '../types/index.ts';

// ---------- approach pads (settings.layout 2): side pads that pay more, on harder ground ----------
/** r = radius in m, k = score factor */
export const PAD_KINDS: Record<PadKind, { name: string; r: number; k: number }> = {
  main: { name: 'Hauptpad', r: 12, k: 1 },
  rocks: { name: 'Felsfeld', r: 7, k: 1.3 }, // between boulders
  spire: { name: 'Felsnadel', r: 6, k: 1.6 }, // on top of a rock pillar
};
export const SPIRE_H = 32; // m the pillar stands above the ground around it

/** the pads of an approach (layout 2): the main pad at the origin, a rock field and a rock pillar 130–240 m
 *  away (their own random stream, so the rest of the round stays as the seed always gave it) */
export function makePads(seed: number): Pad[] {
  const rnd = seededRandom(seed * 31 + 7);
  const out: Pad[] = [{ kind: 'main', x: 0, z: 0, ...PAD_KINDS.main }];
  const a0 = rnd() * Math.PI * 2;
  ([['rocks', 0], ['spire', 1]] as [PadKind, number][]).forEach(([kind, i]) => {
    const a = a0 + i * (2.2 + rnd() * 1.9), d = 130 + rnd() * 110;
    const p: Pad = { kind, x: Math.round(Math.cos(a) * d), z: Math.round(Math.sin(a) * d), ...PAD_KINDS[kind] };
    if (kind === 'rocks') {
      // a ring of boulders just past the pad edge, more scattered further out (obstacles: landing on one is a crash)
      p.rocks = [];
      for (let j = 0; j < 22; j++) {
        const ring = j < 10, r = ring ? 1.3 + rnd() * 1.1 : 0.9 + rnd() * 1.6;
        const ra = (ring ? j / 10 : rnd()) * Math.PI * 2 + rnd() * 0.3, rd = ring ? p.r + r + 2.2 + rnd() * 2.5 : p.r + 9 + rnd() * 30;
        p.rocks.push({ x: +(p.x + Math.cos(ra) * rd).toFixed(2), z: +(p.z + Math.sin(ra) * rd).toFixed(2), r: +r.toFixed(2), name: 'einem Felsblock' });
      }
    }
    out.push(p);
  });
  return out;
}
/** the pad the lander stands on (within its radius), or the nearest one; d = distance to its centre */
export function padAt(s: SimState, x = s.x, z = s.z): { pad: Pad; d: number } {
  const pads: Pad[] = s.pads ?? [{ kind: 'main', x: 0, z: 0, ...PAD_KINDS.main }];
  let best: { pad: Pad; d: number } | null = null;
  for (const p of pads) { const d = Math.hypot(x - p.x, z - p.z); if (!best || d - p.r < best.d - best.pad.r) best = { pad: p, d }; }
  return best!;
}
