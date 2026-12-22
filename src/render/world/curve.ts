// Maps the flight model's flat coords (x, z = arc length from the pad, h = height) onto the sphere the
// planet is drawn as. Identity on a flat world (curveR = 0). Math only, no scene objects.
// Entry points: createCurve(frame) -> { curveQuat, curvePoint }, type GroundFrame.

import * as THREE from 'three';

/** shared by the world modules: curveR = sphere radius (m, 0 = flat world), ground = the planet's group */
export interface GroundFrame { curveR: number; ground: THREE.Group | null }

/** reads frame.curveR at call time */
export function createCurve(frame: GroundFrame) {
  const UP = new THREE.Vector3(0, 1, 0);
  // the flight model's frame: x = R·longitude, z = R·latitude around the pad (see curvature() in src/sim)
  function curveDir(x: number, z: number, out: THREE.Vector3): THREE.Vector3 {
    if (!frame.curveR) return out.set(0, 1, 0);
    const l = x / frame.curveR, b = z / frame.curveR, cb = Math.cos(b);
    return out.set(cb * Math.sin(l), cb * Math.cos(l), Math.sin(b));
  }
  /** rotation that takes the pad's frame (east = +x, up = +y, north = +z) to the local frame at (x, z):
   *  first the latitude (about +x), then the longitude (about the pole, -z); defined all the way round */
  const _ax = new THREE.Vector3(), _qb = new THREE.Quaternion();
  function curveQuat(x: number, z: number, out: THREE.Quaternion): THREE.Quaternion {
    if (!frame.curveR) return out.identity();
    out.setFromAxisAngle(_ax.set(0, 0, -1), x / frame.curveR);
    return out.multiply(_qb.setFromAxisAngle(_ax.set(1, 0, 0), z / frame.curveR));
  }
  function curvePoint(x: number, h: number, z: number, out: THREE.Vector3): THREE.Vector3 {
    if (!frame.curveR) return out.set(x, h, z);
    curveDir(x, z, out);
    return out.multiplyScalar(frame.curveR + h).add(_cR.set(0, -frame.curveR, 0));
  }
  const _cR = new THREE.Vector3();
  return { curveQuat, curvePoint };
}

/** what createCurve returns */
export type Curve = ReturnType<typeof createCurve>;
