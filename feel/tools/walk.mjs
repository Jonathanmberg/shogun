// Where can the player walk? Shared by tools/check-walk.mjs (the report) and tools/bake-map.mjs (which cuts ways out).
// Works on a 1 m grid with the game's own map (map.js) and the movement rule of world.js can():
// open ground always; steep dry ground only level (8% rise at most) or going down; never into deep water, the rim, or ground the bake marked no-entry.
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
export const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..')
globalThis.localStorage??={getItem:()=>null,setItem(){},removeItem(){}}
// Load map.js on files from disk, or on buffers handed in (the bake checks its work before writing it).
export async function load(files){
 const read=u=>files?.[String(u).replace('./','')]??fs.readFileSync(path.join(root,String(u)))
 const was=globalThis.fetch
 globalThis.fetch=async u=>{const b=read(u);return {json:async()=>typeof b==='string'?JSON.parse(b):JSON.parse(b.toString()),arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)}}
 try{const {loadMap}=await import(pathToFileURL(path.join(root,'map.js')));return await loadMap()}finally{globalThis.fetch=was}
}
const SIDES=[[1,0],[-1,0],[0,1],[0,-1]]
export function analyze(map,start){
 const W=Math.floor(map.width),D=Math.floor(map.depth),N=W*D
 const open=new Uint8Array(N),wet=new Uint8Array(N),Hc=new Float32Array(N)
 for(let j=0;j<D;j++)for(let i=0;i<W;i++){const x=i+.5,z=j+.5,k=j*W+i;Hc[k]=map.height(x,z);open[k]=map.open(x,z)?1:0;wet[k]=Hc[k]<-.28&&x>10&&z>10&&x<map.width-10&&z<map.depth-10?1:0}
 // Two open neighbours join if the point between them is open too (the player moves in 0.3 m steps).
 const midX=new Int8Array(N).fill(-1),midZ=new Int8Array(N).fill(-1),between=(k,q,x,z)=>{const a=Math.min(k,q),m=Math.abs(q-k)===1?midX:midZ;if(m[a]<0)m[a]=map.open(x,z)?1:0;return m[a]===1}
 const dry=k=>{const i=k%W,j=(k/W)|0;return Hc[k]>-.45&&i>4&&j>4&&i<W-5&&j<D-5}
 const stop=new Uint8Array(N);for(let k=0;k<N;k++)stop[k]=map.stop(k%W+.5,((k/W)|0)+.5)?1:0
 // Onto open ground from steep ground only if the way there does not climb the steep part (the game checks every 0.3 m).
 const step=(k,q,mx,mz)=>(stop[q]&&!stop[k])?false:open[q]?(between(k,q,mx,mz)||(!open[k]&&Hc[q]<=Hc[k]+.08)):dry(q)&&Hc[q]<=Hc[k]+.08
 const flood=(seeds,forward)=>{
  const seen=new Uint8Array(N),stack=[...seeds];for(const s of seeds)seen[s]=1
  while(stack.length){const k=stack.pop(),i=k%W,j=(k/W)|0
   for(const [di,dj] of SIDES){const a=i+di,b=j+dj;if(a<0||b<0||a>=W||b>=D)continue;const q=b*W+a;if(seen[q])continue
    if(forward?step(k,q,i+.5+di/2,j+.5+dj/2):step(q,k,i+.5+di/2,j+.5+dj/2)){seen[q]=1;stack.push(q)}}}
  return seen
 }
 const cell=(x,z)=>Math.max(0,Math.min(D-1,Math.floor(z)))*W+Math.max(0,Math.min(W-1,Math.floor(x)))
 const nearestOpen=(x,z,r)=>{let best=null,bd=1e9;for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++){const k=cell(x+dx,z+dz);if(open[k]&&dx*dx+dz*dz<bd){bd=dx*dx+dz*dz;best=k}}return best}
 const startK=nearestOpen(start[0],start[1],4),R=flood([startK],true),E=flood([startK],false)
 // Open pieces (joined by open steps only), and whether they meet water a canoe could float on.
 const comp=new Int32Array(N).fill(-1),sizes=[],touchesWater=[]
 for(let s=0;s<N;s++){
  if(!open[s]||comp[s]>=0)continue
  const id=sizes.length,stack=[s];comp[s]=id;let n=0,water=false
  while(stack.length){const k=stack.pop();n++;const i=k%W,j=(k/W)|0
   for(const [di,dj] of SIDES){const a=i+di,b=j+dj;if(a<0||b<0||a>=W||b>=D)continue;const q=b*W+a;if(wet[q])water=true
    if(comp[q]<0&&open[q]&&between(k,q,i+.5+di/2,j+.5+dj/2)){comp[q]=id;stack.push(q)}}}
  sizes.push(n);touchesWater.push(water)
 }
 // Traps: ground you can get into from the start but never walk back out of.
 const tc=new Int32Array(N).fill(-1),traps=[]
 for(let s0=0;s0<N;s0++){if(!R[s0]||E[s0]||tc[s0]>=0)continue
  const id=traps.length,stack=[s0],cells=[s0];tc[s0]=id;const t={id,n:0,x:0,z:0,box:[1e9,1e9,-1,-1],low:1e9,lowK:s0,water:false,cells}
  while(stack.length){const k=stack.pop(),i=k%W,j=(k/W)|0;t.n++;t.x+=i;t.z+=j;t.box=[Math.min(t.box[0],i),Math.min(t.box[1],j),Math.max(t.box[2],i),Math.max(t.box[3],j)];if(Hc[k]<t.low){t.low=Hc[k];t.lowK=k}
   for(const [di,dj] of SIDES){const a=i+di,b=j+dj;if(a<0||b<0||a>=W||b>=D)continue;const q=b*W+a;if(wet[q])t.water=true;if(R[q]&&!E[q]&&tc[q]<0){tc[q]=id;stack.push(q);cells.push(q)}}}
  t.x=Math.round(t.x/t.n);t.z=Math.round(t.z/t.n);traps.push(t)}
 return {W,D,N,open,wet,Hc,stop,R,E,comp,sizes,touchesWater,traps,tc,startK,nearestOpen,cell}
}
// Where canoes lie. A copy of way.js (constructor kinds, flood, shore): keep in step with it.
export function moorings(map){
 const G=4,w=Math.ceil(map.width/G),h=Math.ceil(map.depth/G),n=w*h,K=new Uint8Array(n),moor=[]
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const x=(i+.5)*G,z=(j+.5)*G,k=j*w+i,ht=map.height(x,z);let road=0;for(const [a,b] of [[0,0],[1.4,0],[-1.4,0],[0,1.4],[0,-1.4]])road=Math.max(road,map.road(x+a,z+b))
  if(x<8||z<8||x>map.width-8||z>map.depth-8)continue
  if(road>.4)K[k]=1;else if(ht<-.5)K[k]=2;else if(map.open(x,z))K[k]=1
 }
 const flood=kind=>{const id=new Int32Array(n),size=[0];let c=0;const stack=[]
  for(let s=0;s<n;s++)if(K[s]===kind&&!id[s]){c++;size[c]=0;id[s]=c;stack.push(s);while(stack.length){const k=stack.pop();size[c]++;const i=k%w;for(const q of [i?k-1:-1,i<w-1?k+1:-1,k-w,k+w])if(q>=0&&q<n&&K[q]===kind&&!id[q]){id[q]=c;stack.push(q)}}}
  return {id,size}}
 const body=flood(2),land=flood(1),list=[]
 for(let j=3;j<h-3;j++)for(let i=3;i<w-3;i++){
  const k=j*w+i;if(K[k]!==1||land.size[land.id[k]]<9)continue
  for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const q=k+a+b*w,far=k+3*a+3*b*w;if(K[q]===2&&K[far]===2&&body.size[body.id[q]]>260){
   const x=(i+.5)*G,z=(j+.5)*G;if(map.road(x,z)>.15||map.slope(x,z)>.5)break
   let d=0;while(d<8&&map.height(x+a*d,z+b*d)>-.25)d+=.25;list.push({x:x+a*d,z:z+b*d,land:land.id[k],sea:body.id[q]});break}}
 }
 const near=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),take=m=>{if(moor.every(o=>near(o,m)>40))moor.push(m)}
 for(const s of map.sites)if(['port','gate'].includes(s.icon)||['Blind Reef','Red Basin','White Bell','Split Lantern','Briar Isle','Puppet Isle','Moonwell Grotto','Empty Graves','Tide Pool'].includes(s.name)){const c=list.filter(m=>near(m,{x:s.x,z:s.y})>s.r*.5).sort((a,b)=>near(a,{x:s.x,z:s.y})-near(b,{x:s.x,z:s.y}))[0];if(c&&near(c,{x:s.x,z:s.y})<90)take(c)}
 const seen=new Set(moor.map(m=>m.land+':'+m.sea));for(const m of list)if(!seen.has(m.land+':'+m.sea)){seen.add(m.land+':'+m.sea);take(m)}
 for(const m of list)if(moor.every(o=>near(o,m)>170))moor.push(m)
 return moor
}
