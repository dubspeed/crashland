// Keyboard: one key press = one action (restart, menu, views, switches); held keys go into `keys` and are read
// every frame by read-input.ts. The builder and the briefing listen for their own keys.
import { toggleView } from '../camera-control.ts';
import { dbg, setDebug, toggleCom } from '../debug.ts';
import { $ } from '../dom.ts';
import { toggleMap } from '../map.ts';
import { closeHelp, openHelp } from '../menu/help.ts';
import { showMenu } from '../menu/menu.ts';
import { setRcs } from '../rcs-mode.ts';
import { doAct } from '../recording.ts';
import { again } from '../result.ts';
import { cycleSas } from '../sas.ts';
import { app, keys } from '../state.ts';
import { stepWarp } from '../warp.ts';

function onKeyDown(e: KeyboardEvent): void {
  if (e.repeat && !['Space'].includes(e.code)) return;
  keys.add(e.code);
  if (e.code === 'Space') e.preventDefault();
  if (e.code === 'KeyR' && app.mode !== 'menu') again();
  if (e.code === 'Escape' && !$('help').hidden) { closeHelp(); return; }
  if ((e.code === 'KeyH' || e.code === 'F1') && app.mode === 'menu') { e.preventDefault(); openHelp(); }
  if ((e.code === 'KeyM' || e.code === 'Escape') && app.mode !== 'menu') showMenu();
  if (app.mode !== 'flight') return;
  if (e.code === 'KeyT') cycleSas();
  if (e.code === 'KeyV') toggleView();
  if (e.code === 'KeyK') toggleMap();
  if (e.code === 'F3') { e.preventDefault(); setDebug(!dbg.on); }
  const digit = /^(Digit|Numpad)(\d)$/.exec(e.code);
  if (digit) app.s.limit = digit[2] === '0' ? 1 : +digit[2] / 10;
  if (e.code === 'KeyP') doAct('chute');
  if (e.code === 'KeyE') doAct('panels');
  if (e.code === 'KeyJ') doAct('shield');
  if (e.code === 'KeyC' && dbg.on) toggleCom(); // centre of mass: a debugging aid
  if (e.code === 'KeyG' && !$('c-dock').hidden) setRcs(!app.rcsMode);
  if (e.code === 'Period' || e.code === 'Comma') stepWarp(e.code === 'Period' ? (app.warp === 10 ? 0 : 1) : -1);
}

/** listen for the game's keys */
export function setupKeyboard(): void {
  addEventListener('keyup', (e) => { if (e.code === 'Space' && app.mode === 'flight') e.preventDefault(); });
  addEventListener('keydown', onKeyDown);
  addEventListener('keyup', (e) => keys.delete(e.code));
  addEventListener('blur', () => keys.clear());
}
