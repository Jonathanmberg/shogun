// Turns ../world.js into ground the game can walk on. Run: npm run map
// Writes map.bin (layers at 2 m) and map.json (places, roads, paths). One atlas unit is one meter.
import fs from 'node:fs'
import {createRequire} from 'node:module'
const atlas=createRequire(import.meta.url)('../../world.js')
const {W,H,terrain,noise,places,rivers,roads}=atlas
// Ayame waits on a real summit, so the snow rises under her arena.
const peaks=[...atlas.peaks,[634,48,104]]
const S=2,w=Math.ceil(W/S),h=Math.ceil(H/S),n=w*h
const types=['sea','lake','plain','forest','field','blossom','snow','ash','bamboo']
const smooth=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t
const type=new Uint8Array(n),land=new Float32Array(n),lake=new Float32Array(n)
for(let j=0;j<h;j++)for(let i=0;i<w;i++){
 const t=types.indexOf(terrain(i*S,j*S)),k=j*w+i;type[k]=t;land[k]=t?1:0;lake[k]=t===1?1:0
}
function blur(src,r,times=2){
 let a=Float32Array.from(src)
 for(let pass=0;pass<times;pass++)for(const [len,count,step,row] of [[w,h,1,w],[h,w,w,1]]){
  const b=new Float32Array(n)
  for(let c=0;c<count;c++){
   let s=0;const at=i=>a[c*row+Math.max(0,Math.min(len-1,i))*step]
   for(let i=-r;i<=r;i++)s+=at(i)
   for(let i=0;i<len;i++){b[c*row+i*step]=s/(2*r+1);s+=at(i+r+1)-at(i-r)}
  }
  a=b
 }
 return a
}
const shore=blur(land,3),inland=blur(land,14),wet=blur(lake,3),nearLake=blur(lake,10)
const fbm=(x,y)=>.55*noise(x,y,70)+.3*noise(x+400,y,31)+.15*noise(x,y+300,13)
function ground(x,y){
 const i=Math.max(0,Math.min(w-1,Math.round(x/S))),j=Math.max(0,Math.min(h-1,Math.round(y/S))),k=j*w+i,s=shore[k]
 let e=s<.5?mix(-3,0,s*2):mix(0,1.5,s*2-1)
 const far=smooth(.6,1,inland[k])*(1-smooth(0,.35,nearLake[k])),flat=type[k]===4||type[k]===5?.45:1
 e+=far*(1.2+flat*11*Math.max(0,fbm(x,y)-.22))
 for(const [px,py,size] of peaks){
  const R=size*.76,dx=x-px,dy=y-py;if(Math.abs(dx)>R*1.2||Math.abs(dy)>R*1.2)continue
  const d=Math.hypot(dx,dy)*(1+.22*(noise(x+px,y,26)-.5)+.1*(noise(x,y+py,9)-.5))
  if(d<R){const m=size*.37*(.5+.5*Math.cos(Math.PI*d/R))*smooth(.5,.95,s);e=Math.max(e,e*.35+m)+.12*Math.min(e,m)}
 }
 return mix(e,-1.6,smooth(.3,.7,wet[k])*(s>.5?1:0))
}
function curve(points,step=2){
 const out=[]
 for(let i=0;i<points.length-1;i++){
  const a=points[Math.max(0,i-1)],b=points[i],c=points[i+1],d=points[Math.min(points.length-1,i+2)],N=Math.max(1,Math.round(Math.hypot(c[0]-b[0],c[1]-b[1])/step))
  for(let q=0;q<N;q++){const t=q/N;out.push([0,1].map(e=>.5*(2*b[e]+(c[e]-a[e])*t+(2*a[e]-5*b[e]+4*c[e]-d[e])*t*t+(3*b[e]-a[e]-3*c[e]+d[e])*t*t*t)))}
 }
 out.push(points[points.length-1]);return out
}
// One walkable path winds up each of these peaks.
const climbs=[
 {name:'Ayame’s Summit',peak:[634,48],from:[709,83]},
 {name:'Cold Anvil',peak:[1084,433],from:[1050,401]},{name:'Aoba Watch Post',peak:[559,230],from:[543,363]},
 {name:'Hermit’s Ledge',peak:[1150,172],from:[1235,366]},{name:'Castle Lookout',peak:[511,846],from:[570,750]},
 {name:'Higashi Ridge',peak:[1690,344],from:[1628,357]},{name:'Kurohama Cairn',peak:[701,874],from:[635,957]}
]
const extra=[
 {name:'Hinata',points:[[590,424],[556,446],[520,474]]},
 {name:'Cedar Clearing',points:[[1628,357],[1560,352],[1480,344]]},
 {name:'Broken Gate',points:[[1226,901],[1227,914],[1225,935]]},{name:'First Yard',points:[[1692,186],[1706,208],[1722,238]]},
 {name:'Enoshima strand',points:[[790,1180],[765,1178],[746,1180]]},{name:'Enoshima graves',points:[[790,1200],[822,1208],[845,1206]]}
]
for(const c of climbs){
 const p=peaks.find(p=>p[0]===c.peak[0]&&p[1]===c.peak[1]),R=p[2]*.76,H0=p[2]*.37
 let [sx,sy]=c.from;const d0=Math.hypot(sx-p[0],sy-p[1]),a0=Math.atan2(sy-p[1],sx-p[0]),r0=Math.min(R*.92,d0)
 const length=H0*(.5+.5*Math.cos(Math.PI*r0/R))<H0*.4?H0/.2:H0*.3/.16,turn=Math.max(.6*Math.PI,length/(r0*.55)),pts=[[sx,sy]]
 for(let t=d0>R?0:.12;t<=1.0001;t+=.07){const r=mix(r0,0,t**1.15),a=a0+turn*t*(c.side||1);pts.push([p[0]+Math.cos(a)*r,p[1]+Math.sin(a)*r])}
 c.points=pts
}
// The main road crosses the Toll Creek on the Toll Bridge (884,551) instead of passing 25 m south of it.
for(const r of roads){const i=r.findIndex((p,i)=>p[0]===816&&p[1]===581&&r[i+1]?.[0]===946);if(i>=0)r.splice(i+1,0,[884,551])}
const lines=[...roads.map(points=>({points,half:2.7})),...extra.map(e=>({...e,half:2})),...climbs.map(c=>({...c,half:1.5,climb:true}))]
for(const l of lines){
 l.curve=curve(l.points);const raw=l.curve.map(p=>Math.max(.7,ground(...p))),r=l.climb?5:16
 l.height=raw.map((_,i)=>{let s=0,c=0;for(let q=-r;q<=r;q++){const v=raw[i+q];if(v!==undefined){s+=v;c++}}return s/c})
 if(l.climb)for(let i=1;i<l.height.length;i++)l.height[i]=Math.max(l.height[i],l.height[i-1])
}
const R={village:34,port:30,fort:34,temple:40,gate:18,cave:12,pass:14,reed:12,flower:16}
const sites=places.map(([name,x,y,icon])=>({name,x,y,icon,r:R[icon]}))
for(const [name,x,y,r] of [['Hinata',520,474,28],['Cold Anvil',1084,433,9],['Aoba Watch Post',559,230,8],['Hermit’s Ledge',1150,172,8],['Castle Lookout',511,846,7],['Higashi Ridge',1690,344,7],['Kurohama Cairn',701,874,7],
 ['Toll Bridge',877,550,13],['Ayame’s Summit',634,48,13],['Festival Stage',1556,552,15],['Tide Pool',746,1180,13],['Cedar Clearing',1480,344,15],['The Rope',1063,591,12],
 ['Blind Reef',291,720,10],['Red Basin',89,960,12],['White Bell',1013,65,10],['Split Lantern',1927,590,10],['Briar Isle',1724,1110,14],['Puppet Isle',1518,1218,14],['Red Thread Falls',1778,497,9],['Moonwell Grotto',209,1060,9],['Empty Graves',951,1217,11],['Black Bell Forge',1138,101,9],['Broken Gate',1225,935,16],['First Yard',1722,238,16]])sites.push({name,x,y,r,icon:'site'})
const streams=rivers.map(p=>curve(p))
const height=new Int16Array(n),road=new Uint8Array(n),kind=new Uint8Array(n),e=new Float32Array(n),near=new Float32Array(n).fill(1e9),level=new Float32Array(n)
for(let j=0;j<h;j++)for(let i=0;i<w;i++)e[j*w+i]=ground(i*S,j*S)
const around=(x,y,r,f)=>{for(let j=Math.max(0,Math.floor((y-r)/S));j<=Math.min(h-1,(y+r)/S);j++)for(let i=Math.max(0,Math.floor((x-r)/S));i<=Math.min(w-1,(x+r)/S);i++)f(j*w+i,Math.hypot(i*S-x,j*S-y))}
// Rivers cut down to water. Banks slope in.
// The banks are wide enough to walk up (steepest part under 0.5) unless the hill is tall, so a riverside is never a ditch.
// The width stops short of the reach, so the bank never ends in a step.
const river=new Float32Array(n).fill(1e9);for(const s of streams)for(const [x,y] of s)around(x,y,60,(k,d)=>{river[k]=Math.min(river[k],d)})
for(let k=0;k<n;k++)if(river[k]<60&&type[k]){const b=3.6;e[k]=Math.min(e[k],river[k]<b?-1.1:mix(-1.1,Math.max(.6,e[k]),smooth(b,b+Math.min(54,5+Math.max(0,e[k])*3.2),river[k])))}
// Lake banks the same: no shore strip under a wall you cannot climb back up.
const toLake=new Float32Array(n).fill(1e9);for(let k=0;k<n;k++)if(type[k]===1)toLake[k]=0
for(let pass=0;pass<2;pass++){for(let k=0;k<n;k++){const i=k%w;if(i>0)toLake[k]=Math.min(toLake[k],toLake[k-1]+S);if(k>=w)toLake[k]=Math.min(toLake[k],toLake[k-w]+S,i>0?toLake[k-w-1]+S*1.414:1e9,i<w-1?toLake[k-w+1]+S*1.414:1e9)}
 for(let k=n-1;k>=0;k--){const i=k%w;if(i<w-1)toLake[k]=Math.min(toLake[k],toLake[k+1]+S);if(k<n-w)toLake[k]=Math.min(toLake[k],toLake[k+w]+S,i<w-1?toLake[k+w+1]+S*1.414:1e9,i>0?toLake[k+w-1]+S*1.414:1e9)}}
for(let k=0;k<n;k++)if(type[k]>1&&toLake[k]<90&&e[k]>-1.6){const h=e[k],edge=mix(-1.6,0,smooth(0,4,toLake[k]));e[k]=Math.min(h,mix(edge,Math.max(.6,h),smooth(2,2+Math.min(84,4+Math.max(0,h)*3.2),toLake[k])))}
// The edge of each flattened place wanders a little, so an island or a yard is never a stamped circle (Kirisawa).
for(const s of sites){s.h=Math.max(.9,ground(s.x,s.y));around(s.x,s.y,s.r*2.2,(k,d)=>{const x=k%w*S,y=Math.floor(k/w)*S;const isle=s.icon==='reed';d*=1+(isle?.75:.36)*(noise(x+s.x,y,isle?9:14)-.5)+(isle?.3:.16)*(noise(x,y+s.y,5)-.5);const t=1-smooth(s.r,s.r*(isle?1.6:1.25)+Math.abs(e[k]-s.h)*1.5,d);e[k]=mix(e[k],s.h+(e[k]-s.h)*.04,t);if(d<s.r&&type[k]<2&&t>.5)type[k]=2})}
for(const l of lines){
 near.fill(1e9)
 l.curve.forEach(([x,y],i)=>around(x,y,40,(k,d)=>{if(d<near[k]){near[k]=d;level[k]=l.height[i]}}))
 const site=(x,y)=>sites.find(s=>Math.hypot(s.x-x,s.y-y)<s.r)
 for(let k=0;k<n;k++)if(near[k]<40){
  const x=k%w*S,y=Math.floor(k/w)*S,at=site(x,y),goal=at?at.h:level[k],d=near[k],over=river[k]<7||type[k]<2
  // The bank fades out before the reach ends, so a trail high above a valley never leaves a sheer wall at 24 m (Kiso).
  const t=(1-smooth(l.half+.6,l.half+2.5+Math.abs(e[k]-goal)*1.5,d))*(1-smooth(22,40,d))
  if(over&&d>l.half+1.2)continue
  e[k]=mix(e[k],goal,over?1:t);const v=Math.round(255*(1-smooth(l.half-.6,l.half+1.4,d)));if(v>road[k]){road[k]=v;kind[k]=over?2:l.climb?3:0}
 }
}
// Forts and temples get stone. Villages and ports only a small trodden yard of earth (Jonathan 2026-12-21: no tiles, smaller squares).
for(const s of sites)if(['fort','temple'].includes(s.icon))around(s.x,s.y,s.r,(k,d)=>{if(d<s.r*.38){road[k]=Math.max(road[k],255*(1-smooth(s.r*.28,s.r*.38,d)));if(kind[k]!==2)kind[k]=1}})
// Lookouts and cairns: the end of the path is a trodden earth patch, not slabs laid over the dome (scouts 2026-12-21).
for(const s of sites)if(s.icon==='site')around(s.x,s.y,s.r*2,(k,d)=>{if(road[k]>0&&kind[k]!==2)kind[k]=4})
// The hamlets added in territories.js get the same trodden yard (scouts 2026-12-21: waist-high grass in their squares).
globalThis.localStorage??={getItem:()=>null,setItem(){},removeItem(){}}
const hamlets=(await import('../territories.js')).wilds.filter(v=>v.kind==='village')
for(const s of [...sites,...hamlets])if(['village','port'].includes(s.icon))around(s.x,s.y,s.r,(k,d)=>{const R=s.r*.2;if(d<R*1.35){road[k]=Math.max(road[k],200*(1-smooth(R*.6,R*1.35,d)))}if(d<s.r*.75&&road[k]>0&&kind[k]!==2)kind[k]=4})
// Ease out steps where roads, bridges and plateaus meet.
for(let pass=0;pass<60;pass++){
 const b=Float32Array.from(e)
 for(let k=w;k<n-w;k++)if(road[k]>90){let s=b[k],c=1;for(const q of [1,-1,w,-w])if(road[k+q]>90){s+=b[k+q];c++}e[k]=s/c}
}
for(let pass=0;pass<3;pass++){const b=Float32Array.from(e);for(let k=w;k<n-w;k++)if(road[k]<=90&&(road[k+1]>20||road[k-1]>20||road[k+w]>20||road[k-w]>20)&&river[k]>9&&type[k]>1)e[k]=(b[k]*2+b[k+1]+b[k-1]+b[k+w]+b[k-w])/6}
// Nothing stands at the rim of the world: the land sinks into the sea before the edge (after roads and trails, which may run close).
for(let k=0;k<n;k++){const i=k%w,j=Math.floor(k/w),d=Math.min(i,j,w-1-i,h-1-j)*S;if(d<18)e[k]=mix(-3,e[k],smooth(4,18,d))}
// Road shoulders: dry ground beside a raised road comes up to it at a walkable 1 in 2, so no pit or ledge sits
// right beside a road (the lake road at 939,452 had them). Water and riverbeds are left alone.
{const far=new Float32Array(n).fill(1e9),top=new Float32Array(n),q=[]
 for(let k=0;k<n;k++)if(road[k]>90){far[k]=0;top[k]=e[k];q.push(k)}
 for(let i=0;i<q.length;i++){const k=q[i];if(far[k]>=10)continue;for(const [o,c] of [[1,S],[-1,S],[w,S],[-w,S],[w+1,S*1.414],[w-1,S*1.414],[-w+1,S*1.414],[-w-1,S*1.414]]){const m=k+o;if(m<0||m>=n)continue;const d=far[k]+c;if(d<far[m]){far[m]=d;top[m]=top[k];q.push(m)}}}
 let raised=0;for(let k=0;k<n;k++)if(far[k]>0&&far[k]<10&&e[k]>-.45&&river[k]>9&&road[k]<=90){const g=top[k]-.5*far[k];if(e[k]<g-.05){e[k]=g;raised++}}
 console.log(`road shoulders: ${raised} cells of 2 m raised`)}
// A footpath down from the lake road to the shore below it (939,452): graded, trodden, so the shore is not cut off from the road.
for(const [[x1,y1],[x2,y2]] of [[[911,458],[927,484]]]){
 const h1=e[Math.round(y1/S)*w+Math.round(x1/S)],h2=e[Math.round(y2/S)*w+Math.round(x2/S)],L=Math.hypot(x2-x1,y2-y1)
 around((x1+x2)/2,(y1+y2)/2,L/2+8,(k,_)=>{const x=k%w*S,y=Math.floor(k/w)*S,t=Math.max(0,Math.min(1,((x-x1)*(x2-x1)+(y-y1)*(y2-y1))/(L*L))),d=Math.hypot(x-x1-t*(x2-x1),y-y1-t*(y2-y1));if(d>7||e[k]<-.45)return
  const g=mix(h1,h2,t),f=1-smooth(2,7,d);e[k]=mix(e[k],g,f);if(d<2.2&&road[k]<=90){road[k]=Math.max(road[k],140);if(kind[k]!==2)kind[k]=3}})
 console.log(`footpath ${L.toFixed(0)} m from (${x1},${y1}) h ${h1.toFixed(1)} to (${x2},${y2}) h ${h2.toFixed(1)}`)}
// No hollow you can slide into and not climb out of. The game lets you walk down any dry slope but up only gentle ones
// (world.js can). tools/walk.mjs finds ground you can reach from Aoba but not walk back from, on the game's own map.js at 1 m.
// Each such hollow gets a bench up and out along the gentlest route, graded to 0.4 at most. A bench is kept only if
// it shrinks the traps and closes no other way; roads and trails are never touched.
const {load,analyze}=await import('./walk.mjs'),stop=new Uint8Array(n)
// Creeks above sea level: a real channel with its own water surface (world.js draws it with the sea's own material).
// The Toll Creek rises at a spring north of the Toll Bridge, runs south under the bridge (884,550), where the main road
// now crosses it, then winds east, staying south of the road, and round the south foot of the rise at (1020,630) into the
// river at (1040,645). About 240 m.
// The water steps down as it goes (never above 0.5 m under its banks); 1 m deep, 3 m wide, banks eased out to 3.4 m.
// The channel is no-entry: you cross on the bridge deck (bridges below) or walk round its spring.
const creeks=[]
for(const c of [{name:'Toll Creek',points:[[891,514],[887,531],[884,550],[882,566],[889,584],[905,598],[926,606],[947,611],[966,620],[985,626],[998,637],[1011,641],[1026,643],[1040,645]],bridges:[[884,550]],fords:[[915,601],[990,632]],half:1.5,deep:1}]){
 const P=curve(c.points,1),bank=P.map(([x,y])=>e[Math.round(y/S)*w+Math.round(x/S)]),level=[]
 for(let i=0;i<P.length;i++)level[i]=Math.min(i?level[i-1]-.004:bank[0]-.45,bank[i]-.5)
 const near=(x,y)=>{let best=1e9,b=0;for(let i=0;i<P.length;i+=2){const d=Math.hypot(P[i][0]-x,P[i][1]-y);if(d<best){best=d;b=i}}
  for(let i=Math.max(0,b-3);i<Math.min(P.length,b+4);i++){const d=Math.hypot(P[i][0]-x,P[i][1]-y);if(d<best){best=d;b=i}}return [best,b]}
 // Fords: a 4 m gravel bar where the water is 0.3 m deep and the banks come down gently, so you can wade across (not no-entry).
 const fordAt=(c.fords||[]).map(([fx,fy])=>{let b=0,best=1e9;P.forEach(([x,y],i)=>{const d=Math.hypot(x-fx,y-fy);if(d<best){best=d;b=i}});return b})
 const ford=i=>Math.max(0,...fordAt.map(f=>smooth(6.5,3,Math.abs(i-f))))
 let cut=0;for(const [x0,y0] of P)around(x0,y0,12,(k,_)=>{if(e[k]<-.45)return;const x=k%w*S,y=Math.floor(k/w)*S,[d,i]=near(x,y),spring=Math.min(1,i/6),f=ford(i)
  const deepCut=Math.min(e[k],mix(level[i]-c.deep*spring,e[k],smooth(c.half*.5,c.half+1.9+Math.max(0,e[k]-level[i]-.5)*1.6,d)))
  const out=1.6+Math.max(1.5,(e[k]-level[i])*4),wade=Math.min(e[k],d<1.6?mix(level[i]-.3,level[i]+.02,smooth(.9,1.6,d)):mix(level[i]+.02,e[k],smooth(1.6,out,d)))
  const want=mix(deepCut,wade,f)
  if(want<e[k]-.01||(f>0&&Math.abs(want-e[k])>.01&&want<e[k])){e[k]=want;cut++}if(f<.35&&d<(c.bridges.some(([bx,by])=>Math.hypot(bx-x,by-y)<5)?c.half:c.half+.6)&&i>3&&e[k]>-.45)stop[k]=1})
 // The ribbon stops where the creek meets the sea's own water.
 let end=P.length;for(let i=0;i<P.length;i++)if(level[i]<.12){end=i+2;break}
 const pts=P.slice(0,Math.min(P.length,end)).filter((_,i,a)=>i%2===0||i===a.length-1),lv=level.filter((_,i)=>i<end).filter((_,i,a)=>i%2===0||i===a.length-1)
 creeks.push({name:c.name,half:c.half+.2,bridges:c.bridges,fords:fordAt.map(i=>[+P[i][0].toFixed(2),+P[i][1].toFixed(2),+level[i].toFixed(2)]),points:pts.map(([x,z],i)=>[+x.toFixed(2),+z.toFixed(2),+Math.max(.05,lv[i]).toFixed(2)])})
 console.log(`creek ${c.name}: ${P.length} m long, ${cut} cells cut, water from ${level[0].toFixed(2)} m to ${level[Math.min(end,P.length)-1].toFixed(2)} m, ribbon ${pts.length} points, fords ${fordAt.map(i=>`(${P[i][0].toFixed(1)},${P[i][1].toFixed(1)}) water ${level[i].toFixed(2)} m`).join(' ')}`)}
const pack=()=>{const H=new Int16Array(n);for(let k=0;k<n;k++)H[k]=Math.round(Math.max(-30,Math.min(300,e[k]))*100);return Buffer.concat([Buffer.from(H.buffer),Buffer.from(type.buffer),Buffer.from(road.buffer),Buffer.from(kind.buffer),Buffer.from(stop.buffer)])}
const json=JSON.stringify({step:S,w,h,types,sites:[],roads:[]}),aoba=sites.find(s=>s.name==='Aoba Village'),start=[aoba.x-9,aoba.y+7]
const look=async()=>{const A=analyze(await load({'map.json':json,'map.bin':pack()}),start);let trapped=0;for(const t of A.traps)trapped+=t.n;A.trapped=trapped;return A}
if(!process.env.NO_EXITS){
 const grade=.4,dryAt=k=>{const i=k%w,j=(k/w)|0;return e[k]>-.45&&i>3&&j>3&&i<w-4&&j<h-4}
 function bench(A,t){
  // From the bottom of the hollow, Dijkstra over the 2 m grid to ground you can walk back from. Climbing faster than the grade costs dearly.
  const fine=k=>{const i=k%w,j=(k/w)|0;return Math.min(A.D-1,j*S)*A.W+Math.min(A.W-1,i*S)},walkBack=k=>{const q=fine(k);return A.E[q]&&A.open[q]}
  // It starts anywhere on the dry floor of the hollow (within a metre of its lowest point).
  const inTrap=[];for(let j=Math.floor(t.box[1]/S);j<=Math.ceil(t.box[3]/S);j++)for(let i=Math.floor(t.box[0]/S);i<=Math.ceil(t.box[2]/S);i++){const k=j*w+i;if(k>=0&&k<n&&dryAt(k)&&A.tc[fine(k)]===t.id)inTrap.push(k)}
  let floorLow=Infinity;for(const k of inTrap)floorLow=Math.min(floorLow,e[k]);const starts=new Set(inTrap.filter(k=>e[k]<floorLow+1))
  if(!starts.size)for(const c of t.cells)if(A.Hc[c]<t.low+1)starts.add(Math.round(((c/A.W)|0)/S)*w+Math.round((c%A.W)/S))
  // Each step carries the bench floor with it: at most the grade higher, never above the ground. The bench ends where it
  // comes out on ground you can walk back from, so it never stops in a pit. Cost: length, plus the earth it moves.
  const dist=new Float64Array(n).fill(Infinity),from=new Int32Array(n).fill(-1),floor=new Float32Array(n),heap=[]
  const push=(k,d,f,g)=>{if(d>=dist[k])return;dist[k]=d;from[k]=f;floor[k]=g;heap.push([d,k]);let i=heap.length-1;while(i&&heap[(i-1)>>1][0]>heap[i][0]){[heap[i],heap[(i-1)>>1]]=[heap[(i-1)>>1],heap[i]];i=(i-1)>>1}}
  const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let i=0;for(;;){let m=i;const l=2*i+1,r=l+1;if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(r<heap.length&&heap[r][0]<heap[m][0])m=r;if(m===i)break;[heap[i],heap[m]]=[heap[m],heap[i]];i=m}}return top}
  for(const k of starts)if(dryAt(k))push(k,0,-1,e[k]);let end=-1,visits=0
  while(heap.length&&visits++<300000){const [d,k]=pop();if(d>dist[k])continue;if(!starts.has(k)&&walkBack(k)&&e[k]-floor[k]<.25){end=k;break}
   for(const q of [k+1,k-1,k+w,k-w]){if(q<0||q>=n||!dryAt(q))continue;const g=Math.min(e[q],floor[k]+grade*S);push(q,d+S+3*(e[q]-g),k,g)}}
  if(end<0)return null
  const path=[];for(let k=end;k>=0;k=from[k])path.unshift(k)
  // A bench three cells wide, cut into the slope above and built up below, rising at most by the grade.
  const old=new Map(),bareNew=[],set=(q,v)=>{if(!old.has(q))old.set(q,e[q]);e[q]=v}
  for(const k of path){const g=floor[k],i=k%w,j=(k/w)|0
   for(let dj=-2;dj<=2;dj++)for(let di=-2;di<=2;di++){const a=i+di,b=j+dj;if(a<0||b<0||a>=w||b>=h)continue;const q=b*w+a,r=Math.hypot(di,dj),f=r<=1.01?1:r<=2.01?.5:0;if(f&&dryAt(q)&&road[q]<20){set(q,mix(e[q],g,f));bareNew.push(q)}}}
  return {old,bareNew,length:path.length*S,from:[(path[0]%w)*S,((path[0]/w)|0)*S],to:[(end%w)*S,((end/w)|0)*S]}
 }
 let A=await look(),kept=0,tried=0;const log=[],why=new Map(),bare=globalThis.bare=new Set()
 for(let round=0;round<12;round++){
  const list=A.traps.filter(t=>t.n>=4).sort((a,b)=>b.n-a.n);let changed=0
  for(const t of list){
   if(A.tc[t.lowK]<0)continue // already fixed by an earlier bench
   const cut=bench(A,t);tried++;if(!cut){if(t.n>=20)why.set(t.x+','+t.z,'no way out found');continue}
   // Kept only if the traps shrink and hardly any new trapped ground appears anywhere.
   const B=await look();let fresh=0;for(let k=0;k<A.N;k++)if(B.tc[k]>=0&&A.tc[k]<0)fresh++
   if(fresh<=Math.max(6,t.n*.12)&&B.trapped<A.trapped){for(const q of cut.bareNew)bare.add(q);A=B;kept++;changed++;log.push(`${t.n} m² at (${t.x},${t.z}): ${cut.length} m bench from (${cut.from}) to (${cut.to})`)}
   else{for(const [q,v] of cut.old)e[q]=v;if(t.n>=20)why.set(t.x+','+t.z,`${cut.length} m bench left ${B.tc[t.lowK]>=0?B.traps[B.tc[t.lowK]].n:0} m² of it and trapped ${fresh} m² elsewhere`)}
  }
  if(!changed)break
 }
 console.log(`ways out of hollows: ${kept} benches kept of ${tried} tried; ${A.traps.filter(t=>t.n>=4).length} hollows of 4 m² or more left`)
 for(const l of log)console.log('  bench',l)
 for(const t of A.traps.filter(t=>t.n>=20))console.log(`  left: ${t.n} m² at (${t.x},${t.z})${t.water?' by the water':''}: ${why.get(t.x+','+t.z)||'not tried'}`)
}
// What is left: drops that lead nowhere (mostly beaches under sea cliffs). Mark them, and the game stops you at their
// edge (world.js can) instead of letting you slide down and be stuck. Repeat until nothing reachable is a trap.
// Benches stay clear of trees and rocks (stop layer value 2; 1 is no-entry).
for(const q of globalThis.bare||[])if(!stop[q])stop[q]=2
for(let pass=0;pass<4;pass++){
 const A=await look();let marked=0
 for(let k=0;k<A.N;k++)if(A.tc[k]>=0){const x=k%A.W+.5,z=((k/A.W)|0)+.5,c=Math.min(h-1,Math.round(z/S))*w+Math.min(w-1,Math.round(x/S));if(stop[c]!==1){stop[c]=1;marked++}}
 if(!marked)break;console.log(`no-entry ground, pass ${pass+1}: ${marked} cells of 2 m marked`)
}
for(let k=0;k<n;k++)height[k]=Math.round(Math.max(-30,Math.min(300,e[k]))*100)
fs.writeFileSync(new URL('../map.bin',import.meta.url),Buffer.concat([Buffer.from(height.buffer),Buffer.from(type.buffer),Buffer.from(road.buffer),Buffer.from(kind.buffer),Buffer.from(stop.buffer)]))
const round=p=>p.map(v=>+v.toFixed(1))
fs.writeFileSync(new URL('../map.json',import.meta.url),JSON.stringify({step:S,w,h,types,sites:sites.map(s=>({...s,h:+s.h.toFixed(2)})),peaks:peaks.map(p=>round(p)),creeks,roads:lines.map(l=>({name:l.name,climb:l.climb,points:l.curve.filter((_,i)=>i%4===0||i===l.curve.length-1).map(round)}))}))
// Report how walkable the routes are.
const at=(x,y)=>height[Math.round(y/S)*w+Math.round(x/S)]/100
for(const l of lines){let steep=0;for(let i=5;i<l.curve.length;i+=5){const a=l.curve[i-5],b=l.curve[i],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d>3)steep=Math.max(steep,Math.abs(at(...a)-at(...b))/d)}console.log((l.name||'road').padEnd(18),Math.round(l.curve.length*2)+' m','from',at(...l.curve[0]).toFixed(1),'to',at(...l.curve.at(-1)).toFixed(1),'steepest',steep.toFixed(2))}
