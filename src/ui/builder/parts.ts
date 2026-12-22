// Static tables of the lander builder: which ship part belongs to which build slot, which slots are
// required, and the slot icons. Data only: no DOM access, no state.
// Main entry points: SLOT_OF, PARTS_OF, REQUIRED, icon.
import type { SlotId } from '../../game/sim-types.ts';

// which build slot a part belongs to (capsule, frame and computer are fixed)
export const SLOT_OF: Record<string, SlotId | undefined> = { capsule: 'capsule', engine: 'engine', tankL: 'tanks', tankR: 'tanks', battery: 'battery', solarL: 'solar', solarR: 'solar', chute: 'chute', shield: 'shield', legs: 'legs' };
// the slots a lander cannot fly without (an empty one blocks Start)
export const REQUIRED = ['engine', 'tanks', 'battery', 'legs'];
/** the ship parts (component ids) of a slot */
export const PARTS_OF: Record<string, string[]> = { capsule: ['capsule'], engine: ['engine'], tanks: ['tankL', 'tankR'], solar: ['solarL', 'solarR'], battery: ['battery'], chute: ['chute'], shield: ['shield'], legs: ['legs'] };
// slot icons (24×24, stroke = currentColor)
const ICON: Record<string, string> = {
  engine: '<path d="M8 3h8v5l3 9H5l3-9z"/><path d="M9 20l3 2 3-2"/>',
  tanks: '<rect x="4" y="4" width="6" height="16" rx="3"/><rect x="14" y="4" width="6" height="16" rx="3"/>',
  capsule: '<path d="M8 4h8l4 14H4z"/><path d="M4 18h16"/><path d="M10 9h4"/>',
  solar: '<path d="M2 8h8v8H2zM14 8h8v8h-8z"/><path d="M10 12h4M6 8v8M18 8v8"/>',
  battery: '<rect x="3" y="7" width="16" height="10" rx="2"/><path d="M19 10h2v4h-2"/><path d="M11 9l-2 3h4l-2 3"/>',
  chute: '<path d="M3 11a9 7 0 0 1 18 0z"/><path d="M3 11l9 9 9-9M12 11v9"/>',
  shield: '<path d="M3 8c3 2 15 2 18 0l-2 6c-3 2-11 2-14 0z"/><path d="M10 15v4h4v-4"/>',
  legs: '<path d="M8 4h8v6H8z"/><path d="M8 10L3 20M16 10l5 10M2 20h3M19 20h3"/>',
};
/** a slot's icon as inline SVG */
export const icon = (id: string) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">${ICON[id]}</svg>`;
