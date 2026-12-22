// Rescue flights on Terra: the test pilot lands the offered lander / orbit combinations.
// Takes for granted: rescue-lib.ts (the checks), pilots.ts. Runtime ~13 s (FULL=1: ~70 s).
import { rescueSuite } from './rescue-lib.ts';
rescueSuite('terra-orbit');
