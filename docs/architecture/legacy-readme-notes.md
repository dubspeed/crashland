# Technical notes moved from the old README

Unverified background copied unchanged from the README before the restructure. It contains history and names
old files. The architecture pages are the reference; use this only to look up detail that is not there yet, and
move a fact into the matching page (verified against the code) when you rely on it.

| Old name | Now |
|---|---|
| `sim.js` | `src/sim/` |
| `moon.js` | `src/render/moon/` |
| `world.js`, `ship.js`, `reentry.js`, `cargo.js` | `src/render/` (`world.ts`, `ship.ts`, `reentry.ts`, `cargo.ts`) |
| `orbitmap.js`, `navball.js`, `builder.js`, `crew.js` | `src/ui/` |
| `economy.js`, `base.js`, `rescue.js` | `src/game/` |
| `main.js`, `hud.js`, `style.css` | `src/app/`, `src/ui/hud/`, `src/styles/` |

Game design facts of the old README (controls, landing grades, planets, parts, money, missions) are in
`docs/gdd/` and are not repeated here.

## Spheres and orbit physics

Every level, not only the orbit levels, draws its planet as a sphere with the same surface (`surfaceR`, `surfaceId` in `sim.js`): normal Luna, Mars, Terra and Brontes look like their orbit versions, with the landing zone, pad and boulders embedded. Only the look changes for the normal levels: their flight model stays flat (no curvature, no orbit-only heat or aero rules), and inside about 1 km around the pad the terrain is exactly the old one; beyond it the planet's craters, mountains and valleys start. The precision test gives identical results. The old flat 2.4 km terrain (`flatGround` in `world.js`) remains only as a fallback for a planet without a surface. The sun's shadow box grows with altitude, and the light column over the pad fades out when the camera looks down along it.

How it works (kept separate so it can be removed again):
- **Physics** (`sim.js`): the flight model stays flat; `x`, `z` are arc length over the surface and `y` the height. `curvature()` adds gravity that falls off with height, centrifugal lift from horizontal speed and the shrinking arc rate. Only planets with `R` use it (`ORBIT_PLANET`); `predictImpact` uses the same terms. `orbitGuide()` gives the brake countdown, `setTerrainEdge()` fades the landing-zone relief out to the smooth sphere.

- **Laps:** on orbit levels `x` is the arc from the pad, so the flight model already integrates the exact polar equations of a planar orbit. Now the lander can go all the way round: `x` wraps at the far side (`|x| > πR`, counted in `s.laps`), the touchdown prediction stays unwrapped (so "long" stays positive), and `padAhead(s)` gives the distance to the pad along the track (0 … one circumference). The renderer's frame rotation is built as an axis-angle quaternion (`curveQuat` in `world.js`), well defined also at and beyond the antipode.

- **Frame:** on orbit levels `x` / `z` are now R·longitude / R·latitude around the pad (the pad's "equator" is the normal ground track) instead of the azimuthal distance; `curvature()` has the exact latitude terms (`ax += vx·vz·tan β / r`, `az −= vx²·tan β / r`, `dx/dt = vx·R/(r·cos β)`), so a great circle beside the pad stays a great circle. Renderer (`curveDir` / `curveQuat` in `world.js`) and terrain (`flatDir`, GLSL `moonHeight`) use the same chart. On the track (z = 0) nothing changes; the golden flights with side wind moved by under a metre.

- `inertial(s)` gives position / velocity in the planet's frame; `trackMiss(s)` how far the orbit plane passes beside the base, the sideways speed change that swings it over (`dv`, local east/up/north), when the cheapest point comes (`best`: a quarter orbit before the pad, before the deorbit point on Terra / Brontes) and what it costs there (`dvBest`).

## Planet surface and level of detail

- **Planet surface** (`moon.js`): outside the landing zone each orbit planet has rolling hills (value noise), craters in three sizes with irregular rims, flat floors and ejecta blankets (cells of 1.8 km, 500 m and 140 m, placed by an integer hash), mountain ranges (domain-warped ridged value noise with rounded crests, only in some regions), long fissures (thin iso-lines of noise, in two sizes) and hand-placed features from `LAYOUTS`: four canyons/rilles/grabens per planet (flat floor, steep walls, slight rims, tapered ends, optional meander; one crosses each approach path), a shield volcano with a caldera on Mars and a fresh crater with a central peak and bright rays on Luna. Albedo: Luna has dark maria, bright highlands and mountains; Mars has dark basalt plains, bright dust, dark canyon floors and a darker volcano. The relief exists twice, bit-identical: in JS for the flight model (`moonRelief`, used by `terrainHeight`) and in GLSL for the renderer, so you can land anywhere, crater walls and canyon floors included.
- **Rendering / level of detail** (`moon.js`, CDLOD on a cube sphere): the moon is a quadtree over the six faces of a cube, projected onto the sphere. Every tile is the same 8×8 grid, drawn as instances in one draw call (plus a plain backing sphere that hides hairline seams). Tiles are fixed to the moon, so nothing swims while you fly. A tile splits when the camera is within 2.5 tile sizes (finest tiles 16 m, 2 m cells); towards 5 tile sizes the odd grid vertices slide onto their even neighbours (geomorphing), so a freshly split tile starts out exactly like its parent and refines smoothly instead of popping. Tiles behind the horizon are skipped; the selection runs on the CPU each frame. The vertex shader projects and displaces the grid and computes a smooth normal from two neighbouring height samples (no flat-shaded sawtooth on slopes). Per pixel, a generated tileable detail texture (≈900 power-law craters plus grain, as normal map and albedo) is applied triplanar on the sphere at three scales (38 m, 330 m, 2.7 km), each fading in and out with distance, so the surface stays crisp between grid points and the planet reads as cratered from far away. Where the grid is coarse, the smallest craters and fissure depths fade out, and canyon walls, crater rims and ray edges widen, so nothing aliases; close up the shape matches the flight model. Each frame `align()` turns the moon so the point below the lander sits under it, so the lander, camera and HUD keep using flat coordinates; `toRender()` maps ground markers. A low sun (~20°) gives the craters lit rims and shadowed bowls.
- **Removing it**: drop `ORBIT_PLANETS` from the menu list in `main.js`; everything else is inert for the normal planets.

## Attitude and docking behaviour

**Calm attitude turns.** Two fixes after a replayed flight that spun at 65°/s: on orbit levels Retro follows the velocity only while it is fast (> 25 m/s) or changes smoothly — when a braking burn overshoots, the velocity passes through zero and its direction flips, then Retro holds the capped near-vertical lean instead; and in the target modes (Retro, Senkrecht) the attitude error is capped at 0.35 rad, so big turns run at a steady ~0.3 rad/s instead of whipping round and swinging past. Regression test: an overshot burn on Luna Orbit now turns at < 26°/s (was 75°/s). Reference flights: only two orbit replays moved by millimetres.

- `targetRel(s)`: where the target is and how fast the lander moves relative to it, in the frame that turns with the orbit (two objects on one orbit are at rest there), and the speed change that brings the lander to it (approach speed falling with the distance).

- **Automatic final approach:** in Ziel under `NEAR`, holding the thrust no longer fires the main engine (it used to, at full power, past the module); the computer flies the last metres with the RCS jets (`dockApproach`: toward the ring, slower the closer, line up first when off to the side). Manual RCS overrides it. Checked with late switching and thrust in bursts (32 variants dock).

- Fixes found on the way: attitude targets are now the shortest turn from the current nose (`attTarget`, no jumps at the angles' ambiguity / gimbal lock); the attitude controller's integral fades when far from its target (a stale one cancelled the correction); Seite / Ziel don't fire without the board computer; power: base loads lowered again (crew 0.2, attitude control 0.1, attitude jets 1.4 %/s at full use) so a quiet Luna night uses ~60 % of a standard battery. Golden flights moved by up to 5 m (same outcomes). The test pilot picks the cheapest plan, holds the thrust in Ziel and, after docking, waits for a fresh braking cue; 40 random module positions dock and land.

## Lander parts and models

**Attachment points.** Parts sit on nodes of the part they hang on (`NODES`, `PART_VARIANTS`, `layout(build)` in `sim.js`): tanks against the frame's side (x = 0.6 m + tank radius), the engine from the frame's mount, the heat shield around the nozzle exit (a long vacuum bell puts it lower, the ring's inner edge fits the exit radius), the chute pack on the capsule's docking port (the canopy rig on top of it), the feet at the legs' span. The positions go into `spec.comps` and so into centre of mass, inertia and heat; `spec.footX` sets the feet for `feet()`/`altitude()`; `spec.nodes` places flame, shield and canopy rig in the renderer. The standard build lands exactly on the original positions (tested), so old flights replay unchanged.

**Variant models** (`blender/build_variants.py`, reusing the helpers of `build_assets.py`): capsules Zweisitzer (small, two windows), Gepanzert (dark tiles with seams), Habitat (tall, four windows); Mini engine (small bell), Bündel (three bells on a thrust plate); tanks Mini and Riesig; solar wings Klein (2×2 cells) and Groß (6×3); a two-cell battery; a small chute pack; legs Gefedert (thick struts, orange double dampers, big pads); Stark = short wide bell with a cooling ring and four turbopumps; Effizient = long vacuum bell with a radiative niobium extension and a foil-wrapped chamber; tanks Klein (short, slim) and Groß (taller, fatter, two bands, stringers); legs Leicht (thin struts, tie rods, small pads, 1.8 m span) and Breit (V-struts, dampers, big pads, 2.5 m span); a big five-cell battery; a bigger chute pack. `ship.js` swaps each part holder's model for the chosen variant.

## Replays, debug overlay, test-pilot accuracy

- **Replays:** a round is determined by planet, wind, a seed and the recorded inputs (`S.newRound`, `S.advance`; the touchdown prediction the flight computer uses runs inside the fixed step). "Flug exportieren" in the result window downloads (or copies) the flight as JSON; `npm run replay -- file.json [--every 2]` replays it and prints a timeline (height, speeds, thrust, limiter, tilt, fuel, battery, distance, attitude mode, chute, panels, actions, lost parts, fainting) and confirms it matches the flight as played.
- **Debug overlay:** F3, `?debug`, or three taps on the title (phone): FPS, frame time (average / worst), draw calls, triangles, planet tiles, pixel ratio, simulation steps per frame, time scale, planet, seed, time.

In the sim, following the cue lands Terra within ~2–8 m (±1.5 km around the cue point) with ~60–90 kg left, Brontes within ~3 m with ~130–150 kg left; with medium wind ~230–300 m, storm ~670–850 m (the canopy drifts; steer it with the tilt pad).

Measured with a sim pilot that only uses these aids: Luna ~4 m, Mars without wind 1–4 m, Terra without to strong wind 2–6 m from the centre (10/10 landed); without aiming the same flights end 35–65 m away.

## Performance

`terrainHeight` keeps the last 16 exact (x, z) answers (the feet are asked several times per step; cleared by `setSite` / `setPads` / `setTerrainEdge`), `vn` and `moonRelief` allocate nothing, and `predictImpact` writes the curvature out and skips the air terms in vacuum. All bit-identical: the golden snapshot is unchanged.

## Assets

(Blender's glTF exporter needs numpy; on Debian/Ubuntu: `apt install blender python3-numpy`.)

