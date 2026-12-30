# Design rules for Is it soup?

The page wears the "Is it soup?" brand on top of [Carbon](https://carbondesignsystem.com), IBM's open source design system
(Apache-2.0). Carbon supplies the controls and behaviour, and the brand supplies the logo, colours and headline typeface.
It is plain HTML and CSS: there is no framework, and the site needs no build step to run.

| File | What it is | Edit it? |
|---|---|---|
| `ui/carbon.css` | Compiled from `@carbon/styles` 1.122.0, only the parts used here | No, rebuild it |
| `ui/brand.css` | Brand colours and headline typeface, set as Carbon tokens for light and dark | Yes, this is the only stylesheet with hex codes |
| `brand/` | Logo, favicon and app icon from the logo pack | No, replace them from the pack |
| `ui/app.css` | Page layout, result rows, layer switches, map furniture | Yes, following the rules below |
| `ui/build/` | `carbon.scss` and `package.json` to rebuild `carbon.css` | When adding a Carbon component |

Rebuild: `cd ui/build && npm install && npm run build`.

## Rules
1. **Look for a Carbon component first.** Add it to `carbon.scss` and use its `cds--` classes. Write custom CSS only when there is none.
2. **Colour comes from tokens**, `var(--cds-…)`, never hex codes. Their values live in `ui/brand.css`, which is what makes light and dark both work.
   The exception is data on the map, whose colours match the legend.
3. **Tomato means "you can act on this":** the Look up button and the underline on links. The selected layer is ink on light and noodle
   on dark. Green, yellow and red are only for status, so never use tomato for a result.
   The yellow house from the logo marks the house; a tapped spot is a plain dot.
4. **Bold means "look at this".** Only `warn` and `bad` values are bold. Good results and plain facts are regular weight, and missing data is faint.
5. **Status is never colour alone.** `row()` adds the icon: `ok` tick, `warn` triangle, `bad` filled circle, `none` dashed circle, blank for a plain fact.
6. **Three text sizes in the page:** 20px for the address, 14px for everything else, 12px for group labels, legends and notes. Weights 400 and 600.
   Bagel Fat One is only for the address and the empty-state headline. Everything else, including group labels, is IBM Plex Sans.
7. **Spacing in steps of 4px**, using `--sp-2` to `--sp-5`. Separate with thin rules, not boxes, shadows or cards. Controls have rounded corners (`--round`), content does not.
8. **Answer first, detail on request.** A result is one line; its explanation goes in the row body. Aim for one line at 400px wide.
   In the body use `list()` for facts (name left, distance right, one quiet line below) and `note()` for caveats. No dense paragraphs.
9. **Every legend entry explains itself.** Pass a tip to `key()` to show it on hover, focus or tap.
   Pass a kind too, and build the layer with `parts()`, so a click on the entry hides or shows that part. All and None are added for you.
   By touch, the first tap explains and the second one hides or shows, so nobody hides part of the map by asking what it means.
10. **Order shows in the colour.** Where categories have an order, such as how close a project is to being built, go from light to dark.
   When only part of the order matters to a buyer, change hue there: on Density, houses to townhouses are quiet sands and apartments are pink and violet.
   Draw areas solid enough at the default strength that the map matches its legend.
   Transit is violet from light to dark, because green to red here means safe to dangerous and little transit is not a danger.
   SkyTrain lines keep the colours people know from the system map.
   Soil and shaking run teal, yellow, orange, dark red, so good and bad ground stay apart with red-green colour blindness. Check new map colours
   with a colour blindness simulator, at the default strength. The published maps keep their own colours and legend.
11. **Map controls stay beside the map:** the layer switch above it, legend and strength below it.
12. **One laptop screen.** At 1440 × 860 only the results column may scroll. Rows are 30px, or 44px on phones.
13. **One phone screen, and the page never scrolls.** From the top: search, one sideways strip of layers, the map, its legend and strength,
   then the results in a sheet. The sheet has three stops: closed (address and a count of what needs attention), half (shared with the map)
   and full. "Show on map" closes it. A new control must not take height from the map.
   The button opens it to half, or to full when text is so large or the screen so short that half would show no results.
   By touch, a tap within 20px of a dot opens that dot.
14. **Show things when they become useful.** Nothing about past searches appears until there are some, and then only on tapping the address box.
15. **One button per question.** When two maps answer the same question, they share a layer button and a small switch at the start of the legend picks
   between them, as with Vancouver's soil maps, How soft and Made of. Name each by the question it answers, in everyday words, say what it is in one line, and hide the switch where only one applies.
   If most people need only one, drop the switch, as in Victoria: the 2016 city soil map opens from "Show on map" when it is the one that raised the result.

16. **A place can be shared.** The Share button beside the address makes a link that opens the same address or pin on the same layer.
   It sends only the link, which already names the place.
   The address bar never fills in by itself, so sending someone the plain site address does not reveal the house being looked at.
17. **The cover page is a poster, and shows once.** On a first visit it fills the screen; About at the end of the results opens it again. Escape closes it.
   Noodle sky, tomato soup, ink letters. `cover.js` draws the scene on a canvas: "Is it" stands still, "soup?" and the house fall in and float, and all of them can be
   grabbed and thrown. It is decoration, so everything that must be read or pressed is HTML in `#cover-words`, whose top edge sets the soup's level.
   The city buttons are the way in: one tap picks the city and leaves through the rising soup. A shared place already has a city, so it gets one button instead.
   Keep the words this short, and the disclaimer at 12px but always visible. If coverage changes, change the places the buttons name.
   With reduced motion on, the scene is a still picture and the page closes at once. Keep it to one phone screen (375 × 550).
   It is the only place with type larger than 20px.

## Voice
Soup jokes belong in the cover page and the welcome panel only. Results stay plain, because people make big decisions with them. The logo appears once on screen: in the header, or on the cover page that hides it.
The maker's name and links are one quiet line at the end of the results and of the cover page, with no picture or card.

## Adding a map layer
Add a radio to the `.switch` in the matching `.layers` group, a legend entry, and result lines through `row()`. No new CSS should be needed.

## Check before publishing
Light and dark, 1440 × 860, 1000 × 860, 390 × 670 and 375 × 550 (a phone with its browser bars showing), and 740 × 360 on its side: no sideways scroll, visible keyboard focus, no console errors.
Also 390 × 670 with text at 200%: results can be opened without dragging. Screen readers hear only the place and the count (`#heard`).

## Cities
The city's name sits in the map's top right corner as a quiet label, and tapping it opens the browser's own list. People rarely change city, so it stays
12px, never highlighted, and out of the header. The list fills itself from `city.js`; the cover page's buttons are separate.
People pick a region, not a municipality. Vancouver, Burnaby, Richmond and North Vancouver (City and District) are one choice and one map, and an address in any is found without choosing between them.
A new neighbour joins them by naming that region in `city.js`; then update the region's `full` name and `fit` there, the small line on its cover button,
and the shared legends (`LEGENDS.van`, and `VAN` in `area.js`), which must be true of every city on the map. Results still follow the one municipality a place is in.
Mark anything true of one city only with `data-city="vic"`, `"van"`, `"bur"`, `"rmd"` or `"nvan"`, or of several with `data-city="van bur rmd nvan"`; `dress()` hides what fits no city on the map.
Leave a layer or result out of a city where it does not apply, rather than showing it as missing.
