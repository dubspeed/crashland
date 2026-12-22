# Crashland art style guide

For adding 3D parts, planet looks and effects. UI rules are in [ui-style.md](ui-style.md).
Read when: you change models, materials, planet looks or effects.
Related: `blender/AGENTS.md`, `src/render/AGENTS.md`.
![HUD](img/hud-desktop.png) ![builder](img/builder-desktop.png) ![re-entry](img/reentry-desktop.png)

## 1. The look
- **Chunky low-poly hardware**: flat-shaded facets, few-sided cylinders (mostly 8), plain colours, no image textures
  on models. NASA-toy lander: white hull, grey metal struts, dark trim, orange accents, gold foil, deep blue cells.
- **Terrain is different**: planet ground is smooth-normal, with per-pixel procedural crater/grain detail. Props
  (lander, pad, rocks, cargo) are flat-shaded.
- **Light**: one warm or tinted directional sun with shadows, a hemisphere fill, ACES filmic tone mapping.
- **Effects glow additively** (flame, plasma, light columns); smoke and dust are faceted icosahedra that fade.
- **One accent language**, shared with the UI: cyan = guidance/selection, amber = prediction/throttle,
  green = on target, red = danger.
- **Scale**: 1 unit = 1 m. Standard lander ≈ 6 m tall, legs span ≈ 4.6 m, pad radius 12 m, parachute 12 m wide.

## 2. Materials

### Blender materials (helper `mat(name, rgb, rough, metal, emit)`, Principled BSDF)
Blender RGB inputs are **linear**; the sRGB column is what that looks like as a hex colour (computed).

| Name | Linear RGB | ≈ sRGB | rough / metal | Use |
|---|---|---|---|---|
| `Hull` (`WHITE`) | .86 .87 .90 | `#eff0f3` | .55 / 0 | capsule, tanks |
| `Metal` (`GREY`) | .42 .44 .48 | `#adb1b8` | .45 / .6 | struts, decks, feet |
| `Dark` (`DARK`) | .12 .13 .15 | `#61656c` | .6 / .3 | trim, rings, bells |
| `Orange` (`ORANGE`) | .95 .45 .12 | `#f9b361` | .6 / 0 | bands, pumps, accents |
| `Foil` (`GOLD`) | .85 .65 .20 | `#edd37c` | .35 / .8 | wrapped core, chamber |
| `Burn` | .60 .25 .10 | `#cb8959` | .4 / .5 | nozzle inside; emits .9 .3 .05 |
| `Niobium` | .50 .46 .60 | `#bcb5cb` | .3 / .85 | vacuum bell extension |
| `Tile` | .16 .16 .18 | `#6f6f76` | .85 / .1 | armoured capsule |
| `Glass` | .10 .25 .45 | `#5989b3` | .1 / .2 | windows; emits .15 .4 .7 |
| `Cells` | .08 .14 .40 | `#5069aa` | .25 / .5 | solar cells |
| `Screen` | .10 .60 .30 | `#59cb95` | .2 / 0 | computer; emits; **name used by code** (dark when unpowered) |
| `Case` | .30 .32 .36 | `#9599a2` | .5 / .4 | computer box |
| `Cell` | .95 .78 .10 | `#f9e559` | .5 / 0 | battery cells |
| `Pack` | .85 .42 .12 | `#edad61` | .8 / 0 | chute pack |
| `ChuteA` / `ChuteB` / `Line` | .95 .40 .10 / .95 .94 .90 / .90 .90 .85 | orange / off-white | .85–.9 / 0 | alternating gores, risers |
| `Rock` | .55 .53 .52 | `#c4c0bf` | .95 / 0 | rock (tinted per planet in code) |

Emission strength is 1.5 for every emissive Blender material.

### Code-built models (Three.js hex, **sRGB**; `flatShading: true`, default rough .6 / metal .15)
Cargo / base modules: hull `#dcdee6`, dark `#202227`, orange `#f27320`, metal `#6b7079`, foil `#d9a633`,
cells `#14245f`, lamp `#ff3b2f` (emissive 2), lab glass `#1d4a7a`, crates `#7b8a4a` / `#9aa25a`, docking ring `#4dff9a`.
Heat shield: `#3a2b22` (light variant `#8a6a48`), rough .95.
Landing pad: deck `#7c8088`, markings `#f2c230` (emissive `#332200`), blinking lamps `#ff3b2f`/`#441010`,
windsock `#ff6a1a`/white, side pads ring `#ff8a3d` (rock field) / `#56d6ff` (spire).

Note: the cargo numbers look like the Blender ones but are read as sRGB, so cargo orange/metal render darker than the
lander's. New **GLB** parts: use the Blender table. New **code** models: use this list.

## 3. Asset pipeline
- Two Python scripts: base parts and variants — `blender/build_assets.py`,
  `blender/build_variants.py` (imports the helpers of the first).
- Run: `blender --background --python <script>`. `npm run assets` runs **only** the base script.
- Output: one GLB per part in `src/assets/`; the **file name is the asset name**. All GLBs there are
  loaded automatically and inlined into the bundle (keep them small; today 3–32 KB each). Commit the GLBs.
- Helpers: `reset()` · `mat()` · `cyl(r, depth, loc, verts, m, r2)` (r2 = cone) · `box(size, loc, m)` ·
  `strut(a, b, r, m, verts)` · `finish(name)` (joins all meshes, forces flat shading, exports).
- Naming: `<part>` = standard, `<part>_<variant>` (`tank_small`, `engine_eco`, `legs_heavy`, `capsule_hab`).
  Chute packs: `chutepack[_variant]`; canopy: `parachute`.
- Loader sets `castShadow`/`receiveShadow`. The ship clones materials per part, so heat can tint them.

### Axes and origins
Blender Z-up becomes game Y-up: Blender `(x, y, z)` → game `(x, z, −y)`. Blender **−Y faces the default camera**
(put screens and hero detail there). Each part is modelled around its own origin; the game positions it.

| Part | Origin / anchor |
|---|---|
| lander | group origin = foot plane centre; turns about a pivot 3 m up |
| capsule | at y 4.5; heat ring bottom ≈ −0.85; top (port seat) differs per variant: `top` |
| frame | at y 2.9 |
| engine | mount top at local z 1.0; nozzle exit `nozzle` below (−0.6 … −1.15), radius `exitR` |
| tanks | centre at x = ±(`frameSide` 0.6 + radius), y 2.9 |
| solar wing | points +X, root at x = −1.25 (fold hinge); left one is the same model turned 180° |
| legs | feet on z = 0, attach at radius 1.05, z 2.3 |
| battery, computer | small boxes on the frame sides |
| chute pack | sits on the capsule top, origin at half height (`half`) |
| parachute | origin = riser confluence; canopy rim 7 m, apex 9.5 m, radius 6 m, 12 gores |
| cargo (code) | origin at half its height `h`; rides where the capsule was |

### Poly budget (triangles, measured)
| Kind | Today |
|---|---|
| small part (battery, computer, chute pack) | 56 – 400 |
| main part (capsule, tank, engine, legs, frame) | 130 – 350 (cluster engine 500) |
| solar wing | 80 – 250 · rock: 20 · parachute: 144 |
| whole standard lander | ≈ 1,900 |

Keep a new part under ~500. Cylinder sides: 4–6 thin struts, 8 bodies, 10–14 nozzles.

### How a part attaches
Variants are data: the part-variant table (`PART_VARIANTS`) holds `model`, mass, performance and attachment figures
(`top`, `nozzle`, `exitR`, `r`, `half`, `foot`); `layout()` derives positions, flame height/width, shield size and
chute height from it, so a bigger part moves what hangs on it. The slot list (`BUILD_SLOTS`) holds German `name` and
`desc` (`'90 kN · Isp 300 s · −250 kg'`). The builder shows unbuilt parts as cyan wireframe ghosts (`#6fe3ff`).

## 4. Planets, sky, light

| Planet | sky | fog | ground | ground2 | sun | stars |
|---|---|---|---|---|---|---|
| Luna | `#05060c` | `#05060c` | `#9b9a96` | `#6c6b68` | `#ffffff` | full |
| Mars | `#d4a27c` | `#c89670` | `#b4552f` | `#7d3a22` | `#ffe2c4` | – |
| Terra | `#8ec5ff` | `#a9d2ff` | `#5f9a4c` | `#7a6145` | `#ffffff` | – |
| Brontes | `#3b2f5c` | `#463868` | `#2f6e6a` | `#1f4442` | `#d8c8ff` | faint (.45) |

The same six values exist in the approach list and the orbit list: keep both equal. Menu orbs and dust puffs are
derived from `ground`/`ground2`.

| Terrain style | Features (craters everywhere, scaled) |
|---|---|
| 0 Luna | dark maria, bright highlands, rilles/grabens, one fresh rayed crater |
| 1 Mars | basalt plains vs dust, wide canyon, shield volcano with caldera |
| 2 Terra | meadows, forests, dry uplands, rock and snow peaks, rivers in valleys; faint craters (.15) |
| 3 Brontes | teal plains, basalt fields, ochre sulphur `(.78,.64,.2)`, deep rift, volcano; craters .35 |

- Ground is a cube-sphere with level of detail; relief exists twice (**JavaScript for flight, GLSL for drawing**) and
  must stay numerically identical. Features stay outside the landing zone. At most 4 long "arcs" per planet.
- Sites around the pad: plain, crater, mesa, canyon.
- Sky dome on planets with air: horizon = `fog`, zenith = `sky` × 0.6, fading to space `#05060c` with altitude, plus
  a thin bright limb from orbit. Linear fog per planet; none to speak of in vacuum.
- Hemisphere light: sky mixed 60 % to white / `ground2`, intensity 0.35 on spheres. Sun intensity 2.4; shadow map
  2048 (1024 on touch); shadow box follows the lander. In orbit the sun is fixed to the planet and goes out at night.
- Speed dust: 700 points around the camera near the ground.

## 5. Effects

| Effect | Recipe |
|---|---|
| engine plume | two open cones, additive, no depth write: outer `#ff7a1a` .55 (r .7, h 5), inner `#fff1b0` .9 (r .42, h 3); point light `#ff8a30`; flickers ±10 %, scales with throttle and nozzle width |
| RCS puffs | soft-dot points `#eaf4ff`, ≈ 0.2–0.3 s life |
| heat glow | part emissive lerps dark red → orange → yellow-white from 140 °C to its limit; embers `#ff8a20` |
| re-entry plasma | shader sheath on the leading side + long streaked trail, additive; colour `(.9,.22,.04)` → `(1,.55,.16)` → `(1,.86,.7)`; light `#ff7a30`; driven by heat flux, eased |
| parachute | canopy scales with opening, leans with airflow and steering, collapses and fades on landing; torn/cut drifts off |
| hard landing | legs squash (scale 1.15/.8), lander sinks .45 m, dust ring in lightened ground colour |
| crash | physics boxes per part (wreck: only legs, solar, chute break off), additive fireball `#ff7a20`, flash, smoke `#2a2624` icosahedra |
| guidance | cyan ring below lander; amber impact cross + beam (green on pad); translucent light column over pads |

Effects react to flight state, never change it. Random numbers are fine here (not in the flight model). Reuse
geometries/materials for anything spawned often, and remove it when done.

## 6. Camera
Perspective, FOV 55°. Chase view: distance 28 m (wheel 12–90), eye slightly above, drag orbits, double tap resets
height; on narrow screens 1.25× farther and the picture is shifted above the controls. "Ziel" view looks down at
lander and predicted point. Briefing: camera circles base then lander. Builder: flies to the selected part, turntable
ring `#6fe3ff`. Shake with air pressure and impacts. When the lander gets tiny, a screen marker replaces it.

## 7. Checklists

**New part variant**
1. Model it in the variants script with `reset()` … `finish('<part>_<variant>')`, same origin and anchor as the
   standard part (table above); reuse the material lambdas.
2. Run the script, check the printed face count and that only your GLB changed.
3. Add the entry to the part-variant table (`model`, mass, anchors) and to the slot options (German name, desc).
4. Career: add its price and, if locked, a research node.
5. Set its heat values; check flame, heat shield, chute and solar fold in the game; check debris on a crash.
6. Look at it in the builder (ghost, pulse, camera framing) and on the phone. The default build must fly unchanged
   (golden replays).

**New slot (new kind of part)** additionally: component list entry (position, mass, heat), build slot, the builder's
slot↔part maps and 24×24 stroke icon, the ghost list, the HUD parts list.

**New planet look**
1. Six colours in both planet lists. Keep fog close to the horizon colour and `ground2` darker than `ground`.
2. Terrain layout: `style`, `mount`, `craterK`, up to 4 arcs, optional volcano / hero crater.
3. A new style number needs a colour branch in the ground shader and a detail strength entry (`uDetailK`).
4. Any relief change goes into JS **and** GLSL. Stars for a non-airless planet are special-cased by id in the world code.
5. Check from orbit, at 1 km and on the pad; check HUD legibility over the new sky.

**New effect**
1. Own factory like the others (`create…(scene)` with `update`/`clear`); clear it on restart and menu.
2. Additive + `depthWrite:false` for glow; faceted `flatShading` for solid debris.
3. Drive from flight state; ease intensity; hide when zero. Check frame rate on a phone.

## Do / don't
| Do | Don't |
|---|---|
| build from cylinders, cones, boxes, struts | sculpted or smooth-shaded models, bevel detail |
| reuse the named materials | add near-duplicate colours |
| exaggerate readable shapes (bands, lamps) | details under ~5 cm: invisible at 28 m |
| keep origin and anchors of the standard part | move parts by hand in code to fix a wrong origin |
| one orange accent per part | large areas of pure saturated colour on hulls |
| green / cyan / amber for their meanings | use guidance colours as decoration |
