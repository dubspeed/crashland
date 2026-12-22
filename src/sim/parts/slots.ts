// The lander builder's choices: slots with their options (texts for the German UI), the default build, and
// normalizeBuild, which completes and repairs a saved build. What an option does: parts/variants.ts
// (same ids there and here; add new options in both).
import type { Build, BuildInput, SlotId } from '../types/index.ts';

/** one option of a slot */
export interface BuildOption { id: string; name: string; desc: string }
/** a slot of the builder; short = label for narrow screens */
export interface BuildSlot { id: SlotId; name: string; short: string; options: BuildOption[] }

// ---------- lander builder: eight slots, each option changes parts, masses and performance ----------
export const BUILD_SLOTS: BuildSlot[] = [
  { id: 'capsule', name: 'Kapsel', short: 'Kapsel', options: [
    { id: 'duo', name: 'Zweisitzer', desc: '2 Crew · −500 kg' },
    { id: 'std', name: 'Standard', desc: '3 Crew' },
    { id: 'armored', name: 'Gepanzert', desc: '3 Crew · hält viel mehr Hitze aus · +350 kg' },
    { id: 'hab', name: 'Habitat', desc: '4 Crew · +700 kg' }] },
  { id: 'engine', name: 'Triebwerk', short: 'Antrieb', options: [
    { id: 'mini', name: 'Mini', desc: '90 kN · Isp 300 s · −250 kg' },
    { id: 'eco', name: 'Effizient', desc: '140 kN · Isp 320 s · −70 kg' },
    { id: 'std', name: 'Standard', desc: '185 kN · Isp 290 s' },
    { id: 'strong', name: 'Stark', desc: '240 kN · Isp 280 s · Generator: Strom beim Brennen · +150 kg' },
    { id: 'cluster', name: 'Bündel', desc: '3 Düsen · 330 kN · Isp 275 s · Generator · +420 kg' }] },
  { id: 'tanks', name: 'Tanks', short: 'Tanks', options: [
    { id: 'mini', name: 'Mini', desc: '45 % Treibstoff · −180 kg' },
    { id: 'small', name: 'Klein', desc: '70 % Treibstoff · −100 kg' },
    { id: 'std', name: 'Standard', desc: '100 % Treibstoff' },
    { id: 'large', name: 'Groß', desc: '135 % Treibstoff · +120 kg' },
    { id: 'huge', name: 'Riesig', desc: '180 % Treibstoff · +260 kg' }] },
  { id: 'solar', name: 'Solarpaneele', short: 'Solar', options: [
    { id: 'none', name: 'Keine', desc: 'nur Batterie · −220 kg' },
    { id: 'small', name: 'Klein', desc: '55 % Leistung · −100 kg' },
    { id: 'std', name: 'Standard', desc: 'laden, aber hitzeempfindlich' },
    { id: 'large', name: 'Groß', desc: '170 % Leistung · glühen schneller · +120 kg' }] },
  { id: 'battery', name: 'Batterie', short: 'Akku', options: [
    { id: 'small', name: 'Klein', desc: '50 % Kapazität · −200 kg' },
    { id: 'std', name: 'Standard', desc: '' },
    { id: 'large', name: 'Groß', desc: '2,2× Kapazität · +250 kg' }] },
  { id: 'chute', name: 'Fallschirm', short: 'Schirm', options: [
    { id: 'none', name: 'Keiner', desc: '−120 kg' },
    { id: 'small', name: 'Klein', desc: '70 m² · 50 kN · −50 kg' },
    { id: 'std', name: 'Standard', desc: '110 m² · 70 kN' },
    { id: 'large', name: 'Groß', desc: '170 m² · 95 kN · +80 kg' }] },
  { id: 'shield', name: 'Hitzeschild', short: 'Schild', options: [
    { id: 'none', name: 'Keiner', desc: '' },
    { id: 'light', name: 'Leicht', desc: 'schützt halb so gut · +120 kg' },
    { id: 'shield', name: 'Standard', desc: 'schützt, wenn das Triebwerk vorn ist · +240 kg' }] },
  { id: 'legs', name: 'Landebeine', short: 'Beine', options: [
    { id: 'light', name: 'Leicht', desc: 'weniger Toleranz · −120 kg' },
    { id: 'std', name: 'Standard', desc: '' },
    { id: 'wide', name: 'Breit', desc: 'mehr Drift & Neigung · +120 kg' },
    { id: 'heavy', name: 'Gefedert', desc: '30 % mehr Sinkrate · +220 kg' }] },
];
/** the standard lander */
export const DEFAULT_BUILD: Build = { capsule: 'std', engine: 'std', tanks: 'std', solar: 'std', battery: 'std', chute: 'std', shield: 'none', legs: 'std' };

/** builds saved before solar and battery were separate slots ("power") */
export function normalizeBuild(build: BuildInput = {}): Build {
  const b = { ...build };
  if (b.power) {
    const m = ({ panels: ['std', 'std'], battery: ['none', 'large'], both: ['std', 'large'] } as Record<string, string[]>)[b.power] ?? ['std', 'std'];
    b.solar ??= m[0]; b.battery ??= m[1];
    delete b.power;
  }
  const out = { ...DEFAULT_BUILD, ...b };
  for (const sl of BUILD_SLOTS) if (!sl.options.some((o) => o.id === out[sl.id])) out[sl.id] = DEFAULT_BUILD[sl.id];
  return out;
}
