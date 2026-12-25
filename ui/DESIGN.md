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
4. **Bold means "look at this".** Only `warn` and `bad` values are bold. Good results and plain facts are regular weight, and missing data is faint.
5. **Status is never colour alone.** `row()` adds the icon: `ok` tick, `warn` triangle, `bad` filled circle, `none` dashed circle, blank for a plain fact.
6. **Three text sizes in the page:** 20px for the address, 14px for everything else, 12px for group labels, legends and notes. Weights 400 and 600.
7. **Spacing in steps of 4px**, using `--sp-2` to `--sp-5`. Separate with thin rules, not boxes, shadows or rounded cards.
8. **Answer first, detail on request.** A result is one line; its explanation goes in the row body. Aim for one line at 400px wide.
   In the body use `list()` for facts (name left, distance right, one quiet line below) and `note()` for caveats. No dense paragraphs.
9. **Every legend entry explains itself.** Pass a tip to `key()` to show it on hover, focus or tap.
   Pass a kind too, and build the layer with `parts()`, so a click on the entry hides or shows that part. All and None are added for you.
10. **Order shows in the colour.** Where categories have an order, such as how close a project is to being built, go from light to dark.
11. **Map controls stay beside the map:** the layer switch above it, legend and strength below it.
12. **One laptop screen.** At 1440 × 860 only the results column may scroll. Rows are 30px, or 44px on phones.

## Adding a map layer
Add a radio to the `.switch` in the matching `.layers` group, a legend entry, and result lines through `row()`. No new CSS should be needed.

## Check before publishing
Light and dark, 1440 × 860, 1000 × 860 and 390 wide: no sideways scroll, visible keyboard focus, no console errors.
