// Transit for Vancouver, Burnaby, Richmond and North Vancouver: how well served a spot is, the heat map of the same score, and the routes. Data: data/transit.json,
// made from TransLink's schedule. The result line and the heat map share score(), so they always agree.
(function(){
const KY=111320,LINE={'Expo Line':'#0033a0','Millennium Line':'#e6b800','Canada Line':'#007c9f'},RAPID='#00843d',FREQ='#4d5358',SOON='#161616',SEABUS='#746661';
// Index: band() of a score. Violet, because on this site green to red means safe to dangerous, and little transit is not a danger.
const BANDS=[['#ece6f5','Little','No bus within a walk, or one that comes only now and then.',0],['#cdb9e8','Some','Usually one regular bus route within a walk.',2.5],['#a684d6','Good','A few regular bus routes, or a longer walk to SkyTrain.',5],['#7a49b8','Very good','Many buses close by, or SkyTrain a short walk away.',10],['#451a80','Excellent','SkyTrain at the doorstep, usually with frequent buses too.',20]];
const band=s=>BANDS.findLastIndex(b=>s>=b[3]);
// Transport for London's PTAL method: 30 / (walk + wait) minutes for each route, the best route counting in full and the rest by half,
// trains and buses apart. SkyTrain counts double, which is this site's own choice: it is faster than a bus and skips traffic. Walks are the straight line plus 30%, at 80 m a minute. The wait is half the gap between
// weekday daytime departures, plus 2 minutes for buses running late or 0.75 for trains.
const DETOUR=1.3,PACE=80,MODE={sky:{max:960,late:.75,worth:2},rail:{max:960,late:.75,worth:1},bus:{max:640,late:2,worth:1}};
const reach=m=>MODE[m].max/DETOUR;
const serve=(d,m,f)=>MODE[m].worth*30/(d*DETOUR/PACE+30/f+MODE[m].late);
const dec=r=>{const o=[];let x=0,y=0;for(let i=0;i<r.length;i+=2){x+=r[i];y+=r[i+1];o.push([48.3+y/1e5,-123.7+x/1e5])}return o};
const load=c=>City.load('data/transit.json',t=>{
 t.modes=t.routes.map(r=>({sky:'sky',other:'rail'})[r[1]]||'bus');
 // per hour: weekday 7 am to 7 pm, weekday evening to 11 pm, Sunday 9 am to 7 pm
 t.stops=t.stops.map(([x,y,name,e])=>{const runs=[];for(let i=0;i<e.length;i+=4)runs.push({r:e[i],day:e[i+1]/10,eve:e[i+2]/10,sun:e[i+3]/10});return{lat:48.3+y/1e5,lon:-123.7+x/1e5,name,runs}});
 t.edge=t.edge.map(dec);for(const l of t.lines)l[2]=dec(l[2]);return t},c);
// several cities' routes and stops as one, for drawing. Each file numbers its routes its own way, so they are renumbered.
function together(ts){
 if(ts.length===1)return ts[0];
 const o={routes:[],modes:[],stops:[],lines:[],soon:[]},had=new Set(),fresh=x=>{const k=JSON.stringify(x);return!had.has(k)&&had.add(k)};
 for(const t of ts){
  const to=t.routes.map((r,i)=>{let n=o.routes.findIndex(x=>x[0]===r[0]&&x[1]===r[1]);if(n<0){n=o.routes.push(r)-1;o.modes.push(t.modes[i])}return n});
  for(const s of t.stops)if(fresh([s.lat,s.lon,s.name]))o.stops.push({...s,runs:s.runs.map(u=>({...u,r:to[u.r]}))});
  o.lines.push(...t.lines.filter(fresh));o.soon.push(...t.soon.filter(fresh));
 }
 return o;
}
const total=(best,modes)=>{const top={rail:0,bus:0};let sum=0;for(let r=0;r<best.length;r++){const v=best[r],k=modes[r]==='bus'?'bus':'rail';sum+=v/2;if(v>top[k])top[k]=v}return sum+(top.rail+top.bus)/2};
// everything within reach of a spot: the score, and for each route the stop that serves it best
function score(t,lat,lon){
 const kx=KY*Math.cos(lat*Math.PI/180),best=new Float32Array(t.routes.length),at={};
 for(const s of t.stops){const d=Math.hypot((s.lat-lat)*KY,(s.lon-lon)*kx);if(d>reach('sky'))continue;
  for(const u of s.runs){const m=t.modes[u.r];if(d>reach(m)||!u.day)continue;const v=serve(d,m,u.day);if(v>best[u.r]){best[u.r]=v;at[u.r]={...u,s,d,v}}}}
 return{s:total(best,t.modes),routes:Object.values(at).sort((a,b)=>b.v-a.v)};
}
// the same score on a 50 m grid over the city: {w, h, v, north, west, dy, dx} with v by row from the north
function field(t){
 const pts=t.edge.flat(),la=pts.map(p=>p[0]),lo=pts.map(p=>p[1]),south=Math.min(...la),north=Math.max(...la),west=Math.min(...lo),east=Math.max(...lo);
 const kx=KY*Math.cos((south+north)/2*Math.PI/180),dy=50/KY,dx=50/kx,w=Math.ceil((east-west)/dx)+1,h=Math.ceil((north-south)/dy)+1,n=t.routes.length,best=new Float32Array(w*h*n),v=new Float32Array(w*h);
 for(const s of t.stops)for(const u of s.runs){if(!u.day)continue;const m=t.modes[u.r],R=reach(m),k=Math.ceil(R/50),cx=(s.lon-west)/dx,cy=(north-s.lat)/dy;
  for(let y=Math.max(0,Math.floor(cy)-k);y<=Math.min(h-1,cy+k);y++)for(let x=Math.max(0,Math.floor(cx)-k);x<=Math.min(w-1,cx+k);x++){
   const d=Math.hypot(x-cx,y-cy)*50;if(d>R)continue;const i=(y*w+x)*n+u.r,z=serve(d,m,u.day);if(z>best[i])best[i]=z}}
 for(let i=0;i<w*h;i++)v[i]=total(best.subarray(i*n,i*n+n),t.modes);
 return{w,h,v,north,west,dy,dx};
}
const every=f=>f>=20?'2 to 3':f>=1.5?`${Math.round(60/f)}`:f>=.75?'about 60':f>0?'over 60':'';
// one quiet line: "Every 9 min by day, 15 evenings, 11 Sundays"
const often=u=>[u.day?`every ${every(u.day)} min by day`:'none by day',u.eve?`${every(u.eve)} evenings`:'none evenings',u.sun?`${every(u.sun)} Sundays`:'none Sundays'].join(', ');
const cap=s=>s[0].toUpperCase()+s.slice(1);
const title=(t,u)=>t.modes[u.r]!=='bus'?t.routes[u.r][0]:/^R\d/.test(t.routes[u.r][0])?`RapidBus ${t.routes[u.r][0]}`:t.routes[u.r][0]==='99'?'99 B-Line':`Bus ${t.routes[u.r][0]}`;
const OPENING='<a href="https://news.gov.bc.ca/releases/2026TT0101-001113" target="_blank" rel="noopener">Broadway Subway</a>';
// The result line. ui: the helpers of area.js
async function rows(lat,lon,row,covered,{list,note,far,flat,esc}){
 const t=await load();
 if(!covered)return row('transit','Transit','No data here','none',[`Only ${City.now.area} is covered.`],'transit');
 const {s,routes}=score(t,lat,lon),b=band(s),fast=u=>t.routes[u.r][1]==='sky'||t.routes[u.r][0]==='SeaBus',near=t.stops.filter(x=>x.name&&x.runs.some(fast)).map(x=>[flat(lat,lon,x.lat,x.lon),x]).sort((a,c)=>a[0]-c[0])[0];
 const walk=near[0]<=reach('sky'),ferry=!near[1].runs.some(u=>t.routes[u.r][1]==='sky'),buses=routes.filter(u=>t.modes[u.r]==='bus'),top=buses[0],name=top&&title(t,top);
 const soon=t.soon.map(x=>[flat(lat,lon,x[1],x[2]),x]).sort((a,c)=>a[0]-c[0])[0];
 return row('transit','Transit',`${BANDS[b][1]}${walk?`, ${far(near[0])} to ${ferry?'SeaBus':'SkyTrain'}`:top?`, ${far(top.d)} to ${name.replace('Bus','bus')}`:''}`,b>=2?'ok':'',[
  list([[`${esc(near[1].name)} ${ferry?'SeaBus terminal':'station'}`,far(near[0]),near[1].runs.filter(fast).map(u=>`${esc(t.routes[u.r][0])}: ${often(u)}`).join('<br>')+(walk?'':'<br>Too far to count in the score.')],
   ...buses.slice(0,5).map(u=>[title(t,u),far(u.d),cap(often(u))])]),
  buses.length>5?`${buses.length-5} more bus routes within a walk: ${buses.slice(5).map(u=>t.routes[u.r][0]).join(', ')}.`:'',
  !buses.length?'No bus stop within about 490 m.':'',
  soon&&soon[0]<=reach('sky')?`The ${OPENING} is due to open in fall 2027, with a stop at ${esc(soon[1][0])}, ${far(soon[0])} away. It is not counted yet.`:'',
  note('From the TransLink schedule that starts 4 January 2027. The score weighs the walk and the wait for every route within reach on a weekday, using London\'s PTAL method with SkyTrain counted double. By day is 7 am to 7 pm, evening is to 11 pm. Distances are straight lines, so hills, tracks and highways can make the walk longer.'),
  note('Route and arrival data used in this product or service is provided by permission of TransLink. TransLink assumes no responsibility for the accuracy or currency of the Data used in this product or service.')],'transit');
}
// The map layer. ui: the helpers of area.js
async function layer(opacity,{parts,dot,esc}){
 const ts=await Promise.all(City.shown.map(load)),t=together(ts),off=new Set(),all=()=>[...Array(BANDS.length).keys()].map(i=>'h'+i);
 const wide=(p,color,weight)=>[['#fff',weight+3],[color,weight]].map(([c,w])=>L.polyline(p,{pane:'overlines',color:c,weight:w,fixed:true,interactive:false}));
 const named=(lat,lon,name,html,c)=>dot(lat,lon,c,html).bindTooltip(esc(name),{permanent:true,direction:'right',offset:[6,0],className:'school station'});
 const skies=t.stops.filter(s=>s.name&&s.runs.some(u=>t.routes[u.r][1]==='sky')),first=s=>t.routes[s.runs.find(u=>t.routes[u.r][1]==='sky').r][0];
 const station=s=>named(s.lat,s.lon,s.name,`<b>${esc(s.name)} station</b><br>${s.runs.map(u=>`${esc(t.routes[u.r][0])}: ${often(u)}`).join('<br>')}`,LINE[first(s)]);
 const lines=f=>t.lines.filter(f).map(l=>l[2]);
 // route numbers every 2 km or so; routes that share a street share a label
 const tags=[];
 for(const [kind,r,p] of t.lines){if(kind==='sky'||kind==='other')continue;let run=1000;
  for(let i=1;i<p.length;i++){const d=Math.hypot((p[i][0]-p[i-1][0])*KY,(p[i][1]-p[i-1][1])*KY*.6527);let go=2000-run;
   for(;go<=d;go+=2000){const k=go/d,q=[p[i-1][0]+(p[i][0]-p[i-1][0])*k,p[i-1][1]+(p[i][1]-p[i-1][1])*k],by=tags.find(g=>g.kind===kind&&Math.hypot((g.q[0]-q[0])*KY,(g.q[1]-q[1])*KY*.6527)<250);
    if(by)by.r.add(r);else tags.push({kind,q,r:new Set([r])})}
   run=2000-(go-d)}}
 const numbers=r=>{r.sort((a,b)=>a.localeCompare(b,'en',{numeric:true}));return r.length>4?`${r.slice(0,3).join(' · ')} +${r.length-3}`:r.join(' · ')};
 const tag=kind=>tags.filter(g=>g.kind===kind).map(g=>L.circleMarker(g.q,{pane:'dots',radius:0,stroke:false,fixed:true,interactive:false}).bindTooltip(numbers([...g.r]),{permanent:true,direction:'center',className:`routeno ${kind}`}));
 const g=parts({freq:[...wide(lines(l=>l[0]==='freq'),FREQ,2),...tag('freq')],rapid:[...wide(lines(l=>l[0]==='rapid'),RAPID,5),...tag('rapid')],
  ...(t.soon.length?{soon:[L.polyline([[49.26578,-123.07896],...t.soon.map(s=>[s[1],s[2]])],{pane:'overlines',color:SOON,weight:3,dashArray:'6 7',fixed:true,interactive:false}),...t.soon.filter(s=>!skies.some(k=>Math.hypot(k.lat-s[1],k.lon-s[2])<.001)).map(s=>named(s[1],s[2],s[0],`<b>${esc(s[0])} station</b><br>${OPENING}, due to open in fall 2027`,'#fff').setStyle({color:SOON,weight:2.5}))]}:{}),
  ...(t.lines.some(l=>l[1]==='SeaBus')?{seabus:[...wide(lines(l=>l[1]==='SeaBus'),SEABUS,4),...t.stops.filter(s=>s.name&&!skies.includes(s)&&s.runs.some(u=>t.routes[u.r][0]==='SeaBus')).map(s=>named(s.lat,s.lon,s.name,`<b>${esc(s.name)} SeaBus terminal</b><br>${s.runs.filter(u=>t.routes[u.r][0]==='SeaBus').map(u=>cap(often(u))).join('<br>')}`,SEABUS))]}:{}),
  ...Object.fromEntries(Object.entries(LINE).filter(([n])=>t.lines.some(l=>l[1]===n)).map(([n,c])=>[n.split(' ')[0].toLowerCase(),[...wide(lines(l=>l[1]===n),c,5),...skies.filter(s=>first(s)===n).map(station)]]))});
 // the heat map is painted when first shown, four pixels to a grid step, one picture for each city, cut to its edge
 const heats=[],fs=[];const solid=v=>Math.min(1,v*1.4);let v=opacity;
 function paint(){ts.forEach(paintOne)}
 function paintOne(t,c){
  const f=fs[c]||(fs[c]=field(t)),Z=4,W=(f.w-1)*Z,H=(f.h-1)*Z,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d'),im=x.createImageData(W,H);
  const rgb=BANDS.map(b=>[1,3,5].map(i=>parseInt(b[0].slice(i,i+2),16))),show=BANDS.map((_,i)=>!off.has('h'+i));
  for(let y=0;y<H;y++){const j=y/Z|0,b=(y+.5)/Z-j;for(let X=0;X<W;X++){const i=X/Z|0,a=(X+.5)/Z-i,o=j*f.w+i;
   const n=band((f.v[o]*(1-a)+f.v[o+1]*a)*(1-b)+(f.v[o+f.w]*(1-a)+f.v[o+f.w+1]*a)*b);if(show[n])im.data.set([...rgb[n],255],(y*W+X)*4)}}
  x.putImageData(im,0,0);x.globalCompositeOperation='destination-in';x.beginPath();
  for(const r of t.edge){r.forEach(([a,o],i)=>x[i?'lineTo':'moveTo']((o-f.west)/f.dx*Z,(f.north-a)/f.dy*Z));x.closePath()}x.fill();
  const url=cv.toDataURL();
  if(heats[c])heats[c].setUrl(url);else g.addLayer(heats[c]=L.imageOverlay(url,[[f.north-(f.h-1)*f.dy,f.west],[f.north,f.west+(f.w-1)*f.dx]],{pane:'hazard',opacity:solid(v),fixed:true,attribution:'Transit data by permission of TransLink'}));
 }
 const {toggle,shows,strength}=g,close=function(){(this._map||this).getContainer().classList.toggle('wide',(this._map||this).getZoom()<14)};
 g.toggle=k=>{if(!all().includes(k))return toggle(k);off.has(k)?off.delete(k):off.add(k);paint()};
 g.shows=k=>all().includes(k)?!off.has(k):shows(k);
 g.strength=x=>{v=x;strength(x);for(const h of heats)h.setOpacity(solid(x))};
 g.on('add',function(){if(!heats.length)paint();this._map.on('zoomend',close);close.call(this)}).on('remove',function(){this._map.off('zoomend',close)});
 return g;
}
function legend(key){
 return[...BANDS.map((b,i)=>key(b[0],b[1],0,`${b[2]}`,'h'+i)).reverse(),
  key(LINE['Expo Line'],'Expo Line',0,'SkyTrain.','expo'),key(LINE['Millennium Line'],'Millennium Line',0,'SkyTrain.','millennium'),key(LINE['Canada Line'],'Canada Line',0,'SkyTrain.','canada'),key(SOON,'Opening 2027',0,'The Broadway Subway, due in fall 2027. The line is drawn roughly and is not in the score.','soon'),
  key(SEABUS,'SeaBus',0,'The ferry between Lonsdale Quay and Waterfront station.','seabus'),key(RAPID,'RapidBus and 99 B-Line',0,'Express buses with fewer stops.','rapid'),key(FREQ,'Frequent bus',0,'Every 15 minutes or better, all day, every day. Only that stretch of the route is drawn.','freq')];
}
window.Transit={rows,layer,legend,score,field,load,band,BANDS};
})();
