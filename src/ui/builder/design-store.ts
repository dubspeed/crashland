// Saved lander designs in localStorage ('crashland.designs'), shared by every builder: free, approach,
// missions. Storage only, no DOM.
// Main entry points: loadDesigns, storeDesigns.
import type { Design } from './types.ts';

const DKEY = 'crashland.designs';
/** all saved designs, newest first */
export const loadDesigns = (): Design[] => { try { return JSON.parse(localStorage.getItem(DKEY)!) || []; } catch { return []; } };
/** overwrite the saved designs */
export const storeDesigns = (l: Design[]) => { try { localStorage.setItem(DKEY, JSON.stringify(l)); } catch { /* storage unavailable */ } };
