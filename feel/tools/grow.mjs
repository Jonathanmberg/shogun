// The land given some of its room back (Jonathan, 2026-12-24: "also maybe the map is too small now"). Run: node tools/grow.mjs
// It starts from the pressed map (atlas/pressed.*, written by bake-map.mjs) and makes it S times as wide. Every town, arena,
// fort, mission and hidden place keeps its ground to the centimetre and moves as one piece, by whole cells; only the empty land
// between them is stretched, so every slope there gets gentler, never steeper. grow(x,z) says where a point of the pressed map
// lies now, ungrow() goes back. Places in the game's own code are written in the grown coordinates.
import fs from 'node:fs'
import zlib from 'node:zlib'
import {shallows} from '../shallows.js'
const read=f=>fs.readFileSync(new URL('./'+f,import.meta.url)),json=f=>JSON.parse(read(f))
export const S=1.17
const C=2,A=json('atlas/pressed.json'),{w,h}=A,n=w*h,W1=w*C,H1=h*C
export const W=Math.round(W1*S/C)*C,H=Math.round(H1*S/C)*C
const sx=(W-C)/(W1-C),sz=(H-C)/(H1-C)
// What stays whole: the places of the first pressing, and everything built since. [name, x, z, radius] on the pressed map.
export const places=[...json('fold.json').zones.map(([name,x,z,r,a,b])=>[name,x+a,z+b,r]),...json('grow.json')]
// Places that touch move together.
const up=places.map((_,i)=>i),root=i=>up[i]===i?i:(up[i]=root(up[i]))
for(let i=0;i<places.length;i++)for(let j=i+1;j<places.length;j++){const a=places[i],b=places[j];if(Math.hypot(a[1]-b[1],a[2]-b[2])<a[3]+b[3]+4)up[root(i)]=root(j)}
const even=v=>Math.round(v/C)*C,team=new Map();places.forEach((q,i)=>{const k=root(i);team.has(k)||team.set(k,[]);team.get(k).push(i)})
// Each group is asked by its neighbours to move away from them as the even stretch would: the nearer they lie, the louder.
const move=new Map();for(const [k,l] of team){let X=0,Z=0,m=0;for(const i of l){const [,x,z,r]=places[i];X+=x*r*r;Z+=z*r*r;m+=r*r}move.set(k,[(sx-1)*X/m,(sz-1)*Z/m])}
const near=[];for(let i=0;i<places.length;i++)for(let j=i+1;j<places.length;j++)if(root(i)!==root(j)){const a=places[i],b=places[j],d=Math.hypot(a[1]-b[1],a[2]-b[2])-a[3]-b[3];if(d<90)near.push([i,j,1/(d+5)**2])}
for(let it=0;it<400;it++)for(const [k,l] of team){let X=0,Z=0,m=0;const at0=l.reduce((p,i)=>[p[0]+places[i][1],p[1]+places[i][2]],[0,0]);X+=(sx-1)*at0[0]/l.length*.002;Z+=(sz-1)*at0[1]/l.length*.002;m+=.002
 for(const [i,j,q] of near){const a=root(i)===k?i:root(j)===k?j:-1;if(a<0)continue;const b=a===i?j:i,o=move.get(root(b));X+=q*(o[0]+(sx-1)*(places[a][1]-places[b][1]));Z+=q*(o[1]+(sz-1)*(places[a][2]-places[b][2]));m+=q}
 move.set(k,[X/m,Z/m])}
export const zones=places.map(([name,x,z,r],i)=>{const m=move.get(root(i));return [name,x,z,r,even(m[0]),even(m[1]),root(i)]})
// How far every point moves beyond the even stretch: fixed inside the places, nothing at the rim, smooth between.
const DX=new Float64Array(n),DZ=new Float64Array(n),fixed=new Uint8Array(n)
for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(!i||!j||i===w-1||j===h-1)fixed[j*w+i]=1
for(const [,x,z,r,dx,dz] of zones){const R=r+1.5;for(let j=Math.max(0,Math.ceil((z-R)/C));j<=Math.min(h-1,(z+R)/C);j++)for(let i=Math.max(0,Math.ceil((x-R)/C));i<=Math.min(w-1,(x+R)/C);i++)if(Math.hypot(i*C-x,j*C-z)<=R){const k=j*w+i;fixed[k]=2;DX[k]=dx-(sx-1)*i*C;DZ[k]=dz-(sz-1)*j*C}}
{const om=1.965;for(let it=0;it<1500;it++){let most=0;for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){const k=j*w+i;if(fixed[k])continue
  const a=om*((DX[k-1]+DX[k+1]+DX[k-w]+DX[k+w])/4-DX[k]),b=om*((DZ[k-1]+DZ[k+1]+DZ[k-w]+DZ[k+w])/4-DZ[k]);DX[k]+=a;DZ[k]+=b;const m=Math.abs(a)+Math.abs(b);if(m>most)most=m}
 if(most<2e-5)break}}
const at=(Q,x,z)=>{x=Math.max(0,Math.min(w-1.001,x/C));z=Math.max(0,Math.min(h-1.001,z/C));const i=x|0,j=z|0,u=x-i,v=z-j,k=j*w+i;return (Q[k]*(1-u)+Q[k+1]*u)*(1-v)+(Q[k+w]*(1-u)+Q[k+w+1]*u)*v}
export const zoneAt=(x,z)=>zones.find(q=>Math.hypot(q[1]-x,q[2]-z)<=q[3])||null
export const grow=(x,z)=>{const q=zoneAt(x,z);return q?[x+q[4],z+q[5]]:[sx*x+at(DX,x,z),sz*z+at(DZ,x,z)]}
// Small steps: in a narrow gap between two places the land is stretched four times as wide, and long steps would jump over it.
export function ungrow(X,Z){
 for(const k of [.8,.3,.14]){let x=X/sx,z=Z/sz
  for(let i=0;i<40/k;i++){const ex=X-sx*x-at(DX,x,z),ez=Z-sz*z-at(DZ,x,z);if(Math.abs(ex)+Math.abs(ez)<1e-5)return [x,z];x+=ex*k;z+=ez*k}
  if(k<.2)return [x,z]}}
// Roads and the creek are not made wider with the land: near their middle line the ground is taken straight from beside the old
// one (all layers), and from there out it eases into the stretched ground.
const lines=[...A.roads.map(q=>q.points),...A.creeks.map(q=>q.points)].map(p=>p.map(([x,z])=>({x,z,g:grow(x,z)})))
const cells=new Map();for(const p of lines)for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],[ax,az]=a.g,[bx,bz]=b.g;for(let u=Math.floor((Math.min(ax,bx)-12)/16);u<=(Math.max(ax,bx)+12)/16;u++)for(let v=Math.floor((Math.min(az,bz)-12)/16);v<=(Math.max(az,bz)+12)/16;v++){const k=u*4096+v;cells.has(k)||cells.set(k,[]);cells.get(k).push([a,b])}}
// The point beside the old line that belongs to (X,Z) on the new land: [distance, x, z], or null when no line is near.
function beside(X,Z){let best=null;for(const [a,b] of cells.get(Math.floor(X/16)*4096+Math.floor(Z/16))||[]){const [ax,az]=a.g,ex=b.g[0]-ax,ez=b.g[1]-az,l=Math.hypot(ex,ez)||1,t=Math.max(0,Math.min(1,((X-ax)*ex+(Z-az)*ez)/(l*l))),px=X-ax-ex*t,pz=Z-az-ez*t,d=Math.hypot(px,pz);if(d>12||best&&d>=best[0])continue
  const fx=b.x-a.x,fz=b.z-a.z,m=Math.hypot(fx,fz)||1,side=(px*-ez+pz*ex)/l,ahead=(px*ex+pz*ez)/l;best=[d,a.x+fx*t+(-fz*side+fx*ahead)/m,a.z+fz*t+(fx*side+fz*ahead)/m]}
 return best}
// How far a point of the pressed map lies from the middle of a road.
const old=new Map();A.roads.forEach(q=>q.points.forEach((b,i,p)=>{if(!i)return;const a=p[i-1];for(let u=Math.floor((Math.min(a[0],b[0])-8)/16);u<=(Math.max(a[0],b[0])+8)/16;u++)for(let v=Math.floor((Math.min(a[1],b[1])-8)/16);v<=(Math.max(a[1],b[1])+8)/16;v++){const k=u*4096+v;old.has(k)||old.set(k,[]);old.get(k).push([a,b])}}))
const offRoad=(x,z)=>{let m=99;for(const [a,b] of old.get(Math.floor(x/16)*4096+Math.floor(z/16))||[]){const ex=b[0]-a[0],ez=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*ex+(z-a[1])*ez)/(ex*ex+ez*ez||1)));m=Math.min(m,Math.hypot(a[0]+ex*t-x,a[1]+ez*t-z))}return m}
export function layers(){
 const buf=zlib.gunzipSync(read('atlas/pressed.bin.gz')),ab=buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength),E=new Int16Array(ab,0,n),L=[2,3,4,5].map(q=>new Uint8Array(ab,q*n,n))
 // Water you could wade through on the pressed map stays that shallow, however wide it gets.
 shallows(E,w,h,C)
 const w2=W/C,h2=H/C,m=w2*h2,out={e:new Float32Array(m),l:L.map(()=>new Uint8Array(m)),kept:new Uint8Array(m),w:w2,h:h2,x:new Float32Array(m),z:new Float32Array(m)}
 for(let j=0;j<h2;j++)for(let i=0;i<w2;i++){const k=j*w2+i,[x,z]=ungrow(i*C,j*C),a=Math.max(0,Math.min(w-1.001,x/C)),b=Math.max(0,Math.min(h-1.001,z/C)),ii=a|0,jj=b|0,u=a-ii,v=b-jj,q=jj*w+ii,near=Math.round(Math.min(h-1,b))*w+Math.round(Math.min(w-1,a)),inside=fixed[near]===2&&Math.abs(a-Math.round(a))<.01&&Math.abs(b-Math.round(b))<.01
  out.x[k]=x;out.z[k]=z
  if(inside){out.kept[k]=1;out.e[k]=E[near];L.forEach((s,t)=>{out.l[t][k]=s[near]});continue}
  out.e[k]=(E[q]*(1-u)+E[q+1]*u)*(1-v)+(E[q+w]*(1-u)+E[q+w+1]*u)*v
  L.forEach((s,t)=>{out.l[t][k]=t===1?Math.round((s[q]*(1-u)+s[q+1]*u)*(1-v)+(s[q+w]*(1-u)+s[q+w+1]*u)*v):s[near]})
  const near2=beside(i*C,j*C),d=near2?near2[0]:99;if(d<11){
   const [,x1,z1]=near2,a=Math.max(0,Math.min(w-1.001,x1/C)),b=Math.max(0,Math.min(h-1.001,z1/C)),ii=a|0,jj=b|0,u=a-ii,v=b-jj,q=jj*w+ii,c=Math.round(b)*w+Math.round(a),mean=Q=>(Q[q]*(1-u)+Q[q+1]*u)*(1-v)+(Q[q+w]*(1-u)+Q[q+w+1]*u)*v,f=1-Math.max(0,Math.min(1,(d-5)/6)),g=f*f*(3-2*f)
   out.e[k]=mean(E)*g+out.e[k]*(1-g);if(d<5){L.forEach((s,t)=>{out.l[t][k]=t===1?Math.round(mean(s)):s[c]});continue}}
  if(out.l[1][k]&&offRoad(x,z)<5)out.l[1][k]=0}
 return out
}
// Stretching can close the last way out of a hollow by a hand. Such drops are marked like the bake marks them: you stop at their edge.
async function noTraps(o,json){
 const {load,analyze}=await import('./walk.mjs'),{settle}=await import('../territories.js'),pack=()=>Buffer.concat([Buffer.from(Int16Array.from(o.e,Math.round).buffer),...o.l.map(l=>Buffer.from(l.buffer))])
 for(let pass=0;pass<5;pass++){const map=settle(await load({'map.json':json,'map.bin':pack()})),a=map.site('Aoba Village'),A=analyze(map,[a.x-9,a.y+7]);let marked=0
  for(let k=0;k<A.N;k++)if(A.tc[k]>=0){const x=k%A.W+.5,z=((k/A.W)|0)+.5,c=Math.min(o.h-1,Math.round(z/C))*o.w+Math.min(o.w-1,Math.round(x/C));if(!o.kept[c]&&o.l[3][c]!==1){o.l[3][c]=1;marked++}}
  console.log(`drops that lead nowhere, pass ${pass+1}: ${marked} cells marked`);if(!marked)break}}
const main=process.argv[1]&&new URL(import.meta.url).pathname===fs.realpathSync(process.argv[1])
if(main){
 const o=layers(),m=o.w*o.h
 const r=(v,d=1)=>+v.toFixed(d),pt=(p,d)=>{const [x,z]=grow(p[0],p[1]);return [r(x,d),r(z,d),...p.slice(2)]}
 const M={...A,w:o.w,h:o.h,sites:A.sites.map(s=>{const [x,y]=grow(s.x,s.y);return {...s,x:r(x),y:r(y)}}),peaks:A.peaks.map(p=>pt(p,1)),
  creeks:A.creeks.map(c=>({...c,half:c.half*1.25,bridges:c.bridges.map(p=>pt(p,1)),fords:c.fords.map(p=>pt(p,2)),points:c.points.map(p=>pt(p,2))})),
  roads:A.roads.map(q=>({...q,points:q.points.map(p=>pt(p,1))}))}
 await noTraps(o,JSON.stringify(M))
 fs.writeFileSync(new URL('../map.bin',import.meta.url),Buffer.concat([Buffer.from(Int16Array.from(o.e,Math.round).buffer),...o.l.map(l=>Buffer.from(l.buffer))]))
 fs.writeFileSync(new URL('../map.json',import.meta.url),JSON.stringify(M))
 console.log(`map ${W} x ${H} m, ${o.kept.reduce((a,b)=>a+b,0)*4} m2 kept as they were of ${m*4}`)
}
