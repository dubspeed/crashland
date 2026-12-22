// Rescue flights on Brontes: the test pilot lands the offered lander / orbit combinations.
// Takes for granted: rescue-lib.ts (the checks), pilots.ts. Runtime ~25 s (FULL=1: ~80 s).
import { rescueSuite } from './rescue-lib.ts';
rescueSuite('brontes-orbit');
