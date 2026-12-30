# For AI agents

## Looking up a property
    node lookup.js "675 Belleville St, Victoria"

Prints JSON. [llms.txt](llms.txt) describes the output and the rules for reporting it. The one that matters most:
`no_data` means unknown, never safe.

## Changing the code
- The page and the script share their rules: `addr.js` (address matching), `hazards.js` (earthquake, water, wildfire and slopes),
  `area.js` (neighbourhood), `transit.js` (transit score, result and layer) and `lots.js` (property). Change a rule there, not in `index.html` or `lookup.js`.
- `city.js` holds what differs between cities (folders, map box, place names). Load data with `City.load()`, never `fetch`, and test every city.
- `area.js` and `lots.js` return HTML, which `lookup.js` turns into JSON. It expects lists from `list()` and
  caveats from `note()`. After changing a result, run the script and read the output.
- A new result line needs an entry in each city's sources (`SOURCES`, `VAN`, `BUR`, `RMD`, `NVAN`) in `lookup.js`. A new kind of thing the data does not cover, or
  now covers, goes in that city's `NOT_CHECKED` list there and in `llms.txt`.
- Read [ui/DESIGN.md](ui/DESIGN.md) before changing the page.
- Visits are counted with GoatCounter, which records the page path, `?query` and title. Never put an address in any of them;
  shared places go after the `#`, which it does not record.
- This repository is public. Do not use anyone's shortlist or home address in examples or tests.
