# Is it soup?

**House lookup for Greater Victoria, Vancouver, Burnaby, Richmond and North Vancouver.** Is the ground under that house solid, or soup?

Live at [isitsoup.com](https://isitsoup.com/).

A static web page for Greater Victoria, Vancouver, Burnaby, Richmond and North Vancouver (City and District), BC. Type a street address to see mapped earthquake soil class,
landslide hazard, tsunami and flood zones, sea level rise, lot steepness, busy roads, nearby development, sirens,
transit in Greater Vancouver, lot size, zoning and recent permits. Vancouver also has liquefaction as its own map,
and leaves out tsunami zones, sea level, traffic counts and school catchments. Burnaby is the same.
Richmond is too, and its flood result covers dikes and ground height, because the whole city is flood plain.
North Vancouver is too, and adds wildfire areas, creek flood areas and steep slopes.

**This is a screening aid from public regional maps, not a site assessment.** Maps are traced or simplified
and can be wrong or out of date. Confirm anything that matters with an engineer, insurer or the municipality.
This project is not affiliated with or endorsed by any of the sources below.

## Run it
No build step. Serve this folder with any static host, or locally with `python3 -m http.server`.
(Opening index.html straight from disk will not load the data.)

## Links to a place
**Share** beside the address makes a link that opens that address, or a tapped spot's coordinates, on the map layer in view:

    https://isitsoup.com/#at=675+Belleville+St,+Victoria&layer=tsunami
    https://isitsoup.com/#at=48.419700,-123.370200

`layer` is optional: `monahan` or `city` (soil), `gm` (shaking), `liq` (liquefaction, not Victoria), `slope` (landslide), `tsunami`, `flood`, `wildfire` and `slopes` (North Vancouver only), `sea`, `traffic`, `transit` (not Victoria), `homes` (density),
`dev`, `amen`, `school`, `bike` or `svc` (sirens).

## For scripts and AI agents
`node lookup.js "675 Belleville St, Victoria"` prints the same results as JSON (Node 18 or newer, nothing to install).
[llms.txt](llms.txt) describes the output and how to report it; [AGENTS.md](AGENTS.md) is for agents changing the code.

## Cities
`city.js` lists the cities. Greater Victoria's files are in `data/`, `lots/` and `base/`, Vancouver's in `van/`, Burnaby's in `bur/`, Richmond's in `rmd/` and North Vancouver's in `nvan/` under the same names and formats,
and only the city showing is loaded. The page and the script pick the city from the address, coordinates or link.

## Look and feel
The "Is it soup?" logo and colours sit on IBM's open source [Carbon Design System](https://carbondesignsystem.com) (Apache-2.0).
Typefaces are Bagel Fat One and IBM Plex Sans (both OFL-1.1). Read [ui/DESIGN.md](ui/DESIGN.md) before changing the page.
Not affiliated with IBM.

## Left out on purpose
This is about the ground a house sits on and the area around it, not the house itself. Year built, assessed value and sales history are left to the real estate apps.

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

### Vancouver
| Layer | Source |
|---|---|
| Soil class, ground type, shaking, liquefaction, landslide | [Metro Vancouver Seismic Microzonation Mapping Project](https://metrovanmicromap.ca/), 2024. (c) Western University and the Institute for Catastrophic Loss Reduction (ICLR). **Not open data.** The maps may be reproduced for personal, non-commercial use with their notices kept; nobody has been asked for more than that. They are regional and not for judging a single site. Soil class (from Vs30) and shaking (0.2 s amplification, 475-year) are this project's interpolation between the published contours. Liquefaction levels group the published potential index at 5 and 15; landslide levels are the published 2,475-year ones |
| Flood plain, lots, addresses, zoning, permits, bikeways, parks, stations, community centres, libraries, fire halls | City of Vancouver [open data](https://opendata.vancouver.ca). Contains information licensed under the [Open Government Licence - Vancouver](https://opendata.vancouver.ca/pages/licence/). Permit text is reduced to categories, because the original can name people |
| Height limits, transit-oriented areas | Read from the City's zoning district schedules and [transit-oriented areas policy](https://guidelines.vancouver.ca/policy-rezoning-transit-oriented-areas.pdf). Areas are circles drawn around station points. The Broadway Plan area is drawn from its four border streets |
| Transit, all but Victoria | TransLink [schedule data](https://www.translink.ca/about-us/doing-business-with-translink/app-developer-resources/gtfs/gtfs-data), in effect from 4 January 2027, used under its [terms](https://www.translink.ca/about-us/doing-business-with-translink/app-developer-resources/terms-of-use), which require this notice wherever the data is shown: "Route and arrival data used in this product or service is provided by permission of TransLink. TransLink assumes no responsibility for the accuracy or currency of the Data used in this product or service." The score is this project's own: London's PTAL method with SkyTrain counted double. Broadway Subway stations are placed from the Province's [2019 locations](https://news.gov.bc.ca/releases/2019TRAN0162-001801), with rough lines between them |
| Development | City building permits only. Rezoning applications are not included |
| Density | Estimated from City strata records, Statistics Canada address counts and Overture building shapes |
| Steepness | Natural Resources Canada, High Resolution Digital Elevation Model Mosaic (Open Government Licence - Canada) |
| Schools, hospitals, police, ambulance | DataBC |
| Roads, streets, shops, beaches, trails | (c) OpenStreetMap contributors (ODbL) and Overture Maps |

### Burnaby
| Layer | Source |
|---|---|
| Soil class, ground type, shaking, liquefaction, landslide | As for Vancouver, on the same terms |
| Flood plain | Province of British Columbia, [Lower Mainland dikes and flood plain map](https://www.env.gov.bc.ca/wsd/public_safety/flood/maps/burnaby_4.pdf) for Burnaby, revised October 2009, traced to about 10 m. The low ground beside it is this project's estimate: under about 4 m above sea level in the federal elevation data. Creek flooding is not included |
| House numbers, zoning, community plan, bike routes, trails, parks, community centres, libraries, fire halls | City of Burnaby [open data](https://data.burnaby.ca). Contains information licensed under the [Open Government Licence - Burnaby](https://data.burnaby.ca/pages/open-government-licence) |
| Height limits | Read from the City's [Zoning Bylaw 2026](https://www.burnaby.ca/our-city/bylaws/zoning-bylaw). Planned heights come from the [Official Community Plan](https://www.burnaby.ca/our-city/official-community-plan) layer |
| Development | The City's [major projects list](https://www.burnaby.ca/sites/default/files/acquiadam/2024-08/Major-Development-Projects.pdf) of 24 November 2026 and its [permits issued reports](https://www.burnaby.ca/services-and-payments/permits-and-applications/building-permits-issued-and-tabulation-reports), December 2025 to December 2026. Names of applicants and contractors are left out |
| Lot boundaries | ParcelMap BC. Contains information licensed under the Open Government Licence - British Columbia |
| Addresses | Adapted from Statistics Canada, National Address Register, December 2026. This does not constitute an endorsement by Statistics Canada of this product. Placed on lots using the City's house number labels, then the BC Address Geocoder (Open Government Licence - British Columbia) |
| Density | Estimated from strata lots, Statistics Canada address counts and Overture building shapes |
| Steepness | Natural Resources Canada, High Resolution Digital Elevation Model Mosaic (Open Government Licence - Canada) |
| Schools, hospitals, police, ambulance | DataBC |
| Roads, streets, shops, beaches, trails | (c) OpenStreetMap contributors (ODbL) and Overture Maps |

### Richmond
| Layer | Source |
|---|---|
| Soil class, ground type, shaking, liquefaction, landslide | As for Vancouver, on the same terms |
| Zoning | Read by colour from the City's [zoning map](https://www.richmond.ca/city-hall/bylaws/zoning-bylaw-8500.htm) of 13 July 2026, with height limits from Zoning Bylaw 8500. It agrees with the City's June 2024 list of small-scale housing lots on 99.9% of them |
| Planned heights | The [Official Community Plan](https://www.richmond.ca/business-development/planning/ocp.htm), adopted 9 February 2026: its land use map, read by colour, and the typical heights in its text |
| Flood | Minimum floor levels from Schedule B of [Flood Plain Bylaw 8204](https://www.richmond.ca/__shared/assets/Bylaw_8204_0410201225280.pdf), a small map fitted to about 20 m. Dikes from DataBC flood protection works (Open Government Licence - British Columbia). Ground heights are this project's averages of the federal elevation data |
| Development, permits | The City's list of [applications in process](https://www.richmond.ca/__shared/assets/2025currentdevelopment75120.pdf), 1 December 2026, and its [weekly permit reports](https://www.richmond.ca/business-development/building-approvals/reports/weeklyreports.htm), 29 December 2024 to 19 December 2026. Names of applicants, contractors and planners are left out, and descriptions are reduced to sizes and uses |
| All City of Richmond documents above | **No open licence is stated, and the City has not been asked.** Its interactive map was not used, because its terms do not allow it |
| Lot boundaries | ParcelMap BC. Contains information licensed under the Open Government Licence - British Columbia |
| Addresses | Adapted from Statistics Canada, National Address Register, December 2026. This does not constitute an endorsement by Statistics Canada of this product. Placed on lots using the City's June 2024 address lists for small-scale housing, then the BC Address Geocoder (Open Government Licence - British Columbia) |
| Density | Estimated from strata lots, Statistics Canada address counts and Overture building shapes |
| Steepness | Natural Resources Canada, High Resolution Digital Elevation Model Mosaic (Open Government Licence - Canada) |
| Schools, hospitals, fire, police, ambulance | DataBC |
| Roads, streets, shops, parks, trails | (c) OpenStreetMap contributors (ODbL) and Overture Maps |

### North Vancouver, City and District
| Layer | Source |
|---|---|
| Soil class, ground type, shaking, liquefaction, landslide | As for Vancouver, on the same terms |
| Wildfire, creek, slope and streamside areas; addresses, zoning, community plan, bike routes, parks, building shapes (District) | District of North Vancouver [open data](https://geoweb.dnv.org/data/). Contains information licensed under the Open Government Licence - North Vancouver. The hazard areas are the District's development permit areas |
| Hazard lands, streamside areas, zoning, community plan, bike routes, parks (City) | City of North Vancouver public map service. **No open licence is stated, and the City has not been asked** |
| Wildfire (City) | Traced from Map 5 of the [Community Wildfire Protection Plan 2020](https://www.cnv.org/-/media/City-of-North-Vancouver/Documents/Fire/Community-Wildfire-Protection-Plan.pdf) by B.A. Blackwell & Associates for the City. Good to about 20 m; small patches are missing. **Not open data** |
| Height limits | Read from District [Zoning Bylaw 3210](https://docs.dnv.org/documents/bylaw-3210.pdf) and City [Zoning Bylaw 6700](https://www.cnv.org/-/media/city-of-north-vancouver/documents/bylaws/consolidated/6700-1c.pdf) |
| Development | Application pages of both municipalities, December 2026. Names of applicants and planners are left out. No building permits |
| Lot boundaries | ParcelMap BC. Contains information licensed under the Open Government Licence - British Columbia |
| Addresses | Adapted from Statistics Canada, National Address Register, December 2026. This does not constitute an endorsement by Statistics Canada of this product. Placed on lots using the District's address table and the BC Address Geocoder (Open Government Licence - British Columbia) |
| Density | Estimated from strata lots, Statistics Canada address counts and Overture building shapes |
| Steepness | Natural Resources Canada, High Resolution Digital Elevation Model Mosaic (Open Government Licence - Canada) |
| Schools, hospitals, fire, police, ambulance | DataBC |
| Roads, streets, shops, trails | (c) OpenStreetMap contributors (ODbL) and Overture Maps |

Data snapshot: December 2026. Lots, permits and addresses do not update on their own.

The traced hazard maps have no explicit reuse licence that was found. Remove them if an owner asks.
The sources' own terms apply to their data.
