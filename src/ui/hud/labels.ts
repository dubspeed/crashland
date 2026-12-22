// Button labels: the control icons and setLabel (icon or word, mode badge, keyboard shortcut, title).
// Must not attach handlers. Main entry points: ICONS, setLabel.

// button caption + keyboard shortcut; only touches the DOM when the text changes, so the node under
// the mouse isn't replaced every frame (that can swallow clicks)
// control icons (24×24, stroke = currentColor); a button names its icon in data-icon
/** SVG bodies (24×24) by data-icon name. */
export const ICONS: Record<string, string> = {
  chute: '<path d="M3 11a9 7 0 0 1 18 0z"/><path d="M3 11l9 9 9-9M12 11v9"/>',
  panels: '<path d="M2 8h8v8H2zM14 8h8v8h-8z"/><path d="M10 12h4M6 8v8M18 8v8"/>',
  shield: '<path d="M3 8c3 2 15 2 18 0l-2 6c-3 2-11 2-14 0z"/><path d="M12 15v6M9 19l3 2 3-2"/>',
  sas: '<circle cx="12" cy="12" r="8"/><path d="M12 4v4M12 16v4M4 12h4M16 12h4"/><circle cx="12" cy="12" r="1.5"/>',
  view: '<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.5"/>',
  com: '<circle cx="12" cy="12" r="7"/><path d="M12 5v14M5 12h14"/>',
  map: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',
  dock: '<circle cx="12" cy="12" r="3"/><path d="M12 2v5M9.5 4.5 12 2l2.5 2.5M12 22v-5M9.5 19.5 12 22l2.5-2.5M2 12h5M4.5 9.5 2 12l2.5 2.5M22 12h-5M19.5 9.5 22 12l-2.5 2.5"/>',
  warp: '<path d="M4 6l7 6-7 6zM13 6l7 6-7 6z"/>',
};
/** button label: icon (from data-icon), a short word, the keyboard shortcut (desktop); title = what it does */
export function setLabel(el: HTMLElement, text: string, key?: string, title?: string, badge?: string): void {
  const k = `${text}|${title ?? ''}|${badge ?? ''}`;
  if (el.dataset.label === k) return;
  el.dataset.label = k;
  const ic = ICONS[el.dataset.icon!];
  // icon buttons show no word (it's in the help and the title); a badge carries a mode (L, Ziel)
  el.innerHTML = `${ic ? `<svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg>` : ''}${ic ? '' : `<span class="t">${text}</span>`}${badge ? `<b class="badge">${badge}</b>` : ''}${key ? `<kbd>${key}</kbd>` : ''}`;
  el.title = title ?? text;
  el.setAttribute('aria-label', title ?? text);
}
