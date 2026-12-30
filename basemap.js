// Neutral street map drawn in the browser from base/streets.json (OpenStreetMap via Overture Maps).
// Coordinates are delta-encoded integers: lon = -123.7 + x/1e5, lat = 48.3 + y/1e5.
(function(){
const CELL=500;
function decode(a){const o=new Int32Array(a.length);let x=0,y=0;for(let i=0;i<a.length;i+=2){o[i]=x+=a[i];o[i+1]=y+=a[i+1]}return o}
function bbox(c){let a=1e9,b=1e9,d=-1e9,e=-1e9;for(let i=0;i<c.length;i+=2){a=Math.min(a,c[i]);d=Math.max(d,c[i]);b=Math.min(b,c[i+1]);e=Math.max(e,c[i+1])}return[a,b,d,e]}
function grid(items){const g=new Map();items.forEach((it,i)=>{const[a,b,c,d]=it.bb;for(let x=a/CELL|0;x<=(c/CELL|0);x++)for(let y=b/CELL|0;y<=(d/CELL|0);y++){const k=x*10000+y;if(!g.has(k))g.set(k,[]);g.get(k).push(i)}});
 return(a,b,c,d)=>{const s=new Set();for(let x=Math.max(0,a/CELL|0);x<=(c/CELL|0);x++)for(let y=Math.max(0,b/CELL|0);y<=(d/CELL|0);y++)for(const i of g.get(x*10000+y)||[])s.add(i);return[...s].map(i=>items[i])}}
// Neighbouring cities' files overlap, so a road in both is kept once: its see-through line would come out darker.
function prepare(files){
 const poly=r=>{const rings=r.map(decode);return{rings,bb:bbox(rings[0])}},had=new Set(),roads=[];
 for(const d of files)for(const [rank,n,c] of d.roads){if(files.length>1){const k=c.join();if(had.has(k))continue;had.add(k)}const p=decode(c);roads.push({rank,n:n<0?'':d.names[n],p,bb:bbox(p)})}
 return{roads:grid(roads),water:grid(files.flatMap(d=>d.water.map(poly))),parks:grid(files.flatMap(d=>d.parks.map(poly)))};
}
// line widths in px by road rank (0 local ... 3 highway)
const width=(rank,z)=>Math.max(.5,[1,1.4,1.9,2.4][rank]*Math.pow(1.55,z-14)*1.8);
function makeLayers(map,D,bounds){
 function tiles(pane,paint){
  const G=L.GridLayer.extend({createTile(c){
   const s=this.getTileSize(),r=Math.min(2,window.devicePixelRatio||1),cv=document.createElement('canvas');cv.width=s.x*r;cv.height=s.y*r;
   const x=cv.getContext('2d');x.scale(r,r);
   const nw=map.unproject([c.x*s.x,c.y*s.y],c.z),se=map.unproject([(c.x+1)*s.x,(c.y+1)*s.y],c.z),m=20*(se.lng-nw.lng)/s.x;
   const q=[(nw.lng-m+123.7)*1e5,(se.lat-m-48.3)*1e5,(se.lng+m+123.7)*1e5,(nw.lat+m-48.3)*1e5];
   const px=(ix,iy)=>{const p=map.project([48.3+iy/1e5,-123.7+ix/1e5],c.z);return[p.x-c.x*s.x,p.y-c.y*s.y]};
   paint(x,c.z,q,px,s);return cv}});
  return new G({pane,maxZoom:19,bounds});
 }
 function trace(x,pts,px){for(let i=0;i<pts.length;i+=2){const[a,b]=px(pts[i],pts[i+1]);i?x.lineTo(a,b):x.moveTo(a,b)}}
 function fill(x,polys,color,px){x.fillStyle=color;for(const p of polys){x.beginPath();for(const r of p.rings){trace(x,r,px);x.closePath()}x.fill('evenodd')}}
 const ground=tiles('ground',(x,z,q,px,s)=>{x.fillStyle='#eeedea';x.fillRect(0,0,s.x,s.y);fill(x,D.parks(...q),'#dde3d8',px);fill(x,D.water(...q),'#bcd6e6',px)});
 const streets=tiles('streets',(x,z,q,px)=>{
  const list=D.roads(...q).filter(r=>z>=13.5||r.rank>(z<12.5?1:0)).sort((a,b)=>a.rank-b.rank);
  x.lineCap=x.lineJoin='round';
  for(const [extra,color] of z<14?[[0,'rgba(70,76,86,.45)']]:[[1.6,'rgba(60,66,74,.55)'],[0,'#ffffff']]){
   x.strokeStyle=color;for(const r of list){x.lineWidth=(z<14?[.5,.9,1.3,2][r.rank]:width(r.rank,z))+extra;x.beginPath();trace(x,r.p,px);x.stroke()}}
 });
 // Street names: one canvas redrawn after each move, above everything, skipping overlaps.
 const Labels=L.Layer.extend({
  onAdd(m){this.cv=L.DomUtil.create('canvas','labels',m.getPane('labels'));m.on('moveend resize',this.draw,this);m.on('zoomstart',this.clear,this);this.draw()},
  onRemove(m){this.cv.remove();m.off('moveend resize',this.draw,this);m.off('zoomstart',this.clear,this)},
  clear(){this.cv.getContext('2d').clearRect(0,0,this.cv.width,this.cv.height)},
  draw(){
   const size=map.getSize(),r=window.devicePixelRatio||1,z=map.getZoom(),cv=this.cv;
   cv.width=size.x*r;cv.height=size.y*r;cv.style.width=size.x+'px';cv.style.height=size.y+'px';
   L.DomUtil.setPosition(cv,map.containerPointToLayerPoint([0,0]));
   if(z<13)return;
   const x=cv.getContext('2d');x.scale(r,r);x.font=`600 ${z>=16?13:12}px "IBM Plex Sans",system-ui,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';
   const b=map.getBounds(),list=D.roads((b.getWest()+123.7)*1e5,(b.getSouth()-48.3)*1e5,(b.getEast()+123.7)*1e5,(b.getNorth()-48.3)*1e5);
   const best=new Map();
   for(const rd of list){if(!rd.n||(z<15&&rd.rank===0)||(z<14&&rd.rank<2))continue;
    const pts=[];for(let i=0;i<rd.p.length;i+=2)pts.push(map.latLngToContainerPoint([48.3+rd.p[i+1]/1e5,-123.7+rd.p[i]/1e5]));
    let len=0;const at=[0];for(let i=1;i<pts.length;i++)at.push(len+=pts[i].distanceTo(pts[i-1]));
    let i=1;while(i<pts.length-1&&at[i]<len/2)i++;
    const a=pts[i-1],c=pts[i],t=(len/2-at[i-1])/((at[i]-at[i-1])||1),mid=a.add(c.subtract(a).multiplyBy(t));
    if(mid.x<0||mid.y<0||mid.x>size.x||mid.y>size.y)continue;
    const l=best.get(rd.n)||[];l.push({len,mid,a,c,rank:rd.rank});best.set(rd.n,l);
   }
   const placed=[],cand=[...best].map(([n,l])=>({n,l:l.sort((p,q)=>q.len-p.len)})).sort((p,q)=>q.l[0].rank-p.l[0].rank||q.l[0].len-p.l[0].len);
   for(const{n,l}of cand){const name=n,w=x.measureText(name).width;const done=[];
    for(const s of l){if(s.len<w*.45||done.some(m=>m.distanceTo(s.mid)<450))continue;
     let ang=Math.atan2(s.c.y-s.a.y,s.c.x-s.a.x);if(ang>Math.PI/2)ang-=Math.PI;if(ang<-Math.PI/2)ang+=Math.PI;
     const bw=Math.abs(Math.cos(ang))*w+Math.abs(Math.sin(ang))*14,bh=Math.abs(Math.sin(ang))*w+Math.abs(Math.cos(ang))*14,box=[s.mid.x-bw/2,s.mid.y-bh/2,s.mid.x+bw/2,s.mid.y+bh/2];
     if(placed.some(p=>box[0]<p[2]&&box[2]>p[0]&&box[1]<p[3]&&box[3]>p[1]))continue;
     placed.push(box);done.push(s.mid);x.save();x.translate(s.mid.x,s.mid.y);x.rotate(ang);x.strokeStyle='rgba(255,255,255,.92)';x.lineWidth=3.5;x.strokeText(name,0,0);x.fillStyle='#1d232b';x.fillText(name,0,0);x.restore()}
   }
  }
 });
 return{ground,streets,labels:new Labels()};
}
const made={};
// one street map for all the cities showing, kept for switching back
window.Basemap={load(map){
 const id=City.region.id,cities=City.shown,g=cities.flatMap(c=>c.ground),la=g.map(p=>p[0]),lo=g.map(p=>p[1]);
 return made[id]||(made[id]=Promise.all(cities.map(c=>City.load('base/streets.json',undefined,c)))
  .then(f=>makeLayers(map,prepare(f),[[Math.min(...la),Math.min(...lo)],[Math.max(...la),Math.max(...lo)]])).catch(e=>{delete made[id];throw e}));
}};
})();
