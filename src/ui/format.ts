// German number, distance and duration formatting shared by the HUD and the orbit map.
// Pure functions, no DOM. Main entry points: fmt, fmtAlt, fmtTime.

/** A number in German notation with exactly d decimals. */
export const fmt = (n: number, d = 0): string => n.toLocaleString('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d });
/** A distance in metres as "m" or (from 10 km) "km"; ∞ if not finite. */
export function fmtAlt(m: number): string {
  if (!isFinite(m)) return '∞';
  return Math.abs(m) >= 10000 ? `${fmt(m / 1000, 1)} km` : `${fmt(m)} m`;
}
/** A duration in seconds as m:ss (seconds cut off); – if not finite. */
export function fmtTime(t: number): string {
  if (!isFinite(t)) return '–';
  const m = Math.floor(t / 60), sec = Math.floor(t % 60);
  return `${m}:${String(sec).padStart(2, '0')}`;
}
