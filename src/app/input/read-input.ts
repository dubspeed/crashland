// Turns the held keys and touch controls into the pilot's inputs of this frame (`input` in state.ts).
// Pad and keys are in screen terms; the sim wants tilt commands about its own axes. Entry point: readInput(dt).
import { ballFrame, padToTilt } from '../../ui/navball.ts';
import { app, cam, input, keys, touch } from '../state.ts';

const held = (...codes: string[]) => (codes.some((c) => keys.has(c)) ? 1 : 0);

/** fill `input` (and the thrust limit) for this frame; dt in s */
export function readInput(dt: number): void {
  const { s, rcsMode } = app;
  if (app.autopilot) return; // the autopilot sets the inputs per simulation step
  input.thrust = !rcsMode && (keys.has('Space') || touch.lever);
  // tilt: WASD / arrows or the pad, in screen terms (px right, py away from the camera)
  const kx = held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft');
  const ky = held('KeyW', 'ArrowUp') - held('KeyS', 'ArrowDown');
  const px = kx || touch.px, py = ky || touch.py;
  input.padX = px; input.padY = py;
  input.tx = input.ty = input.tz = 0;
  if (rcsMode) {
    // translate in the navball's frame: pad right / up = ball right / up, lever (or Space / Shift) = along the nose
    const fa = touch.fa || held('Space') - held('ShiftLeft', 'ShiftRight');
    const { N, Br, Bu } = ballFrame(s, cam.yaw);
    input.tx = Br.x * px + Bu.x * py + N.x * fa; input.ty = Br.y * px + Bu.y * py + N.y * fa; input.tz = Br.z * px + Bu.z * py + N.z * fa;
    input.rcs = input.rcsZ = 0;
    return;
  }
  // screen direction -> world tilt direction (camera right / forward on the ground plane)
  // "Landen": the pad says where to fly (on the ground plane); otherwise it tilts the nose the way the navball
  // shows (the same as the ground plane while upright, and it stays right when the lander lies on its side)
  if ((s.sasPending ?? s.sas) === 'retro2') {
    const dxw = px * Math.cos(cam.yaw) - py * Math.sin(cam.yaw);
    const dzw = -px * Math.sin(cam.yaw) - py * Math.cos(cam.yaw);
    input.rcs = -dxw;  // roll: + tips the top to -x
    input.rcsZ = dzw;  // pitch: + tips the top to +z
  } else {
    const tl = padToTilt(s, cam.yaw, px, py);
    input.rcs = tl.rcs; input.rcsZ = tl.rcsZ;
  }
  // thrust limiter: + / - (hold) or digits 1..9, 0 = 100 %
  const up = keys.has('Equal') || keys.has('NumpadAdd'), down = keys.has('Minus') || keys.has('NumpadSubtract');
  if (up || down) s.limit = Math.min(1, Math.max(0, s.limit + (up ? 0.6 : -0.6) * dt));
}
