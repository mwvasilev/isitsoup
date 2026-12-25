// Neighbourhood results and layers: traffic, development, services. Data: data/area.json.
// Lines are delta-encoded [x, y, dx, dy, ...] in 1e-5 degrees from (-123.7, 48.3).
(function(){
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dec=r=>{const o=[];let x=0,y=0;for(let i=0;i<r.length;i+=2){x+=r[i];y+=r[i+1];o.push([48.3+y/1e5,-123.7+x/1e5])}return o};
const COL={3:'#7f1d1d',2:'#d9480f',1:'#e8a317'},ROAD={3:'Highway',2:'Arterial',1:'Collector'};
const DEV={tall:'#4a4f78',prop:'#c2255c',permit:'#e8590c',grow:'#9775c9',closed:'#8a9097'};
const SVC={h:['#c62828','Hospital emergency'],f:['#e8590c','Fire hall'],p:['#1c5fb8','Police station'],a:['#c2255c','Ambulance station'],s:['#6a4c93','Shelter or supportive housing'],c:['#2b7a78','Harm reduction service']};
let data;
const load=()=>data||(data=fetch('data/area.json').then(r=>{if(!r.ok)throw r.status;return r.json()}).then(d=>{
 for(const r of d.roads)r[2]=dec(r[2]);for(const e of d.em)e[1]=dec(e[1]);for(const t of d.tall)t[1]=dec(t[1]);for(const g of d.grow)g[2]=g[2].map(dec);return d}).catch(e=>{data=null;throw e}));
const num=n=>n.toLocaleString('en-CA');
const flat=(a,b,c,d)=>Math.hypot((a-c)*111320,(b-d)*111320*Math.cos(a*Math.PI/180));
function lineDist(line,lat,lon){const ky=111320,kx=ky*Math.cos(lat*Math.PI/180);let best=Infinity;for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i],ax=(a[1]-lon)*kx,ay=(a[0]-lat)*ky,dx=(b[1]-a[1])*kx,dy=(b[0]-a[0])*ky,t=Math.max(0,Math.min(1,-(ax*dx+ay*dy)/((dx*dx+dy*dy)||1)));best=Math.min(best,Math.hypot(ax+t*dx,ay+t*dy))}return best}
const inRing=(lat,lon,r)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const[a,b]=r[i],[d,e]=r[j];if((a>lat)!==(d>lat)&&lon<(e-b)*(lat-a)/(d-a)+b)c=!c}return c};
const inPoly=(lat,lon,p)=>inRing(lat,lon,p[0])&&!p.slice(1).some(h=>inRing(lat,lon,h));
const far=d=>d<1000?`${Math.max(10,Math.round(d/10)*10)} m`:`${(d/1000).toFixed(1)} km`;
const near=(list,f)=>list.map(x=>[f(x),x]).sort((a,b)=>a[0]-b[0]);
const size=p=>p[4]>0&&p[5]?`${p[4]} storeys, ${num(p[5])} homes`:p[4]>0?`${p[4]} storeys`:p[5]?`${num(p[5])} homes`:'size not stated';
const count=c=>`about ${num(Math.round(c[3]/100)*100)} a day${c[5]?' in one direction':''} (${c[4]})`;
const what=f=>`${esc(f[3])}, ${SVC[f[2]][1].toLowerCase()}`;
// colour group from the wording of the status; a closed file may have been approved or dropped
const stage=s=>/^File closed/.test(s)?'closed':/permit (issued|approved|filed)|^Approved/i.test(s)?'permit':'prop';
const when=p=>esc(p[6])+(p[7]?`, ${esc(p[7])}`:'');
const PROPS=['Victoria','Saanich','Esquimalt','Oak Bay','Colwood','View Royal','Langford'];
const link=u=>u?` <a href="${esc(u)}" target="_blank" rel="noopener">Source page</a>`:'';

async function rows(lat,lon,row,lot){
 const d=await load(),[muni,zone]=lot,vic=muni==='Victoria',saan=muni==='Saanich';
 // traffic: the nearest road of each class, worst effect first
 const rd=near(d.roads,r=>lineDist(r[2],lat,lon)),big=rd.find(r=>r[1][0]>=2),any=rd[0];
 const name=r=>esc(r[1][1]||ROAD[r[1][0]]);
 const lead=big&&big[0]<=150?big:any&&any[0]<=60?any:big&&big[0]<=400?big:null;
 const cs=near(d.counts,c=>flat(lat,lon,c[0],c[1])).filter(c=>c[0]<=1500);
 const leadCount=lead&&cs.filter(c=>c[1][2]===lead[1][1]).sort((a,b)=>a[1][5]-b[1][5]||a[0]-b[0])[0],own=cs.find(c=>c[0]<=120);
 const tt=!lead?'ok':lead[1][0]>=2?lead[0]<=40?'bad':lead[0]<=100?'warn':'ok':lead[0]<=40?'warn':'ok';
 const seen=new Set(),roads=rd.filter(r=>r[0]<=400&&r[1][1]&&!seen.has(r[1][1]+r[1][0])&&seen.add(r[1][1]+r[1][0])).slice(0,4);
 let h='<h2>Neighbourhood</h2>'+row('traffic','Traffic',lead?`${name(lead)}, ${far(lead[0])}`:'None busy within 400 m',tt,[
  roads.length?roads.map(r=>`<b>${name(r)}</b>: ${ROAD[r[1][0]].toLowerCase()}, ${far(r[0])}`).join('<br>'):'',
  leadCount?`Counted on ${esc(leadCount[1][2])}, ${far(leadCount[0])} away: ${count(leadCount[1])}.`:'',
  own&&own!==leadCount?`Closest count, on ${esc(own[1][2]||'the nearest street')}: ${count(own[1])}.`:'',
  !leadCount&&!own?(vic||saan?'No recent count close by.':'Counts are only included for the City of Victoria and Saanich.'):'',
  'Road class is a proxy for traffic. Distance is to the middle of the road.'],'traffic');
 // tall buildings: 5 storeys or more
 const tl=near(d.tall,t=>inRing(lat,lon,t[1])?0:lineDist(t[1],lat,lon)),t150=tl.filter(t=>t[0]<=150),t300=tl.filter(t=>t[0]<=300);
 h+=row('tall','Tall buildings',t150.length?`${t150.length} within 150 m`:t300.length?`${t300.length} within 300 m`:'None known within 300 m',t150.length?'warn':t300.length?'ok':'none',[
  tl[0]&&tl[0][0]<2000?`The nearest known building of 5 or more storeys is ${far(tl[0][0])} away${tl[0][1][0]>0?` (${tl[0][1][0]} storeys)`:''}.`:'',
  'The building data has gaps, so look at the street too.'],'dev');
 const cov=vic||saan,known=PROPS.includes(muni),all=near(d.props,p=>flat(lat,lon,p[0],p[1])).filter(p=>p[0]<=400),pr=all.filter(p=>stage(p[1][6])!=='closed'),shut=all.filter(p=>stage(p[1][6])==='closed'),p200=pr.filter(p=>p[0]<=200),top=pr.filter(p=>p[1][4]>=5);
 h+=row('props','Coming soon',pr.length?`${pr.length} within 400 m${top.length?`, up to ${Math.max(...top.map(p=>p[1][4]))} storeys`:''}`:known?'None listed within 400 m':'No data here',pr.length?p200.length||top.length?'warn':'ok':known&&muni!=='Langford'?'ok':'none',[
  ...[...pr.slice(0,6),...shut.slice(0,2)].map(([m,p])=>`<b>${far(m)}</b> · ${esc(p[2]||'Address not given')} · ${when(p)} · ${size(p)}<br>${esc(p[3])}${link(p[8])}`),
  pr.length>6?`And ${pr.length-6} more on the map.`:'',
  known?`Projects of 4 or more storeys or 6 or more homes, from municipal application pages, December 2026.${vic?' Large permits are from the past year.':''}${muni==='Langford'?' The Langford list is incomplete.':''} An application may never be built.`:`Not included for ${esc(muni||'this area')}. Ask the municipality.`,
  shut.length?'A closed file may have been approved or dropped.':''],'dev');
 // what zoning or growth plans allow around the lot
 const g=near(d.grow.filter(g=>g[2][0].length>3),g=>inPoly(lat,lon,g[2])?0:Math.min(...g[2].map(r=>lineDist(r,lat,lon)))).filter(g=>g[0]<=60),k=['t','v','s'].find(k=>g.some(x=>x[1][0]===k)),gx=k&&g.find(x=>x[1][0]===k),on=gx&&gx[0]===0;
 const txt=k==='v'?'Up to 6 storeys':k==='t'?'Transit area, up to 10 storeys':k==='s'?'Growth area':vic?/^GRD-1/.test(zone)?'Up to 4 storeys':'See zoning':saan?'Outside growth areas':'No data here';
 h+=row('allowed','Allowed nearby',txt,k?'warn':cov?vic&&!/^GRD-1/.test(zone)?'none':'ok':'none',[
  k==='v'?`${on?'This lot is':'Lots within 60 m are'} in a City priority growth area. The zoning bylaw allows apartments up to 6 storeys there on large enough lots, and up to 4 storeys on other general residential lots.`:
  k==='t'?`${on?'This lot is':'Lots within 60 m are'} within 400 m of ${esc(gx[1][1])}. Provincial rules let taller buildings go closest to the exchange, so check the exact tier.`:
  k==='s'?`${on?'This lot is':'Lots within 60 m are'} in Saanich's ${esc(gx[1][1]||'primary')} growth area, where more height and density are planned.`:
  vic&&/^GRD-1/.test(zone)?'General residential zoning allows buildings of 3 or more homes up to 4 storeys.':vic?`This lot is zoned ${esc(zone||'unknown')}, so read the bylaw for its height limit.`:saan?'Small multi-unit housing may still be allowed. Check with Saanich.':`No height data was found for ${esc(muni||'this area')}. Ask the municipality what can be built next door.`,
  'What is allowed is not what will be built. Confirm with the municipality.'],'dev');
 // sirens and support services
 const fc=near(d.fac,f=>flat(lat,lon,f[0],f[1])),si=fc.filter(f=>'hfpa'.includes(f[1][2])),su=fc.filter(f=>'sc'.includes(f[1][2])),er=near(d.em,e=>lineDist(e[1],lat,lon))[0];
 const onRoute=vic&&er&&er[0]<=60;
 h+=row('sirens','Sirens',`${esc(si[0][1][3])}, ${far(si[0][0])}`,si[0][0]<=250||onRoute&&er[1][0]===1?'warn':'ok',[
  si.slice(0,3).map(f=>`<b>${esc(f[1][3])}</b>, ${far(f[0])}`).join('<br>'),
  onRoute?`A City ${er[1][0]===1?'primary':'secondary'} emergency response route runs ${far(er[0])} away.`:vic?'No City emergency response route within 60 m.':'Emergency routes are only included for the City of Victoria.',
  'Hospital emergency departments, fire halls, police and ambulance stations.'],'svc');
 const s300=su.filter(s=>s[0]<=300);
 h+=row('support','Support',s300.length?`${s300.length} within 300 m`:`Nearest ${far(su[0][0])}`,s300.length?'warn':'ok',[
  su.slice(0,Math.min(6,Math.max(1,s300.length))).map(f=>`<b>${esc(f[1][3])}</b>, ${far(f[0])}<br>${SVC[f[1][2]][1]}. ${esc(f[1][4])}`).join('<br>'),
  'Shelters, supportive housing and harm reduction services with a published address. The list is not complete.'],'svc');
 return h;
}
const key=(c,t,round)=>`<span><i class="sw" style="background:${c}${round?';border-radius:50%':''}"></i>${t}</span>`;
// Leaflet layers. Lines take the colour slider; dots carry the details in a popup.
async function layers(opacity){
 const d=await load(),dot=(lat,lon,c,html,r=6)=>L.circleMarker([lat,lon],{pane:'dots',radius:r,color:'#fff',weight:1.5,fillColor:c,fillOpacity:1,fixed:true,bubblingMouseEvents:false}).bindPopup(html,{maxWidth:260});
 const line=(p,c,w)=>L.polyline(p,{pane:'overlines',color:c,weight:w,opacity,stroked:true,interactive:false});
 const roads=[1,2,3].flatMap(c=>d.roads.filter(r=>r[0]===c).map(r=>line(r[2],COL[c],{1:3,2:5,3:6}[c])));
 return{
  traffic:L.layerGroup([...roads,...d.counts.filter(c=>c[3]>=2000).map(c=>dot(c[0],c[1],'#14161a',`<b>${esc(c[2]||'Street')}</b><br>${esc(count(c))}`,4))]),
  dev:L.layerGroup([...d.grow.map(g=>L.polygon(g[2],{pane:'hazard',color:DEV.grow,weight:1,fillOpacity:opacity*.5,half:true,interactive:false})),
   ...d.tall.map(t=>L.polygon(t[1],{pane:'overlines',color:DEV.tall,weight:1,fillColor:DEV.tall,fillOpacity:.9,fixed:true,interactive:false})),
   ...d.props.map(p=>dot(p[0],p[1],DEV[stage(p[6])],`<b>${esc(p[2]||p[6])}</b><br>${when(p)}<br>${size(p)}<br>${esc(p[3])}${link(p[8])}`,p[4]>=10?9:p[4]<0&&!p[5]?5:7))]),
  svc:L.layerGroup([...d.em.map(e=>line(e[1],SVC.p[0],e[0]===1?4:2)),...d.fac.map(f=>dot(f[0],f[1],SVC[f[2]][0],`<b>${esc(f[3])}</b><br>${SVC[f[2]][1]}${f[4]?`<br>${esc(f[4])}`:''}`,7))])
 };
}
const LEGEND={
 traffic:[key(COL[3],'Highway'),key(COL[2],'Arterial'),key(COL[1],'Collector'),key('#14161a','Traffic count over 2,000 (tap)',1)],
 dev:[key(DEV.tall,'5+ storeys now'),key(DEV.prop,'Proposed (tap)',1),key(DEV.permit,'Permit approved or issued',1),key(DEV.closed,'File closed, outcome unknown',1),key(DEV.grow,'Growth area')],
 svc:[...Object.values(SVC).map(([c,t])=>key(c,t,1)),key(SVC.p[0],'City emergency route')]
};
window.Area={rows,layers,LEGEND};
})();
