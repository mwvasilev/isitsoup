// Lot size, zoning and permits (Victoria and Burnaby: past year; Vancouver: since 2017), from lots/*.json.
// Lot record: [area m2, municipality, zone index, strata lots on parcel, is strata, permits, parts[rings[delta coords x1e6]], steepness]
// Steepness: [fall in decimetres, average grade %, downhill compass point 0-7 from north, grade of the steepest parts %], or 0 where unknown.
// Zone, in lots/index.json: [code, name, bylaw link, [most storeys, most metres], what it allows]. Oak Bay, Esquimalt, Vancouver and Burnaby have the last two.
// Burnaby's bylaw counts storeys only, so its most metres can be 0.
// Vancouver lots also have [year built, year of last major work, land value, building value, median strata value], or 0, and then the
// full number of permits when only the latest are listed.
(function(){
let lines=null,outline=null;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const loadIndex=()=>City.load('lots/index.json');
function loadTile(k){return City.load('lots/'+k+'.json',t=>{for(const [i,l] of t.entries())l.tile=k,l.i=i,l[1]=typeof l[1]==='number'?'Vancouver':l[1],l.ll=l[6].map(p=>p.map(r=>{const o=[];let x=0,y=0;for(let i=0;i<r.length;i+=2){x+=r[i];y+=r[i+1];o.push([48.3+y/1e6,-123.7+x/1e6])}return o}));return t})}
const inRing=(lat,lon,r)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const[a,b]=r[i],[d,e]=r[j];if((a>lat)!==(d>lat)&&lon<(e-b)*(lat-a)/(d-a)+b)c=!c}return c};
const inside=(l,lat,lon)=>l.ll.some(p=>inRing(lat,lon,p[0])&&!p.slice(1).some(h=>inRing(lat,lon,h)));
// metres from the point to the lot's edge
function dist(l,lat,lon){const kx=111320*Math.cos(lat*Math.PI/180),ky=111320;let best=1e9;for(const p of l.ll)for(const r of p)for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length],ax=(a[1]-lon)*kx,ay=(a[0]-lat)*ky,dx=(b[1]-a[1])*kx,dy=(b[0]-a[0])*ky,t=Math.max(0,Math.min(1,-(ax*dx+ay*dy)/((dx*dx+dy*dy)||1)));best=Math.min(best,Math.hypot(ax+t*dx,ay+t*dy))}return best}
// width x depth of the smallest box around the lot, only when the lot is close to a rectangle
function sides(l){
 if(l.ll.length!==1)return null;const r=l.ll[0][0],kx=111320*Math.cos(r[0][0]*Math.PI/180),P=r.map(([a,o])=>[(o-r[0][1])*kx,(a-r[0][0])*111320]);
 let best=null;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],g=Math.atan2(b[1]-a[1],b[0]-a[0]),c=Math.cos(g),s=Math.sin(g),u=P.map(p=>p[0]*c+p[1]*s),v=P.map(p=>p[1]*c-p[0]*s),w=Math.max(...u)-Math.min(...u),h=Math.max(...v)-Math.min(...v);if(!best||w*h<best[0])best=[w*h,Math.min(w,h),Math.max(w,h)]}
 return best&&l[0]/best[0]>.9?best.slice(1):null;
}
// the tiles touching a box
function tilesIn(I,s,w,n,e){
 const want=[];
 for(let x=Math.floor((w-I.x0)/I.dx);x<=Math.floor((e-I.x0)/I.dx);x++)for(let y=Math.floor((s-I.y0)/I.dy);y<=Math.floor((n-I.y0)/I.dy);y++)if(I.tiles.includes(x+'_'+y))want.push(loadTile(x+'_'+y));
 return Promise.all(want);
}
async function find(lat,lon){
 const I=await loadIndex(),k=Math.floor((lon-I.x0)/I.dx)+'_'+Math.floor((lat-I.y0)/I.dy);
 const under=t=>t.filter(l=>inside(l,lat,lon)).sort((a,b)=>a[0]-b[0]);
 let t=I.tiles.includes(k)?await loadTile(k):[],hit=under(t);
 // a lot across a tile's edge can be filed under the next tile
 if(!hit.length){t=(await tilesIn(I,lat-.0027,lon-.0041,lat+.0027,lon+.0041)).flat();hit=under(t)}
 if(hit.length)return{I,lot:hit[0]};
 let near=null,d=30;for(const l of t){const x=dist(l,lat,lon);if(x<d){d=x;near=l}}
 return{I,lot:near,near:d};
}
const day=s=>new Date(s+'T12:00').toLocaleDateString('en-CA',{year:'numeric',month:'short',day:'numeric'});
const POINTS=['north','northeast','east','southeast','south','southwest','west','northwest'];
// how much the ground drops across the lot, from lidar
function steep(lot,row){
 const s=lot[7];
 if(!s)return row('steep','Steepness','No data here','none',['The elevation data does not cover this lot.']);
 const[fall,grade,to,most]=s,m=fall/10,word=grade<3?'Nearly flat':grade<8?'Gentle':grade<15?'Moderate':grade<25?'Steep':'Very steep';
 return row('steep','Steepness',`${word}${grade<3?'':`, ${grade}% down to ${['N','NE','E','SE','S','SW','W','NW'][to]}`}`,grade>=15?'warn':'',[
  `The ground drops about ${m.toFixed(1)} m (${Math.round(m*3.281)} ft) across most of the lot.${grade<3?'':` It falls toward the ${POINTS[to]}.`}`,
  most>=Math.max(20,grade*1.5)?`The steepest parts are about ${most}%, which can mean a bank, terrace or retaining wall.`:'',
  'Measured from federal lidar, which sees the ground and not the house. The words are this page\'s own. This is the incline only; landslide risk is under Earthquake.']);
}
const money=v=>v>=999500?`$${(v/1e6).toFixed(2)}M`:`$${Math.round(v/1000)}K`;
// Vancouver only: age and assessed value, from the City's property tax report
function assessed(tax,strata,n,row){
 const[year,work,land,build,unit]=tax||[0,0,0,0,0],none='The City\'s tax records have nothing for this lot.',sum=land+build;
 return row('built','Year built',year?`${year}${work>year+2?`, major work ${work}`:''}`:'No data here',year?'':'none',year?[
  strata?'The most common year among the strata units here.':'',
  year<1990?'Houses this old can have lead paint, asbestos, older wiring or buried oil tanks, and predate modern earthquake design unless upgraded.':'',
  'From the City\'s 2026 property tax records. The year of major work is the assessor\'s estimate of when the building was last substantially improved.']:[none],'')+
 row('value','Assessed',strata?unit?`Units, median ${money(unit)}`:'No data here':sum?money(sum):'No data here',strata?unit?'':'none':sum?'':'none',strata&&unit?[
  `The middle value of the ${n} strata units on this parcel. Look a unit up at <a href="https://www.bcassessment.ca/" target="_blank" rel="noopener">BC Assessment</a>.`,'2026 assessment, which reflects the market in July 2025. It is not an asking price.']:sum?[
  `Land ${money(land)}, buildings ${money(build)}.`,build&&build<land*.03?'The buildings are worth very little next to the land, which often means the lot is priced for rebuilding.':'',
  '2026 assessment, which reflects the market in July 2025. It is not an asking price.']:[none]);
}
function rows({I,lot,near},row){
 if(!lot)return '<h2>Property</h2>'+row('size','Lot size','No lot at this pin','none',[City.is('van')?'Tap inside a property on the map. Only the City of Vancouver is covered, not UBC or Richmond.':City.is('bur')?'Tap inside a property on the map. Only the City of Burnaby is covered, not New Westminster or Coquitlam.':'Tap inside the property on the map.']);
 const[area,muni,zi,n,strata,permits,,,tax,total]=lot,van=muni==='Vancouver',ft=Math.round(area*10.7639).toLocaleString('en-CA'),sd=sides(lot),z=I.zones[zi],year=muni==='Victoria'||muni==='Burnaby',bur=muni==='Burnaby',k=total||permits.length;
 return '<h2>Property</h2>'+
 row('size','Lot size',`${ft} sq ft`,'',[
  `${area.toLocaleString('en-CA')} m²${sd?`, about ${Math.round(sd[0]*3.281)} × ${Math.round(sd[1]*3.281)} ft`:''}. ${esc(muni)}.`,
  strata?`Strata property: this is the whole parcel, shared by ${n} strata ${n===1?'lot':'lots'}.`:'',
  near!==undefined?`The pin is just outside any lot, so this is the nearest one (${Math.round(near)} m).`:'',
  van?'From City of Vancouver parcels. Lots assessed as one property are shown together. A survey governs.':'From the provincial parcel map; a survey governs.'])+
 steep(lot,row)+
 (van?assessed(tax,strata,n,row):'')+
 row('zone','Zoning',z?esc(z[0]):'No data here',z?'':'none',z?[`${esc(z[1])}${/^https:/.test(z[2])?`. <a href="${esc(z[2])}" target="_blank" rel="noopener">Bylaw text</a>`:''}`,z[4]?esc(z[4]):'',van||bur?'Confirm with the City. Heritage, area plans and transit areas can change what is allowed.':'Check suite rules with the municipality.']:[`Not included for ${esc(muni)}. Check the municipality's zoning map.`])+
 row('permits','Permits',van?k?`${k} since 2017`:'None since 2017':year?k?`${k} in the past year`:'None in the past year':'No data here',year||van?'':'none',year||van?[
  k?`<ul class="items">${permits.map(p=>`<li><b>${esc(p[2])}</b><span>${day(p[1])}</span><div>${esc(p[3])}${p[3]?'<br>':''}${esc(p[0])}${p[4]>0?`, $${p[4].toLocaleString('en-CA')}`:''}</div></li>`).join('')}</ul>`:'',
  k>permits.length?`${k-permits.length} older ${k-permits.length===1?'permit is':'permits are'} not listed.`:'',
  van?'Building permits issued by the City of Vancouver from January 2017 to December 2026, from its open data. Trades permits such as electrical and gas are not included, and some permits cannot be matched to a lot.':bur?'<a href="https://www.burnaby.ca/services-and-payments/permits-and-applications/building-permits-issued-and-tabulation-reports" target="_blank" rel="noopener">Building permits issued</a> by the City of Burnaby, year to 24 Dec 2026. Trades permits are not included, and some permits cannot be matched to a lot. Older permits need a request to the City, so this says nothing about earlier work.':'City of Victoria open data, year to 24 Dec 2026. Older permits need a records request, so this says nothing about earlier work.']:[`Not included for this municipality. Ask ${esc(muni)} for this property's permit history.`]);
}
window.Lots={
 // [municipality, zone code] at a point
 async about(lat,lon){const r=await find(lat,lon);return r.lot?[r.lot[1],(r.I.zones[r.lot[2]]||[''])[0]]:['','']},
 // outer edges of the lot a point is on, or null
 async outline(lat,lon){const r=await find(lat,lon);return r.lot&&r.near===undefined?r.lot.ll.map(p=>p[0]):null},
 // zones with height limits on lots within R metres, tallest first: [metres away, zone]. The lot itself is 0 m away.
 async zonesNear(lat,lon,R){
  const {I,lot}=await find(lat,lon),near=new Map();
  for(const l of [...(lot?[lot]:[]),...await this.around(lat,lon,R)]){
   const z=I.zones[l[2]];if(!z||!z[3])continue;
   const m=l===lot?0:dist(l,lat,lon),k=z[0]+z[3],was=near.get(k);if(!was||m<was[0])near.set(k,[m,z]);
  }
  const tall=([,z])=>z[3][1]||z[3][0]*3.3||0;
  return[...near.values()].sort((a,b)=>tall(b)-tall(a)||a[0]-b[0]);
 },
 // every lot in the given bounds
 async view(b){
  // reaches a little past the bounds for lots filed under the next tile; some cities file such a lot under both
  const all=await tilesIn(await loadIndex(),b.getSouth()-.0009,b.getWest()-.0014,b.getNorth()+.0009,b.getEast()+.0014),had=new Map();
  return all.flat().filter(l=>{if(!b.intersects(l.ll[0][0]))return false;const k=l[0]+','+l[6][0][0],was=had.get(k)??l.tile;had.set(k,was);return was===l.tile});
 },
 // other lots whose edge is within R metres of a point
 async around(lat,lon,R){
  const a=R/111320,o=a/Math.cos(lat*Math.PI/180),l=await this.view(L.latLngBounds([lat-a,lon-o],[lat+a,lon+o]));
  return l.filter(l=>!inside(l,lat,lon)&&dist(l,lat,lon)<=R);
 },
 async muni(lat,lon){const r=await find(lat,lon);return r.lot?r.lot[1]:''},
 // result rows for the lot at a point, or a request to pick the lot when unsure (an address no municipal record ties to a lot); draws its outline if this lookup is still current
 async rows(map,lat,lon,row,current,unsure){
  this.clearOutline(map);
  if(unsure)return '<h2>Property</h2>'+[['size','Lot size'],['steep','Steepness'],...(City.is('van')?[['built','Year built'],['value','Assessed']]:[]),['zone','Zoning'],['permits','Permits']].map(([id,label])=>row(id,label,'Lot not confirmed','none',['No municipal record here confirms which lot this address is on, and the map pin may be on a neighbour\'s.','Tap the right lot on the map to see its details.'])).join('');
  const r=await find(lat,lon);
  if(r.lot&&current()){this.clearOutline(map);outline=L.polygon(r.lot.ll,{pane:'lot',color:'#161616',weight:3,fill:false,interactive:false}).addTo(map)}
  return rows(r,row);
 },
 clearOutline(map){if(outline){map.removeLayer(outline);outline=null}},
 // thin lot lines when zoomed in close
 attach(map){
  const renderer=L.canvas({pane:'lot'});let run=0;
  map.on('moveend',async()=>{
   const me=++run;if(lines){map.removeLayer(lines);lines=null}
   if(map.getZoom()<17)return;
   const all=await Lots.view(map.getBounds());
   if(me!==run)return;
   lines=L.layerGroup(all.map(l=>L.polygon(l.ll,{renderer,color:'#4a4f78',weight:1,opacity:.7,fill:false,interactive:false}))).addTo(map);
  });
 }
};
})();
