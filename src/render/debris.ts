// Crash and damage effects: cannon-es rigid bodies for the broken lander, plus fireballs, flashes, smoke
// and dust. Visual only: never feeds back into the flight model.
// Entry point: createDebris(scene) -> { explode, puff, burst, update, clear }.
import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { terrainHeight } from '../sim/index.ts';
import type { Component, SimState } from './sim-types.ts';
import type { Ship } from './ship.ts';

/** one visual effect; t / life in seconds (negative t = not started yet) */
interface Fx { obj: THREE.Object3D; t: number; life: number; kind: 'smoke' | 'ball' | 'flash' | 'dust' }
type FxMesh = THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;

/** effects are added to / removed from `scene` */
export function createDebris(scene: THREE.Scene) {
  let world: CANNON.World | null = null;
  const bodies: { body: CANNON.Body; obj: THREE.Object3D }[] = [];
  const fx: Fx[] = [];

  function clear() {
    bodies.length = 0;
    for (const f of fx) scene.remove(f.obj);
    fx.length = 0;
    world = null;
  }

  function smokeAt(pos: THREE.Vector3, n: number, size: number, color = 0x2a2624, spread = 4) {
    for (let i = 0; i < n; i++) {
      const smoke = new THREE.Mesh(new THREE.IcosahedronGeometry(size, 0),
        new THREE.MeshStandardMaterial({ color, transparent: true, opacity: 0.85, flatShading: true, depthWrite: false }));
      smoke.position.copy(pos).add(new THREE.Vector3((Math.random() - 0.5) * spread, Math.random() * size, (Math.random() - 0.5) * spread));
      smoke.userData.v = new THREE.Vector3((Math.random() - 0.5) * 3, 1 + Math.random() * 2.5 * size, (Math.random() - 0.5) * 3);
      scene.add(smoke);
      fx.push({ obj: smoke, t: -Math.random() * 0.3, life: 2 + Math.random() * 2 * size, kind: 'smoke' });
    }
  }

  /** small explosion where an overheated part blows off */
  function burst(pos: THREE.Vector3) {
    const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xff7a20, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    ball.position.copy(pos); ball.userData.size = 3;
    scene.add(ball);
    fx.push({ obj: ball, t: 0, life: 0.5, kind: 'ball' });
    const flash = new THREE.PointLight(0xff8a30, 0, 60, 1.6);
    flash.position.copy(pos); flash.userData.peak = 250;
    scene.add(flash);
    fx.push({ obj: flash, t: 0, life: 0.6, kind: 'flash' });
    smokeAt(pos, 5, 0.5, 0x2a2624, 1.5);
  }

  /** dust ring kicked up by a hard (but survivable) landing */
  function puff(ship: Ship, s: SimState, strength: number) {
    const color = new THREE.Color(s.planet.ground).lerp(new THREE.Color(0xdddddd), 0.4).getHex();
    const n = 10 + strength * 8;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.4;
      const d = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3 + Math.random() * 0.2, 0),
        new THREE.MeshStandardMaterial({ color, transparent: true, opacity: 0.5, flatShading: true, depthWrite: false }));
      d.position.set(s.x + Math.cos(a) * 1.5, s.y + 0.2, s.z + Math.sin(a) * 1.5);
      const sp = 2 + Math.random() * 2 + strength * 1.5;
      d.userData.v = new THREE.Vector3(Math.cos(a) * sp, 0.3 + Math.random() * 0.6, Math.sin(a) * sp);
      scene.add(d);
      fx.push({ obj: d, t: 0, life: 1.5 + Math.random(), kind: 'dust' });
    }
  }

  /** break the crashed lander apart (or topple the wreck) and start the fire */
  function explode(ship: Ship, s: SimState) {
    clear();
    const e = s.touch?.energy ?? 1; // 0 = gentle tip-over .. 1 = high-speed impact
    world = new CANNON.World({ gravity: new CANNON.Vec3(0, -s.planet.g, 0) });
    world.allowSleep = true;
    const mat = new CANNON.Material();
    world.defaultContactMaterial = new CANNON.ContactMaterial(mat, mat, { friction: 0.5, restitution: 0.25 });
    const ground = new CANNON.Body({ mass: 0, shape: new CANNON.Plane(), material: mat, collisionFilterGroup: 1, collisionFilterMask: 2 });
    ground.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
    ground.position.set(0, terrainHeight(s.x, s.z), 0);
    world.addBody(ground);

    ship.group.updateMatrixWorld(true);
    const impact = new THREE.Vector3(s.x, s.y + 1, s.z);
    const crash = s.touch?.crash ?? { kind: 'explosion', fuelBurned: s.fuelL + s.fuelR };
    const wreck = crash.kind === 'wreck';
    // wreck: only the fragile bits break off, the hull stays in one piece and topples over
    const breaksOff = wreck ? new Set(['legs', 'solarL', 'solarR', 'chute']) : null;
    for (const part of Object.values(ship.parts)) {
      if (part.parent !== ship.group) continue; // already blown off
      if (breaksOff && !breaksOff.has(part.userData.component.id)) continue;
      const box = new THREE.Box3();
      part.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        m.geometry.computeBoundingBox();
        box.union(m.geometry.boundingBox!.clone().applyMatrix4(m.matrix));
      });
      const size = box.getSize(new THREE.Vector3()).multiplyScalar(0.5).max(new THREE.Vector3(0.12, 0.12, 0.12));
      const center = box.getCenter(new THREE.Vector3());
      scene.attach(part); // keep world transform
      const c = part.userData.component as Component;
      const body = new CANNON.Body({ mass: Math.max(20, c.mass + (c.fuel ? s[c.fuel] : 0)), material: mat, linearDamping: 0.05, angularDamping: 0.1, collisionFilterGroup: 2, collisionFilterMask: 1 });
      body.addShape(new CANNON.Box(new CANNON.Vec3(size.x, size.y, size.z)), new CANNON.Vec3(center.x, center.y, center.z));
      body.position.copy(part.position as unknown as CANNON.Vec3); // (copy reads x, y, z only)
      body.quaternion.copy(part.quaternion as unknown as CANNON.Quaternion);
      const dir = part.position.clone().sub(impact).setZ((Math.random() - 0.5) * 2).normalize();
      const pow = wreck ? 1 + Math.random() * 2.5 : (1 + Math.random() * 2) + e * (4 + Math.random() * 9);
      body.velocity.set(s.vx * 0.4 + dir.x * pow, wreck ? 0.5 + Math.random() * 2 : 0.5 + e * (3 + Math.random() * 7), s.vz * 0.4 + dir.z * pow);
      const spin = 1.5 + e * 6.5;
      body.angularVelocity.set((Math.random() - 0.5) * spin, (Math.random() - 0.5) * spin, (Math.random() - 0.5) * spin);
      world.addBody(body);
      bodies.push({ body, obj: part });
    }
    ship.flame.visible = false;
    ship.helpers.visible = false;

    if (wreck) {
      // hull as one rigid box (capsule, frame, engine, tanks) that settles onto the engine bell and tips over
      const hull = new CANNON.Body({ mass: 3500, material: mat, linearDamping: 0.1, angularDamping: 0.15, collisionFilterGroup: 2, collisionFilterMask: 1 });
      hull.addShape(new CANNON.Box(new CANNON.Vec3(1.3, 2.3, 1.1)), new CANNON.Vec3(0, 3.0, 0));
      hull.position.copy(ship.group.position as unknown as CANNON.Vec3);
      hull.quaternion.copy(ship.group.quaternion as unknown as CANNON.Quaternion);
      hull.velocity.set(s.vx * 0.5, 0, s.vz * 0.5);
      // topple towards the side it was leaning / drifting to
      const tipX = -Math.sin(s.a) + s.vx * 0.05, tipZ = Math.sin(s.b) + s.vz * 0.05;
      const tl = Math.hypot(tipX, tipZ) || 1;
      const spin = 0.8 + Math.min(2, s.touch!.vx * 0.2);
      hull.angularVelocity.set((tipZ / tl) * spin, 0, -(tipX / tl) * spin);
      world.addBody(hull);
      ship.group.userData.physics = true;
      bodies.push({ body: hull, obj: ship.group });
      puff(ship, s, 3);
      smokeAt(impact, 6, 0.7, new THREE.Color(s.planet.ground).lerp(new THREE.Color(0xcccccc), 0.4).getHex());
      return;
    }

    // fireball + flash scale with the fuel that burns (and the impact energy for the spread)
    const fuelFrac = Math.min(1, (crash.fuelBurned ?? 0) / 300);
    const boom = Math.max(0.35, fuelFrac);
    {
      const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xff7a20, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
      ball.position.copy(impact);
      ball.userData.size = 2 + boom * 9;
      scene.add(ball);
      fx.push({ obj: ball, t: 0, life: 0.5 + boom * 0.5, kind: 'ball' });
      const flash = new THREE.PointLight(0xff8a30, 0, 120, 1.6);
      flash.position.copy(impact).add(new THREE.Vector3(0, 3, 0));
      flash.userData.peak = 900 * boom;
      scene.add(flash);
      fx.push({ obj: flash, t: 0, life: 0.6 + boom, kind: 'flash' });
    }
    smokeAt(impact, Math.round(4 + boom * 12), 0.6 + boom * 0.6, boom > 0.3 ? 0x2a2624 : new THREE.Color(s.planet.ground).lerp(new THREE.Color(0xcccccc), 0.4).getHex());
  }

  /** step the bodies and effects by dt seconds */
  function update(dt: number) {
    if (world) {
      world.step(1 / 60, dt, 4);
      for (const { body, obj } of bodies) { obj.position.copy(body.position); obj.quaternion.copy(body.quaternion); }
    }
    for (let i = fx.length - 1; i >= 0; i--) {
      const f = fx[i];
      f.t += dt;
      const k = Math.max(0, f.t / f.life);
      if (f.kind === 'ball') { const m = (f.obj as THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>).material; f.obj.scale.setScalar(1 + Math.sqrt(k) * f.obj.userData.size); m.opacity = (1 - k) ** 1.5; m.color.setHSL(0.09 - k * 0.07, 1, 0.6 - k * 0.3); }
      if (f.kind === 'flash') (f.obj as THREE.PointLight).intensity = f.obj.userData.peak * (1 - k) ** 2;
      if (f.kind === 'smoke' && f.t > 0) { f.obj.position.addScaledVector(f.obj.userData.v, dt); f.obj.scale.setScalar(1 + k * 4); (f.obj as FxMesh).material.opacity = 0.85 * (1 - k); }
      if (f.kind === 'dust') { f.obj.position.addScaledVector(f.obj.userData.v, dt); f.obj.userData.v.multiplyScalar(1 - 1.5 * dt); f.obj.scale.setScalar(1 + k * 2.5); (f.obj as FxMesh).material.opacity = 0.5 * (1 - k); }
      if (k >= 1) { scene.remove(f.obj); fx.splice(i, 1); }
    }
  }

  return { explode, puff, burst, update, clear };
}
