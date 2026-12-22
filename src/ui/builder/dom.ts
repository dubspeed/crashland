// DOM and text helpers of the lander builder: element lookup, German number format, HTML escaping.
// No state.
// Main entry points: $, f, nb, esc.

/** the element with this id (the builder's markup is in index.html) */
export const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
/** keeps a number on one line with its unit */
export const nb = (s: string) => s.replace(/(\d) (kN|s|kg|m²|%|Crew|Düsen)/g, '$1\u00a0$2'); // (a number never wraps away from its unit)
/** German number format with d decimals */
export const f = (n: number, d = 0) => n.toLocaleString('de-DE', { maximumFractionDigits: d, minimumFractionDigits: d });
/** escape text for HTML */
export const esc = (x: unknown) => String(x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' } as Record<string, string>)[c]);
