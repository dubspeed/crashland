// Rescue flights on Luna: the test pilot lands the offered lander / orbit combinations.
// Takes for granted: rescue-lib.ts (the checks), pilots.ts. Runtime ~12 s (FULL=1: ~35 s).
import { rescueSuite } from './rescue-lib.ts';
rescueSuite('luna-orbit');
