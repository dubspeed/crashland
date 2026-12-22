// How each crew member looks: colours, hair style and the head outline. Data only.
// Main entry points: LOOK, HEAD.

/** Portrait appearance (colours as #rrggbb). */
export interface Look { skin: string; hair: string; hairStyle: 'short' | 'beard' | 'puff'; glasses?: boolean; stripe: string }

/** Appearance per crew id. */
export const LOOK: Record<string, Look> = {
  kira: { skin: '#b37b52', hair: '#1b1411', hairStyle: 'short', stripe: '#ffb547' },
  bo: { skin: '#efc3a0', hair: '#c8642a', hairStyle: 'beard', stripe: '#8fe3ff' },
  ines: { skin: '#6e4832', hair: '#141010', hairStyle: 'puff', glasses: true, stripe: '#5fe0a0' },
  juno: { skin: '#d9a77c', hair: '#e8d9b0', hairStyle: 'short', stripe: '#c58cff' },
};

/** Head outline in a 100×100 portrait. */
export const HEAD: [number, number][] = [[50, 22], [68, 27], [76, 42], [75, 58], [68, 72], [58, 80], [50, 82], [42, 80], [32, 72], [25, 58], [24, 42], [32, 27]];
