// Which facial expression a mood gives (eyes, brows, mouth, sweat, head tilt). Pure data mapping.
// Main entry point: face.

/** How a crew member feels right now ('nosignal' = the portrait shows static). */
export type Mood = 'float' | 'effort' | 'strain' | 'scared' | 'out' | 'joy' | 'relief' | 'dizzy' | 'focus' | 'nosignal';

/** Drawing parameters of a face. */
export interface Expression {
  eyes: 'happy' | 'open' | 'squint' | 'wide' | 'closed' | 'dizzy';
  mouth: 'smile' | 'flat' | 'grimace' | 'o' | 'grin' | 'wavy';
  brow: number; open?: number; sweat?: boolean; tilt?: number;
}

/** Expression parameters for a mood. */
export function face(mood: Mood): Expression {
  switch (mood) {
    case 'float': return { eyes: 'happy', brow: 3, mouth: 'smile' };
    case 'effort': return { eyes: 'open', open: 0.6, brow: -2, mouth: 'flat' };
    case 'strain': return { eyes: 'squint', brow: -5, mouth: 'grimace', sweat: true };
    case 'scared': return { eyes: 'wide', brow: 4, mouth: 'o' };
    case 'out': return { eyes: 'closed', brow: 0, mouth: 'o', tilt: 0.35 };
    case 'joy': return { eyes: 'happy', brow: 3, mouth: 'grin' };
    case 'relief': return { eyes: 'open', open: 0.8, brow: 2, mouth: 'smile', sweat: true };
    case 'dizzy': return { eyes: 'dizzy', brow: 1, mouth: 'wavy', tilt: 0.15 };
    default: return { eyes: 'open', open: 0.9, brow: 0, mouth: 'flat' };
  }
}
