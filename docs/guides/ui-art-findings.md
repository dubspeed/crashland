# UI and art findings

From code reading and Playwright screenshots (1280×800; 390×844 touch; headless Chromium, desktop-rendered).
Landscape phone, tablet and a real device were not checked. S ≤ half a day, M more.
Read when: you plan UI or art clean-up tasks.
Related: [ui-style.md](ui-style.md), [art-style.md](art-style.md), `../architecture/known-issues.md`.

## Seen in screenshots
- [S] Phone lever: the limit figure overlaps "SCHUB" when the limit is low (e.g. 6 %).
- [S] Phone flight: the burn label under the left strip collides with the touchdown bar ("BUR…" cut off).
- [S] Phone flight: the off-screen impact marker sits on top of the flight switches.
- [S] Desktop flight panel: "Landeplatz … · Kreuz … daneben" wraps to 3 lines; "19.794 m" breaks before the unit.
- [S] Phone result: keyboard chips R / M show on touch (hide rule covers `.tog`/`.lever`/flyover only).
- [S] Menu: "×1,1" drops to its own line in "Schwierigkeit"; in Anflug the button is a lone half-width tile.
- [M] Menu: the parked lander and pad show through the cards; locked base cards (opacity .55–.6) are hard to read.
- [S] Mars/Brontes approach: the pad light columns dominate the frame (very bright on Mars); tune opacity.

## Code inconsistencies
- [S] `.orbitline b` uses undefined `--text`; `--sci` declared in a second `:root`.
- [S] GLB colours are linear, code-built cargo colours sRGB: orange/metal differ between lander and cargo.
- [S] Grade names differ: "Crash" (grades), "Bruchlandung" (result/help), "Bruch" (touchdown bar).
- [S] Distance units differ: `fmtAlt` switches to km at 10 km, the readout at 1 km; alerts write "KM" in capitals.
- [S] Emoji used as icons in menu settings and chips, stroke SVG icons elsewhere; emoji differ per platform.
- [S] `npm run assets` builds only the base parts, not the variants.
- [S] Code comment calls terrain flat shaded; the sphere terrain computes smooth normals.
- [M] Flat-ground terrain path looks unused (every planet has a sphere surface; verify before removing).

## Dead or overridden styles
- [S] No user found for `.aset-sum`, `.bb-sub`, `.mlocked`, `.mname`, `.r-parts`, `.neg`, `.mult` (class in scripts),
  `.w-warn`/`.w-bad` are built dynamically (keep).
- [S] `#top`/`#planet-tag`, `#v-burntime`, `.td-top`/`.td-sub`/`.td-ticks em` are always hidden but still updated by code.
- [S] `.rcs .lbl` has no element; the first `.rcs` rule is superseded by the later round-pad rule.
- [M] Merge layered "design review" overrides per component; drop most `!important` when splitting the stylesheet.
- [M] Introduce tokens for the duplicated colours, type sizes and radii (see ui-style backlog).

## Accessibility
- [S] Reduced motion misses `markbob`, `.tog.warn`/`.pending` pulse, `bo-in`, `say`.
- [S] Small targets: `.bb-more`, `.ch.reroll`, `.dz-del` (30px), `.help-close` (36px); home button 36×40.
- [S] 8–9px text on phones (builder slot names, plan chip label).
- [M] `--mute` and `--bad` on glass fall below 4.5:1 over bright sky/ground; raise glass opacity there or add shadow.
- [S] Escape closes help and builder; with a score/money dialog open it triggers the menu behind instead of closing it (from code, not tried).
