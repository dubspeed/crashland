# src/styles: the CSS

Plain CSS in twelve parts. `index.css` imports them; that order is the cascade.

## Never

- Reorder the parts or the imports in `index.css`: later rules override earlier ones.
- Move a rule to another part without checking what overrides it before and after.
- Rename a class or id without `grep -rn "<name>" src index.html`. Some classes are built in code (`w-warn`, `w-bad`).
- Add an `!important` to win against another rule, if a rule in the right part does it.
- Hard-code a colour that exists as a token.

## Files

- `index.css`: list of the parts with their topics. Read it first.
- `01-base.css`: tokens on `:root`, `[hidden]`, HUD panels. `02-phone.css`: phone and low screens.
- `03-flight.css`, `10-flight-declutter.css`: flight screen. `08-controls.css`: buttons, switches.
- `04-menu.css`, `07-power.css`: start menu, tool buttons. `05-builder.css`, `11-builder-designs.css`: builder.
- `06-result.css`: result window. `09-missions.css`: briefing, career, rescue.
- `12-polish-research.css`: late fixes and the research tree. Overrides most others; check it if a rule has no effect.

## Change how an element looks

1. `grep -n "<class or id>" src/styles/*.css`: read all matches, in file order. The last match often wins.
2. Change the rule that wins, not an earlier one.
3. Check every `@media` block that has the selector (`grep -n "@media" src/styles/*.css`). Besides 520 and 560 px
   there are widths of 400, 420, 559 and 720 px (and `min-width` 521 and 721 px) and `max-height: 500px`.

## Add a style

1. Put it in the part of its topic, next to related rules. Use the tokens from `01-base.css`.
2. A part near 300 lines: split it into two parts and update `index.css` (list and imports). Hard limit 500.

## Verify

No test covers the CSS.

- `npm run check:files` (1 s), `npm run build` (seconds)
- `npm run dev`: look at desktop, phone upright (about 390 x 844) and phone sideways (about 844 x 390).

More: `docs/guides/ui-style.md` (colours, sizes, rules), `docs/architecture/ui.md` (coupling to HTML and code).
