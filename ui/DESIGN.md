# Design rules for the house lookup

The interface uses [Carbon](https://carbondesignsystem.com), IBM's open source design system (Apache-2.0), with the
IBM Plex Sans typeface (OFL-1.1). It is plain HTML and CSS: there is no framework, and the site needs no build step to run.

| File | What it is | Edit it? |
|---|---|---|
| `ui/carbon.css` | Compiled from `@carbon/styles` 1.122.0, only the parts used here | No, rebuild it |
| `ui/app.css` | Page layout, result rows, layer switches, map furniture | Yes, following the rules below |
| `ui/build/` | `carbon.scss` and `package.json` to rebuild `carbon.css` | When adding a Carbon component |

Rebuild: `cd ui/build && npm install && npm run build`.

## Rules
1. **Look for a Carbon component first.** Add it to `carbon.scss` and use its `cds--` classes. Write custom CSS only when there is none.
2. **Colour comes from tokens**, `var(--cds-…)`, never hex codes. That is what makes light and dark both work.
   The exception is data on the map, whose colours match the legend.
3. **Blue means "you can act on this"** or "this is your house". Green, yellow and red are only for status.
4. **Status is never colour alone.** `row()` adds the icon: `ok` tick, `warn` triangle, `bad` filled circle, `none` dashed circle, blank for a plain fact.
5. **Three text sizes in the page:** 20px for the address, 14px for everything else, 12px for group labels, legends and notes. Weights 400 and 600.
6. **Spacing in steps of 4px**, using `--sp-2` to `--sp-5`. Separate with thin rules, not boxes, shadows or rounded cards.
7. **Answer first, detail on request.** A result is one line; its explanation goes in the row body. Aim for one line at 400px wide.
8. **Map controls stay beside the map:** the layer switch above it, legend and strength below it.
9. **One laptop screen.** At 1440 × 860 only the results column may scroll. Rows are 32px, or 44px on phones.

## Adding a map layer
Add a radio to the `.switch` in the matching `.layers` group, a legend entry, and result lines through `row()`. No new CSS should be needed.

## Check before publishing
Light and dark, 1440 × 860, 1000 × 860 and 390 wide: no sideways scroll, visible keyboard focus, no console errors.
