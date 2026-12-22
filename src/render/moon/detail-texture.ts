// Procedural ground detail for the planet terrain: a tileable 512 px normal map (rg) plus albedo (b) of
// small craters and grain, from its own fixed-seed random numbers. THREE is passed in (no runtime import).
// Entry point: detailTexture(THREE), cached.

import type { DataTexture } from 'three';

/** tileable detail texture: lots of small craters plus grain, as a normal map (rg) and albedo (b).
 *  Sampled per pixel on the sphere (triplanar) at two scales, so the ground stays crisp between grid points. */
function makeDetailTexture(THREE: typeof import('three')): DataTexture {
  const S = 512, hgt = new Float32Array(S * S);
  let seed = 12345;
  const rnd = () => ((seed = Math.imul(seed ^ (seed >>> 15), 0x2c1b3c6d) + 0x6d2b79f5) >>> 0) / 4294967296;
  // grain: tileable value noise at a few periods
  for (const [P, amp] of [[8, 0.22], [32, 0.1], [64, 0.05]] as const) {
    const lat = new Float32Array(P * P).map(() => rnd());
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const fx = (x / S) * P, fy = (y / S) * P, ix = Math.floor(fx), iy = Math.floor(fy);
      const ux = fx - ix, uy = fy - iy, sx = ux * ux * (3 - 2 * ux), sy = uy * uy * (3 - 2 * uy);
      const v = (i: number, j: number) => lat[((iy + j) % P) * P + ((ix + i) % P)];
      hgt[y * S + x] += amp * ((v(0, 0) * (1 - sx) + v(1, 0) * sx) * (1 - sy) + (v(0, 1) * (1 - sx) + v(1, 1) * sx) * sy);
    }
  }
  // craters, many small and few large (power law), wrapped around the tile edges
  const alb = new Float32Array(S * S);
  for (let n = 0; n < 900; n++) {
    const r = 2 + 46 * Math.pow(rnd(), 3.2), cx = rnd() * S, cy = rnd() * S, depth = r * (0.18 + rnd() * 0.12), fresh = rnd();
    const R2 = Math.ceil(r * 2);
    for (let dy = -R2; dy <= R2; dy++) for (let dx = -R2; dx <= R2; dx++) {
      const tt = Math.hypot(dx, dy) / r;
      if (tt > 2) continue;
      const x = ((Math.floor(cx) + dx) % S + S) % S, y = ((Math.floor(cy) + dy) % S + S) % S;
      const bowl = tt < 1 ? Math.max(tt * tt - 1, -0.8) : 0, e = (tt - 1) / 0.22;
      const ej = tt > 1 ? 0.2 * Math.exp(-(tt - 1) * 3) * (2 - tt) : 0;
      hgt[y * S + x] += depth * 0.05 * (bowl + 0.35 * Math.exp(-e * e) + ej);
      if (fresh > 0.8) alb[y * S + x] += (tt < 1.6 ? 0.25 : 0) * (1 - tt / 1.6); // fresh craters are brighter
    }
  }
  const data = new Uint8Array(S * S * 4);
  let mn = Infinity, mxh = -Infinity;
  for (const v of hgt) { mn = Math.min(mn, v); mxh = Math.max(mxh, v); }
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const H = (i: number, j: number) => hgt[((y + j + S) % S) * S + ((x + i + S) % S)];
    const gx = (H(1, 0) - H(-1, 0)) * 3, gy = (H(0, 1) - H(0, -1)) * 3;
    const l = Math.hypot(gx, gy, 1);
    const k = (y * S + x) * 4;
    data[k] = Math.round((-gx / l * 0.5 + 0.5) * 255);
    data[k + 1] = Math.round((-gy / l * 0.5 + 0.5) * 255);
    data[k + 2] = Math.round(Math.min(1, Math.max(0, (hgt[y * S + x] - mn) / (mxh - mn) * 0.8 + 0.1 + alb[y * S + x])) * 255);
    data[k + 3] = 255;
  }
  const tex = new THREE.DataTexture(data, S, S, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}
let detailTex: DataTexture | null = null;
/** the detail texture, made once and shared by all terrains */
export function detailTexture(THREE: typeof import('three')): DataTexture {
  return (detailTex ??= makeDetailTexture(THREE));
}
