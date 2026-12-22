// The flight HUD: builds the panels once and updates them in a fixed order every frame.
// Only wires panels; what each one shows is in its own file. Must not change the sim.
// Main entry point: createHud.
import * as S from '../../sim/index.ts';
import type { Input, SimState } from '../sim-types.ts';
import { createAlertLine } from './alerts/index.ts';
import { createBurnGauge } from './burn-gauge.ts';
import { updateButtons } from './buttons.ts';
import { createCrewPanel } from './crew-panel.ts';
import { updateBalance, updateControls } from './flight-controls.ts';
import { updateFuel } from './fuel.ts';
import { createLossWatch } from './heat.ts';
import { createLandingWindow } from './landing-window.ts';
import { updateNavigation } from './navigation.ts';
import { createPartList } from './part-list.ts';
import { createPowerPanel } from './power.ts';
import { createRadar } from './radar.ts';
import { updateOrbitLine, updateReadout, updateShip, updateTitle } from './readouts.ts';
import { createTouchdownGauge } from './touchdown.ts';

/** Builds the HUD: update(state, input, camera yaw in rad) each frame, reset() for a new flight. */
export function createHud() {
  const parts = createPartList();
  const touchdown = createTouchdownGauge();
  const landing = createLandingWindow(touchdown);
  const crew = createCrewPanel();
  const drawRadar = createRadar();
  const loss = createLossWatch();
  const burnGauge = createBurnGauge();
  const power = createPowerPanel();
  const alertLine = createAlertLine(loss);

  function update(s: SimState, input: Input, yaw = 0.35): void {
    drawRadar(s, yaw);
    loss.reset(s);
    const p = s.planet;
    const alt = Math.max(0, S.altitude(s));
    const { m, cx, cy } = S.massProps(s);
    const tilt = S.tiltDeg(s);

    updateTitle(p, alt);
    const { live, gr, L } = landing.update(s, tilt);
    updateShip(s, m);
    updateNavigation(s, alt, yaw);
    updateReadout(s, alt, L);
    updateOrbitLine(s, alt);
    touchdown.update(s, alt, live, gr);
    const minLimit = crew.update(s, alt, gr);
    const fuelFrac = updateFuel(s);
    const d = S.stoppingDistance(s);
    const burnAlt = S.burnAltitude(s);
    burnGauge(s, alt, d, burnAlt);
    power(s);
    parts.updateStatus(s);
    landing.updateVisibility(s);
    updateButtons(s);
    parts.updateHeat(s);
    updateBalance(s, cx, cy);
    updateControls(s, input);
    alertLine(s, { yaw, alt, d, burnAlt, fuelFrac, minLimit });
  }

  return { update, reset: crew.reset };
}
