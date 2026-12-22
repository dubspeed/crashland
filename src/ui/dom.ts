// Small typed DOM helpers for the in-flight UI: element lookup and class setting.
// The looked-up elements are static markup (index.html), so results are typed as present; no checks here.
// Must not hold state. Main entry points: byId, child, cls.

/** The element with this id (assumed to exist). */
export const byId = <T extends HTMLElement = HTMLElement>(id: string): T => document.getElementById(id) as T;
/** The first descendant matching the selector (assumed to exist). */
export const child = <T extends Element = HTMLElement>(el: ParentNode, sel: string): T => el.querySelector(sel) as unknown as T;
/** Replace all classes of an element (empty string for none). */
export const cls = (el: Element, c?: string): void => { el.className = c || ''; };
