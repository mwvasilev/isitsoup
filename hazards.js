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
const cap=s=>s[0].toUpperCase()+s.slice(1);
async function codeAt(m,lat,lon,pixels){const c=Math.floor((lon-m.lon0)/m.dlon),r=Math.floor((m.lat1-lat)/m.dlat);if(c<0||r<0||c>=m.w||r>=m.h)return 0;const t=m.tiles.find(t=>c>=t.x0&&c<t.x0+t.w&&r>=t.y0&&r<t.y0+t.h);if(!t)return 0;const d=await pixels(t);const i=((r-t.y0)*t.w+(c-t.x0))*4;if(d[i+3]===0)return 0;return m.colors[d[i]+','+d[i+1]+','+d[i+2]]||0}
async function around(m,lat,lon,R,pixels){const out=[],ml=111320,mo=111320*Math.cos(lat*Math.PI/180);for(let dy=-R;dy<=R;dy+=5)for(let dx=-R;dx<=R;dx+=5){if(dx*dx+dy*dy>R*R)continue;out.push(await codeAt(m,lat+dy/ml,lon+dx/mo,pixels))}return out}
const maxBy=(a,f)=>a.reduce((b,x)=>b==null||f(x)>f(b)?x:b,null);
const inRing=(lat,lon,r)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const[a,b]=r[i],[d,e]=r[j];if((a>lat)!==(d>lat)&&lon<(e-b)*(lat-a)/(d-a)+b)c=!c}return c};
// 0 if the point is inside any polygon, else metres to the closest edge
function zoneDist(polys,lat,lon){const ky=111320,kx=ky*Math.cos(lat*Math.PI/180);let best=Infinity;for(const p of polys){if(inRing(lat,lon,p[0])&&!p.slice(1).some(h=>inRing(lat,lon,h)))return 0;for(const r of p)for(let i=1;i<r.length;i++){const a=r[i-1],b=r[i],ax=(a[1]-lon)*kx,ay=(a[0]-lat)*ky,dx=(b[1]-a[1])*kx,dy=(b[0]-a[0])*ky,t=Math.max(0,Math.min(1,-(ax*dx+ay*dy)/((dx*dx+dy*dy)||1)));best=Math.min(best,Math.hypot(ax+t*dx,ay+t*dy))}}return best}

// sea level codes in data/sea_*.png: the least rise at which a 1-in-200-year storm tide reaches the spot. 5 is the sea itself.
const RISE={1:'today',2:'at 0.5 m of rise',3:'at 1 m of rise',4:'at 2 m of rise'};
// the elevation data stops short of parts of these, so nothing on the map there means nothing known
const NOLIDAR=['','Metchosin','Sooke','Rural area (CRD)'];
const SLOPE={1:'moderate',2:'high',3:'low to high (little data)'};
const CRD='<a href="https://www.crd.ca/government-administration/data-documents/coastal-flood-inundation-mapping" target="_blank" rel="noopener">CRD coastal flood maps</a>';

// layers is data/layers.json; pixels(tile) resolves to the tile's RGBA bytes; row() formats one result line
async function quake(layers,pixels,lat,lon,R,row){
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
   `Expect ${SOFT[plan]} amplification of shaking. That wording is this page's reading of the class.`,
   plan>here?`<b>A worse class is ${near}, so plan for ${MON[plan][0]}.</b>`:'',
   `<b>Regional map (2005):</b> ${m>=1&&m<=5?MON[m][0]:'not mapped'} here${mW>m?`, ${MON[mW][0]} ${near}`:''}.`,
   c||cW?`<b>Victoria map (2016):</b> ${c?CITY[c][0]:'not mapped'} here${cW>c?`, ${CITY[cW][0]} ${near}`:''}. Good to about 50 m.`:'The Victoria map (2016) only covers the City of Victoria.']
   :['Outside the mapped area, or on water.'],cW&&CITY2MON[cW]>mW?'city':'monahan')+
  row('shake','Shaking',a?cap(AMP[a].replace(/ \(.*/,'')):NA,a?AMPRANK[a]>=5?'bad':AMPRANK[a]>=3?'warn':'ok':'none',[
   a===3?'There was little data here, so treat it as moderate.':'',
   a&&AMPRANK[aW]>AMPRANK[a]?`Up to ${AMP[aW].replace(/ \(.*/,'').toLowerCase()} ${near}.`:'',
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

root.Hazards={codeAt,MON,SOFT,quake,water,sea};
})(typeof module!=='undefined'?module.exports:window);
