// The cover page's scene: "soup?" and a house floating in soup that behaves like liquid. Everything in it can be grabbed and thrown.
// It is decoration on a canvas; the words and buttons are HTML in index.html. Rules: ui/DESIGN.md, rule 17.
// Lengths are in logo units (the wordmark's own drawing units), times U for pixels. Colours come from ui/brand.css.
{
// [left, right, outline] of each letter, cut from the logo's wordmark. Its baseline is y 142.
const LETTERS=[[231,253,'M242.1 142Q237.4 142 234.3 139.1Q231.3 136.1 231.3 131.7V76.7Q231.3 72.1 234.3 69Q237.3 65.8 242.1 65.8Q247.3 65.8 250.3 68.9Q253.3 72 253.3 76.4V131.7Q253.3 136.1 250.1 139.1Q246.9 142 242.1 142Z '],
 [259,310,'M285.6 143.1Q278.4 143.1 272.4 141.7Q266.3 140.3 262.6 137.2Q259 134.2 259 129.1Q259 124.6 261.7 121.7Q264.4 118.8 268.9 118.8Q271.7 118.8 274.5 119.7Q277.4 120.5 280.6 121.4Q283.9 122.2 287.6 122.2Q290.9 122.2 292.1 121.8Q293.2 121.5 293.2 120.4Q293.2 119.2 291.8 118.8Q290.4 118.3 287.1 117.7L279.6 116.3Q274.9 115.3 270.5 113.8Q266.1 112.3 263.2 109.3Q260.3 106.3 260.3 101.1Q260.3 94 266.6 90.1Q272.9 86.1 284.9 86.1Q291.8 86.1 297.2 87.5Q302.7 88.8 305.9 91.5Q309.1 94.1 309.1 98.1Q309.2 102.3 306.8 104.9Q304.4 107.5 300.8 107.5Q298.2 107.5 295.6 106.9Q292.9 106.2 289.8 105.4Q286.8 104.6 282.8 104.5Q280 104.3 278.2 104.8Q276.5 105.3 276.5 106.5Q276.5 107.7 278.5 108.2Q280.6 108.7 284.8 109.4L292.2 110.8Q298.9 111.9 302.9 113.6Q306.9 115.3 308.7 118.3Q310.5 121.4 310.5 126.7Q310.5 132.2 307.3 135.9Q304.1 139.6 298.5 141.3Q292.9 143.1 285.6 143.1Z  '],
 [334,355,'M333.9 75.3Q333.9 70.8 336.6 68.1Q339.4 65.3 344.3 65.3Q349.5 65.3 352 68Q354.6 70.7 354.6 75.2Q354.6 79.6 352 82.2Q349.5 84.9 344.3 84.9Q339.2 84.9 336.5 82.2Q333.9 79.6 333.9 75.3ZM344.3 141.8Q339.4 141.8 337 139.1Q334.6 136.3 334.6 132.3V96.7Q334.6 92.2 337 89.7Q339.4 87 344.3 87Q349.2 87 351.6 89.7Q354.1 92.2 354.1 96.5V132.3Q354.1 136.3 351.5 139.1Q348.9 141.8 344.3 141.8Z '],
 [359,409,'M389.9 142.1Q384.4 142.1 380 139.6Q375.6 137.1 373.1 132.4Q370.6 127.8 370.6 121.6V103.3L366.7 103.8Q363.6 104.2 361.2 101.6Q358.8 99 358.8 95.1Q358.8 91.1 361.2 88.6Q363.6 86 366.7 86.4L370.6 86.9L370.5 79.9Q370.4 75.7 372.9 73.3Q375.4 70.8 380.1 70.8Q384.9 70.8 387.5 73.3Q390.1 75.7 389.9 79.9L389.7 86.9L395.2 86.2Q400.9 85.4 403.8 88.2Q406.7 91.1 406.7 95.1Q406.7 99 403.8 101.9Q400.9 104.7 395.5 104L389.7 103.3V118.8Q389.7 120.1 390.7 121.2Q391.6 122.3 392.9 121.9Q394.5 121.5 396.2 120.1Q397.9 118.8 400.6 118.8Q404.7 118.8 406.9 121.7Q409.1 124.6 409.1 128.9Q409.1 132.2 406.7 135.2Q404.4 138.3 400.1 140.2Q395.9 142.1 389.9 142.1Z '],
 [432,484,'M458.7 143.1Q451.5 143.1 445.4 141.7Q439.3 140.3 435.7 137.2Q432.1 134.2 432.1 129.1Q432.1 124.6 434.8 121.7Q437.5 118.8 441.9 118.8Q444.7 118.8 447.6 119.7Q450.5 120.5 453.7 121.4Q456.9 122.2 460.6 122.2Q464 122.2 465.1 121.8Q466.3 121.5 466.3 120.4Q466.3 119.2 464.9 118.8Q463.5 118.3 460.1 117.7L452.6 116.3Q448 115.3 443.5 113.8Q439.1 112.3 436.3 109.3Q433.4 106.3 433.4 101.1Q433.4 94 439.7 90.1Q446 86.1 457.9 86.1Q464.8 86.1 470.3 87.5Q475.7 88.8 478.9 91.5Q482.2 94.1 482.2 98.1Q482.3 102.3 479.9 104.9Q477.5 107.5 473.9 107.5Q471.3 107.5 468.6 106.9Q465.9 106.2 462.9 105.4Q459.8 104.6 455.9 104.5Q453.1 104.3 451.3 104.8Q449.5 105.3 449.5 106.5Q449.5 107.7 451.6 108.2Q453.7 108.7 457.8 109.4L465.2 110.8Q472 111.9 476 113.6Q480 115.3 481.8 118.3Q483.5 121.4 483.5 126.7Q483.5 132.2 480.4 135.9Q477.2 139.6 471.6 141.3Q465.9 143.1 458.7 143.1Z '],
 [488,542,'M514.8 142Q502.7 142 495.4 134.7Q488.2 127.5 488.2 114.3Q488.2 106.2 491.5 100Q494.9 93.9 500.8 90.4Q506.8 86.9 514.8 86.9Q523.8 86.9 529.7 90.4Q535.6 93.9 538.6 100Q541.6 106.2 541.6 114.3Q541.6 127.5 535 134.7Q528.4 142 514.8 142ZM500.6 112.5Q500.6 115.8 503.8 117Q507 118.3 514.8 118.3Q522.6 118.3 525.9 117Q529.1 115.8 529.1 112.5Q529.1 109.4 525.9 108.2Q522.6 106.9 514.8 106.9Q507 106.9 503.8 108.2Q500.6 109.4 500.6 112.5Z '],
 [547,598,'M563.3 141.8Q556 141.8 551.4 136.2Q546.9 130.7 546.8 120.7L546.7 96.7Q546.7 92.2 549.4 89.7Q552.2 87.2 557 87.2Q561.5 87.2 564.3 89.7Q567.1 92.2 567.1 96.7V118.5Q567.1 126.3 573.3 126.3Q576.3 126.3 577.3 124Q578.4 121.8 578.4 118.2V96.7Q578.4 92.7 581.2 89.9Q584 87.2 588.5 87.2Q593.1 87.2 595.7 89.9Q598.2 92.7 598.2 96.7V130.8Q598.2 135.8 596 138.8Q593.8 141.8 588.8 141.8Q583.9 141.8 581.1 138.8Q578.4 135.8 578.4 130.8V129.1H576.5Q576.5 135.1 572.9 138.4Q569.3 141.8 563.3 141.8Z '],
 [603,659,'M640.5 141.8Q634.7 141.8 631 138.2Q627.1 134.7 626.1 129.1H624.2V153Q624.2 157.2 621.9 160.2Q619.5 163.2 614.6 163.2Q609.9 163.2 607.3 160.2Q604.8 157.2 604.8 152.8V113.9Q604.8 108.7 604.4 105.1Q604.1 101.5 603.8 98.6Q603.3 94.2 605.5 91.2Q607.7 88.1 612.6 87.5Q618.9 86.6 621.6 89.7Q624.2 92.8 624.2 99.2V104.2L624.7 104.3Q625.2 100.3 627.1 96.4Q629 92.5 632.6 89.9Q636.1 87.4 641.5 87.4Q650.5 87.4 655 94.6Q659.4 101.8 659.4 113.9Q659.4 141.8 640.5 141.8ZM623.8 113.7Q623.8 115.3 624.2 116.3Q624.9 118.2 626.9 119.1Q628.9 120 633 120Q638.2 120 640.1 118.5Q642 116.9 642 113.7Q642 110.3 640.1 108.8Q638.3 107.3 633.1 107.3Q628.9 107.3 626.9 108.2Q624.9 109.1 624.2 111.1Q623.8 112 623.8 113.7Z '],
 [664,713,'M685.7 113.3Q680.9 113.3 678 111.1Q675 108.9 675 104.7Q675 96.3 682 91.1Q687.2 87.4 692.1 84.7Q697 82.1 700.7 78Q702.5 76.2 702.7 74.3Q702.9 72.4 701.5 71.3Q700.3 70.3 698.4 70.7Q696.5 71 694.8 72.8Q692.8 74.5 691.5 76.1Q690.3 77.8 688.9 79.9Q686.7 83.1 683.4 86.1Q680 89 675.7 89Q670.3 89 667.2 86.1Q664.2 83.1 664.2 78Q664.2 73.7 667.2 70Q670.3 66.3 675.9 64.1Q681.4 61.8 688.8 61.8Q701.6 61.8 707.3 66.7Q713 71.7 713 79.2Q713 85.1 710.5 88.8Q708 92.5 701.9 96.3Q698.9 98.3 697.6 100.2Q696.3 102.1 696.3 104.7Q696.3 108.9 693.4 111.1Q690.5 113.3 685.7 113.3ZM672.6 131.8Q672.6 126.3 676.1 122.8Q679.7 119.4 685.7 119.4Q691.5 119.4 695 122.8Q698.4 126.2 698.4 131.7Q698.4 137.1 695.1 140.4Q691.7 143.7 685.7 143.7Q679.5 143.7 676 140.4Q672.6 137.2 672.6 131.8Z']];
const BASE=142,FIRM=4;                                     // the first four letters, "Is it", stand on nothing and never sink
const cover=document.getElementById('cover'),scene=document.getElementById('cover-scene'),words=document.getElementById('cover-words'),c=scene.getContext('2d');
const calm=matchMedia('(prefers-reduced-motion:reduce)'),css=n=>getComputedStyle(cover).getPropertyValue(n).trim();
const STEP=1/120,GAP=6,G=900;                              // seconds, pixels between water columns, gravity in units per second squared
let W=0,H=0,U=1,level=0,near=0,left=0,col={},h=[],v=[],bodies=[],drops=[],bubbles=[],hop=0,t=0,last=0,frame=0,held=null,leaving=null,shut=false;

const mix=(a,b,k)=>a+(b-a)*k,rand=(a,b)=>a+Math.random()*(b-a);
const swell=x=>calm.matches?0:U*(2.6*Math.sin(x/U/62+t*1.5)+1.7*Math.sin(x/U/31-t*2.1));
const surface=x=>level+swell(x)+(h[Math.max(0,Math.min(h.length-1,Math.round(x/GAP)))]||0);
function push(x,power,width){                              // shove the water down around x; it rises on both sides
 const at=x/GAP,r=width/GAP;
 for(let i=Math.max(0,Math.floor(at-3*r));i<Math.min(h.length,at+3*r);i++){const d=(i-at)/r;v[i]+=power*(1-d*d)*Math.exp(-d*d/1.4)}
}
function splash(x,speed,width,off=0){
 push(x,speed*.55,width*.55);
 const n=Math.min(22,Math.round(speed/U/26));
 for(let i=0;i<n;i++){const side=rand(-1,1);drops.push({x:x+side*width*.5,y:surface(x)+off-2,off,vx:side*rand(40,170)*U,vy:-rand(.35,1)*Math.min(speed*.95,620*U),r:rand(1.6,5)*U})}
}

function letter(i){
 const [a,b,d]=LETTERS[i],path=new Path2D(d),mid=(a+b)/2;
 return {w:b-a,top:80,sink:9,draw(){c.translate(-mid,-BASE);c.fillStyle=col.word;c.fill(path)}};
}
const house={w:96,top:112,sink:22,draw(){
 c.scale(1.45,1.45);c.translate(-120,-136);
 c.fillStyle=col.wall;c.fillRect(92,84,56,52);
 c.fillStyle=col.roof;c.beginPath();c.moveTo(82,90);c.lineTo(120,54);c.lineTo(158,90);c.fill();
 c.fillStyle=col.door;c.fillRect(113,108,14,28);
}};
const TILT=[-4,3,-2,4,7,-12];
function build(){
 bodies=LETTERS.slice(FIRM).map((_,i)=>({...letter(i+FIRM),tilt:TILT[i],wait:.25+i*.11}));
 bodies.push({...house,tilt:TILT[5],wait:1.15});
}
// where things rest: "soup?" then the house, centred on the water, with "Is it" standing above "soup?"
function layout(fresh){
 const box=scene.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1);
 if(!box.width)return;
 const was=level;
 W=box.width;H=box.height;scene.width=W*dpr;scene.height=H*dpr;c.setTransform(dpr,0,0,dpr,0,0);
 level=words.getBoundingClientRect().top-box.top;
 // side by side, or on a tall screen with the house in front, floating on a nearer wave
 const wide=Math.min(W*.94/424,(level-14)/172,2.7),tall=Math.min(W*.9/283,(level-14)/272,2.7),stack=tall>wide;
 U=stack?tall:wide;near=stack?99*U:0;level-=near;left=(W-(stack?283:418)*U)/2;
 h=new Array(Math.ceil(W/GAP)+1).fill(0);v=h.slice();
 col={sky:css('--cover-sky'),word:css('--cover-word'),wall:css('--cover-wall'),roof:css('--cover-roof'),door:css('--ink'),soup:css('--tomato'),deep:css('--tomato-deep'),foam:css('--tomato-light')};
 const x0=LETTERS[FIRM][0];
 bodies.forEach((b,i)=>{
  const g=LETTERS[i+FIRM],home=b.home;b.home=left+(g?((g[0]+g[1])/2-x0):stack?205:366)*U;b.off=g?0:near;
  if(fresh||calm.matches)Object.assign(b,{x:b.home,vx:0,vy:0,a:b.tilt,va:0});
  if(fresh&&!calm.matches){b.y=-20*U;b.delay=b.wait;b.a=b.tilt+rand(-25,25)}
  else if(fresh||calm.matches){b.y=level+b.off+b.sink*U;b.delay=0;b.a=b.tilt}
  else{b.x+=b.home-home;b.y+=level-was}                    // a resize or a late font moves things, without ending a fall
 });
}
function step(){
 t+=STEP;
 // water: each column is pulled level and toward its neighbours
 for(let i=0;i<h.length;i++){const l=h[i-1]??h[i],r=h[i+1]??h[i];v[i]+=((l+r-2*h[i])*2600-h[i]*26-v[i]*1.5)*STEP}
 for(let i=0;i<h.length;i++)h[i]+=v[i]*STEP;
 for(const b of bodies){
  if(b.delay>0){b.delay-=STEP;continue}
  if(b===held){
   const k=.16;b.vx=(held.tx-b.x)*k/STEP;b.vy=(held.ty-b.y)*k/STEP;b.x+=b.vx*STEP;b.y+=b.vy*STEP;
   b.a+=(Math.max(-35,Math.min(35,b.vx/U*.04))-b.a)*.08;b.va=0;
   const wet=b.y>surface(b.x)+b.off;if(wet!==b.wet&&Math.abs(b.vy)>60*U)splash(b.x,Math.min(Math.abs(b.vy)*.5,420*U),b.w*U,b.off);b.wet=wet;continue;
  }
  const deep=(b.y-surface(b.x)-b.off)/(b.sink*U),wet=deep>0;
  if(wet&&!b.wet&&b.vy>50*U){splash(b.x,b.vy,b.w*U,b.off);if(b.w===house.w&&b.vy>300*U)hop=t;b.va+=rand(-1,1)*b.vy/U*.25}
  b.wet=wet;
  b.vy+=G*U*(1-Math.max(0,Math.min(2.6,deep)))*STEP;
  if(wet){b.vy*=1-3.4*STEP;b.vx*=1-1.8*STEP;b.vx+=(b.home-b.x)*7*STEP}    // it drifts back to its place, so the word reads again
  const slope=Math.atan2(surface(b.x+b.w*U*.4)-surface(b.x-b.w*U*.4),b.w*U*.8)*57.3;
  b.va+=wet?((b.tilt+slope*.9-b.a)*46-b.va*3.2)*STEP:0;
  b.x+=b.vx*STEP;b.y+=b.vy*STEP;b.a+=b.va*STEP;
  const m=b.w*U*.5;if(b.x<m){b.x=m;b.vx=Math.abs(b.vx)*.5}if(b.x>W-m){b.x=W-m;b.vx=-Math.abs(b.vx)*.5}
 }
 for(const d of drops){d.vy+=G*U*STEP;d.x+=d.vx*STEP;d.y+=d.vy*STEP;if(d.vy>0&&d.y>surface(d.x)+d.off){d.gone=true;push(d.x,18*U,6*U)}}
 drops=drops.filter(d=>!d.gone);
 // simmering
 if(!leaving&&bubbles.length<14&&Math.random()<STEP*2.4)bubbles.push({x:rand(0,W),y:H+10,r:rand(2,6)*Math.min(U,1.6),s:rand(40,80)});
 for(const b of bubbles){b.y-=b.s*STEP;if(b.y<surface(b.x)+b.r){b.gone=true;push(b.x,-14*U,5*U)}}
 bubbles=bubbles.filter(b=>!b.gone);
 if(leaving)leave();
}
// leaving: the soup rises over the page, then drains away and shows the map
const RISE=.55,DRAIN=.6;
function leave(){
 const k=t-leaving.from,top=-40*U;
 if(k<RISE)level=mix(leaving.level,top,(k/RISE)**2);
 else{shut=true;cover.classList.add('open-water');const d=Math.min(1,(k-RISE)/DRAIN);level=mix(top,H+40*U,d*d);if(d===1)finish()}
}
function wave(offset,lag){
 c.beginPath();c.moveTo(-2,H+2);
 for(let i=0;i<h.length;i++){const x=i*GAP;c.lineTo(x,level+offset+swell(x+lag)+h[i]*(lag?.7:1))}
 c.lineTo(W+GAP,H+2);c.fill();
}
const float=which=>{if(!shut)for(const b of bodies.filter(which)){if(b.delay>0)continue;c.save();c.translate(b.x,b.y);c.rotate(b.a/57.3);c.scale(U,U);b.draw();c.restore()}};
// thin enough at the top to see what floats in it
function soup(offset){c.globalAlpha=shut||leaving?1:.82;c.fillStyle=col.soup;wave(offset,0);c.globalAlpha=1}
function draw(){
 c.clearRect(0,0,W,H);
 if(!shut){
  c.fillStyle=col.sky;c.fillRect(0,0,W,H);
  for(let i=0;i<FIRM;i++){
   const [a,b]=LETTERS[i],k=t-hop-.05*(FIRM-i),up=hop&&k>0&&k<.34?16*Math.sin(Math.PI*k/.34):0;
   c.save();c.translate(left+((a+b)/2-LETTERS[0][0])*U,level-(72+up)*U);c.scale(U,U);letters[i].draw();c.restore();
  }
 }
 c.fillStyle=col.deep;wave(-7*U,90*U);
 if(near)float(b=>!b.off);else float(()=>true);
 soup(0);
 if(near&&!shut){c.fillStyle=col.deep;wave(near-6*U,90*U);float(b=>b.off);soup(near)}
 if(!shut){
  c.fillStyle=col.foam;for(const b of bubbles){c.globalAlpha=.4;c.beginPath();c.arc(b.x,b.y,b.r,0,7);c.fill()}
  c.globalAlpha=1;c.fillStyle=col.soup;for(const d of drops){c.beginPath();c.arc(d.x,d.y,d.r,0,7);c.fill()}
 }
}
const letters=LETTERS.slice(0,FIRM).map((_,i)=>letter(i));
function tick(now){
 frame=0;if(!cover.open)return;
 let n=Math.max(0,Math.min(8,Math.round((now-last)/1000/STEP)));last+=n*STEP*1000;if(now-last>50)last=now;
 while(n--&&cover.open)step();
 draw();
 if(cover.open)frame=requestAnimationFrame(tick);
}
function run(){
 cancelAnimationFrame(frame);frame=0;last=performance.now();
 if(calm.matches)draw();else frame=requestAnimationFrame(tick);
}
let after=null;
function finish(){leaving=null;cover.close(after)}

// throw things, poke the soup
const spot=e=>{const r=scene.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
const hit=(x,y)=>bodies.findLast(b=>!(b.delay>0)&&Math.abs(x-b.x)<Math.max(b.w*U*.55,20)&&y<b.y+10&&y>b.y-b.top*U-8);
let grip=[0,0],was=null;
scene.addEventListener('pointerdown',e=>{
 if(calm.matches||leaving)return;
 const [x,y]=spot(e),b=hit(x,y);
 if(b){held=b;grip=[b.x-x,b.y-y];b.tx=b.x;b.ty=b.y;b.wet=b.y>surface(b.x)+b.off;scene.setPointerCapture(e.pointerId);scene.style.cursor='grabbing'}
 else if(y>level-10*U)splash(x,260*U,34*U,Math.max(0,y-level));
});
scene.addEventListener('pointermove',e=>{
 if(calm.matches||leaving)return;
 const [x,y]=spot(e);
 if(held){held.tx=x+grip[0];held.ty=Math.min(y+grip[1],H)}
 else{
  scene.style.cursor=hit(x,y)?'grab':'';
  if(was&&Math.min(Math.abs(y-surface(x)),Math.abs(y-surface(x)-near))<26*U)push(x,Math.min(70*U,Math.abs(x-was[0])*1.6),16*U);    // a pointer drawn through the surface leaves a wake
 }
 was=[x,y];
});
const drop=()=>{if(held){held.vx=Math.max(-900*U,Math.min(900*U,held.vx));held.vy=Math.max(-900*U,Math.min(900*U,held.vy));held=null;scene.style.cursor=''}};
for(const e of ['pointerup','pointercancel','lostpointercapture'])scene.addEventListener(e,drop);

const resized=new ResizeObserver(()=>{if(cover.open&&!leaving){layout(false);draw()}});
resized.observe(scene);resized.observe(words);
document.addEventListener('visibilitychange',()=>{last=performance.now()});
calm.addEventListener('change',()=>{if(cover.open){layout(false);run()}});

// openCover() shows the page and plays the scene from the start. leaveCover() closes it through the soup.
window.openCover=()=>{
 shut=false;leaving=null;held=null;hop=0;t=0;drops=[];bubbles=[];cover.classList.remove('open-water');
 cover.showModal();cover.scrollTop=0;document.getElementById('cover-title').focus({preventScroll:true});
 build();layout(true);run();
};
window.leaveCover=()=>{if(calm.matches||!W)return cover.close();if(!leaving){held=null;leaving={from:t,level};words.inert=true}};
cover.addEventListener('close',()=>{words.inert=false;leaving=null});
}
