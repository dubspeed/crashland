// The crew's speech bubble: one line at a time for 3 s, each event key only once per flight.
// Knows nothing about why something is said. Main entry point: createBubble.
import type { CrewMember } from '../sim-types.ts';

/** The speech bubble in sayEl; onBoard() gives the current crew. Times in sim seconds. */
export function createBubble(sayEl: HTMLElement, onBoard: () => Pick<CrewMember, 'id' | 'name'>[]) {
  let said = new Set<string>(), sayUntil = 0;

  function say(key: string, who: string, text: string, t: number): void {
    if (said.has(key)) return;
    said.add(key);
    // a line for someone not on board (two-seater): the pilot says it
    const crewNow = onBoard();
    const c = crewNow.find((k) => k.id === who) ?? crewNow[0];
    if (!c) return; // cargo flight: nobody on board
    sayEl.innerHTML = `<b>${c.name}:</b> ${text}`;
    sayEl.classList.remove('fresh'); void sayEl.offsetWidth; sayEl.classList.add('fresh');
    sayUntil = t + 3;
  }

  return {
    say,
    has: (key: string) => said.has(key),
    /** let a key be said again */
    forget: (key: string) => { said.delete(key); },
    /** empty the bubble (keeps what was said) */
    clear: () => { sayEl.textContent = ''; },
    /** remove the line once its time is over */
    expire: (t: number) => { if (t > sayUntil && sayUntil) { sayEl.textContent = ''; sayUntil = 0; } },
    reset: () => { said = new Set(); sayEl.textContent = ''; sayUntil = 0; },
  };
}
/** The speech bubble's handle. */
export type Bubble = ReturnType<typeof createBubble>;
