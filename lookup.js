#!/usr/bin/env node
// The house lookup from the command line, as JSON. Runs the page's own rules on the files in this folder.
// Needs Node 18 or newer. No packages to install and no network access. See llms.txt.
'use strict';
const fs=require('fs'),path=require('path'),zlib=require('zlib');

const USAGE=`Usage: node lookup.js [--radius 25|50|100] "675 Belleville St, Victoria"
       node lookup.js "453 W 12th Ave, Vancouver"
       node lookup.js "4949 Canada Way, Burnaby"
       node lookup.js "6911 No 3 Rd, Richmond"
       node lookup.js "141 W 14th St, North Vancouver"
       node lookup.js 48.41950,-123.36713
       node lookup.js "<Google Maps link with coordinates>"
Prints JSON. Exit code 0: results. 2: address not found or ambiguous, or bad input. 1: something failed.`;

// --- what area.js and lots.js expect from a browser
const read=f=>fs.readFileSync(path.join(__dirname,f));
const json=f=>JSON.parse(read(f));
global.window=global;
global.fetch=async f=>({ok:true,json:async()=>json(f)});
global.L={latLngBounds([s,w],[n,e]){return{getSouth:()=>s,getWest:()=>w,getNorth:()=>n,getEast:()=>e,
 intersects:ring=>{const a=ring.map(p=>p[0]),o=ring.map(p=>p[1]);return Math.max(...a)>=s&&Math.min(...a)<=n&&Math.max(...o)>=w&&Math.min(...o)<=e}}}};
const {City}=require('./city.js');global.City=City;
const {Addr}=require('./addr.js'),{Hazards}=require('./hazards.js');
require('./lots.js');require('./transit.js');require('./area.js');

// --- hazard grids: 8-bit RGBA PNGs, not interlaced
const images={};
function pixels(tile){
 if(images[tile.f])return images[tile.f];
 const b=read(tile.f),idat=[];let w,h;
 for(let i=8;i<b.length;){const n=b.readUInt32BE(i),type=b.toString('latin1',i+4,i+8),d=b.subarray(i+8,i+8+n);
  if(type==='IHDR'){w=d.readUInt32BE(0);h=d.readUInt32BE(4);if(d[8]!==8||d[9]!==6||d[12])throw new Error(tile.f+': expected an 8-bit RGBA PNG')}
  if(type==='IDAT')idat.push(d);i+=12+n}
 const raw=zlib.inflateSync(Buffer.concat(idat)),row=w*4,out=Buffer.alloc(row*h);
 for(let y=0;y<h;y++){const f=raw[y*(row+1)],from=y*(row+1)+1,to=y*row;
  for(let x=0;x<row;x++){const a=x>=4?out[to+x-4]:0,u=y?out[to+x-row]:0,c=x>=4&&y?out[to+x-row-4]:0;let p=0;
   if(f===1)p=a;else if(f===2)p=u;else if(f===3)p=(a+u)>>1;else if(f===4){const q=a+u-c,pa=Math.abs(q-a),pb=Math.abs(q-u),pc=Math.abs(q-c);p=pa<=pb&&pa<=pc?a:pb<=pc?u:c}
   out[to+x]=raw[from+x]+p}}
 return images[tile.f]=out;
}

// --- turning the page's result lines into data
const ENT={amp:'&',lt:'<',gt:'>',quot:'"','#39':"'"};
const text=h=>String(h).replace(/<br\s*\/?>/g,'; ').replace(/<[^>]+>/g,'').replace(/&(amp|lt|gt|quot|#39);/g,(_,e)=>ENT[e]).replace(/\s+/g,' ').trim();
const links=h=>[...String(h).matchAll(/<a href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map(m=>({name:text(m[2]),url:text(m[1])}));
const LEVEL={ok:'low_concern',warn:'caution',bad:'high_concern',none:'no_data'};
const src=(name,url)=>url?{name,url}:{name};
const MONAHAN=src('P.A. Monahan, Soil Hazard Map of Greater Victoria','https://www.caee.ca/9CCEEpdf/School%20retrofit%20papers/Victoria_Hazard_Mapping_600dpi.pdf');
const CITYMAP=src('City of Victoria, Citywide Seismic Vulnerability Assessment, Fig. 11b (2016)','https://www.victoria.ca/media/file/citywide-seismic-vulnerability-assessment');
const GM=src('Monahan et al. 2000, GM2000-01 Relative Earthquake Hazard Map, BC Geological Survey','https://cmscontent.nrs.gov.bc.ca/geoscience/PublicationCatalogue/GeoscienceMap/BCGS_GM2000-01.pdf');
const CRD=src('CRD Coastal Flood Inundation Mapping, via City of Victoria and Saanich open data, and the Capital Region tsunami map for Oak Bay and Esquimalt','https://www.crd.ca/government-administration/data-documents/coastal-flood-inundation-mapping');
const CRDLEVELS=src('CRD Coastal Flood Inundation Mapping, Task 2 report (2021): water levels only','https://www.crd.ca/government-administration/data-documents/coastal-flood-inundation-mapping');
const HRDEM=src('Natural Resources Canada, High Resolution Digital Elevation Model Mosaic (Open Government Licence - Canada)','https://open.canada.ca/data/dataset/0fe65119-e96e-4a57-8bfe-9d9245fba06b');
const VIC=src('City of Victoria open data','https://opendata.victoria.ca');
const OAKZ=src('District of Oak Bay Zoning Bylaw 3531, consolidated to 14 December 2026, and zoning map, 27 April 2026','https://www.oakbay.ca/council-administration/bylaws-policies/oak-bay-municipal-bylaws/');
const ESQZ=src('Township of Esquimalt zoning map and Zoning Bylaw 2050, consolidated to 24 June 2024','https://www.esquimalt.ca/municipal-services/maps');
const SAAN=src('District of Saanich open data','https://www.saanich.ca/EN/main/local-government/data-catalogue-1.html');
const OSM=src('OpenStreetMap contributors (ODbL)','https://www.openstreetmap.org/copyright');
const OVERTURE=src('Overture Maps','https://overturemaps.org');
const PARCEL=src('ParcelMap BC (Open Government Licence - British Columbia)','https://catalogue.data.gov.bc.ca/dataset/parcelmap-bc-parcel-fabric');
const MUNI=src('Municipal application pages, permits and data (Victoria, Saanich, Esquimalt, Oak Bay, Colwood, View Royal, Langford); each item carries its own link');
const SOURCES={soil:[MONAHAN,CITYMAP],shake:[GM],liq:[GM],landslide:[GM],tsunami:[CRD],flood:[SAAN],sea:[HRDEM,CRDLEVELS],
 traffic:[VIC,SAAN,OSM],homes:[VIC,src('Statistics Canada address counts'),PARCEL,OVERTURE],props:[MUNI],builds:[MUNI],
 allowed:[src('City of Victoria Zoning Bylaw 2018','https://www.victoria.ca/media/file/zoning-bylaw-2018'),SAAN,OAKZ,ESQZ],
 amen:[OSM,OVERTURE,src('DataBC (schools)'),VIC,
  src('Capital Regional District Bike Map','https://www.crd.ca/government-administration/data-documents/maps-geospatial-data')],schools:[src('Greater Victoria School District (SD61) catchment boundaries, in effect since September 2020','https://www.sd61.bc.ca/schools/school-catchment-boundaries'),src('DataBC (schools)')],
 sirens:[src('DataBC (hospitals, first responders)'),VIC],
 size:[PARCEL],steep:[HRDEM,PARCEL],zone:[VIC,SAAN,OAKZ,ESQZ],permits:[VIC]};
const VANOPEN=src('City of Vancouver open data (Open Government Licence - Vancouver)','https://opendata.vancouver.ca');
const MVSMMP=src('Metro Vancouver Seismic Microzonation Mapping Project, Western University and Institute for Catastrophic Loss Reduction (2024), regional maps, not for site-specific use','https://metrovanmicromap.ca/');
const VANZ=src('City of Vancouver zoning district schedules and transit-oriented areas policy, read December 2026','https://vancouver.ca/home-property-development/zoning-and-land-use-policies-document-library.aspx');
const TRANSLINK=src('TransLink schedule data, in effect from 4 January 2027. Route and arrival data used in this product or service is provided by permission of TransLink. TransLink assumes no responsibility for the accuracy or currency of the Data used in this product or service','https://www.translink.ca/about-us/doing-business-with-translink/app-developer-resources/gtfs/gtfs-data');
const VAN={transit:[TRANSLINK],soil:[MVSMMP],ground:[MVSMMP],shake:[MVSMMP],liq:[MVSMMP],landslide:[MVSMMP],
 flood:[VANOPEN,src('Emergency Info BC, Tsunami Notification Zone E','https://www.emergencyinfobc.gov.bc.ca/app/uploads/sites/5/2021/07/Tsunami_Zone_E.pdf')],
 traffic:[OSM,OVERTURE],homes:[VANOPEN,src('Statistics Canada address counts'),OVERTURE],props:[VANOPEN],builds:[VANOPEN],allowed:[VANZ,VANOPEN],
 amen:[OSM,OVERTURE,src('DataBC (schools)'),VANOPEN],sirens:[VANOPEN,src('DataBC (hospitals, first responders)')],
 size:[VANOPEN],steep:[HRDEM,VANOPEN],zone:[VANOPEN,VANZ],permits:[VANOPEN]};
const BUROPEN=src('City of Burnaby open data (Open Government Licence - Burnaby)','https://data.burnaby.ca/pages/open-government-licence');
const BURZ=src('City of Burnaby Zoning Bylaw 2026, in force 1 July 2026','https://www.burnaby.ca/our-city/bylaws/zoning-bylaw');
const BURP=src('City of Burnaby building permits issued, December 2025 to December 2026','https://www.burnaby.ca/services-and-payments/permits-and-applications/building-permits-issued-and-tabulation-reports');
const NAR=src('Statistics Canada address counts');
const BUR={transit:[TRANSLINK],soil:[MVSMMP],ground:[MVSMMP],shake:[MVSMMP],liq:[MVSMMP],landslide:[MVSMMP],
 flood:[src('Province of British Columbia, Lower Mainland dikes and flood plain map, Burnaby (2009)','https://www.env.gov.bc.ca/wsd/public_safety/flood/maps/burnaby_4.pdf'),HRDEM],
 traffic:[OSM,OVERTURE],homes:[PARCEL,NAR,OVERTURE],props:[src('City of Burnaby major development projects, 24 November 2026','https://www.burnaby.ca/sites/default/files/acquiadam/2024-08/Major-Development-Projects.pdf'),BURP],builds:[BURP],
 allowed:[src('City of Burnaby Official Community Plan, Burnaby 2050','https://www.burnaby.ca/our-city/official-community-plan'),BURZ,BUROPEN],
 amen:[OSM,OVERTURE,src('DataBC (schools)'),BUROPEN],sirens:[BUROPEN,src('DataBC (hospitals, first responders)')],
 size:[PARCEL],steep:[HRDEM,PARCEL],zone:[BUROPEN,BURZ],permits:[BURP]};
const DNVOPEN=src('District of North Vancouver open data, GEOweb. Contains information licensed under the Open Government Licence - North Vancouver','https://geoweb.dnv.org/data/');
const CNVMAP=src('City of North Vancouver public map service, no open licence stated','https://www.cnv.org');
const DNVZ=src('District of North Vancouver Zoning Bylaw 3210, read December 2026','https://docs.dnv.org/documents/bylaw-3210.pdf');
const CNVZ=src('City of North Vancouver Zoning Bylaw 6700, consolidated to 2 March 2026','https://www.cnv.org/-/media/city-of-north-vancouver/documents/bylaws/consolidated/6700-1c.pdf');
const CNVA=src('City of North Vancouver application pages, December 2026','https://www.cnv.org/Business-Development/Building/Land-Use-Approvals/Active-Applications');
const CWPP=src('City of North Vancouver Community Wildfire Protection Plan 2020, Map 5, traced','https://www.cnv.org/-/media/City-of-North-Vancouver/Documents/Fire/Community-Wildfire-Protection-Plan.pdf');
const NVAN={transit:[TRANSLINK],soil:[MVSMMP],ground:[MVSMMP],shake:[MVSMMP],liq:[MVSMMP],landslide:[MVSMMP],
 flood:[DNVOPEN,CNVMAP],wildfire:[DNVOPEN,CWPP],slopes:[DNVOPEN,CNVMAP],
 traffic:[OSM,OVERTURE],homes:[PARCEL,NAR,DNVOPEN,OVERTURE],props:[src('District of North Vancouver significant development applications, December 2026','https://www.dnv.org'),CNVA],builds:[CNVA],
 allowed:[DNVOPEN,CNVMAP,DNVZ,CNVZ],amen:[OSM,OVERTURE,src('DataBC (schools)'),DNVOPEN,CNVMAP],sirens:[src('DataBC (hospitals, first responders)')],
 size:[PARCEL],steep:[HRDEM,PARCEL],zone:[DNVOPEN,CNVMAP,DNVZ,CNVZ],permits:[]};
const RMDZ=src('City of Richmond Zoning Bylaw 8500 and zoning map, 13 July 2026, no open licence stated','https://www.richmond.ca/city-hall/bylaws/zoning-bylaw-8500.htm');
const RMDP=src('City of Richmond weekly building and demolition permit reports, 29 December 2024 to 19 December 2026','https://www.richmond.ca/business-development/building-approvals/reports/weeklyreports.htm');
const RMDA=src('City of Richmond development applications in process, 1 December 2026','https://www.richmond.ca/__shared/assets/2025currentdevelopment75120.pdf');
const RMD={transit:[TRANSLINK],soil:[MVSMMP],ground:[MVSMMP],shake:[MVSMMP],liq:[MVSMMP],landslide:[MVSMMP],
 flood:[src('City of Richmond Flood Plain Designation and Protection Bylaw 8204','https://www.richmond.ca/__shared/assets/Bylaw_8204_0410201225280.pdf'),src('City of Richmond flood protection page','https://www.richmond.ca/services/water-sewer-flood/dikes.htm'),src('DataBC, flood protection works (Open Government Licence - British Columbia)','https://catalogue.data.gov.bc.ca/dataset?q=flood+protection+works'),HRDEM],
 traffic:[OSM,OVERTURE],homes:[PARCEL,NAR,OVERTURE],props:[RMDA,RMDP],builds:[RMDP,RMDA],
 allowed:[src('City of Richmond Official Community Plan, Richmond 2050, adopted 9 February 2026','https://www.richmond.ca/business-development/planning/ocp.htm'),RMDZ],
 amen:[OSM,OVERTURE,src('DataBC (schools)')],sirens:[src('DataBC (hospitals, first responders)')],
 size:[PARCEL],steep:[HRDEM,PARCEL],zone:[RMDZ],permits:[RMDP]};
const out=[];
function row(id,label,value,tone,body){
 const notes=[],details=[],items=[];
 for(const part of body.filter(Boolean)){
  if(/^<p class="helper">/.test(part)){notes.push(text(part));continue}
  const at=part.indexOf('<ul class="items">');
  if(at<0){details.push(text(part));continue}
  const group=text(part.slice(0,at));
  for(const li of part.slice(at).split('<li>').slice(1)){
   const m=li.match(/^<b>([\s\S]*?)<\/b><span>([\s\S]*?)<\/span>(?:<div>([\s\S]*?)<\/div>)?<\/li>/);
   if(!m){details.push(text(li));continue}
   const item={name:text(m[1]),value:text(m[2])};if(group)item.group=group;if(m[3])item.note=text(m[3]);
   const u=links(m[3]||'')[0];if(u)item.url=u.url;
   items.push(item);
  }
 }
 const r={id,label,value:text(value),level:LEVEL[tone]||'fact'};
 if(details.length)r.details=details;
 const found=body.filter(t=>t&&!t.includes('<ul class="items">')).flatMap(links);
 if(found.length)r.links=found;
 if(items.length)r.items=items;
 if(notes.length)r.caveats=notes;
 r.sources=({vic:SOURCES,van:VAN,bur:BUR,rmd:RMD,nvan:NVAN})[City.now.id][id]||[];
 out.push(r);
 return '';
}

// Things no lookup here covers, so an agent does not read silence as good news
const NOT_CHECKED=['price, listing history and assessed value','building age, condition, foundation and seismic retrofit',
 'oil tanks, asbestos, wiring and other hazards in the building','whether a suite is legal or could be made legal',
 'backyard direction, floor plan and parking','permit history older than one year, or outside the City of Victoria',
 'waves, seawalls and drains in coastal flooding'];
const NOT_CHECKED_VAN=['price, listing history and assessed value','year built, building condition, foundation and seismic retrofit',
 'oil tanks, asbestos, wiring and other hazards in the building','whether a suite is legal or could be made legal',
 'backyard direction, floor plan and parking','rezoning applications and projects without a building permit','permits before 2017 and trades permits',
 'tsunami zones, which the province does not map here','dikes, seawalls, sewer backup and street flooding','strata documents, fees and special levies','school catchments and traffic counts'];
const NOT_CHECKED_BUR=['price, listing history and assessed value','year built, building condition, foundation and seismic retrofit',
 'oil tanks, asbestos, wiring and other hazards in the building','whether a suite is legal or could be made legal',
 'backyard direction, floor plan and parking','permits older than one year and trades permits','flooding from Still Creek, the Brunette River, Burnaby Lake and other creeks',
 'the condition of dikes, sewer backup and street flooding','sea level rise and tsunami','strata documents, fees and special levies','school catchments and traffic counts'];
const NOT_CHECKED_NVAN=['price, listing history and assessed value','year built, building condition, foundation and seismic retrofit',
 'oil tanks, asbestos, wiring and other hazards in the building','whether a suite is legal or could be made legal',
 'backyard direction, floor plan and parking','building permits, for which no open data was found','creek flooding in the City of North Vancouver',
 'flooding from the sea, sea level rise and tsunami','sewer backup and street flooding','strata documents, fees and special levies','school catchments and traffic counts','wildfire insurance cover'];

const NOT_CHECKED_RMD=['price, listing history and assessed value','year built, building condition, foundation and seismic retrofit',
 'oil tanks, asbestos, wiring and other hazards in the building','whether a suite is legal or could be made legal',
 'backyard direction, floor plan and parking','permits before late December 2024 and trades permits','the condition of the dikes and pumps, and how deep a flood would be',
 'the height of the house\'s lowest floor','sewer backup and street flooding','tsunami','aircraft noise from Vancouver airport','strata documents, fees and special levies','school catchments and traffic counts'];

function fail(code,error,more){process.stdout.write(JSON.stringify({ok:false,error,...more},null,1)+'\n');process.exit(code)}

async function main(args){
 let radius=50;const words=[];
 for(let i=0;i<args.length;i++){
  const a=args[i];
  if(a==='-h'||a==='--help'){console.log(USAGE);return}
  if(a==='--radius')radius=+args[++i];
  else if(a.startsWith('--radius='))radius=+a.slice(9);
  else words.push(a);
 }
 const query=words.join(' ').trim();
 if(!query)fail(2,'No address or coordinates given.',{usage:USAGE});
 if(![25,50,100].includes(radius))fail(2,'--radius must be 25, 50 or 100.');

 let lat,lon,matched=null,unsure=false;
 const p=Addr.point(query);
 if(p)[lat,lon]=p;
 else{
  if(!Addr.parse(query))fail(2,'Give a house number and street, coordinates, or a Google Maps link that contains coordinates.',{query});
  const town=Addr.town(query);
  if(town==='outside')fail(2,'That municipality is not covered. This lookup covers Greater Victoria, Vancouver, Burnaby, Richmond and North Vancouver.',{query});
  // the city named in the address, or else whichever has it; an address in more than one comes back as candidates
  const found=(town?[town]:Object.values(City.all)).map(c=>[c,Addr.find(Addr.index(json(c.dir+'data/addresses.json')),query)]);
  const r={exact:found.flatMap(f=>f[1].exact),near:found.flatMap(f=>f[1].near).sort((a,b)=>a.d-b.d).slice(0,4)};
  if(r.exact.length===1)City.now=found.find(f=>f[1].exact.length)[0];
  const list=h=>h.map(x=>({address:x.label,lat:+x.lat.toFixed(6),lon:+x.lon.toFixed(6)}));
  if(r.exact.length>1)fail(2,'More than one address matches. Run again with one of the candidates, including its municipality or coordinates.',{query,candidates:list(r.exact)});
  if(!r.exact.length)fail(2,r.near.length?'That house number is not in the address list. The candidates are the closest numbers on that street; they are different properties.':'No match in the mapped area. Check the spelling, or give coordinates.',{query,candidates:list(r.near)});
  ({lat,lon,label:matched,unsure}=r.exact[0]);
 }
 if(!City.at(lat,lon))fail(2,'That point is outside Greater Victoria, Vancouver, Burnaby, Richmond and North Vancouver, which are all this lookup covers.',{query,lat,lon});
 City.now=City.at(lat,lon);

 const about=await Lots.about(lat,lon),muni=about[0];
 const layers=json(City.now.dir+'data/layers.json');
 const sections={};
 const take=(name)=>{sections[name]=out.splice(0)};
 await Hazards.quake(layers,pixels,lat,lon,radius,row);take('earthquake');
 await Hazards.wet(layers,Hazards.unpack(json(City.now.dir+'data/zones.json')),pixels,muni,lat,lon,radius,row);
 const hill=out.filter(r=>r.id==='wildfire'||r.id==='slopes');if(hill.length){out.splice(0,out.length,...out.filter(r=>!hill.includes(r)));take('water');out.push(...hill);take('hillside')}else take('water');
 await Area.rows(lat,lon,row,about,unsure);take('neighbourhood');
 await Lots.rows({removeLayer(){}},lat,lon,row,()=>false,unsure);take('property');

 const all=Object.values(sections).flat();
 process.stdout.write(JSON.stringify({
  ok:true,
  query,
  location:{matched_address:matched,lat:+lat.toFixed(6),lon:+lon.toFixed(6),municipality:muni||null,lot_confirmed:matched?!unsure:null},
  radius_m:radius,
  data_snapshot:json(City.now.dir+'lots/index.json').date,
  disclaimer:'Screening aid from public regional maps, not a site assessment. Maps are traced or simplified and can be wrong or out of date. Confirm anything that matters with an engineer, insurer or the municipality.',
  summary:all.map(r=>({id:r.id,label:r.label,value:r.value,level:r.level})),
  no_data:all.filter(r=>r.level==='no_data').map(r=>({id:r.id,label:r.label,why:[r.value,...(r.details||[]),...(r.caveats||[])].join(' ')})),
  not_checked:({vic:NOT_CHECKED,van:NOT_CHECKED_VAN,bur:NOT_CHECKED_BUR,rmd:NOT_CHECKED_RMD,nvan:NOT_CHECKED_NVAN})[City.now.id],
  sections,
 },null,1)+'\n');
}
main(process.argv.slice(2)).catch(e=>fail(1,'Lookup failed: '+e.message));
