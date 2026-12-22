// The crew: who flies, and how much g-load each one takes. Data only; stress and fainting are computed in
// step/loads.ts. Which of them are aboard depends on the capsule (parts/spec.ts).
import type { CrewMember } from './types/index.ts';

/** g */
export const G_LIMIT = 3.2;       // pilot limit (sustained); see CREW
// Crew: each member tolerates a different sustained g-load. Stress builds above the limit;
// at 1.0 they pass out and wake up again once it has dropped below WAKE.
export const CREW: CrewMember[] = [
  { id: 'kira', name: 'Kira', role: 'Pilotin', limit: 3.2, pilot: true },
  { id: 'bo', name: 'Bo', role: 'Ingenieur', limit: 2.9 },
  { id: 'ines', name: 'Ines', role: 'Wissenschaftlerin', limit: 2.6 },
];
/** stress below which a fainted crew member wakes up */
export const WAKE = 0.55;
// the fourth seat of the habitat capsule
export const CREW_EXTRA: CrewMember = { id: 'juno', name: 'Juno', role: 'Ärztin', limit: 3.0 };
