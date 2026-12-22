// Entry point of the game (loaded by index.html): sets the parts up in order, starts the loop, shows the menu.
// No logic here. scene.ts must stay the first import: it loads the 3D models with a top-level await, so
// everything importing it (directly or indirectly) runs after that. Importing a file only creates its objects;
// listeners and scene objects are added by its setup function, called below. Exception: importing
// lander-builder.ts runs createBuilder(...), which registers the builder's listeners (window keydown Escape,
// canvas pointer / wheel) before all others; keep it so. The order of the calls below is the order their
// listeners run in, so keep it.
import './scene.ts';
import { setupBriefingClicks } from './approach.ts';
import { setupBaseView } from './base-view.ts';
import { setupCameraDrag, viewButton } from './camera-control.ts';
import { setupDebug } from './debug.ts';
import { setupFlyover } from './flyover.ts';
import { setupHomeButton, setupPads, setupSwitches } from './input/controls.ts';
import { setupKeyboard } from './input/keyboard.ts';
import { setupSelectionGuards, setupTouchGuards } from './input/touch-guards.ts';
import { setupBuildButton } from './lander-builder.ts';
import { startLoop } from './loop.ts';
import { setupMap } from './map.ts';
import { setupMarkers } from './markers.ts';
import { setupPlanChips } from './meeting-plans.ts';
import { setupDifficulty } from './menu/difficulty.ts';
import { setupHelp } from './menu/help.ts';
import { setupMenu, showMenu } from './menu/menu.ts';
import { setupResearch } from './menu/research.ts';
import { showFirstPlanet } from './planet-view.ts';
import { setupExport } from './recording.ts';
import { setupResultButtons } from './result.ts';
import { setupSasPicker } from './sas.ts';
import { setupResize } from './scene.ts';
import { installTestHandle } from './test-handle.ts';

// 3D objects, in drawing order
setupMarkers();
setupBaseView();

// menu, builder and their windows
setupMenu();
setupBuildButton();
setupDifficulty();
setupBriefingClicks();
setupResearch();
setupHelp();

// flight controls
viewButton();
setupKeyboard();
setupFlyover();
setupSelectionGuards();
setupPads();
setupPlanChips();
setupSasPicker();
setupMap();
setupSwitches();
setupTouchGuards();
setupDebug();
setupResultButtons();
setupHomeButton();
setupExport();
setupCameraDrag();
setupResize();

startLoop();
showFirstPlanet();
showMenu();
installTestHandle();
