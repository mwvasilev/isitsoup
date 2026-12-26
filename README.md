# Is it soup?

**Victoria house lookup.** Is the ground under that house solid, or soup?

Live at [mwvasilev.github.io/isitsoup](https://mwvasilev.github.io/isitsoup/).

A static web page for Greater Victoria, BC. Type a street address to see mapped earthquake soil class,
landslide hazard, tsunami and flood zones, sea level rise, lot steepness, busy roads, nearby development, sirens,
lot size, zoning and recent permits.

**This is a screening aid from public regional maps, not a site assessment.** Maps are traced or simplified
and can be wrong or out of date. Confirm anything that matters with an engineer, insurer or the municipality.
This project is not affiliated with or endorsed by any of the sources below.

## Run it
No build step. Serve this folder with any static host, or locally with `python3 -m http.server`.
(Opening index.html straight from disk will not load the data.)

## Links to a place
**Share** beside the address makes a link that opens that address, or a tapped spot's coordinates, on the map layer in view:

    https://mwvasilev.github.io/isitsoup/#at=675+Belleville+St,+Victoria&layer=tsunami
    https://mwvasilev.github.io/isitsoup/#at=48.419700,-123.370200

`layer` is optional: `monahan` or `city` (soil), `gm` (shaking), `slope` (landslide), `tsunami`, `flood`, `sea`, `traffic`, `homes` (density),
`dev`, `amen`, `school`, `bike` or `svc` (sirens).

## For scripts and AI agents
`node lookup.js "675 Belleville St, Victoria"` prints the same results as JSON (Node 18 or newer, nothing to install).
[llms.txt](llms.txt) describes the output and how to report it; [AGENTS.md](AGENTS.md) is for agents changing the code.

## Look and feel
The "Is it soup?" logo and colours sit on IBM's open source [Carbon Design System](https://carbondesignsystem.com) (Apache-2.0).
Typefaces are Bagel Fat One and IBM Plex Sans (both OFL-1.1). Read [ui/DESIGN.md](ui/DESIGN.md) before changing the page.
Not affiliated with IBM.

## Left out on purpose
Shelters, supportive housing, harm reduction services, and women's and transition housing are not shown. Please do not add them.

## Sources and credits
| Layer | Source |
|---|---|
| Soil class | P.A. Monahan, Soil Hazard Map of Greater Victoria (published via CAEE, 9CCEE) |
| Shaking, liquefaction, landslide | Monahan et al. 2000, GM2000-01 Relative Earthquake Hazard Map, BC Geological Survey |
| City soil class | City of Victoria, Citywide Seismic Vulnerability Assessment, Fig. 11b (VC Structural Dynamics, 2016). The report is City property |
| Tsunami zones | City of Victoria and District of Saanich open data; Oak Bay and Esquimalt from the [Capital Region tsunami map](https://tsunami.prepareyourself.ca) by the Capital Regional District (CRD) and the Province of British Columbia. All from the CRD Coastal Flood Inundation Mapping, 2020-21. **The Oak Bay and Esquimalt zones are not open data, and neither body has been asked for permission.** Their terms do not permit users to distribute the data, so do not reuse those zones in `data/zones.json` without asking them |
| Flood plain | District of Saanich open data |
| Sea level rise | This project's estimate. Ground heights: Natural Resources Canada, [High Resolution Digital Elevation Model Mosaic](https://open.canada.ca/data/dataset/0fe65119-e96e-4a57-8bfe-9d9245fba06b). Water levels: CRD Coastal Flood Inundation Mapping, Task 2 report (2021), 1-in-200-year tide and surge without waves. No CRD map shapes are copied |
| Steepness | Natural Resources Canada, High Resolution Digital Elevation Model Mosaic. Contains information licensed under the Open Government Licence – Canada |
| Lot boundaries | ParcelMap BC. Contains information licensed under the Open Government Licence - British Columbia |
| Zoning, permits | City of Victoria and District of Saanich open data |
| Oak Bay zoning and height limits | District of Oak Bay [Zoning Bylaw 3531](https://www.oakbay.ca/council-administration/bylaws-policies/oak-bay-municipal-bylaws/), consolidated to 14 December 2026, and its zoning map of 27 April 2026 |
| Esquimalt zoning and height limits | Township of Esquimalt [zoning map](https://www.esquimalt.ca/municipal-services/maps), small-scale housing overlay map (July 2024) and Zoning Bylaw 2050, consolidated to 24 June 2024 |
| Road classes, traffic counts, emergency routes | City of Victoria and District of Saanich open data; OpenStreetMap classes elsewhere. The City does not state count units; vehicles per day is this project's reading. Saanich counts are read off its 2023 weekday 24-hour volume map (PDF, no open licence stated) |
| Density | City of Victoria building type categories (2022), from a public map service outside the City's open data folder, so reuse terms are unconfirmed; elsewhere estimated from Statistics Canada address counts, ParcelMap BC and Overture building shapes. `data/house-blocks.json` is the house lots joined into blocks, for drawing them while zoomed out; rebuild it when `data/homes.json` or `lots/` changes |
| Amenities | OpenStreetMap contributors (ODbL) and Overture Maps places; schools from DataBC |
| School catchments | [Greater Victoria School District](https://www.sd61.bc.ca/schools/school-catchment-boundaries) maps, in effect since September 2020, English program only. Sooke and Saanich districts are not included |
| Bike routes | City of Victoria open data; OpenStreetMap contributors via Overture Maps; outside Victoria, Capital Regional District (CRD) Bike Map. **The CRD data is not open data, and CRD has not been asked for permission.** Its [terms](https://www.crd.ca/government-administration/data-documents/maps-geospatial-data) do not permit users to distribute it, so do not reuse `data/bike.json` without asking CRD |
| Development | Application pages, building permits and data from the City of Victoria, Saanich, Esquimalt, Oak Bay, Colwood, View Royal and Langford; building heights from Overture Maps and City data, with gaps |
| Growth areas, height limits | City of Victoria Zoning Bylaw 2018 and zoning map; District of Saanich growth and transit-oriented areas |
| Hospitals, fire, police, ambulance | DataBC (First Responders, Hospitals in BC) and municipal data |
| Streets | (c) OpenStreetMap contributors (ODbL), via Overture Maps |
| Addresses | Adapted from Statistics Canada, National Address Register, December 2026. This does not constitute an endorsement by Statistics Canada of this product. Placed on lots using City of Victoria, District of Saanich and Township of Esquimalt address points and the house numbers on Oak Bay's zoning map. Contains information licenced under the Open Government Licence – District of Saanich. Addresses without a match are marked as not confirmed |

Data snapshot: December 2026. Lots, permits and addresses do not update on their own.

The traced hazard maps have no explicit reuse licence that was found. Remove them if an owner asks.
The sources' own terms apply to their data.
