// RCS mode (docking): the pad slides the lander, the lever moves it forward / back, no main engine.
// What the controls then do is in input/read-input.ts and input/controls.ts.
import { $ } from './dom.ts';
import { app, touch } from './state.ts';

/** switch RCS mode on or off */
export function setRcs(on: boolean): void {
  app.rcsMode = !!on; touch.fa = 0; touch.lever = false;
  $('c-dock').classList.toggle('on', app.rcsMode); document.body.classList.toggle('rcsmode', app.rcsMode);
}
