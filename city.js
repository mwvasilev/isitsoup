// The cities the lookup covers. Each has its own data folders; everything else asks City which one is showing.
// Loaded files are kept per city, so switching back is instant. All coordinates share one origin (-123.7, 48.3).
(function(root){
const all={
 vic:{id:'vic',name:'Victoria',area:'Greater Victoria',dir:'',view:[[48.44,-123.38],12],example:'675 Belleville St',
  // the hazard maps, streets and lots cover this box; ground is what the street map draws
  box:{south:48.3,north:48.75,west:-123.7,east:-123.25},ground:[[48.379,-123.622],[48.576,-123.233]],
  towns:['central saanich','north saanich','saanich','oak bay','victoria','esquimalt','view royal','colwood','langford','highlands','metchosin','sooke']},
 van:{id:'van',name:'Vancouver',area:'the City of Vancouver',dir:'van/',view:[[49.252,-123.118],12],example:'453 W 12th Ave',
  box:{south:49.195,north:49.32,west:-123.235,east:-123.0235},ground:[[49.187,-123.242],[49.327,-123.006]],
  towns:['vancouver']},
 // Boundary Rd, at -123.0235, divides this box from Vancouver's
 bur:{id:'bur',name:'Burnaby',area:'the City of Burnaby',dir:'bur/',view:[[49.243,-122.968],12],example:'4949 Canada Way',
  box:{south:49.18,north:49.3,west:-123.0235,east:-122.888},ground:[[49.172,-123.036],[49.307,-122.874]],
  towns:['burnaby']}
};
// neighbours people may type that no city's data covers
const OUTSIDE=['north vancouver','west vancouver','richmond','surrey','new westminster','delta','coquitlam','port coquitlam','port moody','langley','white rock','ubc'];
const files={};
const City=root.City={
 all,OUTSIDE,now:all.vic,
 is:id=>City.now.id===id,
 set(id){City.now=all[id]},
 // the city whose map covers a point, or undefined
 at:(lat,lon)=>Object.values(all).find(({box:b})=>lat>=b.south&&lat<=b.north&&lon>=b.west&&lon<=b.east),
 // the city a place name belongs to, or undefined
 named:t=>Object.values(all).find(c=>c.towns.includes(t)),
 // a JSON file of the city showing, read once; prep runs on it once
 load(file,prep=x=>x,city=City.now){
  const f=city.dir+file;
  return files[f]||(files[f]=fetch(f).then(r=>{if(!r.ok)throw r.status;return r.json()}).then(prep).catch(e=>{delete files[f];throw e}));
 }
};
})(typeof module!=='undefined'?module.exports:window);
