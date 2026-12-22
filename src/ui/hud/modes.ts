// Attitude modes as the player sees them: names, badges, descriptions and picker icons (German).
// Data only, no DOM. Main entry points: SAS_MODES, REAL_MODES, modeInfo.
import type { SimState } from '../sim-types.ts';

/** A mode's display name, short badge and explanation. */
export interface ModeInfo { name: string; badge: string; what: string }
/** A realistic mode: also an SVG icon body (24×24) and an optional colour. */
export interface RealModeInfo extends ModeInfo { ic: string; col?: string }

// attitude modes as the player sees them (internal ids stay: retro = Bremsen, retro2 = Landen)
export const SAS_MODES: Record<string, ModeInfo> = {
  hold: { name: 'Halten', badge: 'H', what: 'hält die Lage – das Steuerkreuz dreht den Lander' },
  retro: { name: 'Bremsen', badge: 'B', what: 'Triebwerk gegen die Flugrichtung – zum Bremsen aus dem Orbit' },
  target: { name: 'Ziel', badge: 'Z', what: 'Nase so, dass der Lander zum Modul fliegt – Schub halten, der Computer dosiert; angedockt geht es zurück auf Bremsen' },
  side: { name: 'Seite', badge: 'S', what: 'Nase quer zur Bahn – Schub schwenkt die Bahn über die Basis, danach zurück auf Bremsen' },
  retro2: { name: 'Landen', badge: 'L', what: 'stoppt seitliche Drift von selbst – Steuerkreuz = wohin fliegen' },
  up: { name: 'Senkrecht', badge: '↑', what: 'hält den Lander gerade' },
  off: { name: 'Aus', badge: '–', what: 'keine Hilfe – du steuerst die Düsen direkt' },
};
// realistic attitude modes (settings.realistic): the real names; shown in the picker and on the button
export const REAL_MODES: Record<string, RealModeInfo> = {
  hold: { name: 'Stabil', badge: 'STB', what: 'hält die Lage', ic: '<circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>' },
  pro: { name: 'Prograd', badge: 'PRO', what: 'Nase in Flugrichtung (Schub beschleunigt)', ic: '<circle cx="12" cy="12" r="5"/><path d="M12 7V2M7 12H2M17 12h5"/>', col: '#e8ff4a' },
  retro: { name: 'Retrograd', badge: 'RET', what: 'Nase gegen die Flugrichtung (Schub bremst)', ic: '<circle cx="12" cy="12" r="5"/><path d="M8.5 8.5l7 7M15.5 8.5l-7 7"/>', col: '#e8ff4a' },
  nrm: { name: 'Normal', badge: 'NRM', what: 'quer zur Bahn (▲): Schub schwenkt die Bahn dorthin', ic: '<path d="M12 4l7 12H5z"/><circle cx="12" cy="12" r="1"/>', col: '#c58bff' },
  anrm: { name: 'Antinormal', badge: 'ANM', what: 'quer zur Bahn (▼)', ic: '<path d="M12 20L5 8h14z"/><circle cx="12" cy="12" r="1"/>', col: '#c58bff' },
  radout: { name: 'Radial außen', badge: 'R+', what: 'Nase vom Planeten weg', ic: '<circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/><path d="M12 7V3M12 21v-4M7 12H3M21 12h-4"/>', col: '#5fd8ff' },
  radin: { name: 'Radial innen', badge: 'R−', what: 'Nase zum Planeten hin', ic: '<circle cx="12" cy="12" r="5"/><path d="M8.5 8.5l7 7M15.5 8.5l-7 7M12 3v3M12 21v-3M3 12h3M21 12h-3"/>', col: '#5fd8ff' },
  tgt: { name: 'Ziel', badge: 'ZL', what: 'Nase aufs Ziel (Modul / Station)', ic: '<circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="1.6"/>', col: '#ffb547' },
  atgt: { name: 'Anti-Ziel', badge: 'AZ', what: 'Nase vom Ziel weg', ic: '<circle cx="12" cy="12" r="6"/><path d="M8 8l8 8M16 8l-8 8"/>', col: '#ffb547' },
  retro2: { name: 'Landen', badge: 'LND', what: 'neigt gegen die Drift (ohne Seitendüsen), Schub ist deiner', ic: '<path d="M12 4v8M7 20l3-6h4l3 6M5 20h4M15 20h4"/>' },
  off: { name: 'Aus', badge: '–', what: 'keine Lageregelung', ic: '<path d="M6 12h12"/>' },
};
/** the attitude mode as the player sees it (simple or realistic names) */
export const modeInfo = (s: SimState, id?: string | false): ModeInfo => (s.settings?.realistic ? REAL_MODES[id || 'off'] : null) ?? SAS_MODES[id || 'off'];
