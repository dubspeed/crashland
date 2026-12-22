// The moment a flight ends: what became of the mission (module built, supplies delivered, lander rescued), the money
// and science points it brings, and the debris. Entry point: finish(), called once by the loop.
// Showing the outcome is result.ts, a moment later.
import * as E from '../game/economy.ts';
import * as B from '../game/base.ts';
import { career, rescueFee } from './career.ts';
import { planetPay, ringOf, scienceOf } from './lookups.ts';
import { BASE_REACH, CONTRACT_REACH } from './rating.ts';
import { debris, ship } from './scene.ts';
import { app, cam, delivered } from './state.ts';
import { loadBase, loadCareer, nextRescue, saveBase, saveCareer } from './storage.ts';
import type { Mission, Rescue } from './types.ts';

/** base: a landed cargo close enough to the target becomes a module (damaged ones give no bonus) */
function finishMission(mission: Mission, ok: boolean): void {
  const { s } = app;
  mission.result = !ok ? 'lost' : Math.hypot(s.x, s.z) > (mission.contract ? CONTRACT_REACH : BASE_REACH) ? 'far' : s.cargo === 'damaged' ? 'damaged' : 'intact';
  const sci = delivered() ? scienceOf(mission.type, mission.planetId, loadBase(mission.planetId), mission.result === 'damaged') : 0;
  if (mission.contract && delivered()) {
    const base = loadBase(mission.planetId);
    base.supplies = (base.supplies ?? 0) + 1; base.cseed = (base.cseed ?? 0) + 1; // new offers
    saveBase(mission.planetId, base);
  } else if (delivered()) {
    const base = loadBase(mission.planetId);
    base.modules.push({ type: mission.type, slot: mission.slot!, x: +(s.x + mission.target[0]).toFixed(2), z: +(s.z + mission.target[1]).toFixed(2), rot: +(((app.rec?.seed ?? 0) % 628) / 100).toFixed(2), damaged: mission.result === 'damaged' });
    saveBase(mission.planetId, base);
  }
  if (mission.career) {
    // income: fee, aim, unburnt fuel, recovered lander, base income; half of it pays back a credit
    const pay = E.payout(s, mission.type, mission.result, mission.cost!, mission.econ!, (ringOf(mission.ring)?.bonus ?? 1) * planetPay(mission.planetId));
    const cc = loadCareer(), repay = Math.min(cc.debt, Math.round(pay.total / 2));
    cc.money += pay.total - repay; cc.debt -= repay; cc.sp += sci; saveCareer(cc);
    mission.pay = { ...pay, repay, money: cc.money, sci, sp: cc.sp };
  }
}
/** rescue: landed near the base (with the module, if there was one to fetch); the career pays for it */
function finishRescue(rescue: Rescue, ok: boolean): void {
  const { s } = app;
  rescue.result = !ok ? 'lost' : Math.hypot(s.x, s.z) > BASE_REACH ? 'far' : rescue.sc.O.module && !s.target?.docked ? 'nomodule' : 'saved';
  if (rescue.result === 'saved') {
    nextRescue(rescue.planetId); // the next call
    if (career()) {
      const fee = rescueFee(app.planet, rescue.sc), cc = loadCareer(), repay = Math.min(cc.debt, Math.round(fee / 2));
      cc.money += fee - repay; cc.debt -= repay; cc.sp += B.RESCUE_SCIENCE; saveCareer(cc);
      rescue.pay = { fee, repay, money: cc.money, sci: B.RESCUE_SCIENCE, sp: cc.sp };
    }
  }
}

/** the lander is down (or gone): settle the mission, start the debris, and the countdown to the result button */
export function finish(): void {
  const { s, mission, rescue } = app;
  app.mode = 'end';
  const ok = s.status === 'landed', touch = s.touch!;
  if (mission) finishMission(mission, ok);
  if (rescue) finishRescue(rescue, ok);
  if (!ok) { debris.explode(ship, s); cam.shake = touch.crash!.kind === 'wreck' ? 0.4 : 0.5 + touch.energy; }
  else if (touch.grade >= 1) { debris.puff(ship, s, touch.grade); cam.shake = 0.15 * touch.grade; }
  if (ok && touch.grade === 2) ship.damageLegs();
  app.endTimer = ok ? 1.0 : 2.2;
}
