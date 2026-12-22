# Crashland UI style guide

For adding HUD elements, menus and dialogs that look like the rest of the game. Refer to things by name; file
locations change.
Read when: you add or change HUD elements, menus or dialogs.
Related: [art-style.md](art-style.md), `../architecture/ui.md`, `src/styles/AGENTS.md`.
Look first: ![menu](img/menu-desktop.png) ![HUD desktop](img/hud-desktop.png)
![HUD phone](img/hud-phone.png) ![builder](img/builder-desktop.png) ![result](img/result-phone.png)

The theme comment in the stylesheet: *"Cockpit glass over a 3D scene: one deliberate dark-glass look on every planet."*

## 1. Principles (as practised)

1. **The 3D scene is the screen.** UI is dark glass at the edges; the middle stays free. On phones the HUD drops its
   panels altogether (bare gauges at the edges, text with a dark `text-shadow`).
2. **Quiet until it matters.** Secondary data is hidden until relevant: the parts panel only with a problem
   (`#parts.issue`), power in/out rates only below 50 % or when empty within 60 s (`.power.calm`), the landing window
   only below 1000 m, the touchdown bar only below 80 m. Developer figures only in debug (`body.dbg`).
3. **One key line, details folded.** The builder shows one line (cost, Δv ✓ / knapp / ✗) plus `Details ▾`; the result
   shows stars, points, three tiles, one `Details ›` button that opens the breakdown.
4. **One message at a time.** `#alert` is a single line picked by priority; warnings outrank hints. Hints can be
   switched off, warnings cannot.
5. **Words over sentences, icons only where the thumb knows them.** Flight switches are icon-only (name in
   `title`/`aria-label`, explained in help). Briefing rows have text labels, on phones instead of emoji. Cargo limits
   are chips in words (`max 12 g`, `≤ 12 m/s`).
6. **Teach once.** The builder tap hint disappears after the first pick. No "tap again to remove" text.
7. **Destructive = two steps or tucked away.** Home button needs two taps (`.home-btn.armed`); clear/reset live in the
   `⋯` menu; save reset is behind `zurücksetzen …`.

## 2. Tokens

### Colours (custom properties on `:root`)
| Token | Value | Role |
|---|---|---|
| `--glass` | `rgba(9,13,22,.66)` | surface of panels, cards, buttons |
| `--glass-edge` | `rgba(160,200,255,.16)` | every neutral 1px border and divider |
| `--ink` | `#e9eef6` | primary text |
| `--mute` | `#93a1b5` | labels, units, secondary text |
| `--amber` | `#ffb547` | selection in menus, primary action, throttle, fuel, predicted impact, "caution+" |
| `--cyan` | `#8fe3ff` | active toggle/flight selection, builder, information, navigation, battery, focus ring |
| `--ok` | `#5fe0a0` | good, done, gain, money |
| `--warn` | `#ffd04d` | warning |
| `--bad` | `#ff5d52` | danger, failure, loss |
| `--sci` | `#b9a2ff` | research points only |

Raw values in regular use (reuse exactly, or better add a token):
- Body text on sheets `#c7d1df`. Page background `#05060c`.
- Text on an amber fill `#1a1206`; text on a cyan fill `#04121a`.
- Surface tints on glass: `rgba(255,255,255,.04)` card/button, `.06` input/note, `.08` gauge track.
- Selected tint: `rgba(143,227,255,.12)` (cyan), `rgba(255,181,71,.1)` (amber). Dropdown/sticky header: `rgba(9,13,22,.96)`.
- Canvas/3D-only hues: pad yellow `#f2c230`, prograde/retrograde `#e8ff4a`, base marker `#ff5cf0`, normal/antinormal
  `#c58bff`, radial `#5fd8ff`, explosion grade `#8e1d16`.

### Type
`--display` = Chakra Petch 500/700 (titles, big numbers, button names). `--mono` = IBM Plex Mono 400/600 (everything
else; body is `14px/1.4`). Numbers that change use `font-variant-numeric: tabular-nums`.

| Size | Use |
|---|---|
| `clamp(36px,7vw,64px)` | menu `h1` (uppercase, `.08em`); `34px` / `26px` phone in `.sheet.small` |
| 30–52px display | huge values (`.huge`, altitude readout, score) |
| 18–24px display | `.big` values, sheet titles, planet names |
| 13–15px | buttons, card titles |
| 11–12px | body of HUD and cards, `small` |
| 9.5–10.5px | labels: 600 weight, uppercase, `letter-spacing .1–.14em`, `--mute` |

Do not add text below 9.5px (existing 8–9px cases are cleanup items).

### Shape, spacing, layers
- Radius: `4px` bars/kbd · `6–7px` small tags, inputs · `8px` buttons and toggles · `10px` panels, tiles, cards in
  cards · `12px` cards, pop-ups · `14px` sheets and builder panels · `999px` pills/chips · `50%` round buttons.
- Gap: `4–6px` inside a component, `8–10px` between components. Screen margin `10px` + safe area (builder `8px`).
  Panel padding `10px 12px` (phone `7px 9px`); sheet `22px` (phone `16px`).
- `backdrop-filter: blur(6px)` panels, `8px` sheets and builder, `10px` help.
- z-index: map markers 1 · fuel line, help tabs 2 · SAS toast 3 · touchdown bar, plan chips 4 · builder, flyover,
  result pill 5 · map switch 6 · SAS picker 7 · detail dialogs and dropdown 20 · home button 30 · debug 50.

## 3. Layout

| Query | Meaning |
|---|---|
| `(max-width: 520px), (max-height: 520px)` | **the phone HUD** (no panels, edge gauges) |
| `(max-width: 520px)` | phone portrait; `(max-height: 520px)` phone landscape |
| `(max-width: 560px)` | builder/briefing compact |
| `(min-width: 521px) and (min-height: 521px)` | desktop/tablet HUD |
| `(pointer: coarse)` / `(hover: hover) and (pointer: fine)` | touch text / keyboard hints (`.touch-hint`, `.key-hint`) |

Other widths and heights in use: 400, 420, 559, 720 px, `min-width: 721px` and `max-height: 500px`. Before you
change an element, check every `@media` block with its selector (`grep -n "@media" src/styles/*.css`).
Do not invent new breakpoints.

**Desktop flight:** flight data + crew top left (`#leftcol`, 245px) · altitude readout top centre · burn gauge top
right · toggles + navball bottom left · throttle lever bottom right · home icon top centre.
**Phone:** fuel = 5px line at the very top · landing window + power = small card top left · compass under it · crew
faces top right · burn = 8px strip on the left edge · toggles 3×48px grid and navball bottom left · lever bottom right.

Safe areas: every edge offset adds `env(safe-area-inset-*, 0px)`.
Touch: `#controls` uses `touch-action: none`; the document disables selection and callouts (inputs excepted).

## 4. Components

**Panel** `.panel` + `h2` label: a standing HUD block.
```html
<section id="burn" class="panel" aria-label="Suicide-Burn-Anzeige"><h2>Burn</h2>…</section>
```
**Overlay + sheet** `.overlay > .sheet.small`: modal screens and dialogs. Title row `.help-top` with `.help-close`;
close on ×, and on backdrop tap.
```html
<div id="money-detail" class="overlay" hidden>
  <div class="sheet small money-sheet" role="dialog" aria-modal="true" aria-labelledby="money-title">
    <div class="help-top"><h2 id="money-title">Abrechnung</h2><button id="money-close" class="help-close" aria-label="Schließen">×</button></div>
    <table class="money-table"><tbody id="money-rows"></tbody></table>
  </div>
</div>
```
**Buttons** (pick one, do not make a new one)
| Class | Use |
|---|---|
| `.sheet .row button` / `.primary` | dialog actions; primary = amber fill, one per dialog |
| `.bd-btn` / `.primary` | builder header; primary = cyan fill; `.missing` = amber "n fehlen" |
| `.tool-btn` | menu action with a `small` subtitle |
| `.tog[data-icon]` | flight switch 46px (48px phone); states `.on .ready .warn .pending`, `.badge`, `kbd` |
| `.mbtn` / `.mbtn.sup` | mission choice (amber / cyan supply contract) |
| `.link`, `.r-close` | underlined text action |
| `.help-btn`, `.help-close` | round 44px / 36px |

**Segmented choice**: `.seg` (big, menu mode), `.ring-seg > .ringsel` (compact), `.opt-select` (setting with subtitles),
`.help-tabs` (tabs). Selected class is `.on`; also set `aria-checked`/`aria-selected`.
```html
<div class="seg" role="radiogroup" aria-label="Start">
  <button role="radio" data-orbit="0">Anflug<small>1–2 km hoch</small></button>
</div>
```
**Chip** `.ch` (+ `.ok .bad .cost .sci`) in a `.chips-row`: one fact each. `.chip` is the older outlined variant.
```html
<span class="chips-row"><span class="ch " title="Masse"><i>⚖</i>150 kg</span><span class="ch ok">Prämie +14k</span></span>
```
**Card**: `.planet` (menu; `.orb`, `.pname`, `p`, chips; `.locked`), `.rs-node` (research; `.done .open .locked`),
`.bo` (builder option; `.on .locked .bo-lock`; badges `.bo-b em.b-up/.b-down/.b-bad`).
**Result tile** `.r-tile` = `span` label, `b` value with `u` unit, `small` grade coloured.
```html
<div class="r-tile"><span>Drift</span><b>3,5<u>m/s</u></b><small class="amber">Fahrwerk</small></div>
```
**Gauges**: `.bar > i` (level) · `.g` = `.g-l` + `.g-bar` (`i` fill, `b` reference tick, `.up/.down`) + `.g-v` ·
`.lw` (tier gradient + white marker) · `#td` (touchdown scale) · `.pw-bar` (animated stripes = charging/draining).
```html
<div class="bar fuel"><i id="b-fuel"></i></div>
```
**Messages**: `#alert` (+`.pulse`) single warning/hint line · `#crew-say` speech: `<b>Kira:</b> Zündung!` (3 s,
`.fresh` slide) · `#sas-toast` pending mode · `#track-chip` pill instrument · `#flyover` briefing text with Start ·
`#result-open` pill "Ergebnis ansehen" · `.bd-warn em(.bad)` builder warnings · `.blabel` label pinned to a 3D object ·
`.bd-menu > .bd-mi` overflow menu (44px rows) · `.money-table` label/value rows.
**Folded line** `.bb-brief`: `.bb-k` (`i` label, `b` value) + `button.bb-more[aria-expanded]`.

## 5. State and colour semantics

| State | Look |
|---|---|
| ok / gain | `--ok` text |
| warn | `--warn` text or border |
| damage / cost / soft alarm | `--amber` (between warn and bad: tiers are Sanft ok, Hart warn, Fahrwerk amber, Crash bad) |
| danger | `--bad`; pulse only if the player must act now |
| selected in menus | amber border + text, or amber fill (`.seg`) |
| selected in flight/builder | cyan border + tint |
| available now | amber/cyan border + soft glow (`.tog.ready`) |
| disabled | `opacity .4–.5`, default cursor |
| locked | `opacity .55`, `🔒` + what unlocks it, or dashed border |

Never colour alone: add a word, mark or symbol (`knapp`, `✗`, `⚠`, `▲▼`).

## 6. Animation
Short and functional: `0.15s` hover, `0.25s` enter (`say`, `bo-in`), `0.3–0.35s` gauge width. Loops only for live
state: `pulse 0.5–0.6s steps(2)` (act now), `pw-run` (current flows), `tdglow`, `markbob`.
Every new animation gets a `@media (prefers-reduced-motion: reduce)` override.
Only write the DOM when a value changes (compare a `dataset` key); rewriting `innerHTML` per frame swallows clicks.

## 7. Numbers and units
- Always `toLocaleString('de-DE', …)`: `1.721 m`, `25,3 m/s`, `×1,1`. Space before unit (`220 kg`, `100 %`), none
  before `°` (`5°`). Never let a number wrap from its unit (U+00A0 or `white-space: nowrap`).
- Signs: typographic `−` and `+`. Money: helper `cr` (`14k Cr`; unit once in a heading). Time: `fmtTime` (`m:ss`).
- Altitude readout: `m` below 1000, then `km` with one decimal (`1,7 km`); one decimal below 100 m. `fmtAlt` (orbit
  data) switches at 10 km. Unknown `—`, not applicable `–`.
- Arrows: `↓ ↑` vertical speed, `→` horizontal, `↔` drift, `∠` tilt.

## 8. UI copy (German)
- Informal **du**, short, concrete. Crew speaks in character: `Kira: Abstieg beginnt. Alle angeschnallt?`
- Alerts and HUD headlines: UPPERCASE, cause first, action after `–` or `·`: `G-LAST ZU HOCH – SCHUB DROSSELN`,
  `BODEN UNEBEN – BESSER ZUM PAD`, `TREIBSTOFF LEER`. Units stay lowercase (`m/s`). Aim for ≤ 40 characters; phone
  shows about 2 lines.
- Buttons: one or two words, verb or noun: `Nochmal`, `Planet wählen`, `Szene ansehen`, `Start ▶`, `Zu teuer`,
  `3 fehlen`, `🔒 3 weitere`.
- Labels: one noun, uppercased by CSS not in the string: `Höhe`, `Treibstoff`, `Crew · G-Last`.
- Tooltips carry the full sentence: `Δv 812 von 700 m/s nötig`.
- Terms in use: Lander, Pad / Landeplatz, Schub, Schirm, Lageregler, Sinkrate, Drift, Neigung, Prämie.

## 9. Accessibility basics
- Text contrast on glass is fine over space, weaker over bright ground/sky (computed: `--mute` ≈ 3.4:1 over Terra sky,
  2.4:1 over white, ignoring blur). Important text uses `--ink`; text without a panel needs the dark `text-shadow`.
- Touch targets: new ones ≥ 44px (switches 46–48, `.bd-mi` 44, `.ringsel` 34–36 is the floor).
- `aria-label` on icon buttons, `aria-hidden` on decoration, `role="dialog"` on sheets, `aria-live` for messages.
- Keep the `:focus-visible` cyan outline. Every action needs touch and, on desktop, a key or click; shortcuts shown as
  `kbd`, hidden on `(pointer: coarse)`.

## 10. Checklists

**New HUD element**
1. Is it needed permanently? Otherwise show it only when relevant (principle 2). Could `#alert` say it instead?
2. Reuse a component from section 4; tokens only, no new colour.
3. Place it for desktop **and** both phone queries; add safe-area insets; check it against lever, navball, toggles,
   burn strip and touchdown bar.
4. Hide it where it would collide: `body.flyover`, `body.building`, open map.
5. Update only on change; numbers per section 7; German copy per section 8.
6. `pointer-events`: `#hud > *` receives events; set `none` on pure displays.
7. Screenshot at 1280×800, 390×844 touch and 844×390 touch. Add it to help ("Anzeigen") if not self-explaining.

**New screen / dialog**
1. `.overlay[hidden] > .sheet.small[role=dialog]`; title row with ×; `z-index: 20` if it sits above another overlay.
2. One `.primary` action; secondary as plain button, tertiary as `.r-close` link.
3. Fits `100vh - 32px` and scrolls inside; wraps at 390px.
4. Close: ×, backdrop, Escape (today: help and builder; in flight or after it, Escape goes to the menu; the detail
   dialogs have no Escape of their own). Focus the close button on open.
5. Give ids, prefix classes per feature (like `rs-`, `bd-`, `r-`).

## Cleanup backlog (duplicated or stray values)
- `#05060c`, `#c7d1df` (×5), `#1a1206`/`#1a1006`/`#1d1200` (same role) are raw; tokenise.
- Token values repeated as literals: `#ffb547`, `#5fe0a0`, `#8fe3ff` in CSS, markup SVG, canvas and Three.js code.
- `rgba(9,13,22,α)` with α .55 .7 .75 .82 .88 .96; `rgba(255,255,255,α)` with .03–.1; reduce to 3–4 tokens.
- 30 font sizes and 17 radii in use; collapse to the scales above.
- `rgba(98,224,140,.35)` (research done) differs from `--ok`; `#c58bff` vs crew stripe `#c58cff`.
- `.orbitline b` reads an undefined `--text`; `--sci` sits in a second `:root` block.
- Later rules override earlier ones for `#td`, `.rcs`, `.toggles`, `#burn`, `.bd-slots`, `#alert` (many
  `!important`): merge per component (the stylesheet parts are in `src/styles/`).
