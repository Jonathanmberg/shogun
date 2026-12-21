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
 {name:'Toll Bridge',points:[[946,563],[905,556],[877,550]]},
 {name:'Enoshima strand',points:[[790,1180],[765,1178],[746,1180]]},{name:'Enoshima graves',points:[[790,1200],[822,1208],[845,1206]]}
]
for(const c of climbs){
 const p=peaks.find(p=>p[0]===c.peak[0]&&p[1]===c.peak[1]),R=p[2]*.76,H0=p[2]*.37
 let [sx,sy]=c.from;const d0=Math.hypot(sx-p[0],sy-p[1]),a0=Math.atan2(sy-p[1],sx-p[0]),r0=Math.min(R*.92,d0)
 const length=H0*(.5+.5*Math.cos(Math.PI*r0/R))<H0*.4?H0/.2:H0*.3/.16,turn=Math.max(.6*Math.PI,length/(r0*.55)),pts=[[sx,sy]]
 for(let t=d0>R?0:.12;t<=1.0001;t+=.07){const r=mix(r0,0,t**1.15),a=a0+turn*t*(c.side||1);pts.push([p[0]+Math.cos(a)*r,p[1]+Math.sin(a)*r])}
 c.points=pts
}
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
const river=new Float32Array(n).fill(1e9);for(const s of streams)for(const [x,y] of s)around(x,y,26,(k,d)=>{river[k]=Math.min(river[k],d)})
for(let k=0;k<n;k++)if(river[k]<26&&type[k]){const b=3.6;e[k]=Math.min(e[k],river[k]<b?-1.1:mix(-1.1,Math.max(.6,e[k]),smooth(b,b+4+Math.max(0,e[k])*1.5,river[k])))}
for(const s of sites){s.h=Math.max(.9,ground(s.x,s.y));around(s.x,s.y,s.r*2.2,(k,d)=>{const t=1-smooth(s.r,s.r*1.25+Math.abs(e[k]-s.h)*1.5,d);e[k]=mix(e[k],s.h+(e[k]-s.h)*.04,t);if(d<s.r&&type[k]<2&&t>.5)type[k]=2})}
for(const l of lines){
 near.fill(1e9)
 l.curve.forEach(([x,y],i)=>around(x,y,24,(k,d)=>{if(d<near[k]){near[k]=d;level[k]=l.height[i]}}))
 const site=(x,y)=>sites.find(s=>Math.hypot(s.x-x,s.y-y)<s.r)
 for(let k=0;k<n;k++)if(near[k]<24){
  const x=k%w*S,y=Math.floor(k/w)*S,at=site(x,y),goal=at?at.h:level[k],d=near[k],over=river[k]<7||type[k]<2
  const t=1-smooth(l.half+.6,l.half+2.5+Math.abs(e[k]-goal)*1.5,d)
  if(over&&d>l.half+1.2)continue
  e[k]=mix(e[k],goal,over?1:t);const v=Math.round(255*(1-smooth(l.half-.6,l.half+1.4,d)));if(v>road[k]){road[k]=v;kind[k]=over?2:l.climb?3:0}
 }
}
// Forts and temples get stone. Villages and ports only a small trodden yard of earth (Jonathan 2026-12-21: no tiles, smaller squares).
for(const s of sites)if(['fort','temple'].includes(s.icon))around(s.x,s.y,s.r,(k,d)=>{if(d<s.r*.38){road[k]=Math.max(road[k],255*(1-smooth(s.r*.28,s.r*.38,d)));if(kind[k]!==2)kind[k]=1}})
for(const s of sites)if(['village','port'].includes(s.icon))around(s.x,s.y,s.r,(k,d)=>{const R=s.r*.2;if(d<R*1.35){road[k]=Math.max(road[k],200*(1-smooth(R*.6,R*1.35,d)))}if(d<s.r*.75&&road[k]>0&&kind[k]!==2)kind[k]=4})
// Ease out steps where roads, bridges and plateaus meet.
for(let pass=0;pass<60;pass++){
 const b=Float32Array.from(e)
 for(let k=w;k<n-w;k++)if(road[k]>90){let s=b[k],c=1;for(const q of [1,-1,w,-w])if(road[k+q]>90){s+=b[k+q];c++}e[k]=s/c}
}
for(let pass=0;pass<3;pass++){const b=Float32Array.from(e);for(let k=w;k<n-w;k++)if(road[k]<=90&&(road[k+1]>20||road[k-1]>20||road[k+w]>20||road[k-w]>20)&&river[k]>9&&type[k]>1)e[k]=(b[k]*2+b[k+1]+b[k-1]+b[k+w]+b[k-w])/6}
for(let k=0;k<n;k++)height[k]=Math.round(Math.max(-30,Math.min(300,e[k]))*100)
fs.writeFileSync(new URL('../map.bin',import.meta.url),Buffer.concat([Buffer.from(height.buffer),Buffer.from(type.buffer),Buffer.from(road.buffer),Buffer.from(kind.buffer)]))
const round=p=>p.map(v=>+v.toFixed(1))
fs.writeFileSync(new URL('../map.json',import.meta.url),JSON.stringify({step:S,w,h,types,sites:sites.map(s=>({...s,h:+s.h.toFixed(2)})),peaks:peaks.map(p=>round(p)),roads:lines.map(l=>({name:l.name,climb:l.climb,points:l.curve.filter((_,i)=>i%4===0||i===l.curve.length-1).map(round)}))}))
// Report how walkable the routes are.
const at=(x,y)=>height[Math.round(y/S)*w+Math.round(x/S)]/100
for(const l of lines){let steep=0;for(let i=5;i<l.curve.length;i+=5){const a=l.curve[i-5],b=l.curve[i],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d>3)steep=Math.max(steep,Math.abs(at(...a)-at(...b))/d)}console.log((l.name||'road').padEnd(18),Math.round(l.curve.length*2)+' m','from',at(...l.curve[0]).toFixed(1),'to',at(...l.curve.at(-1)).toFixed(1),'steepest',steep.toFixed(2))}
