# Data flow

Purpose: how one frame, one flight and one base mission pass through the layers.
Read when: your change spans more than one layer, or you do not know where a value comes from.
Related: `app.md` (loop, recording), `sim.md` (step phases), `game.md` (rules), `persistence.md` (saved data).

## One frame in flight

```
 keyboard / touch          src/app/input/keyboard.ts, controls.ts
      |  keys, touch, s.limit
      v
 readInput(dt)             src/app/input/read-input.ts     screen direction -> tilt command
      |  input
      v
 repeat for each 1/120 s that is due:                      src/app/loop.ts stepFlight
      recordStep()         round inputs, note changes      src/app/recording.ts
      S.advance(s, input)  changes SimState                src/sim/actions.ts -> step/
      |  s, s.events
      v
 handleEvents()            lost / drop -> ship, debris, camera shake; docked / sideDone -> s.uiMsg
 finish()                  only if s.status is no longer 'flying'
      |
      v   from here on the state is only read
 ship.update               lander pose, flame, chute, heat          src/render
 updateFlightHud           HUD panels, message line, navball        src/app/flight-hud.ts -> src/ui
 world.align               planet turned under the lander           src/render/world.ts
 updateMarkers             ground ring, cross at s.pred             src/app/markers.ts
 placeCamera               view, shake, briefing                    src/app/camera.ts
 screen marks, base, orbit object, orbit map
 world.update, renderer.render
```

- Actions (chute, panels, shield, attitude mode, meeting plan) do not wait for the frame: the key or button handler
  calls `doAct(name)`, which records the action and calls `S.act`.
- `s.pred` (the cross) is computed inside `S.advance`. `s.predPath` (orbit map) is computed by `updateMarkers`.
- The exceptions to "only read": `uiRcs`, `uiMsg`, `predPath`, `predPathAt`, the sim's own caches `_ca` and `_si`, and
  `deorbited`, which `S.orbitGuide` sets when the HUD calls it. None of them changes the physics.

## One flight, from menu to saved result

```
 menu card or briefing     src/app/menu/planet-cards.ts, approach.ts, mission-builder.ts
      |  start(planet, request?)
      v
 start()                   src/app/flight-start.ts
      1  missionFor / rescueFor         what this flight is for
      2  usePlanet                      terrain, planet mesh
      3  seed                           random, or app.forceSeed in tests
      4  planMission / planRescue       build and settings of the flight
      5  site, layout                   written into the settings
      6  S.newRound(planet, wind, seed, settings, build)  -> app.s
      7  world.setSite, ship.reset, beginRecord, hud.reset
      8  mode = 'flight', openBriefing (base and rescue only)
      |
      v
 frames ... until s.status is 'landed' or 'crashed'
      |
      v
 finish()                  src/app/flight-end.ts: mission or rescue settled and saved, debris, mode = 'end'
      |  1.0 s or 2.2 s
      v
 showResult()              src/app/result.ts: rate(s) -> stars, points; tiles, notes, money table
      |                    free flights only: saveBest(bestKey(planet.id), ...)
      v
 again()                   delivered -> menu; otherwise start(app.planet) with the same mission
```

Everything that shapes the flight must be in `seed`, `settings` or `build` before step 6, or a replay differs.

## One base mission (career)

```
 baseCard(p)               B.missions(loadBase(id)) -> buttons; locked while B.planetOpen is false
      |
 openMissionBuilder        cost E.flightCost, fee E.FEES * ring * planet, B.freeSlot, B.researchNode
      |  Start enabled only if money >= cost
      v
 start(p, { type, ring, contract })
      missionFor           place: B.freeSlot -> slotPos; target = that place in base coordinates
      planMission          S.baseBonus(modules) -> settings.base { fuel, solar, score, obstacles }
                           S.missOrbit -> settings.orbit (the orbit passes beside the base)
                           career.money -= cost.total, saved now
      |
      v
 flight                    the target is the origin of the flight; modules are obstacles
      |
      v
 finishMission             distance to the origin > 60 m (supply: 25 m) -> 'far'
      |                    landed: 'intact' or 'damaged' (s.cargo); crashed: 'lost'
      +-- delivered module      base.modules.push({ type, slot, x, z, rot, damaged }) -> saveBase
      +-- delivered supply      base.supplies + 1, base.cseed + 1 (new offers)        -> saveBase
      +-- career                E.payout -> half of it repays debt, sp += B.sciencePoints -> saveCareer
```

- Positions: during the flight (0, 0) is the target; in the saved base (0, 0) is the beacon. `finishMission` adds
  `mission.target`; `obstaclesOf` and `showBase` subtract it.
- A rescue works the same way with `RS.scenario(p, rescueN(p.id))`, `planRescue` and `finishRescue`. Nothing is paid
  at the start; the counter `crashland.rescue.<planet>` goes up on success or when the player rerolls.
- In the sandbox (`app.economy` is `sandbox`) no money or science is touched, but modules are built in the same bases.
