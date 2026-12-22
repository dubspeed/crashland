// The HUD and the navball of the page (src/ui), created once. Filled every frame by flight-hud.ts.
import { createHud } from '../ui/hud.ts';
import { createNavball } from '../ui/navball.ts';
import { $ } from './dom.ts';

/** all flight figures, alerts, crew and part panels */
export const hud = createHud();
/** the attitude ball inside the tilt pad */
export const navball = createNavball($('c-rcs'));
