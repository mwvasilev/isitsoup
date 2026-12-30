// Neighbourhood results and layers: traffic, development, services. Data: data/area.json.
// Lines are delta-encoded [x, y, dx, dy, ...] in 1e-5 degrees from (-123.7, 48.3).
(function(){
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dec=r=>{const o=[];let x=0,y=0;for(let i=0;i<r.length;i+=2){x+=r[i];y+=r[i+1];o.push([48.3+y/1e5,-123.7+x/1e5])}return o};
const COL={3:'#7f1d1d',2:'#d9480f',1:'#e8a317'},ROAD={3:'Highway',2:'Arterial',1:'Collector'};
// Development dots get darker the closer a project is to being built. Index: stage in data/area.json.
const STAGE=[
 ['#8d8d8d','File closed','The file is closed and the municipality does not say why. It may have been approved or dropped.'],
 ['#ffb784','Applied','An application is in review. Nothing is approved and it may never be built.'],
 ['#eb6200','Advancing','Council has backed the rezoning, or a building permit has been filed. More approvals are still needed.'],
 ['#750e13','Approved','A development or building permit is approved or issued, so construction can be close or under way.']];
const GROW='#9775c9',BUILD='#009d9a';
// Density layer. Anything up to townhouses is a quiet sand that deepens with density; apartments jump to another hue so they stand out.
// Index: type in data/homes.json.
const HOME=[null,
 ['#f2e6bd','House or duplex','Single homes and duplexes, including houses with a suite. Outside the City of Victoria this can include a triplex or fourplex.'],
 ['#e3c983','Triplex, fourplex or split house','Three or four homes, or an older house divided into suites. Only known for the City of Victoria.'],
 ['#bf9540','Townhouses','Rows of attached homes.'],
 ['#e0246a','Low-rise apartments','Apartment or condo buildings under about 5 storeys, such as 3-storey walk-ups.'],
 ['#4c1d95','Apartments, 5+ storeys','Taller apartment or condo buildings.']];
const AMEN={groc:['#0f62fe','Groceries','Supermarkets and grocers.'],cafe:['#8a3800','Coffee','Coffee shops, from business listings, so some may have closed.'],rest:['#d02670','Restaurant','Restaurants, bakeries, delis and fast food, from business listings, so some may have closed.'],pub:['#007d79','Pub or bar','Pubs and bars, from business listings, so some may have closed.'],school:['#8a3ffc','School','Kindergarten to grade 12, public and independent. The closest school is not always the catchment school.'],rec:['#6f6f6f','Rec centre','Recreation and community centres, pools and arenas.'],pool:['#33b1ff','Pool','Public indoor pools, most of them inside rec centres. A hollow dot is closed or not open yet.'],lib:['#ff832b','Library','Public library branches.'],beach:['#b28600','Beach','Named and unnamed beaches with a public map listing.'],park:['#198038','Park','Parks and playing fields.']};
// index: class in data/bike.json
const BIKE=[['#198038','Trail or path','Off-road, away from cars.'],['#0f62fe','Separated lane','On or beside a road, with a barrier or curb between bikes and cars.'],['#8a3ffc','Painted lane or shoulder','A painted line only. Outside the City of Victoria this can be just a road shoulder.'],['#b28600','Shared street','A quieter street signed for bikes and cars together.']];
const TALL='#161616';
const SVC={h:['#c62828','Hospital emergency'],f:['#e8590c','Fire hall'],p:['#1c5fb8','Police station'],a:['#c2255c','Ambulance station']};
const load=c=>City.load('data/area.json',d=>{
 for(const r of d.roads)r[2]=dec(r[2]);for(const e of d.em)e[1]=dec(e[1]);for(const t of d.tall)t[1]=dec(t[1]);for(const g of d.grow)g[2]=g[2].map(dec);return d},c);
// a rec centre and its pool are listed separately, a few metres apart
const pooled=(am,a)=>am.pts.some(b=>b[2]==='pool'&&flat(a[0],a[1],b[0],b[1])<150);
const loadAmen=c=>City.load('data/amenities.json',a=>{for(const p of a.parks)p[2]=p[2].map(dec);return a},c);
// school catchments, by level: [school, lat, lon, boundary]. sd: outlines of the districts whose catchments are not included.
const SCHOOL={el:['#8a3ffc','Elementary','Kindergarten to grade 5.'],mi:['#007d79','Middle','Grades 6 to 8.'],se:['#d02670','Secondary','Grades 9 to 12.']};
const DISTRICT={61:['Greater Victoria','https://www.sd61.bc.ca/schools/school-locator/'],62:['Sooke','https://www.sd62.bc.ca/node/65'],63:['Saanich','https://saanichschools.ca/node/370']};
// Vancouver's, Burnaby's, Richmond's and North Vancouver's catchments are not published in a form that can be used here, so they have no schools file
const loadSchools=()=>!City.is('vic')?Promise.resolve(null):City.load('data/schools.json',s=>{for(const k in SCHOOL)for(const c of s[k])c[3]=dec(c[3]);for(const d of s.sd)d[1]=dec(d[1]);return s});
const locator=(n,t)=>`<a href="${DISTRICT[n][1]}" target="_blank" rel="noopener">${t}</a>`;
function schoolRow(sc,lat,lon,row){
 if(!sc)return '';
 const at=Object.keys(SCHOOL).map(k=>near(sc[k],c=>inRing(lat,lon,c[3])?0:lineDist(c[3],lat,lon)));
 // lots on a street edge can sit just outside the drawn line
 if(at.every(a=>a[0][0]<=30)&&!sc.sd.some(d=>inRing(lat,lon,d[1])))return row('schools','Schools',esc(at[0][0][1][0]),'',[
  list(at.map((a,i)=>[esc(a[0][1][0]),far(flat(lat,lon,a[0][1][1],a[0][1][2])),`${Object.values(SCHOOL)[i][1]} catchment`])),
  ...at.map((a,i)=>{const b=a.find(x=>x[1][0]!==a[0][1][0]);return b[0]<=50?`The ${Object.values(SCHOOL)[i][1].toLowerCase()} boundary with ${esc(b[1][0])} is within 50 m, so confirm this one.`:''}),
  `Confirm with the district's ${locator(61,'school locator')} before you count on a school.`,
  note('English program catchments, from the Greater Victoria School District map in effect since September 2020. Living in a catchment gives priority, not a guaranteed place. French immersion has its own catchments. Distances are straight lines.')],'school');
 const d=sc.sd.find(d=>inRing(lat,lon,d[1]));
 return row('schools','Schools',d?`See district ${d[0]}`:'No data here','none',[d?`This address is in the ${DISTRICT[d[0]][0]} School District (SD${d[0]}). Its catchments are not included here. Use its ${locator(d[0],'school locator')}.`:'No school catchment covers this point.',note('Only Greater Victoria School District (SD61) catchments are included.')],'school');
}
const loadBuilds=c=>City.load('data/builds.json',undefined,c);
const loadBike=c=>City.load('data/bike.json',b=>{for(const l of b.lines)l[2]=dec(l[2]);return b},c);
const num=n=>n.toLocaleString('en-CA');
const flat=(a,b,c,d)=>Math.hypot((a-c)*111320,(b-d)*111320*Math.cos(a*Math.PI/180));
function lineDist(line,lat,lon){const ky=111320,kx=ky*Math.cos(lat*Math.PI/180);let best=Infinity;for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i],ax=(a[1]-lon)*kx,ay=(a[0]-lat)*ky,dx=(b[1]-a[1])*kx,dy=(b[0]-a[0])*ky,t=Math.max(0,Math.min(1,-(ax*dx+ay*dy)/((dx*dx+dy*dy)||1)));best=Math.min(best,Math.hypot(ax+t*dx,ay+t*dy))}return best}
// the point on a ring closest to a spot
function closest(ring,lat,lon){const kx=Math.cos(lat*Math.PI/180);let best,d=Infinity;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const a=ring[j],b=ring[i],ax=(a[1]-lon)*kx,ay=a[0]-lat,dx=(b[1]-a[1])*kx,dy=b[0]-a[0],t=Math.max(0,Math.min(1,-(ax*dx+ay*dy)/((dx*dx+dy*dy)||1))),m=Math.hypot(ax+t*dx,ay+t*dy);if(m<d){d=m;best=[a[0]+t*dy,a[1]+t*(b[1]-a[1])]}}return best}
const inRing=(lat,lon,r)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const[a,b]=r[i],[d,e]=r[j];if((a>lat)!==(d>lat)&&lon<(e-b)*(lat-a)/(d-a)+b)c=!c}return c};
const inPoly=(lat,lon,p)=>inRing(lat,lon,p[0])&&!p.slice(1).some(h=>inRing(lat,lon,h));
const far=d=>d<1000?`${Math.max(10,Math.round(d/10)*10)} m`:`${(d/1000).toFixed(1)} km`;
const near=(list,f)=>list.map(x=>[f(x),x]).sort((a,b)=>a[0]-b[0]);
const brief=t=>t.length>90?t.slice(0,88).replace(/\s+\S*$/,'')+'…':t;
const size=p=>p[4]>0&&p[5]?`${p[4]} storeys, ${num(p[5])} homes`:p[4]>0?`${p[4]} storeys`:p[5]?`${num(p[5])} homes`:'size not stated';
const count=c=>`about ${num(Math.round(c[3]/100)*100)} a day${c[5]?' in one direction':''} (${c[4]})`;
const what=f=>`${esc(f[3])}, ${SVC[f[2]][1].toLowerCase()}`;
// colour group from the wording of the status; a closed file may have been approved or dropped
const PROPS=['Victoria','Saanich','Esquimalt','Oak Bay','Colwood','View Royal','Langford'];
// legend entry; with a tip it explains itself on hover, focus or tap. With a kind it is a switch that hides that part of the layer.
const key=(c,t,round,tip,kind)=>{
 const sw=`<i class="sw" style="--c:${c}${round?';border-radius:50%':''}"></i>${t}`;
 return kind!=null?`<button type="button" class="tip tog" aria-pressed="true" data-kind="${kind}" data-tip="${esc((tip?tip+' ':'')+'Click to hide or show.')}">${sw}</button>`:`<span${tip?` class="tip" tabindex="0" data-tip="${esc(tip)}"`:''}>${sw}</span>`;
};
const list=a=>`<ul class="items">${a.filter(Boolean).map(([l,v,sub])=>`<li><b>${l}</b><span>${v}</span>${sub?`<div>${sub}</div>`:''}</li>`).join('')}</ul>`;
const note=t=>t?`<p class="helper">${t}</p>`:'';
const source=p=>p[8]?`<a href="${esc(p[8])}" target="_blank" rel="noopener">${esc(p[9])}</a>`:esc(p[9]);
const status=p=>`<span class="stage"><i style="background:${STAGE[p[6]][0]}"></i>${esc(p[7])}</span>`;
const loadHomes=c=>City.load('data/homes.json',h=>{for(const m of h.multi)m[2]=m[2].map(dec);return h},c);

// The closest apartment lots within 300 m of a spot: the first three, plus the closest of 5+ storeys.
// m: metres to the edge of their lot, 0 on it. next: the two lots touch, or for an unconfirmed lot, under 10 m. at: where that edge is.
async function apartments(lat,lon,unsure){
 const [hm,lot]=await Promise.all([loadHomes(),unsure?null:Lots.outline(lat,lon)]);
 const touch=(a,b)=>a.some(p=>lineDist([...b,b[0]],p[0],p[1])<=3)||b.some(p=>lineDist([...a,a[0]],p[0],p[1])<=3);
 const all=hm.multi.filter(m=>m[0]>=4).map(a=>{
  const on=a[2].some(r=>inRing(lat,lon,r)),at=on?[lat,lon]:near(a[2].map(r=>closest(r,lat,lon)),p=>flat(lat,lon,p[0],p[1]))[0][1],m=on?0:flat(lat,lon,at[0],at[1]);
  return{a,at,m,next:m>0&&m<=300&&(lot?a[2].some(r=>lot.some(l=>touch(r,l))):m<10)};
 }).filter(x=>x.m<=300).sort((x,y)=>(y.next||!y.m)-(x.next||!x.m)||x.m-y.m);
 const list=all.slice(0,3),tall=all.find(x=>x.a[0]===5);
 return tall&&!list.includes(tall)?[...list,tall]:list;
}

async function rows(lat,lon,row,lot,unsure){
 const [d,hm,around,ap,am,bk,bs,sc]=await Promise.all([load(),loadHomes(),Lots.around(lat,lon,100),apartments(lat,lon,unsure),loadAmen(),loadBike(),loadBuilds(),loadSchools()]),[muni,zone]=lot,vic=muni==='Victoria',saan=muni==='Saanich',van=City.is('van'),inVan=muni==='Vancouver',bur=City.is('bur'),inBur=muni==='Burnaby',rm=City.is('rmd'),inRm=muni==='Richmond',nv=City.is('nvan'),inNv=/ of North Vancouver$/.test(muni),dnv=inNv&&muni[0]==='D',main=van||bur||nv||rm;
 // traffic: the nearest road of each class, worst effect first
 const rd=near(d.roads,r=>lineDist(r[2],lat,lon)),big=rd.find(r=>r[1][0]>=2),any=rd[0];
 const name=r=>esc(r[1][1]||ROAD[r[1][0]]);
 const lead=big&&big[0]<=150?big:any&&any[0]<=60?any:big&&big[0]<=400?big:null;
 const cs=near(d.counts,c=>flat(lat,lon,c[0],c[1])).filter(c=>c[0]<=1500);
 const leadCount=lead&&cs.filter(c=>c[1][2]===lead[1][1]).sort((a,b)=>a[1][5]-b[1][5]||a[0]-b[0])[0],own=cs.find(c=>c[0]<=120);
 const tt=!lead?'ok':lead[1][0]>=2?lead[0]<=40?'bad':lead[0]<=100?'warn':'ok':lead[0]<=40?'warn':'ok';
 const seen=new Set(),roads=rd.filter(r=>r[0]<=400&&r[1][1]&&!seen.has(r[1][1]+r[1][0])&&seen.add(r[1][1]+r[1][0])).slice(0,4);
 let h='<h2>Neighbourhood</h2>'+row('traffic','Traffic',lead?`${name(lead)}, ${far(lead[0])}`:'None busy within 400 m',tt,[
  roads.length?list(roads.map(r=>[name(r),far(r[0]),ROAD[r[1][0]]])):'',
  leadCount?`Counted on ${esc(leadCount[1][2])}, ${far(leadCount[0])} away: ${count(leadCount[1])}.`:'',
  own&&own!==leadCount?`Closest count, on ${esc(own[1][2]||'the nearest street')}: ${count(own[1])}.`:'',
  !leadCount&&!own?(vic||saan?'No recent count close by.':main?`Traffic counts are not included for ${City.now.name}.`:'Counts are only included for the City of Victoria and Saanich.'):'',
  note('Road class is a proxy for traffic. Distance is to the middle of the road.')],'traffic');
 h+=main?await Transit.rows(lat,lon,row,inVan||inBur||inNv||inRm,{list,note,far,flat,esc}):'';
 // density: how close the nearest apartments are, then lots within 100 m by type
 const tally=[0,0,0,0,0,0];for(const l of around)tally[+hm.tiles[l.tile][l.i]]++;
 const lots=tally.slice(1).reduce((a,b)=>a+b,0),apts=tally[4]+tally[5],share=lots?(tally[1]+tally[2])/lots:0;
 const tl=near(d.tall,t=>inRing(lat,lon,t[1])?0:lineDist(t[1],lat,lon))[0];
 const mix=!lots?'No homes within 100 m':tally[1]===lots?'All houses':share>=.7?'Mostly houses':apts>=lots/2?'Mostly apartments':'Mixed',first=ap[0],kind=x=>x.a[0]===5?'5+ storeys':'Low-rise';
 h+=row('homes','Density',!first?mix:!first.m?'Apartments on this lot':`${kind(first)} ${first.next?'next door':far(first.m)+' away'}`,first?first.next||first.m<=30?'bad':first.m<=100||apts?'warn':'ok':lots?'ok':'none',[
  ap.length?`<b>Closest apartments</b>`+list(ap.map(x=>[key(HOME[x.a[0]][0],kind(x)),!x.m?'this lot':x.next?'next door':far(x.m),x.a[1]?`About ${num(x.a[1])} homes`:''])):'No apartment buildings known within 300 m.',
  lots?`<b>${mix} within 100 m, by lot</b>`+list(HOME.map((t,i)=>t&&tally[i]&&[key(t[0],t[1]),tally[i]])):'',
  tl&&tl[0]<2000?`Nearest building of 5 or more storeys: ${far(tl[0])}${tl[1][0]>0?` (${tl[1][0]} storeys)`:''}.`:'',
  note(`${main?'Estimated from strata records, address counts and building shapes. A house with a suite and a laneway house can count as three homes.':vic?'City parcel categories from 2022, plus newer address counts.':'Estimated from address counts, strata records and building shapes. In a test against City of Victoria records this missed about 1 in 6 multi-home lots.'} Distances run from the pin to the edge of the apartment lot. Next door means the lots touch.`)],'homes');
 // proposals and permits
 const cov=vic||saan,known=PROPS.includes(muni)||inVan||inBur||inNv||inRm,all=near(d.props,p=>flat(lat,lon,p[0],p[1])).filter(p=>p[0]<=400),pr=all.filter(p=>p[1][6]),p200=pr.filter(p=>p[0]<=200),top=Math.max(0,...pr.map(p=>p[1][4]));
 const shown=[...pr,...all.filter(p=>!p[1][6])].slice(0,4);
 h+=row('props','Coming soon',pr.length?`${pr.length} within 400 m${top>=5?`, to ${top} storeys`:''}`:inVan?'No permits within 400 m':known?'None within 400 m':'No data here',pr.length?p200.length||top>=5?'warn':'ok':known&&muni!=='Langford'?inVan?'':'ok':'none',[
  shown.length?list(shown.map(([m,p])=>[esc(p[2]||'Address not given'),far(m),`${p[4]>0||p[5]?`${p[5]?size(p):esc(brief(p[3]))}`:esc(brief(p[3]))}<br>${status(p)}<br>${source(p)}`])):'',
  all.length>shown.length?`${all.length-shown.length} more on the map.`:'',
  van&&inVan?'<b>Permits only.</b> Rezoning applications, the earliest sign of a tower, are not included. Check the City\'s <a href="https://www.shapeyourcity.ca/rezoning" target="_blank" rel="noopener">rezoning applications</a> too.':'',
  note(inVan?'New buildings of 4 or more storeys or 6 or more homes with a building permit issued from January 2025 to December 2026. Some may be finished. Sizes are read from the permit text and can be missing.':inBur?'From the City of Burnaby\'s major projects list of 24 November 2026, which covers rezonings, and a year of building permits. A new application takes a while to appear, and some projects marked approved may be finished.':inNv?`From the ${dnv?'District\'s list of significant projects':'City\'s current and active application pages'}, December 2026. Smaller projects may not be listed, and some marked approved may be finished. No open building permit data was found.`:inRm?'From the City of Richmond\'s list of development applications in process, 1 December 2026, and two years of its weekly building permit reports. Sizes are read from the City\'s descriptions and can be missing. Some applications are years old, and some projects marked approved may be finished.':known?`Projects of 4 or more storeys or 6 or more homes, as of December 2026. "Applied" is the date the municipality logged the application.${muni==='Langford'?' The Langford list is incomplete.':''}`:`Not included for ${esc(muni||'this area')}. Ask the municipality.`)],'dev');
 // new houses, lot splits and other small jobs close enough to hear
 const sm=near(bs,b=>flat(lat,lon,b[0],b[1])).filter(b=>b[0]<=200),s100=sm.filter(b=>b[0]<=100).length,covered=['Victoria','Saanich','Oak Bay','Vancouver','Burnaby','Richmond'].includes(muni),part=muni==='Esquimalt'||inNv&&!dnv;
 h+=row('builds','Small builds',s100?`${s100} within 100 m`:covered?'None within 100 m':part?'None listed':'No data here',sm[0]&&sm[0][0]<=50?'warn':covered?'ok':s100||part?'':'none',[
  sm.length?list(sm.slice(0,4).map(([m,b])=>[esc(b[2]),far(m),`${esc(b[4])}<br><span class="stage"><i style="background:${BUILD}"></i>${esc(b[6])}</span><br><a href="${esc(b[7])}" target="_blank" rel="noopener">${esc(b[8])}</a>`])):'',
  sm.length>4?`${sm.length-4} more within 200 m.`:'',
  note(inVan?'Building permits issued by the City in 2026 for new houses, laneway houses, duplexes, multiplexes and demolitions. Major renovations are not included.':inBur?'Building permits issued by the City from December 2025 to December 2026 for new houses, duplexes, multiplexes and demolitions. Major renovations are not included.':inRm?'From the City\'s weekly permit reports, 29 December 2024 to 19 December 2026: new houses, duplexes, small multi-unit housing, and demolitions in the past year. Lot splits and small projects still in review come from its list of applications. Older ones may be finished. Major renovations are not included.':inNv?dnv?'No open data on the District\'s permits for new houses or demolitions was found, so this is unknown.':'Only small projects that needed a rezoning or a development permit are listed, from the City\'s application pages, December 2026. No open building permit data was found, so most new houses and demolitions are missing.':covered||part?`New houses, garden suites, small multiplexes, lot splits, demolitions and major additions, as of December 2026. ${part?'Esquimalt does not publish house building permits, so most will be missing.':muni==='Saanich'?'Saanich does not say whether a permit is issued, so an older one may be under way or finished.':'A file can stay open after the work ends.'}`:`Not included for ${esc(muni||'this area')}. Ask the municipality.`)],'dev');
 // what zoning or growth plans allow around the lot
 const g=near(d.grow.filter(g=>g[2][0].length>3),g=>inPoly(lat,lon,g[2])?0:Math.min(...g[2].map(r=>lineDist(r,lat,lon)))).filter(g=>g[0]<=60),k=['t','v','s','w','r','b','o','m','f'].find(k=>g.some(x=>x[1][0]===k)),gx='omf'.includes(k||'-')?g.filter(x=>x[1][0]===k).reduce((a,b)=>b[1][1]>a[1][1]?b:a):k&&g.find(x=>x[1][0]===k),on=gx&&gx[0]===0;
 // Oak Bay and Esquimalt: the tallest building each zone allows, on this lot and those within 60 m. Parks, schools and marinas don't set the headline.
 // Vancouver: the tier for the closest station decides the height the City would consider in a rezoning
 const stop=van&&(k==='r'||k==='b')?near(d.grow.filter(x=>x[0]==='r'||x[0]==='b'),x=>flat(lat,lon,x[3],x[4])).map(([m,x])=>[m,x[1],x[0]==='r'?m<200?20:m<400?12:m<800?8:0:m<200?12:m<400?8:0]).filter(x=>x[2]).sort((a,b)=>b[2]-a[2]||a[0]-b[0])[0]||[gx[0],gx[1][1],8]:null;
 const zoned=['Oak Bay','Esquimalt','Vancouver','Burnaby','Richmond'].includes(muni)||inNv,zs=zoned?await Lots.zonesNear(lat,lon,60):[],mine=zs.filter(z=>!z[0]),high=z=>z[3][1]||z[3][0]*3.3,tallest=zs.find(([,z])=>(z[3][1]||bur||nv||rm)&&!(rm?/^(I|SI|AIR|A|GC|MA|ZIS|CEA|CG|HC)/:nv?/^(P|M-|M$|CS|I|EZ|C6)/:/^(P|M|CS)/).test(z[0])),limit=z=>z[3][0]?`${z[3][0]} storeys`:`${Math.round(z[3][1])} m`;
 const shownZ=[...mine,...zs.filter(z=>z[0])].slice(0,4);
 // Burnaby: whichever is taller, today's zoning or what the community plan supports
 const plan=k==='o'&&!(tallest&&tallest[1][3][0]>gx[1][1])?gx[1][1]:0,tops=n=>n>=40?'40 or more':n;
 const txt=k==='m'?`Planned to ${Math.max(gx[1][1],tallest?Math.round(high(tallest[1])):0)} m`:k==='f'?`Planned for ${gx[1][3]}`:plan?`Planned to ${plan>=40?'40+':plan} storeys`:k==='w'?'Broadway Plan area':stop?`Transit area, to ${stop[2]} storeys`:k==='v'?'Up to 6 storeys':k==='t'?'Transit area, up to 10 storeys':k==='s'?'Growth area':vic?/^GRD-1/.test(zone)?'Up to 4 storeys':'See zoning':saan?'Outside growth areas':tallest?`Up to ${limit(tallest[1])}`:zs.length||(inBur||inNv||inRm)&&zone?'See zoning':'No data here';
 h+=row('allowed','Allowed nearby',txt,k?rm&&plan&&plan<4?'ok':'warn':cov?vic&&!/^GRD-1/.test(zone)?'none':'ok':tallest?(bur?tallest[1][3][0]>4:nv||rm?high(tallest[1])>12:tallest[1][3][1]>(van?12:11))?'warn':'ok':'none',[
  unsure&&txt!=='No data here'?'The lot for this address is not confirmed. This is for the lot under the pin, which may be a neighbour\'s.':'',
  k==='o'&&rm?`${on?'This lot is':'Land within 60 m is'} marked for buildings of up to ${gx[1][1]} storeys${gx[1][3]?`, or ${gx[1][3]} if they include rental homes,`:''} in the City's <a href="https://www.richmond.ca/business-development/planning/ocp.htm" target="_blank" rel="noopener">community plan</a>, Richmond 2050. Going above today's zoning still needs the City's approval.${plan?'':' Today\'s zoning is as tall or taller.'}`:
  k==='o'?`${on?'This lot is':'Land within 60 m is'} marked for buildings of up to ${tops(gx[1][1])} storeys in the City's <a href="https://www.burnaby.ca/our-city/official-community-plan" target="_blank" rel="noopener">community plan</a>, Burnaby 2050. Going above today's zoning still needs the City's approval.`:
  k==='m'?`${on?'This lot is':'Land within 60 m is'} marked for buildings of up to ${gx[1][1]} m, about ${Math.round(gx[1][1]/3.1)} storeys, in the City's <a href="https://www.cnv.org/City-Hall/Plans-and-Strategies/Copy-of-Official-Community-Plan" target="_blank" rel="noopener">community plan</a>. Going above today's zoning still needs the City's approval.`:
  k==='f'?`${on?'This lot is':'Land within 60 m is'} marked for ${esc(gx[1][3])} in the District's community plan${gx[1][1]?`, with floor space up to ${gx[1][1]} times the lot`:''}. The plan sets density, not height. Going above today's zoning still needs the District's approval.`:
  k==='w'?`${on?'This spot is':'Land within 60 m is'} between about Vine St and Clark Dr, 1st and 16th Ave, where the <a href="https://vancouver.ca/home-property-development/broadway-plan.aspx" target="_blank" rel="noopener">Broadway Plan</a> supports rezoning for apartments and towers. Heights vary by block, so read the plan for this one.`:
  stop?`${far(stop[0])} from ${esc(stop[1])}. The City's <a href="https://guidelines.vancouver.ca/policy-rezoning-transit-oriented-areas.pdf" target="_blank" rel="noopener">transit-oriented areas policy</a> lets owners apply to rezone for up to ${stop[2]} storeys at this distance. Distances here are straight lines from the station point, so confirm the tier near an edge.`:
  k==='v'?`${on?'This lot is':'Lots within 60 m are'} in a City priority growth area. The zoning bylaw allows apartments up to 6 storeys there on large enough lots, and up to 4 storeys on other general residential lots.`:
  k==='t'?`${on?'This lot is':'Lots within 60 m are'} within 400 m of ${esc(gx[1][1])}. Provincial rules let taller buildings go closest to the exchange, so check the exact tier.`:
  k==='s'?`${on?'This lot is':'Lots within 60 m are'} in Saanich's ${esc(gx[1][1]||'primary')} growth area, where more height and density are planned.`:
  vic&&/^GRD-1/.test(zone)?'General residential zoning allows buildings of 3 or more homes up to 4 storeys.':vic?`This lot is zoned ${esc(zone||'unknown')}, so read the bylaw for its height limit.`:(van&&!inVan)||(bur&&!inBur)||(nv&&!inNv)||(rm&&!inRm)?`Only ${City.now.area} is covered.`:saan?'Small multi-unit housing may still be allowed. Check with Saanich.':zs.length?'':(inBur||inNv||inRm)&&zone?`This lot is zoned ${esc(zone)}, which has no simple height limit. See Zoning under Property.`:`No height data was found for ${esc(muni||'this area')}. Ask the municipality what can be built next door.`,
  shownZ.length?list(shownZ.map(([m,z])=>[esc(z[0]),m?far(m):unsure?'at the pin':'this lot',esc(z[4])])):'',
  zs.length>shownZ.length?`${zs.length-shownZ.length} more zones within 60 m.`:'',
  muni==='Esquimalt'&&zs.length?note('Esquimalt measures a sloped roof to its midpoint, so the peak can be higher. Council asked in July 2026 for changes to the 3 and 4 home rules.'):'',
  note('What is allowed is not what will be built. Confirm with the municipality.')],'dev');
 // amenities: the closest of each kind
 const spot={};for(const k of ['groc','cafe','rest','pub','school','rec','pool','lib','beach'])spot[k]=near(am.pts.filter(a=>a[2]===k),a=>flat(lat,lon,a[0],a[1]));
 const superm=spot.groc.find(([,a])=>a[4]==='Supermarket'),small=spot.groc.find(([,a])=>a[4]!=='Supermarket');
 const pk=near(am.parks,p=>Math.min(...p[2].map(r=>inRing(lat,lon,r)?0:lineDist(r,lat,lon))));
 const safe=near(bk.lines.filter(l=>l[0]<2),l=>lineDist(l[2],lat,lon))[0];
 h+=row('amen','Amenities',`Supermarket, ${far(superm[0])}`,superm[0]<=1000?'ok':'',[
  list([...[superm,small].filter(Boolean).map(([m,a])=>[esc(a[3]),far(m),esc(a[4]||'Groceries')]),...spot.cafe.slice(0,1).map(([m,a])=>[esc(a[3]),far(m),'Coffee']),...spot.rest.slice(0,1).map(([m,a])=>[esc(a[3]),far(m),esc(a[4]||'Restaurant')]),...spot.pub.slice(0,1).map(([m,a])=>[esc(a[3]),far(m),esc(a[4]||'Pub')]),...spot.school.slice(0,2).map(([m,a])=>[esc(a[3]),far(m),`School: ${esc(a[4].toLowerCase())}`]),[esc(pk[0][1][0]||'Unnamed park'),far(pk[0][0]),`Park, ${pk[0][1][1]} ha`],...spot.rec.slice(0,1).map(([m,a])=>[esc(a[3]),far(m),pooled(am,a)?'Rec centre with indoor pool':'Rec centre']),...spot.pool.slice(0,pooled(am,spot.rec[0][1])?0:1).map(([m,a])=>[esc(a[3]),far(m),'Indoor pool']),...spot.lib.slice(0,1).map(([m,a])=>[esc(a[3]),far(m),'Library']),...spot.beach.slice(0,1).map(([m,a])=>[esc(a[3]),far(m),'Beach']),[esc(bk.names[safe[1][1]]||(safe[1][0]?'Separated bike lane':'Bike trail or path')),far(safe[0]),`Bike route: ${BIKE[safe[1][0]][1].toLowerCase()}`]]),
  van?'The closest school is not always the catchment school. Check the address on the <a href="https://www.vsb.bc.ca/catchment-boundaries" target="_blank" rel="noopener">school district\'s catchment page</a>.':bur?'The closest school is not always the catchment school. Check the address with the <a href="https://mybaragar.com/index.cfm?event=page.SchoolLocatorPublic&amp;DistrictCode=BC41" target="_blank" rel="noopener">school district locator</a>.':nv?'The closest school is not always the catchment school. Check the address with the <a href="https://www.sd44.ca/Schools/SchoolLocator" target="_blank" rel="noopener">school district locator</a>.':rm?'The closest school is not always the catchment school. Check the address with the <a href="https://facilities.sd38.bc.ca/where_is_my_school" target="_blank" rel="noopener">school district locator</a>.':'',
  note('Straight-line distances. Shops, restaurants and pubs come from business listings and may be out of date.')],'amen');
 h+=schoolRow(sc,lat,lon,row);
 // sirens
 const si=near(d.fac,f=>flat(lat,lon,f[0],f[1])),er=near(d.em,e=>lineDist(e[1],lat,lon))[0];
 const onRoute=vic&&er&&er[0]<=60;
 h+=row('sirens','Sirens',`${esc(si[0][1][3].replace(/^(Ambulance station),.*/,'$1'))}, ${far(si[0][0])}`,si[0][0]<=250||onRoute&&er[1][0]===1?'warn':'ok',[
  list(si.slice(0,3).map(f=>[esc(f[1][3]),far(f[0])])),
  onRoute?`A City ${er[1][0]===1?'primary':'secondary'} emergency response route runs ${far(er[0])} away.`:vic?'No City emergency response route within 60 m.':main?'':'Emergency routes are only included for the City of Victoria.',
  note('Hospital emergency departments, fire halls, police and ambulance stations.')],'svc');
 return h;
}
// Multi-home lots at every zoom. Houses are drawn lot by lot up close, and as whole blocks (data/house-blocks.json) further out.
const loadBlocks=c=>City.load('data/house-blocks.json',b=>b.map(p=>p.map(dec)),c);
function homesLayer(hm,d,opacity){
 // near solid at the default strength, so the map matches its legend
 const renderer=L.canvas({pane:'hazard'}),houses=L.featureGroup(),solid=v=>Math.min(1,v*1.8);let v=opacity,run=0,far;
 const fill=(p,t)=>L.polygon(p,{renderer,stroke:false,fillColor:HOME[t][0],fillOpacity:solid(v),interactive:false});
 const lots=t=>hm.multi.filter(m=>m[0]===t).map(m=>fill(m[2].map(r=>[r]),t));
 const group=parts({h1:[houses],h2:lots(2),h3:lots(3),h4:lots(4),h5:lots(5),
  tall:d.tall.map(t=>L.polygon(t[1],{pane:'overlines',color:'#fff',weight:1,fillColor:TALL,fillOpacity:.9,fixed:true,interactive:false}))});
 async function draw(){
  const map=this._map||this,me=++run;let next;
  if(map.getZoom()<16){if(far&&houses.hasLayer(far))return;const b=(await Promise.all(City.shown.map(loadBlocks))).flat();next=[far=far||fill(b,1)]}
  else next=(await Lots.shown(map.getBounds())).filter(l=>hm.tiles[l.city][l.tile][l.i]==='1').map(l=>fill(l.ll,1));
  if(me!==run)return;
  houses.clearLayers();for(const l of next)houses.addLayer(l.setStyle({fillOpacity:solid(v)}));
 }
 const redraw=function(){draw.call(this).catch(()=>{})};
 group.on('add',function(){this._map.on('moveend',redraw);redraw.call(this)}).on('remove',function(){run++;this._map.off('moveend',redraw)});
 const strength=group.strength;
 group.strength=x=>{v=x;strength(solid(x))};
 return group;
}
// Lines from a spot to the apartments its result lists, each labelled with the same distance. A line hidden behind a closer one
// to the same kind of building is left out.
async function links(lat,lon,unsure){
 const g=L.layerGroup(),drawn=[];g.ends=[];
 for(const {a,m,next,at} of await apartments(lat,lon,unsure)){
  if(!m)continue;
  const dy=at[0]-lat,dx=(at[1]-lon)*Math.cos(lat*Math.PI/180),way=Math.atan2(dy,dx);
  if(drawn.some(([t,w])=>t===a[0]&&Math.cos(way-w)>.9))continue;
  drawn.push([a[0],way]);g.ends.push(at);
  for(const [color,weight] of [['#fff',5],['#14203a',2]])g.addLayer(L.polyline([[lat,lon],at],{pane:'dots',color,weight,interactive:false}));
  g.addLayer(L.circleMarker(at,{pane:'dots',radius:4,color:'#fff',weight:1.5,fillColor:'#14203a',fillOpacity:1,interactive:false}));
  // a short line has its label beside it; a longer one carries it, so it is plain which line it belongs to
  const flatter=Math.abs(dx)>Math.abs(dy),k=m>100?.65:.5;
  g.addLayer(L.circleMarker([lat+(at[0]-lat)*k,lon+(at[1]-lon)*k],{pane:'dots',radius:0,stroke:false,interactive:false}).bindTooltip(next?'Next door':far(m),{permanent:true,className:'distance',...m>100?{direction:'center'}:flatter?{direction:'top',offset:[0,-2]}:{direction:'right',offset:[4,0]}}));
 }
 return g;
}
// a layer made of parts the legend can switch off: {kind: [Leaflet layers]}
function parts(kinds){
 const all=Object.fromEntries(Object.entries(kinds).map(([k,a])=>[k,L.layerGroup(a)])),group=L.layerGroup(Object.values(all));
 group.toggle=k=>group.hasLayer(all[k])?group.removeLayer(all[k]):group.addLayer(all[k]);
 group.shows=k=>group.hasLayer(all[k]);
 group.strength=v=>{for(const g of Object.values(all))g.eachLayer(x=>{const o=x.options;if(!o.fixed)x.setStyle(o.stroked?{opacity:v}:{fillOpacity:o.half?v/2:v})})};
 return group;
}
// Catchment outlines with each school named. Starts with elementary, since the three levels overlap.
function catchments(sc,dot,opacity){
 const g=parts(Object.fromEntries(Object.entries(SCHOOL).map(([k,[c,t]])=>[k,sc[k].flatMap(([n,lat,lon,ring],i,all)=>[
  L.polygon(ring,{pane:'overlines',color:c,weight:3,opacity,stroked:true,fill:false,interactive:false}),
  ...(all.findIndex(x=>x[0]===n)===i?[dot(lat,lon,c,`<b>${esc(n)}</b><br>${t} catchment school`).bindTooltip(esc(n),{permanent:true,direction:'right',offset:[6,0],className:'school'})]:[])])])));
 g.toggle('mi');g.toggle('se');
 return g;
}
// One city's data, or the lists of several put together. Files reach a little past the city's edge, so a thing in two of them is kept once.
function together(files){
 if(files.length===1)return files[0];
 const once=a=>{const had=new Set();return a.filter(x=>{const k=JSON.stringify(x);return!had.has(k)&&had.add(k)})};
 return Array.isArray(files[0])?once(files.flat()):Object.fromEntries(Object.keys(files[0]).filter(k=>Array.isArray(files[0][k])).map(k=>[k,once(files.flatMap(f=>f[k]||[]))]));
}
// Leaflet layers for every city on the map. Lines take the colour slider; dots carry the details in a popup.
async function layers(opacity){
 const cities=City.shown,vic=City.is('vic');
 const [d,hm,am,bk,bs,sc]=await Promise.all([...[load,loadHomes,loadAmen,loadBike,loadBuilds].map(f=>Promise.all(cities.map(f)).then(together)),loadSchools()]),dot=(lat,lon,c,html,r=6)=>L.circleMarker([lat,lon],{pane:'dots',radius:r,color:'#fff',weight:1.5,fillColor:c,fillOpacity:1,fixed:true,bubblingMouseEvents:false}).bindPopup(html,{maxWidth:260});
 const line=(p,c,w)=>L.polyline(p,{pane:'overlines',color:c,weight:w,opacity,stroked:true,interactive:false});
 const roads=c=>d.roads.filter(r=>r[0]===c).map(r=>line(r[2],COL[c],{1:3,2:5,3:6}[c]));
 const project=p=>dot(p[0],p[1],STAGE[p[6]][0],`<b>${esc(p[2]||'Address not given')}</b><br>${size(p)}<br>${status(p)}<br>${esc(p[3])}<br>${source(p)}`,p[4]>=10?9:p[4]<0&&!p[5]?5:7);
 const place=k=>am.pts.filter(a=>a[2]===k&&!(k==='rec'&&pooled(am,a))).map(a=>dot(a[0],a[1],AMEN[k][0],`<b>${esc(a[3])}</b><br>${a[4]&&(k==='rest'||k==='pub')?esc(a[4]):AMEN[k][1]+(a[4]?`: ${esc(a[4].toLowerCase())}`:'')}`,k==='cafe'||k==='rest'?4:6));
 const shut=am.pts.filter(a=>a[2]==='shut').map(a=>dot(a[0],a[1],'#fff',`<b>${esc(a[3])}</b><br>${esc(a[4])}`).setStyle({color:AMEN.pool[0],weight:2.5}));
 return{
  traffic:parts({c1:roads(1),c2:roads(2),c3:roads(3),count:d.counts.filter(c=>c[3]>=2000).map(c=>dot(c[0],c[1],'#14161a',`<b>${esc(c[2]||'Street')}</b><br>${esc(count(c))}`,4))}),
  dev:parts({small:bs.map(b=>dot(b[0],b[1],BUILD,`<b>${esc(b[2])}</b><br>${esc(b[4])}<br>${esc(b[6])}<br><a href="${esc(b[7])}" target="_blank" rel="noopener">${esc(b[8])}</a>`,4)),grow:d.grow.map(g=>L.polygon(g[2],{pane:'hazard',color:GROW,weight:1,fillOpacity:opacity*.5,half:true,interactive:false})),
   ...Object.fromEntries([0,1,2,3].map(i=>['s'+i,d.props.filter(p=>p[6]===i).map(project)]))}),
  homes:homesLayer({multi:hm.multi,tiles:Object.fromEntries(await Promise.all(cities.map(async c=>[c.id,(await loadHomes(c)).tiles])))},d,opacity),
  amen:parts({park:am.parks.map(p=>L.polygon(p[2].map(r=>[r]),{pane:'hazard',color:AMEN.park[0],weight:1,fillOpacity:opacity,interactive:false})),
   ...Object.fromEntries(['rest','cafe','pub','beach','rec','lib','pool','school','groc'].map(k=>[k,k==='pool'?[...place(k),...shut]:place(k)]))}),
  ...(vic?{}:{transit:await Transit.layer(opacity,{parts,dot,esc})}),
  bike:parts(Object.fromEntries([3,2,1,0].map(c=>['b'+c,[L.polyline(bk.lines.filter(l=>l[0]===c).map(l=>l[2]),{pane:'overlines',color:BIKE[c][0],weight:c<2?4:3,opacity,stroked:true,dashArray:c===3?'6 5':null,interactive:false})]]))),
  ...(sc?{school:catchments(sc,dot,opacity)}:{}),
  svc:parts({route:d.em.map(e=>line(e[1],SVC.p[0],e[0]===1?4:2)),...Object.fromEntries(Object.keys(SVC).map(k=>[k,d.fac.filter(f=>f[2]===k).map(f=>dot(f[0],f[1],SVC[k][0],`<b>${esc(f[3])}</b><br>${SVC[k][1]}${f[4]?`<br>${esc(f[4])}`:''}`,7))]))})
 };
}
const LEGEND={
 traffic:[key(COL[3],'Highway',0,'','c3'),key(COL[2],'Arterial',0,'','c2'),key(COL[1],'Collector',0,'','c1'),key('#14161a','Traffic count over 2,000 (tap)',1,'','count')],
 dev:[...[1,2,3,0].map(i=>key(STAGE[i][0],STAGE[i][1],1,STAGE[i][2],'s'+i)),key(BUILD,'Small build',1,'A new house, garden suite, small multiplex, lot split, demolition or major addition. Victoria, Saanich, Oak Bay and part of Esquimalt only.','small'),key(GROW,'Growth area',0,'Municipal plans or provincial rules allow taller buildings here. Nothing may be proposed yet.','grow')],
 homes:[...HOME.map((t,i)=>t&&key(t[0],t[1],0,t[2],'h'+i)).slice(1).reverse(),key(TALL,'Any building, 5+ storeys',0,'The outline of any building of 5 or more storeys, including offices and hotels. The data has gaps.','tall')],
 amen:Object.entries(AMEN).map(([k,a])=>key(a[0],a[1],k!=='park',a[2],k)),
 bike:[...BIKE.map((b,i)=>key(b[0],b[1],0,b[2],'b'+i)),'<span>Outside the City of Victoria: Capital Regional District Bike Map.</span>'],
 school:[...Object.entries(SCHOOL).map(([k,[c,t,tip]])=>key(c,t,0,tip,k)),'<span>Greater Victoria School District only.</span>'],
 svc:[...Object.entries(SVC).map(([k,[c,t]])=>key(c,t,1,'',k)),key(SVC.p[0],'City emergency route',0,'','route')]
};
// the same legends in Vancouver, Burnaby, Richmond and North Vancouver, which share a map and where the data has other gaps
const retell=(k,from,to)=>LEGEND[k].map(t=>{if(!t.includes(`data-kind="${from}"`))return t;return to});
const VAN={...LEGEND,
 traffic:LEGEND.traffic.filter(t=>!t.includes('data-kind="count"')),
 dev:[key(STAGE[1][0],'Applied',1,'Not in Vancouver. An application is in review. Nothing is approved and it may never be built.','s1'),
  key(STAGE[2][0],'At council',1,'Not in Vancouver. The project has been to Council. More approvals are still needed.','s2'),
  key(STAGE[3][0],'Approved',1,'A building permit is issued or, in Burnaby or North Vancouver, the rezoning or development permit is approved. Construction can be close, under way or done. Vancouver rezoning applications are not included.','s3'),
  key(STAGE[0][0],STAGE[0][1],1,'North Vancouver only. '+STAGE[0][2],'s0'),
  key(BUILD,'Small build',1,'A new house, laneway house, duplex or multiplex, or a demolition, permitted in the past year, or in Richmond two years. In North Vancouver, only lot splits and small projects that needed the City\'s approval.','small'),
  key(GROW,'Planned to grow',0,'Vancouver: transit areas and the Broadway Plan. Burnaby: land the community plan marks for 4 or more storeys. Richmond: land it marks for 3 or more. North Vancouver: land the community plans mark for apartments, or in the City for 16 m or more. Nothing may be proposed yet.','grow')],
 bike:LEGEND.bike.slice(0,-1).map((t,i)=>i===2?key(BIKE[2][0],'Painted lane',0,'A painted line only.','b2'):t),
 svc:LEGEND.svc.slice(0,-1)};
VAN.homes=retell('homes','h1',key(HOME[1][0],HOME[1][1],0,'Single homes and duplexes, including houses with a suite.','h1')).map(t=>t.includes('data-kind="h2"')?key(HOME[2][0],'Three or four homes',0,'A triplex or fourplex, or a house with a suite and a laneway house.','h2'):t);
VAN.transit=Transit.legend(key);
window.Area={rows,layers,links,get LEGEND(){return{vic:LEGEND,van:VAN}[City.region.id]},key};
})();
