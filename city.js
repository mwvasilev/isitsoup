// The cities the lookup covers. Each has its own data folders, and results come from the one a place is in (City.now).
// A region is what people pick: one entry in the menu, one button on the cover page and one map, which draws all its cities together
// (City.shown). To add a city to a region, give it that region's id here, then widen the region's text and fit.
// Loaded files are kept per city, so switching back is instant. All coordinates share one origin (-123.7, 48.3).
(function(root){
const regions={
 vic:{id:'vic',name:'Victoria',full:'Greater Victoria',view:[[48.44,-123.38],12]},
 // fit is what the map opens on: the edges of all its cities
 van:{id:'van',name:'Vancouver',full:'Vancouver, Burnaby, Richmond and North Vancouver',fit:[[49.11,-123.225],[49.375,-122.893]]}
};
const all={
 vic:{id:'vic',name:'Victoria',area:'Greater Victoria',dir:'',region:'vic',example:'675 Belleville St',
  // the hazard maps, streets and lots cover this box; ground is what the street map draws
  box:{south:48.3,north:48.75,west:-123.7,east:-123.25},ground:[[48.379,-123.622],[48.576,-123.233]],
  towns:['central saanich','north saanich','saanich','oak bay','victoria','esquimalt','view royal','colwood','langford','highlands','metchosin','sooke']},
 van:{id:'van',name:'Vancouver',area:'the City of Vancouver',dir:'van/',region:'van',example:'453 W 12th Ave',
  box:{south:49.195,north:49.32,west:-123.235,east:-123.0235},ground:[[49.187,-123.242],[49.327,-123.006]],
  towns:['vancouver']},
 // Boundary Rd, at -123.0235, divides this box from Vancouver's
 bur:{id:'bur',name:'Burnaby',area:'the City of Burnaby',dir:'bur/',region:'van',example:'4949 Canada Way',
  box:{south:49.18,north:49.3,west:-123.0235,east:-122.888},ground:[[49.172,-123.036],[49.307,-122.874]],
  towns:['burnaby']},
 // south is its limit along the North Arm of the Fraser, west to east: its box overlaps Vancouver's and Burnaby's, so a point south of that line is here
 rmd:{id:'rmd',name:'Richmond',area:'the City of Richmond',dir:'rmd/',region:'van',example:'6911 No 3 Rd',
  box:{south:49.1,north:49.225,west:-123.225,east:-122.957},ground:[[49.095,-123.24],[49.23,-122.94]],
  south:[[-123.225,49.2294],[-123.205,49.223],[-123.201,49.2209],[-123.193,49.2198],[-123.187,49.2172],[-123.165,49.2135],[-123.159,49.2107],[-123.151,49.2052],[-123.145,49.2037],[-123.139,49.2001],[-123.135,49.199],[-123.127,49.1993],[-123.115,49.2045],[-123.095,49.2046],[-123.075,49.2083],[-123.063,49.2051],[-123.043,49.2045],[-123.033,49.202],[-123.025,49.201],[-123.023,49.1993],[-123.005,49.1937],[-122.993,49.1855],[-122.981,49.1804],[-122.977,49.1801],[-122.971,49.1812],[-122.965,49.1866],[-122.957,49.1903]],
  towns:['richmond','steveston']},
 // the City and the District, which people shop as one place. edge is its limit down the middle of Burrard Inlet, west to east:
 // its box overlaps Vancouver's and Burnaby's, so a point north of that line is here
 nvan:{id:'nvan',name:'North Vancouver',area:'the City and District of North Vancouver',dir:'nvan/',region:'van',example:'141 W 14th St',
  box:{south:49.2947,north:49.395,west:-123.1278,east:-122.92},ground:[[49.29,-123.142],[49.395,-122.905]],
  edge:[[-123.1278,49.3109],[-123.103,49.3014],[-123.039,49.2961],[-123.023,49.2947],[-122.983,49.2985],[-122.959,49.295],[-122.943,49.3002],[-122.92,49.34]],
  towns:['north vancouver','city of north vancouver','district of north vancouver','deep cove']}
};
// neighbours people may type that no city's data covers
const OUTSIDE=['west vancouver','surrey','new westminster','delta','coquitlam','port coquitlam','port moody','langley','white rock','ubc'];
// whether a point is north of a line of [lon, lat] running west to east
const north=(line,lat,lon)=>{const i=line.findIndex(p=>p[0]>=lon),[b,a]=[line[i],line[Math.max(0,i-1)]];return lat>=a[1]+(b[1]-a[1])*(lon-a[0])/((b[0]-a[0])||1)};
const files={};
const City=root.City={
 all,regions,OUTSIDE,now:all.vic,
 get region(){return regions[City.now.region]},
 // the cities on the map, in the order above
 get shown(){return Object.values(all).filter(c=>c.region===City.now.region)},
 is:id=>City.now.id===id,
 set(id){City.now=all[id]},
 // the city whose map covers a point, or undefined
 at:(lat,lon)=>Object.values(all).filter(({box:b,edge,south})=>lat>=b.south&&lat<=b.north&&lon>=b.west&&lon<=b.east&&(!edge||north(edge,lat,lon))&&(!south||!north(south,lat,lon))).sort((a,b)=>!(a.edge||a.south)-!(b.edge||b.south))[0],
 // the city a place name belongs to, or undefined
 named:t=>Object.values(all).find(c=>c.towns.includes(t)),
 // a JSON file of one city, read once; prep runs on it once
 load(file,prep=x=>x,city=City.now){
  const f=city.dir+file;
  return files[f]||(files[f]=fetch(f).then(r=>{if(!r.ok)throw r.status;return r.json()}).then(prep).catch(e=>{delete files[f];throw e}));
 }
};
})(typeof module!=='undefined'?module.exports:window);
