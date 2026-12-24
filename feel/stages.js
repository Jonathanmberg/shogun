// Ground that is on no map. Far out in the south-east, where no road and no boat goes, a field of snow or a long black shallow lies in the sea,
// but only while a mission stands on it (tales.js). The world dresses it like any other ground: snow and trees, ripples, the sound of your steps.
// Where it is not wanted the sea is empty, on the map page and under your canoe.
const X=1508,Z=1048
// Where the far bank of the black water begins (river.js), meters east of its middle.
export const BANK=152
// ---- the storm: a way between two slopes that winds for more than three hundred meters. u runs east, v south, from the middle. ----
export const TRACK=[[-128,44],[-112,8],[-84,-26],[-52,-28],[-30,2],[-6,34],[24,36],[44,4],[62,-28],[92,-30],[114,-2],[130,30]]
// The track as a round line, a point every meter.
const round=p=>{const out=[];for(let i=0;i<p.length-1;i++){const a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(p.length-1,i+2)],n=Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1]));for(let k=0;k<n;k++){const t=k/n,f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);out.push([f(0),f(1)])}}out.push(p.at(-1));return out}
export const TRAIL=round(TRACK)
export const LONG=TRAIL.length-1
// How far a point lies from the track, and how far along the nearest point of it is.
export function along(u,v,from=0,to=LONG){let d=1e9,s=0;for(let i=Math.max(0,from|0);i<=Math.min(LONG,to|0);i++){const q=(TRAIL[i][0]-u)**2+(TRAIL[i][1]-v)**2;if(q<d){d=q;s=i}}return [Math.sqrt(d),s]}
const ss=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
const far=new Map(),off=(u,v)=>{const i=Math.round(u/2),j=Math.round(v/2),k=i*4096+j;let d=far.get(k);if(d===undefined){d=along(i*2,j*2)[0];far.set(k,d)}return d}
const away=(u,v)=>{const x=Math.floor(u/2)*2,z=Math.floor(v/2)*2,a=(u-x)/2,b=(v-z)/2;return (off(x,z)*(1-a)+off(x+2,z)*a)*(1-b)+(off(x,z+2)*(1-a)+off(x+2,z+2)*a)*b}
// The lake the way goes over (storm.js): how far a point lies from the line down its middle. Its edge is r away, level y; the bottom lies deep.
export const LAKE={a:[33.5,24],b:[51.5,-12.5],r:13,y:6.9,deep:1.15}
export const lake=(u,v)=>{const {a,b}=LAKE,x=b[0]-a[0],y=b[1]-a[1],t=Math.max(0,Math.min(1,((u-a[0])*x+(v-a[1])*y)/(x*x+y*y)));return Math.hypot(u-a[0]-x*t,v-a[1]-y*t)}
export const STAGES={
 storm:{x:X,z:Z,hx:172,hz:84,type:'snow',
  height:(u,v)=>{const d=away(u,v),q=lake(u,v),h=6+1.1*Math.sin(u*.052+.6)+.8*Math.sin(v*.071+u*.033)+.22*Math.sin(u*.31+v*.23)+ss(13,25,d)*8.5,k=1-ss(LAKE.r-.5,LAKE.r+6,q);return h+(LAKE.y-h)*k-(1-ss(LAKE.r-3,LAKE.r-.6,q))*LAKE.deep},
  // No tree and no stone on the way itself, and none on the ice.
  bare:(u,v)=>away(u,v)<4.6||lake(u,v)<LAKE.r+2.6,
  stop:(u,v)=>away(u,v)>17.5},
 // Below deck (ship.js): only a black floor. The room itself is built on it.
 hold:{x:X,z:Z,hx:90,hz:60,type:'void',height:()=>1.2,stop:()=>false},
 // Black water to the knee, for ever. Only at its far end the ground comes out of it.
 river:{x:X,z:Z,hx:186,hz:46,type:'river',height:(u,v)=>(Math.abs(v)<19?-.3+.05*Math.sin(u*.21+v*.17):-.3-ss(19,24,Math.abs(v))*3)+ss(BANK-9,BANK,u)*.62,stop:()=>false}
}
// The still water under the temple road (river.js): a round hollow under the rocks, filled to the level y.
export const POOL={x:1552.5,z:233.4,y:.46,low:-.06,wide:1.3,r:[3.9,6.9]}
const sunk=(x,z,h)=>{if(x<1542||x>1563||z<225||z>242)return h;const d=Math.hypot((x-POOL.x)/POOL.wide,z-POOL.z),k=1-ss(POOL.r[0],POOL.r[1],d);return h-Math.max(0,h-POOL.low)*k}
export function offshore(map){
 const base={height:map.height,road:map.road,type:map.type,stop:map.stop,kind:map.kind,bare:map.bare},at=(x,z)=>{const s=map.stage;return s&&Math.abs(x-s.x)<s.hx&&Math.abs(z-s.z)<s.hz?s:null}
 map.stage=null
 map.height=(x,z)=>{const s=map.stage?at(x,z):null;return s?s.height(x-s.x,z-s.z):sunk(x,z,base.height(x,z))}
 map.type=(x,z)=>{const s=map.stage?at(x,z):null;return s?s.type:base.type(x,z)}
 map.stop=(x,z)=>{const s=map.stage?at(x,z):null;return s?s.stop(x-s.x,z-s.z):base.stop(x,z)}
 map.road=(x,z)=>map.stage&&at(x,z)?0:base.road(x,z);map.kind=(x,z)=>map.stage&&at(x,z)?0:base.kind(x,z);map.bare=(x,z)=>{const s=map.stage?at(x,z):null;return s?!!s.bare?.(x-s.x,z-s.z):base.bare?.(x,z)}
 return map
}
