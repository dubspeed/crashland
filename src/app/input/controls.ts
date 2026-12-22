// The controls on screen (touch and mouse): thrust lever, tilt pad and the row of switches. The two pads fill
// `touch` in state.ts, read every frame by read-input.ts, and the lever also sets s.limit; the switches act at
// once.
import { setLabel } from '../../ui/hud.ts';
import { toggleView } from '../camera-control.ts';
import { toggleCom } from '../debug.ts';
import { $, bindPointer, tap } from '../dom.ts';
import { showMenu } from '../menu/menu.ts';
import { setRcs } from '../rcs-mode.ts';
import { doAct } from '../recording.ts';
import { cycleSas } from '../sas.ts';
import { app, touch } from '../state.ts';
import { stepWarp } from '../warp.ts';

/** thrust lever and tilt pad */
export function setupPads(): void {
  bindPointer($('c-lever'), (e, r) => {
    const f = (r.bottom - e.clientY) / r.height;
    // RCS (docking): the lever is forward (upper half) / back (lower half), the further out the stronger
    if (app.rcsMode) { const v = (f - 0.5) * 2.4; touch.fa = Math.abs(v) < 0.15 ? 0 : Math.max(-1, Math.min(1, v)); return; }
    touch.lever = true;
    // top 12 % snaps to full thrust so a quick thumb press near the top is 100 %
    app.s.limit = Math.min(1, Math.max(0.05, f >= 0.88 ? 1 : f / 0.88));
  }, () => { touch.lever = false; touch.fa = 0; });
  // tilt pad: two axes, relative to the screen (right / away from the camera); further out = faster
  bindPointer($('c-rcs'), (e, r) => {
    const shape = (d: number) => (Math.abs(d) < 0.12 ? 0 : Math.max(-1, Math.min(1, (d - Math.sign(d) * 0.12) / 0.7)));
    touch.px = shape((e.clientX - (r.left + r.width / 2)) / (r.width / 2));
    touch.py = shape(((r.top + r.height / 2) - e.clientY) / (r.height / 2));
  }, () => { touch.px = 0; touch.py = 0; });
}

/** the switches (the map's own ones are in map.ts) */
export function setupSwitches(): void {
  tap($('c-dock'), () => setRcs(!app.rcsMode));
  tap($('c-warp'), () => stepWarp(1));
  tap($('c-sas'), cycleSas);
  tap($('c-chute'), () => doAct('chute'));
  tap($('c-view'), toggleView);
  tap($('c-panels'), () => doAct('panels'));
  tap($('c-shield'), () => doAct('shield'));
  tap($('c-com'), toggleCom);
  setLabel($('c-dock'), 'RCS', 'G', 'Feinsteuerung (RCS) zum Andocken: Steuerkreuz verschiebt, Hebel vor / zurück', '');
  setLabel($('c-com'), 'SP', 'C', 'Schwerpunkt anzeigen', '');
  // buttons never take keyboard focus: otherwise Space (thrust) or Enter would also "press" the last clicked button
  for (const b of document.querySelectorAll('#controls .tog')) b.addEventListener('mousedown', (e) => e.preventDefault());
}

// back to the menu during a flight: small and out of the way; the first tap arms it, the second leaves
/** the home button */
export function setupHomeButton(): void {
  let homeArm = 0; // ms, when it was armed
  $('home-btn').addEventListener('click', () => {
    if (app.mode === 'menu') return;
    if (performance.now() - homeArm < 2500) { homeArm = 0; $('home-btn').classList.remove('armed'); showMenu(); return; }
    homeArm = performance.now(); $('home-btn').classList.add('armed');
    setTimeout(() => { if (performance.now() - homeArm >= 2400) $('home-btn').classList.remove('armed'); }, 2500);
  });
}
