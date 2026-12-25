# Victoria house lookup

A static web page for Greater Victoria, BC. Type a street address to see mapped earthquake soil class,
slope hazard, tsunami and flood zones, lot size, zoning and recent permits.

**This is a screening aid from public regional maps, not a site assessment.** Maps are traced or simplified
and can be wrong or out of date. Confirm anything that matters with an engineer, insurer or the municipality.
This project is not affiliated with or endorsed by any of the sources below.

## Run it
No build step. Serve this folder with any static host, or locally with `python3 -m http.server`.
(Opening index.html straight from disk will not load the data.)

## Sources and credits
| Layer | Source |
|---|---|
| Soil class | P.A. Monahan, Soil Hazard Map of Greater Victoria (published via CAEE, 9CCEE) |
| Shaking, liquefaction, slope | Monahan et al. 2000, GM2000-01 Relative Earthquake Hazard Map, BC Geological Survey |
| City soil class | City of Victoria, Citywide Seismic Vulnerability Assessment, Fig. 11b (VC Structural Dynamics, 2016). The report is City property |
| Tsunami zones | City of Victoria and District of Saanich open data (CRD Coastal Flood Inundation Mapping, 2020-21) |
| Flood plain | District of Saanich open data |
| Lot boundaries | ParcelMap BC. Contains information licensed under the Open Government Licence - British Columbia |
| Zoning, permits | City of Victoria and District of Saanich open data |
| Streets | (c) OpenStreetMap contributors (ODbL), via Overture Maps |
| Addresses | Adapted from Statistics Canada, National Address Register, December 2026. This does not constitute an endorsement by Statistics Canada of this product |

Data snapshot: December 2026. Lots, permits and addresses do not update on their own.

The traced hazard maps have no explicit reuse licence that was found. Remove them if an owner asks.
The sources' own terms apply to their data.
