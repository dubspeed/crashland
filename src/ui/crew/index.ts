// Crew portraits: low-poly faces in helmets, drawn on canvas, reacting live to g-load and events.
// Owns the face cards and ties events to the speech bubble; must not change the sim.
// Main entry point: createCrew.
import * as S from '../../sim/index.ts';
import type { CrewMember, SimState } from '../sim-types.ts';
import { createBubble } from './bubble.ts';
import { crewEvents } from './events.ts';
import type { Snapshot } from './events.ts';
import { moodFor } from './mood.ts';
import { drawFace } from './portrait.ts';

type Seat = Pick<CrewMember, 'id' | 'name' | 'limit'>;
interface Card { el: HTMLDivElement; canvas: HTMLCanvasElement; bar: HTMLElement }

/** Faces in container and speech in sayEl: update(state, alt, crashGrade, time in s) and reset(). */
export function createCrew(container: HTMLElement, sayEl: HTMLElement) {
  // one card per seat; rebuilt when the capsule has a different crew (2-4)
  let cards: Card[] = [], cardsFor = '', crewNow: Seat[] = S.CREW;
  function ensureCards(crew: Seat[]): void {
    const key = crew.map((c) => c.id).join();
    if (key === cardsFor) return;
    cardsFor = key; crewNow = crew;
    container.innerHTML = '';
    container.style.setProperty('--n', String(crew.length));
    cards = crew.map((c) => {
      const el = document.createElement('div');
      el.className = 'face';
      el.innerHTML = `<canvas></canvas><span class="nm">${c.name} <small>${c.limit.toLocaleString('de-DE')} g</small></span><div class="bar"><i></i></div>`;
      container.append(el);
      return { el, canvas: el.querySelector('canvas')!, bar: el.querySelector('i')! };
    });
  }
  ensureCards(S.CREW);
  let prev: Snapshot | null = null, look = 0;
  const bubble = createBubble(sayEl, () => crewNow);

  function reset(): void { prev = null; bubble.reset(); }

  function update(s: SimState, alt: number, crashGrade: boolean, time: number): void {
    ensureCards(s.crew);
    crewEvents(s, alt, crashGrade, prev, bubble);
    look += ((s.vx > 1 ? 1.2 : s.vx < -1 ? -1.2 : 0) - look) * 0.05;
    s.crew.forEach((c, i) => {
      const card = cards[i];
      const px = Math.round(card.canvas.clientWidth * Math.min(2, devicePixelRatio || 1));
      if (px && card.canvas.width !== px) { card.canvas.width = card.canvas.height = px; }
      const ctx = card.canvas.getContext('2d')!;
      drawFace(ctx, card.canvas.width, c, {
        mood: moodFor(s, c, alt, crashGrade), g: s.status === 'flying' ? s.gNow : 1, stress: c.stress, out: c.out,
        t: time, shake: s.status === 'flying' ? s.throttle * 2.2 : 0, look,
      });
      card.bar.style.width = `${Math.min(1, c.stress) * 100}%`;
      card.bar.style.background = c.stress > 0.6 ? 'var(--bad)' : 'var(--warn)';
      card.el.classList.toggle('out', c.out);
    });
    prev = { crew: s.crew.map((c) => ({ ...c })), chute: s.chute };
  }

  return { update, reset };
}
