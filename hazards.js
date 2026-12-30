// Earthquake and water results, shared by the page (index.html) and the command line lookup (lookup.js).
// Changing a rule here changes both.
(function(root){
const MON={1:['AB','rock'],2:['C','very dense soil or soft rock'],3:['D','stiff soil'],4:['DE','stiff to soft soil'],5:['E','soft soil']};
const CITY={1:['B','rock'],2:['B-C','rock to very dense soil'],3:['C','very dense soil'],4:['C-D','dense to stiff soil'],5:['D-E','stiff to soft soil'],6:['E','soft soil']};
const CITY2MON={1:1,2:2,3:2,4:3,5:4,6:5};
const AMP={1:'Low',2:'Low to moderate',3:'Low to high (little data; treat as moderate)',4:'Moderate',5:'Moderate to high',6:'High'};
const AMPRANK={1:1,2:2,4:3,3:4,5:5,6:6};
const LIQ=['none mapped','low to moderate','moderate to high'];
const SOFT={1:'low',2:'low',3:'moderate',4:'moderate to high',5:'high'};
// how the two differ, in plain words; the results say it because the names alone do not
const SOILIS='What is under the house. The softer the ground, the more it shakes.',SHAKEIS='How much worse this ground makes an earthquake feel, compared with other places. Soil is the main reason.';
const cap=s=>s[0].toUpperCase()+s.slice(1);
async function codeAt(m,lat,lon,pixels){const c=Math.floor((lon-m.lon0)/m.dlon),r=Math.floor((m.lat1-lat)/m.dlat);if(c<0||r<0||c>=m.w||r>=m.h)return 0;const t=m.tiles.find(t=>c>=t.x0&&c<t.x0+t.w&&r>=t.y0&&r<t.y0+t.h);if(!t)return 0;const d=await pixels(t);const i=((r-t.y0)*t.w+(c-t.x0))*4;if(d[i+3]===0)return 0;return m.colors[d[i]+','+d[i+1]+','+d[i+2]]||0}
async function around(m,lat,lon,R,pixels){const out=[],ml=111320,mo=111320*Math.cos(lat*Math.PI/180);for(let dy=-R;dy<=R;dy+=5)for(let dx=-R;dx<=R;dx+=5){if(dx*dx+dy*dy>R*R)continue;out.push(await codeAt(m,lat+dy/ml,lon+dx/mo,pixels))}return out}
const maxBy=(a,f)=>a.reduce((b,x)=>b==null||f(x)>f(b)?x:b,null);
const inRing=(lat,lon,r)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const[a,b]=r[i],[d,e]=r[j];if((a>lat)!==(d>lat)&&lon<(e-b)*(lat-a)/(d-a)+b)c=!c}return c};
// 0 if the point is inside any polygon, else metres to the closest edge
function zoneDist(polys,lat,lon){return polys.some(p=>inRing(lat,lon,p[0])&&!p.slice(1).some(h=>inRing(lat,lon,h)))?0:edgeDist(polys,lat,lon)}
// metres to the closest line
function edgeDist(polys,lat,lon){const ky=111320,kx=ky*Math.cos(lat*Math.PI/180);let best=Infinity;for(const p of polys)for(const r of p)for(let i=1;i<r.length;i++){const a=r[i-1],b=r[i],ax=(a[1]-lon)*kx,ay=(a[0]-lat)*ky,dx=(b[1]-a[1])*kx,dy=(b[0]-a[0])*ky,t=Math.max(0,Math.min(1,-(ax*dx+ay*dy)/((dx*dx+dy*dy)||1)));best=Math.min(best,Math.hypot(ax+t*dx,ay+t*dy))}return best}

// sea level codes in data/sea_*.png: the least rise at which a 1-in-200-year storm tide reaches the spot. 5 is the sea itself.
const RISE={1:'today',2:'at 0.5 m of rise',3:'at 1 m of rise',4:'at 2 m of rise'};
// the elevation data stops short of parts of these, so nothing on the map there means nothing known
const NOLIDAR=['','Metchosin','Sooke','Rural area (CRD)'];
const SLOPE={1:'moderate',2:'high',3:'low to high (little data)'};
const CRD='<a href="https://www.crd.ca/government-administration/data-documents/coastal-flood-inundation-mapping" target="_blank" rel="noopener">CRD coastal flood maps</a>';

// layers is data/layers.json; pixels(tile) resolves to the tile's RGBA bytes; row() formats one result line
async function quake(layers,pixels,lat,lon,R,row){
 if(layers.liq)return quakeVan(layers,pixels,lat,lon,R,row);
 const at=k=>codeAt(layers[k],lat,lon,pixels),nr=k=>around(layers[k],lat,lon,R,pixels);
 const [m,c,g,s,ma,ca,ga,sa]=await Promise.all([at('monahan'),at('city'),at('gm'),at('slope'),nr('monahan'),nr('city'),nr('gm'),nr('slope')]);
 const mN=ma.filter(v=>v>=1&&v<=5),cN=ca.filter(v=>v>=1&&v<=6),gN=ga.filter(v=>v>=3&&v<=20),sN=sa.filter(v=>v);
 const mW=mN.length?Math.max(...mN):0,cW=cN.length?Math.max(...cN):0;
 const a=g>=3&&g<=20?Math.floor(g/3):0,l=a?g%3:0;
 const aW=gN.length?maxBy(gN.map(v=>Math.floor(v/3)),x=>AMPRANK[x]):0,lW=gN.length?Math.max(...gN.map(v=>v%3)):0;
 const sW=[2,3,1].find(v=>sN.includes(v))||0;
 const here=Math.max(m>=1&&m<=5?m:0,c?CITY2MON[c]:0),plan=Math.max(mW,cW?CITY2MON[cW]:0);
 const NA='Not mapped here',near=`within ${R} m`;
 return '<h2>Earthquake</h2>'+
  row('soil','Soil',plan?`${MON[plan][0]}, ${MON[plan][1]}${plan>here?` (${near})`:''}`:NA,plan?plan>=4?'bad':plan===3?'warn':'ok':'none',plan?[
   SOILIS,
   `Expect ${SOFT[plan]} amplification of shaking. That wording is this page's reading of the class.`,
   plan>here?`<b>A worse class is ${near}, so plan for ${MON[plan][0]}.</b>`:'',
   `<b>Regional map (2005):</b> ${m>=1&&m<=5?MON[m][0]:'not mapped'} here${mW>m?`, ${MON[mW][0]} ${near}`:''}.`,
   c||cW?`<b>Victoria map (2016):</b> ${c?CITY[c][0]:'not mapped'} here${cW>c?`, ${CITY[cW][0]} ${near}`:''}. Good to about 50 m.`:'The Victoria map (2016) only covers the City of Victoria.']
   :['Outside the mapped area, or on water.'],cW&&CITY2MON[cW]>mW?'city':'monahan')+
  row('shake','Shaking',a?cap(AMP[a].replace(/ \(.*/,'')):NA,a?AMPRANK[a]>=5?'bad':AMPRANK[a]>=3?'warn':'ok':'none',[
   SHAKEIS,
   a===3?'There was little data here, so treat it as moderate.':'',
   a&&AMPRANK[aW]>AMPRANK[a]?`Up to ${AMP[aW].replace(/ \(.*/,'').toLowerCase()} ${near}.`:'',
   a&&plan>=4&&AMPRANK[a]<=2?'<b>The soil maps are more worried about this spot. When they disagree, go by the worse one.</b>':'',
   'Relative rating from the 2000 provincial map.'],'gm')+
  row('liq','Liquefaction',a||lW?l?cap(LIQ[l]):lW?`${cap(LIQ[lW])} ${near}`:'None mapped':NA,a||lW?Math.max(l,lW)===2?'bad':lW?'warn':'ok':'none',[
   l&&lW>l?`${cap(LIQ[lW])} ${near}.`:'','Liquefaction is when wet, loose soil acts like a liquid in strong shaking. From the 2000 provincial map.'],'gm')+
  row('landslide','Landslide',s?cap(SLOPE[s]):sW?`${cap(SLOPE[sW])} ${near}`:a?'None mapped':NA,s||sW?(s||sW)===1?'warn':'bad':a?'ok':'none',[
   s&&sW&&sW!==s?`${cap(SLOPE[sW])} ${near}.`:'','Where the ground could slide in an earthquake, from the 2000 provincial map. It misses slopes changed by later construction. For how steep the lot is, see Steepness under Property.'],'slope');
}
async function sea(layers,pixels,muni,lat,lon,R,row){
 const m=layers.sea,here=await codeAt(m,lat,lon,pixels),inBox=lon>=m.lon0&&lat<=m.lat1&&lon<m.lon0+m.w*m.dlon&&lat>m.lat1-m.h*m.dlat;
 const near=Math.min(9,...(await around(m,lat,lon,R,pixels)).filter(v=>v).map(v=>v===5?1:v)),s=here===5?1:here;
 const known=s||near<9||inBox&&!NOLIDAR.includes(muni);
 return row('sea','Sea level',here===5?'On the water':s?`Storm flood ${RISE[s]}`:near<9?`Within ${R} m ${RISE[near]}`:known?'Dry at 2 m of rise':'No data here',
  s?s===4?'warn':'bad':near<9?'warn':known?'ok':'none',[
  s&&near<s?`Within ${R} m, it reaches ${RISE[near].replace(/^at/,'with')}.`:'',
  known?'Where a 1-in-200-year storm tide would reach, now and as the sea rises. The regional study roughly expects 0.5 m of rise by 2055, 1 m by 2115 and 2 m by 2225.':'The elevation data used here does not cover all of this area.',
  known?'<b>This page\'s own estimate,</b> from lidar ground heights and the regional study\'s water levels. It leaves out waves, which reach higher on open shores and up the Gorge, and it does not know about seawalls or drains.':'',
  `The official maps are PDFs: ${CRD}.`],'sea');
}
// z is data/zones.json; muni is the municipality at the point, or ''
function water(z,muni,lat,lon,R,row){
 const t=zoneDist(z.tsunami,lat,lon),f=zoneDist(z.flood,lat,lon),saan=muni==='Saanich',cov=['Victoria','Saanich','Oak Bay','Esquimalt'].includes(muni);
 const val=(d,cov)=>d===0?'In the zone':d<=R?`Zone within ${R} m`:cov?'Outside the zone':'No data here';
 const tone=(d,cov)=>d===0?'bad':d<=R?'warn':cov?'ok':'none';
 return '<h2>Water</h2>'+
  row('tsunami','Tsunami',val(t,cov),tone(t,cov),[cov||t<=R?'Regional planning zone, from 2020-21 modelling.':`Zones are only included for Victoria, Saanich, Oak Bay and Esquimalt. Check the ${CRD}.`,'After strong shaking near the water, go to high ground whatever the map says.'],'tsunami')+
  row('flood','Flood plain',val(f,saan),tone(f,saan),[saan?'Saanich inland flood plain layer.':'Flood plain data is only included for Saanich.','For flooding from the sea, see Sea level.'],'flood');
}

// --- Vancouver, Burnaby, Richmond and North Vancouver. Grids made from the Metro Vancouver Seismic Microzonation maps (Western University and ICLR, 2024).
const GROUND={1:'glacial till',2:'sandstone rock',3:'raised beach sand and gravel',4:'raised marine silt and clay',5:'beach and stream deposits',6:'Fraser delta sand and silt',7:'fill',8:'peat',9:'granite rock',10:'old landslide and slope debris',11:'glacial sand and gravel'};
// the ground types that make trouble, worst first
const WORST=[8,7,6,10,5];
const AMPV={1:['Weaker than on firm ground','less than on'],2:['Low','up to 1.5 times'],3:['Moderate','1.5 to 2 times'],4:['High','2 or more times']};
const LIQV={1:'very low',2:'low',3:'high',4:'very high'};
const SLIDE={1:['low','under 1 cm'],2:['moderate','1 to 5 cm'],3:['high','5 to 15 cm'],4:['very high','more than 15 cm']};
const MVS='<a href="https://metrovanmicromap.ca/" target="_blank" rel="noopener">Metro Vancouver seismic maps</a>';
async function quakeVan(layers,pixels,lat,lon,R,row){
 const KEYS=['monahan','city','gm','liq','slope'];
 const here=await Promise.all(KEYS.map(k=>codeAt(layers[k],lat,lon,pixels))),far=await Promise.all(KEYS.map(k=>around(layers[k],lat,lon,R,pixels)));
 const [m,c,g,q,s]=here,[mW,,gW,qW,sW]=far.map((a,i)=>Math.max(here[i],...a)),NA='Not mapped here',near=`within ${R} m`;
 // worst ground nearby
 const soft=WORST.find(x=>far[1].includes(x)),worse=soft&&soft!==c&&(!WORST.includes(c)||WORST.indexOf(soft)<WORST.indexOf(c)),poor=x=>x===7||x===8;
 const lv=v=>Math.floor(v/10),rare=v=>v%10,ql=lv(q),qn=lv(qW),qr=Math.max(rare(q),...far[3].map(rare));
 return '<h2>Earthquake</h2>'+
  row('soil','Soil',mW?`${MON[mW][0]}, ${MON[mW][1]}${mW>m?` (${near})`:''}`:NA,mW?mW>=4?'bad':mW===3?'warn':'ok':'none',mW?[
   SOILIS,
   `Expect ${SOFT[mW]} amplification of shaking. That wording is this page's reading of the class.`,
   mW>m?`<b>A worse class is ${near}, so plan for ${MON[mW][0]}.</b>`:'',
   'Class read from the 2024 map of how fast the top 30 m of ground carries shaking. The map draws contours, and this page fills in between them, so a class can be off near an edge.']:['Outside the mapped area, or on water.'],'monahan')+
  row('ground','Ground type',c?cap(GROUND[c]):NA,c?poor(c)?'bad':WORST.includes(c)||worse&&poor(soft)?'warn':'ok':'none',c?[
   worse?`${cap(GROUND[soft])} ${near}.`:'',
   c===8?'Peat settles under weight and over time, so ask about pilings and sloping floors.':c===7?'Fill is ground people placed. It can settle, and may be loose or hold old debris.':c===10?'Loose material that came down the slope above, long ago or since. Ask about drainage and slope stability.':'',
   'From the 2024 geology map, drawn for the region. Fill on a single lot will not show.']:['Outside the mapped area, or on water.'],'city')+
  row('shake','Shaking',g?AMPV[g][0]:NA,g?g===4?'bad':g===3?'warn':'ok':'none',g?[
   SHAKEIS,
   `Sharp shaking, the kind that affects houses most, is ${g===1?'less than':AMPV[g][1]+' what it is'} on firm ground.`,
   gW>g?`Up to ${AMPV[gW][0].toLowerCase()} ${near}.`:'',
   mW>=4&&g<=2?'Very soft ground can dull sharp shaking, but it makes slow, rolling shaking stronger, which this map does not show. Go by the soil class here.':'',
   'For an earthquake with a 10% chance in 50 years. The 2024 map draws contours, and this page fills in between them.']:['Outside the mapped area, or on water.'],'gm')+
  row('liq','Liquefaction',qn?ql===qn?cap(LIQV[ql]):`${cap(LIQV[qn])} ${near}`:NA,qn?qn>=3?'bad':qn===2||qr>=3?'warn':'ok':'none',qn?[
   'Liquefaction is when wet, loose soil acts like a liquid in strong shaking.',
   `For an earthquake with a 10% chance in 50 years. In a rarer one, 2% in 50 years, it is ${LIQV[qr]}.`,
   'From the 2024 regional maps.']:['Outside the mapped area, or on water.'],'liq')+
  row('landslide','Landslide',sW?s===sW?cap(SLIDE[s][0]):`${cap(SLIDE[sW][0])} ${near}`:mW?'None mapped':NA,sW?sW===4?'bad':sW>=2?'warn':'ok':mW?'ok':'none',!mW?['Outside the mapped area, or on water.']:[
   sW?`The slope could move ${SLIDE[sW][1]} in a rare earthquake, 2% in 50 years.`:'The regional map rates slopes only, and none are marked here.',
   `For how steep the lot is, see Steepness under Property. These are regional planning maps, not advice for one site. Source: ${MVS}.`],'slope');
}
function wetVan(z,muni,lat,lon,R,row){
 const d=k=>zoneDist(z[k],lat,lon),now=d('today'),later=d('flood'),creek=d('creek'),wave=d('wave'),cov=muni==='Vancouver',best=Math.min(now,later,creek,wave);
 const PLAIN='<a href="https://opendata.vancouver.ca/explore/dataset/designated-floodplain/" target="_blank" rel="noopener">designated flood plain</a>';
 const [v,t]=now===0?['In the flood plain today','bad']:creek===0?['Still Creek flood plain','bad']:later===0?['Flood plain with sea rise','warn']:wave===0?['Wave zone','warn']:best<=R?[`Flood plain within ${R} m`,'warn']:cov?['Outside the flood plain','ok']:['No data here','none'];
 return '<h2>Water</h2>'+
  row('flood','Flood',v,t,[
   now===0?'A 1-in-500-year storm could flood this spot at today\'s sea level, from the sea or the Fraser River.':later===0?'A 1-in-500-year storm could flood this spot once the sea has risen 1 m, which the City plans for by 2100.':creek===0?'Still Creek can flood here in heavy rain.':wave===0?'Waves in a big storm could reach here once the sea has risen 1 m.':best<=R?'The edge of the flood plain is close, so check the ground height of the lot.':'',
   cov||best<=R?`City of Vancouver ${PLAIN}. It assumes no dikes or seawalls. New buildings inside it must meet a minimum floor height.`:'Flood data is only included for the City of Vancouver.',
   cov?'It does not cover street flooding or backed-up sewers in heavy rain. Ask the seller about both.':'',
   cov?'Tsunami is not rated here: the province calls this coast <a href="https://www.emergencyinfobc.gov.bc.ca/app/uploads/sites/5/2021/07/Tsunami_Zone_E.pdf" target="_blank" rel="noopener">low risk</a>. After strong shaking near the water, still move away from the shore, because a local landslide can make waves.':''],'flood');
}
// Burnaby. fraser is the province's mapped flood plain; low is this project's own reading of the ground heights beside it.
function wetBur(z,muni,lat,lon,R,row){
 const plain=zoneDist(z.fraser,lat,lon),low=zoneDist(z.low,lat,lon),cov=muni==='Burnaby',best=Math.min(plain,low);
 const MAP='<a href="https://www.env.gov.bc.ca/wsd/public_safety/flood/maps/burnaby_4.pdf" target="_blank" rel="noopener">flood plain map</a>';
 const [v,t]=plain===0?['In the Fraser flood plain','bad']:low===0?['Low ground by the Fraser','warn']:best<=R?[`Flood plain within ${R} m`,'warn']:cov?['Outside the Fraser flood plain','ok']:['No data here','none'];
 return '<h2>Water</h2>'+
  row('flood','Flood',v,t,[
   plain===0?'A very large Fraser River flood could reach this spot if a dike failed or was overtopped.':low===0?'<b>This page\'s own estimate:</b> the ground here is under about 4 m above sea level, as low as the mapped flood plain beside it. The province\'s map does not mark it.':best<=R?'The edge of the flood plain is close, so check the ground height of the lot.':'',
   cov||best<=R?`From the province's ${MAP}, revised in 2009. Dikes protect parts of it. Floods can also happen outside it.`:'Flood data is only included for the City of Burnaby.',
   cov?'<b>Creeks are not mapped here.</b> Still Creek, the Brunette River and Burnaby Lake can flood in heavy rain, and so can streets and sewers. Ask the City and the seller.':''],'flood');
}
// North Vancouver, City and District: creeks, wildfire and steep slopes. Mostly the permit areas each one maps for building in risky places.
const DNV=(page,t)=>`<a href="https://www.dnv.org/business-development/${page}" target="_blank" rel="noopener">${t}</a>`;
const CWPP='<a href="https://www.cnv.org/-/media/City-of-North-Vancouver/Documents/Fire/Community-Wildfire-Protection-Plan.pdf" target="_blank" rel="noopener">2020 wildfire plan</a>';
function wetNorth(z,muni,lat,lon,R,row){
 const d=k=>zoneDist(z[k],lat,lon),city=muni==='City of North Vancouver',cov=city||muni==='District of North Vancouver',m=x=>`${Math.max(10,Math.round(x/10)*10)} m`,OUT='Outside the City and District of North Vancouver.';
 const lands=d('cityhazard'),debris=d('debris'),creek=d('creek'),side=d('creekside'),stream=Math.min(d('stream'),d('citystream')),wet=Math.min(debris,creek);
 const [v,t]=debris===0?['Creek debris flood area','bad']:creek===0?['Creek flood area','bad']:side===0?['Beside a creek flood area','warn']:wet<=R?[`Creek flood area within ${R} m`,'warn']:lands===0?['In the City\'s hazard lands','warn']:!cov?['No data here','none']:city?['No flood map here','none']:['Outside the creek flood areas','ok'];
 const risk=d('risk'),face=d('interface'),high=d('firehigh'),mod=d('firemoderate');
 const [fv,ft]=risk===0?['In the wildfire risk area','bad']:high===0?['In high-threat forest','bad']:face===0?['Beside the wildfire risk area','warn']:high<=100?[`High-threat forest within ${m(high)}`,'warn']:risk<=R?[`Wildfire risk area within ${R} m`,'warn']:mod<=30?['Moderate-threat forest next to it','warn']:!cov?['No data here','none']:city?['None mapped within 100 m','ok']:['Outside the wildfire area','ok'];
 const steep=d('steep'),near=d('steepside');
 const [sv,st]=steep===0?['On a mapped steep slope','bad']:lands===0?['In the City\'s hazard lands','warn']:near===0?['Close to a steep slope','warn']:Math.min(steep,lands)<=R?[`Steep slope area within ${R} m`,'warn']:cov?['Outside the steep slope areas','ok']:['No data here','none'];
 return '<h2>Water</h2>'+
  row('flood','Flood',v,t,!cov&&t==='none'?[OUT]:[
   debris===0?'A big storm could send water, mud, rocks and logs down the creek and over this spot.':creek===0?'The creek could flood this spot in a big storm.':side===0||wet<=R?'A creek flood area is close, so check how high the lot sits above the creek.':'',
   stream===0?'<b>Streamside protection area.</b> Building, paving and clearing near the creek need a permit.':'',
   city&&wet>R?lands===0?'The City marks this as hazard lands, which are steep ground or flood plain. Its map does not say which.':'No City creek flood map was found, so this is unknown.':`From the District's ${DNV('creek-hazard-development-permit-area-dpa','creek hazard areas')}.`,
   `Flooding from the sea, streets and backed-up sewers is not included. Ask the seller about all three.${city?'':' For the shore, see the District\'s <a href="https://www.dnv.org/community-environment/wave-modelling-and-coastal-hazard-mapping" target="_blank" rel="noopener">coastal hazard maps</a>.'}`],'flood')+
  '<h2>Hillside</h2>'+
  row('wildfire','Wildfire',fv,ft,!cov&&ft==='none'?[OUT]:city?[
   `The City's ${CWPP} rates forest on public land, mostly in the creek ravines. ${high<=100?'Embers and heat can reach homes about 100 m from burning forest.':'Embers can travel further than 100 m.'}`,
   high>100&&high<1000?`The closest high-threat forest is ${m(high)} away.`:'',
   'Traced from a small map, good to about 20 m, and small patches can be missing. Private land was not rated.',
   'Ask your insurer about wildfire cover before you buy.']:[
   risk===0?'This spot is in or right at the forest edge the District maps as wildfire risk.':face===0?'The District maps this property as beside the wildfire risk area, where embers and heat from the forest could reach it.':'',
   Math.min(risk,face)>0&&risk<1000?`The wildfire risk area starts ${m(risk)} away.`:'',
   risk===0||face===0?'A new or replacement house here needs a wildfire permit and fire-resistant materials. Renovations are exempt.':'',
   `From the District's ${DNV('wildfire-hazard-development-permit-area-dpa','wildfire hazard area')}, set in 2012. Being outside it does not mean no risk.`,
   'Ask your insurer about wildfire cover before you buy.'],'wildfire')+
  row('slopes','Steep slopes',sv,st,!cov&&st==='none'?[OUT]:[
   steep===0?'The District maps this spot as a steep slope: more than 20 degrees and more than 10 m high.':near===0?'A mapped steep slope is close enough that the District may ask for an engineer\'s report.':lands===0?'The City marks this as hazard lands: steep ground or flood plain.':'',
   steep===0||near===0?'Building or changing the ground may need a permit and an engineer\'s report. Ask the seller for any past slope report.':'',
   city?'From the City\'s hazard lands permit area.':`From the District's ${DNV('slope-hazard-development-permit-area-dpa','slope hazard areas')}.`,
   'For earthquakes, see Landslide. For the lot itself, see Steepness.'],'slopes');
}
// Richmond is all flood plain, so its row is about the dike and the height of the ground. dike and isle are the land inside the City's dike and the airport's,
// lines the dikes themselves, and the rest the City's minimum floor levels for new buildings. layers.land holds ground heights in bands.
const GROUNDM={1:'under 0.5\u00a0m',2:'0.5 to 1\u00a0m',3:'1 to 1.5\u00a0m',4:'1.5 to 2\u00a0m',5:'2 to 3\u00a0m',6:'3 to 4.5\u00a0m',7:'over 4.5\u00a0m'};
// [metres, or else]
const ROAD3=', or 0.3 m above the road beside the lot',FLOOR={a29:[2.9,ROAD3],stev:[2.9,', or level with the sidewalk in front'],terra:[2.6,''],o29:[2.9,''],y30:['3.0',''],g31:[3.1,''],b35:[3.5,''],burke:[4.35,ROAD3]};
async function wetRich(layers,z,pixels,muni,lat,lon,R,row){
 const cov=muni==='Richmond',lulu=zoneDist(z.dike,lat,lon)===0,isle=zoneDist(z.isle,lat,lon)===0,to=edgeDist(z.lines,lat,lon),in5=x=>x<1000?`${Math.max(10,Math.round(x/10)*10)} m`:`${(x/1000).toFixed(1)} km`;
 const h=await codeAt(layers.land,lat,lon,pixels),floor=Object.keys(FLOOR).find(k=>zoneDist(z[k],lat,lon)===0),[min,or]=FLOOR[floor]||[4.35,''];
 const DIKES='<a href="https://www.richmond.ca/services/water-sewer-flood/dikes.htm" target="_blank" rel="noopener">flood protection page</a>',BYLAW='<a href="https://www.richmond.ca/__shared/assets/Bylaw_8204_0410201225280.pdf" target="_blank" rel="noopener">flood plain bylaw</a>';
 return '<h2>Water</h2>'+
  row('flood','Flood',!cov?'No data here':lulu||isle?`Flood plain${h?`, ground at ${GROUNDM[h]}`:', behind a dike'}`:'Outside the main dike',!cov?'none':(lulu||isle)&&h>=6?'warn':'bad',!cov?['Flood data is only included for the City of Richmond.']:[
   lulu||isle?`<b>All of Richmond is flood plain,</b> and dikes keep the river and the sea out. The danger is a dike that fails or is overtopped. The closest part of ${isle?'the airport\'s dike':'the main dike'} is ${in5(to)} away.`:'<b>All of Richmond is flood plain,</b> and this spot is on the river side of the main dike, so high water can reach it first. Ask the City what protects it.',
   h?`The ground here is ${GROUNDM[h]} above average sea level, by this page's own estimate from federal lidar. Lower ground floods deeper and drains slower. The City puts its average at 1 m.`:'',
   `A new home here must have its lowest living floor at least ${min} m above sea level${or}, under the City's ${BYLAW}. Older houses can sit lower, so ask how high the floor is.`,
   `The City says its system is built for a 1-in-500-year flood, and it is raising its dikes from 3.5 m to 4.7 m for 1 m of sea rise. See its ${DIKES}.`,
   'Flooding from heavy rain, drains and backed-up sewers is not included. Ask the seller about water in the past, and your insurer about flood cover.'],'flood');
}
// zone shapes as [lat, lon] rings, or lines. North Vancouver's and Richmond's are stored delta-coded, in 1e-5 degrees from (-123.7, 48.3)
function unpack(z){
 if(z.steepside||z.isle)for(const k in z)z[k]=z[k].map(p=>p.map(r=>{const o=[];let x=0,y=0;for(let i=0;i<r.length;i+=2){x+=r[i];y+=r[i+1];o.push([48.3+y/1e5,-123.7+x/1e5])}if(k!=='lines')o.push(o[0]);return o}));
 return z;
}
// all the water lines for the city whose files are given
async function wet(layers,z,pixels,muni,lat,lon,R,row){return z.isle?wetRich(layers,z,pixels,muni,lat,lon,R,row):z.steepside?wetNorth(z,muni,lat,lon,R,row):z.today?wetVan(z,muni,lat,lon,R,row):z.fraser?wetBur(z,muni,lat,lon,R,row):water(z,muni,lat,lon,R,row)+await sea(layers,pixels,muni,lat,lon,R,row)}

root.Hazards={codeAt,MON,SOFT,GROUND,quake,wet,unpack};
})(typeof module!=='undefined'?module.exports:window);
