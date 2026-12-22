// The side view's projection: planet-centred polar coordinates (angle from the pad, radius in m) to CSS px.
// Type only, no code. Main entry point: Projection.

/** R = planet radius (m), k = px per m, (cx, cy) = planet centre on screen, P = (theta, r) -> [x, y]. */
export interface Projection { R: number; k: number; cx: number; cy: number; P: (theta: number, r: number) => [number, number] }
