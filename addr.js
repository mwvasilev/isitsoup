// Street address matching against data/addresses.json (Statistics Canada National Address Register).
// Each record: [street, municipality, [[civic number, (lat-48.3)*1e5, (lon+123.7)*1e5, 1 if a municipal record confirms its lot], ...]]
(function(root){
const City=root.City||require('./city.js').City;
const TYPE={street:'st',road:'rd',avenue:'ave',av:'ave',place:'pl',drive:'dr',crescent:'cres',cr:'cres',court:'crt',ct:'crt',terrace:'terr',ter:'terr',highway:'hwy',parkway:'pky',pkwy:'pky',heights:'hts',circle:'cir',boulevard:'blvd',gardens:'gdns',landing:'landng',crossing:'crssng',square:'sq',point:'pt',southeast:'se',southwest:'sw',northeast:'ne',northwest:'nw',east:'e',west:'w',north:'n',south:'s',saint:'st',mount:'mt',number:'no'};
const ORD={first:'1st',second:'2nd',third:'3rd',fourth:'4th',fifth:'5th',sixth:'6th',seventh:'7th',eighth:'8th',ninth:'9th',tenth:'10th'};
const SUFFIX=new Set('st rd ave pl dr lane cres crt terr way hwy close pky hts cir blvd gdns rise ridge gate trail mews landng dell woods green run link alley loop plat bend sq hill view vale vista crssng row glen wood estate pt meadow cove end grove walk e w n s'.split(' '));
// longest first, so "north vancouver" is not read as "vancouver"
const CITIES=[...Object.values(City.all).flatMap(c=>c.towns),...City.OUTSIDE].sort((a,b)=>b.length-a.length);
// two municipalities that people call by one name
const NORTH=/^(City|District) of North Vancouver$/;
// whether a typed place name fits a municipality; start: it may be unfinished
const fitsCity=(muni,city,start)=>[muni,muni.replace(/^(City|District) of /,'')].some(m=>start?m.toLowerCase().startsWith(city):m.toLowerCase()===city);
const DIR=/^(n|s|e|w|ne|nw|se|sw)$/;
function words(s){return s.toLowerCase().replace(/#\s*(?=\d+ )/g,'no ').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/['’.]/g,'').replace(/[^a-z0-9]+/g,' ').trim().split(' ').filter(Boolean).map(w=>ORD[w]||TYPE[w]||w)}
// name = words without the trailing type/direction, so "Rd" or no type both match
function split(w){let i=w.length;while(i>1&&SUFFIX.has(w[i-1]))i--;return {name:w.slice(0,i).join(' '),tail:w.slice(i)}}
function parse(q){
 let s=q.trim().replace(/\b[a-z]\d[a-z]\s*\d[a-z]\d\b/i,'').replace(/,?\s*\bcanada\s*$/i,'').replace(/,?\s*\b(bc|b\.c\.|british columbia)(?![a-z])/i,'');
 s=s.replace(/^\s*(unit|suite|apt)\.?\s*\w+[\s,-]+/i,'').replace(/^\s*#\s*\w+[\s,-]+/,'').replace(/^\s*\d+[a-z]?\s*-\s*(?=\d)/i,'');
 const m=s.match(/^\s*(\d+)\s*([a-z](?![a-z]))?[\s,]+(.*)$/i); if(!m)return null;
 // in "419 W 17th Ave" the W belongs to the street, not the number
 if(m[2]&&/[nsew]/i.test(m[2])&&/^\s*\d+\s/.test(s)){m[3]=m[2]+' '+m[3];m[2]=''}
 let parts=m[3].split(',').map(x=>x.trim()).filter(Boolean),street=parts[0]||'',city=(parts[1]||'').toLowerCase();
 if(!city){const c=CITIES.find(c=>new RegExp('\\s'+c+'\\s*$','i').test(street));if(c){city=c;street=street.replace(new RegExp('\\s'+c+'\\s*$','i'),'')}}
 const w=words(street); if(!w.length)return null;
 return {num:m[1]+(m[2]||'').toUpperCase(),n:+m[1],city,...split(w)};
}
// In Vancouver and North Vancouver the direction comes first and can be left out or put last ("W 17th Ave", "17th Ave W"), so it counts as part of the tail.
// Greater Victoria has streets that differ only by a leading direction (West Saanich Rd, Saanich Rd), so there it stays in the name.
function dirLast(r){const w=r.name.split(' ');return w.length>1&&DIR.test(w[0])?{...r,name:w.slice(1).join(' '),tail:[...r.tail,w[0]]}:r}
function index(data){const l=data.map(([st,muni,pts])=>({st,muni,pts,...split(words(st))}));const muni=data[0]?.[1],own=muni==='Vancouver'||muni==='Burnaby'||muni==='Richmond'||NORTH.test(muni);l.dirs=muni==='Vancouver'||NORTH.test(muni);l.vic=!own;return l.dirs?Object.assign(l.map(dirLast),{dirs:true}):l}
const point=(r,p)=>({num:p[0],street:r.st,muni:r.muni,label:`${p[0]} ${title(r.st)}, ${r.muni}`,lat:48.3+p[1]/1e5,lon:-123.7+p[2]/1e5,unsure:p[3]!==1});
const title=s=>s.split(' ').map(w=>w.length===1||/^[NS][EW]$/.test(w)?w:w[0]+w.slice(1).toLowerCase()).join(' ').replace(/^./,c=>c.toUpperCase());
// returns {exact:[...], near:[...]} ; near = closest numbers on a matching street, or null if not an address
function find(idx,q){
 let p=parse(q); if(!p)return null; if(idx.dirs)p=dirLast(p);
 let rows=idx.filter(r=>r.name===p.name);
 if(!rows.length) rows=idx.filter(r=>r.name.replace(/ /g,'')===p.name.replace(/ /g,''));
 const byTail=rows.filter(r=>p.tail.every(t=>r.tail.includes(t))); if(p.tail.length&&byTail.length)rows=byTail;
 const exact=[];for(const r of rows){const hit=r.pts.find(x=>x[0]===p.num);if(hit)exact.push(point(r,hit))}
 // "Victoria" is the mailing city for several municipalities, so only other city names narrow the list
 const narrow=l=>{if(!p.city||p.city.includes('victoria'))return l;const f=l.filter(x=>fitsCity(x.muni,p.city));return f.length?f:l};
 if(exact.length)return {exact:narrow(exact),near:[]};
 const near=[];for(const r of rows){const best=r.pts.map(x=>[Math.abs(parseInt(x[0])-p.n),x]).sort((a,b)=>a[0]-b[0]).slice(0,2);for(const [d,x] of best)near.push({d,...point(r,x)})}
 near.sort((a,b)=>a.d-b.d);
 return {exact:[],near:narrow(near).slice(0,4)};
}
// Suggestions while someone is still typing: every street word typed must match, and the last one may be unfinished.
const LONG={};for(const [long,short] of [...Object.entries(TYPE),...Object.entries(ORD)])(LONG[short]||(LONG[short]=[])).push(long);
const raw=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/['’.]/g,'').replace(/[^a-z0-9]+/g,' ').trim().split(' ').filter(Boolean);
function suggest(idx,q,limit=6){
 const m=q.replace(/^\s*(?:(?:unit|suite|apt)\.?\s*|#\s*)\w+[\s,-]+/i,'').replace(/^\s*\d+[a-z]?\s*-\s*(?=\d)/i,'').match(/^\s*(\d+[a-z]?)[\s,]+(.*)$/i);if(!m)return [];
 const num=m[1].toUpperCase(),typed=raw(m[2]),open=!/[\s,]$/.test(m[2]);if(!typed.length)return [];
 const fits=(t,w,last)=>t===w||TYPE[t]===w||ORD[t]===w||(last&&open&&[w,...(LONG[w]||[])].some(x=>x.startsWith(t)));
 const out=[];
 for(const r of idx){
  // the ways this street can be typed; where the direction comes first it may also come last or be left out
  if(!r.ways){const w=words(r.st);r.ways=idx.dirs&&w.length>1&&DIR.test(w[0])?[w,[...w.slice(1),w[0]]]:[w]}
  let i=0,w=r.ways[0];
  for(const x of r.ways){let n=0;while(n<typed.length&&n<x.length&&fits(typed[n],x[n],n===typed.length-1))n++;if(n>i){i=n;w=x}}
  // "W" alone matches every west street
  if(!i||idx.dirs&&i===1&&DIR.test(w[0]))continue;
  // words after the street name are the city; "Victoria" is the mailing city for several municipalities
  const city=typed.slice(i).join(' ').replace(/ (bc|british columbia)( .*)?$/,'');
  if(city&&!(fitsCity(r.muni,city,true)||idx.vic&&'victoria'.startsWith(city)))continue;
  const full=i===w.length?0:1,own=city&&fitsCity(r.muni,city,true)?0:1;
  for(const p of r.pts)if(p[0]===num)out.push([0,own,full,0,r,p]);else if(p[0].startsWith(num))out.push([1,own,full,parseInt(p[0]),r,p]);
 }
 out.sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2]||a[3]-b[3]||(a[4].st<b[4].st?-1:a[4].st>b[4].st?1:0));
 return out.slice(0,limit).map(x=>point(x[4],x[5]));
}
// coordinates or a Google Maps link, as [lat,lon]; null if it is neither
function coords(s){s=s.trim();let m=s.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/)||s.match(/@(-?\d+\.\d+),\s*(-?\d+\.\d+)/)||s.match(/[?&](?:q|ll|query)=(-?\d+\.\d+)(?:,|%2C)\s*(-?\d+\.\d+)/)||s.match(/^\(?\s*(-?\d+\.\d+)\s*[, ]\s*(-?\d+\.\d+)\s*\)?$/);if(!m)return null;let a=+m[1],b=+m[2];if(a<0&&b>0)[a,b]=[b,a];return [a,b]}
// the city named in a typed address: one of City.all, 'outside' for a neighbour that is not covered, or undefined
function town(q){const p=parse(q);if(!p||!p.city)return;return City.OUTSIDE.includes(p.city)?'outside':City.named(p.city)}
root.Addr={town,parse,index,find,suggest,point:coords};
})(typeof module!=='undefined'?module.exports:window);
