// Village planning toolkit: resolve layout data, check walkability, draw a top-down plan.
import path from 'node:path';import {pathToFileURL} from 'node:url'
export const ROOT='/Users/jonathanberg/projects/ascii-game/feel'
const {load}=await import(pathToFileURL(path.join(ROOT,'tools/walk.mjs')))
const {settle}=await import(pathToFileURL(path.join(ROOT,'territories.js')))
export const map=settle(await load())
const D2R=Math.PI/180
// ---------- house types: default footprint pieces ----------
// porch: engawa depth on the door side; steps: run of the steps beyond the porch (door side); base: floor height above ground.
export const TYPES={
 minka:{porch:.9,steps:1.0,base:.6,floors:1,eave:2.6},
 farm:{porch:0,steps:.8,base:.4,floors:1,eave:2.4},
 nagaya:{porch:.8,steps:.9,base:.5,floors:1,eave:2.5},
 nikai:{porch:.6,steps:.9,base:.5,floors:2,eave:5.0},
 shop:{porch:0,steps:.6,base:.3,floors:2,eave:4.8,awning:1.4},
 kura:{porch:0,steps:.9,base:.7,floors:2,eave:5.2},
 inn:{porch:1.0,steps:1.1,base:.6,floors:2,eave:5.4},
 shrine:{porch:.8,steps:1.6,base:1.1,floors:1,eave:2.4},
 hall:{porch:1.2,steps:1.8,base:1.1,floors:1,eave:3.6},
 mill:{porch:0,steps:.8,base:.4,floors:1,eave:2.8},
 boathouse:{porch:0,steps:0,base:.2,floors:1,eave:3.0},
 smithy:{porch:0,steps:.5,base:.15,floors:1,eave:2.9},
 gatehouse:{porch:0,steps:0,base:0,floors:1,eave:3.0},
}
export const ROOFRISE={kirizuma:1.9,irimoya:2.1,yosemune:1.9,kayabuki:3.4,stacked:2.2,mune:1.4,shed:.9}
// ---------- geometry ----------
export const rot=(x,z,a)=>[x*Math.cos(a)+z*Math.sin(a),-x*Math.sin(a)+z*Math.cos(a)] // local (x right, z door) to world offset for facing a
export function polyLen(p){let L=0;for(let i=1;i<p.length;i++)L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return L}
export function at(p,s){if(s<0)s=polyLen(p)+s;for(let i=1;i<p.length;i++){const [ax,az]=p[i-1],[bx,bz]=p[i],l=Math.hypot(bx-ax,bz-az);if(s<=l||i===p.length-1){const t=Math.min(1,s/l),tx=(bx-ax)/l,tz=(bz-az)/l;return {x:ax+(bx-ax)*t,z:az+(bz-az)*t,tx,tz}}s-=l}}
// a house on a street: s along it, side 'L'/'R' of the street's drawn direction, gap = street edge to the foot of the steps.
export function lot(V,id,street,s,side,gap,type,w,d,o={}){
 const st=V.streets.find(q=>q.id===street);if(!st)throw new Error(V.name+': no street '+street)
 const P=at(st.pts,s),L=side==='L'?1:-1,nx=P.tz*L,nz=-P.tx*L,T=TYPES[type],front=(T.porch||0)+(T.steps||0)
 const off=st.w/2+gap+front+d/2,cx=P.x+nx*off+(o.shift||0)*P.tx,cz=P.z+nz*off+(o.shift||0)*P.tz
 const sk=(o.skew||0)*D2R,fx=-nx,fz=-nz,f=Math.atan2(fx*Math.cos(sk)+fz*Math.sin(sk),-fx*Math.sin(sk)+fz*Math.cos(sk))
 return {id,type,x:+cx.toFixed(1),z:+cz.toFixed(1),face:Math.round(((f/D2R)%360+540)%360-180),w,d,street,...o}
}
export const H=(id,type,x,z,face,w,d,o={})=>({id,type,x,z,face,w,d,...o})
// world facing angle in radians (door direction = (sin a, cos a))
export const ang=h=>h.face*D2R
export function houseParts(h){
 const T=TYPES[h.type],a=ang(h),porch=h.porch??T.porch,steps=h.steps??T.steps,floors=h.floors??T.floors
 const corners=(x0,z0,x1,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]].map(([u,v])=>{const [dx,dz]=rot(u,v,a);return [h.x+dx,h.z+dz]})
 const walls=corners(-h.w/2,-h.d/2,h.w/2,h.d/2)
 const porchR=porch?corners(-h.w/2,h.d/2,h.w/2,h.d/2+porch):null
 const sw=Math.min(h.w-.6,h.door??(h.type==='nagaya'?h.w-1:1.6))
 const stepR=steps?corners(-sw/2+(h.doorX||0),h.d/2+porch,sw/2+(h.doorX||0),h.d/2+porch+steps):null
 const ov=h.type==='kayabuki'||h.roof==='kayabuki'?1.0:.75
 const eaves=corners(-h.w/2-.5-(h.roof==='kayabuki'?.3:0),-h.d/2-ov,h.w/2+.5+(h.roof==='kayabuki'?.3:0),h.d/2+Math.max(ov,porch+.3))
 const [dx,dz]=rot(h.doorX||0,h.d/2+porch+steps+.6,a)
 const awn=h.awning??T.awning;const awning=awn?corners(-h.w/2,h.d/2,h.w/2,h.d/2+awn):null
 return {walls,porchR,stepR,eaves,awning,door:[+(h.x+dx).toFixed(1),+(h.z+dz).toFixed(1)],floors}
}
// ---------- polygons ----------
export function inPoly(x,z,p){let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [xi,zi]=p[i],[xj,zj]=p[j];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c}return c}
export const rect=(x0,z0,x1,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]]
function segDist(x,z,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(a[0]+dx*t-x,a[1]+dz*t-z)}
export function polyDist(x,z,p){let d=1e9;for(let i=0;i<p.length;i++)d=Math.min(d,segDist(x,z,p[i],p[(i+1)%p.length]));return d}
export function lineDist(x,z,p){let d=1e9;for(let i=1;i<p.length;i++)d=Math.min(d,segDist(x,z,p[i-1],p[i]));return d}
// ---------- ground: baked map plus the village's terrace overlay ----------
export function ground(V){
 const S=map.site(V.name),T=V.terraces||[],R=V.ramps||[]
 return (x,z)=>{ // local coords
  for(const r of R)if(inPoly(x,z,r.poly)){const [ax,az,ah]=r.from,[bx,bz,bh]=r.to,dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)));return ah+(bh-ah)*t}
  let best=null;for(const t of T)if(inPoly(x,z,t.poly)&&(best===null||t.h>best))best=t.h  // later/higher wins
  return best??map.height(S.x+x,S.z??S.y+z)
 }
}
// ---------- prop footprints (solid radius / box) ----------
export const PROPS={
 barrels:[1.5,1.4],barrel:[.8,.8],woodpile:[1.9,.7],cart:[1.6,2.6],laundry:[.25,.25],pots:[.9,.6],plant:[.5,.5],lantern:[.35,.35],stonelamp:[.6,.6],
 bucket:[.45,.45],crates:[1.3,1.1],straw:[2.1,.9],rack:[3.4,.5],netrack:[4,.6],fence:null,well:[2.2,2.2],bench:[1.8,.6],jizo:[2.4,.7],hokora:[1.3,1.1],
 boat:[1.6,4.4],noticeboard:[2,.6],poster:[.3,.3],fishrack:[3.4,.7],vats:[2.6,1.4],kiln:[2,2],anvil:[1,1],tree:[1.2,1.2],sake:[1.4,1.4],mat:[2.4,1.8],
 bamboo:[1,1],planter:[1.2,.6],drain:null,pole:[.3,.3],torii:null,cloth:null,firepit:[2,2],sign:[.3,.3],stall:[2.8,1.8],dummy:[.6,.6],trough:[1.6,.6],
 bridge:null,jetty:null,maple:[1.4,1.4],banner:[.3,.3],bannerpole:[.4,.4],produce:[1.6,1],drycrops:null,bench2:[1.8,.6],lamppost:[.4,.4],shrinebox:[1,1],hedgeblock:[1,1],wheel:[1,3.6],bell:[3.6,3.6],tower:[3.2,3.2],gate:null,hedge:null,graves:[3,1.2],shelf:[1.6,.5],tub:[1,1]}
// ---------- resolve: fill in derived data ----------
export function resolve(V){
 const S=map.site(V.name);V.site={x:S.x,z:S.y,r:S.r}
 V.g=ground(V)
 const an=V.anchors||{};if(!V._auto){V._auto=1;if(an.well)V.props.push({kind:'well',x:an.well[0],z:an.well[1],a:0,auto:1});if(an.fire)V.props.push({kind:'firepit',x:an.fire[0],z:an.fire[1],a:0,auto:1});if(an.bell)V.props.push({kind:'bell',x:an.bell.at[0],z:an.bell.at[1],a:an.bell.a||0,auto:1})}
 for(const h of V.houses){const T=TYPES[h.type];if(!T)throw new Error(V.name+' '+h.id+' bad type '+h.type);h.floors??=T.floors;h.roof??=(h.floors>1?'stacked':'irimoya');h.parts=houseParts(h)
  let lo=1e9,hi=-1e9;for(const [x,z] of [...h.parts.walls,[h.x,h.z]]){const g=V.g(x,z);lo=Math.min(lo,g);hi=Math.max(hi,g)};h.groundLo=+lo.toFixed(2);h.groundHi=+hi.toFixed(2)
  h.floorY=+(hi+(h.base??T.base)).toFixed(2);h.eaveY=+(h.floorY+(h.eave??T.eave)).toFixed(2);h.ridgeY=+(h.eaveY+(ROOFRISE[h.roof]||2)).toFixed(2)}
 // hugged props that land on a porch or wall slide along their street to the nearest free spot, or are dropped
 const hit=(q)=>{const f=PROPS[q.kind];if(!f)return false;const w=q.w??f[0],d=q.d??f[1],a=(q.a||0)*D2R,p=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2],[0,0]].map(([u,v])=>{const [dx,dz]=rot(u,v,a);return [q.x+dx,q.z+dz]});return V.houses.some(h=>p.some(([x,z])=>inPoly(x,z,h.parts.walls)||(h.parts.porchR&&inPoly(x,z,h.parts.porchR))||(h.parts.stepR&&inPoly(x,z,h.parts.stepR))))}
 V.props=V.props.filter(q=>{if(!q._hug||!hit(q))return true;const [st,s0,,off]=q._hug;for(const ds of [.6,-.6,1.2,-1.2,1.8,-1.8,2.4,-2.4,3,-3,3.6,-3.6]){const p=by(V,st,s0+ds,off);if(s0+ds<0)continue;const t={...q,x:p[0],z:p[1]};if(!hit(t)){q.x=p[0];q.z=p[1];q.slid=ds;return true}}(V.dropped||=[]).push(q.kind+'@'+q.street);return false})
 return V
}
// ---------- check ----------
const C=.25
export function check(V){
 const R=V.extent||46,n=Math.round(2*R/C),N=n*n,x0=-R,z0=-R,g=V.g
 const cx=i=>x0+(i+.5)*C,cz=j=>z0+(j+.5)*C,idx=(x,z)=>{const i=Math.floor((x-x0)/C),j=Math.floor((z-z0)/C);return i<0||j<0||i>=n||j>=n?-1:j*n+i}
 const Hh=new Float32Array(N),block=new Uint8Array(N),stair=new Int16Array(N).fill(-1),why=new Array(N)
 const T=V.terraces||[]
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=cx(i),z=cz(j),k=j*n+i;let h=g(x,z)
  // wall block: lower side within 1 m of a higher terrace edge is on the block top
  for(const t of T){if(t.h>h+.35&&!inPoly(x,z,t.poly)&&polyDist(x,z,t.poly)<1.0)h=Math.max(h,t.h)}
  Hh[k]=h;if(h<0.05){block[k]=1;why[k]='water'}}
 const fillPoly=(p,tag,fn)=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const [x,z] of p){a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,z);d=Math.max(d,z)}for(let z=c;z<=d+C;z+=C/2)for(let x=a;x<=b+C;x+=C/2){if(!inPoly(x,z,p))continue;const k=idx(x,z);if(k>=0)fn(k,x,z)}}
 // stairs: oriented rect from foot [x,z] going dir deg, width w, run L, heights h0->h1
 for(const [si,s] of (V.stairs||[]).entries()){const a=s.dir*D2R,ux=Math.sin(a),uz=Math.cos(a),vx=uz,vz=-ux,p=[[0,-s.w/2],[s.run,-s.w/2],[s.run,s.w/2],[0,s.w/2]].map(([u,v])=>[s.at[0]+ux*u+vx*v,s.at[1]+uz*u+vz*v]);s.poly=p
  fillPoly(p,'stair',(k,x,z)=>{const u=(x-s.at[0])*ux+(z-s.at[1])*uz;Hh[k]=s.h0+(s.h1-s.h0)*Math.max(0,Math.min(1,u/s.run));stair[k]=si;block[k]=0})}
 for(const b of V.bridges||[]){fillPoly(b.poly,'bridge',(k)=>{Hh[k]=b.h;block[k]=0;stair[k]=1000})}
 // houses
 for(const h of V.houses){const P=h.parts;for(const p of [P.walls,P.porchR].filter(Boolean))fillPoly(p,'house',k=>{block[k]=2;why[k]=h.id})
  if(P.stepR)fillPoly(P.stepR,'steps',k=>{if(block[k]!==2){block[k]=3;why[k]=h.id+' steps'}})}
 // props
 for(const q of V.props||[]){const f=PROPS[q.kind];if(f===undefined)throw new Error(V.name+' prop kind '+q.kind);if(!f||q.walk)continue;const w=q.w??f[0],d=q.d??f[1],a=(q.a||0)*D2R,p=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([u,v])=>{const [dx,dz]=rot(u,v,a);return [q.x+dx,q.z+dz]});q.poly=p;fillPoly(p,'prop',k=>{block[k]=4;why[k]=q.kind})}
 for(const f of V.fences||[]){for(let i=1;i<f.pts.length;i++){const [ax,az]=f.pts[i-1],[bx,bz]=f.pts[i],L=Math.hypot(bx-ax,bz-az);for(let t=0;t<=L;t+=C/2){const k=idx(ax+(bx-ax)*t/L,az+(bz-az)*t/L);if(k>=0){block[k]=5;why[k]='fence'}}}}
 for(const p of V.solids||[])fillPoly(p.poly,'solid',k=>{block[k]=6;why[k]=p.what||'solid'})
 for(const p of V.water||[])fillPoly(p.poly,'water',k=>{if(stair[k]===1000)return;block[k]=1;why[k]='stream'})
 for(const p of V.fields||[])fillPoly(p.poly,'field',k=>{block[k]=8;why[k]=p.kind||'field'})
 // slope: natural ground too steep
 const S=V.site;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=j*n+i;if(block[k]||stair[k]>=0)continue;const x=cx(i),z=cz(j);const inT=T.some(t=>inPoly(x,z,t.poly))||(V.ramps||[]).some(r=>inPoly(x,z,r.poly));if(!inT&&map.slope(S.x+x,S.z+z)>.66){block[k]=7;why[k]='steep'}}
 // flood from entries
 const seen=new Uint8Array(N),q=[],ok=(k,m)=>{if(block[m]&&block[m]!==3)return false;if(block[m]===3||block[k]===3)return Math.abs(Hh[m]-Hh[k])<=.45;return Math.abs(Hh[m]-Hh[k])<=.16}
 for(const e of V.anchors.entries||[]){const k=idx(e[0],e[1]);if(k<0||block[k]){throw new Error(V.name+' entry blocked '+e)}seen[k]=1;q.push(k)}
 while(q.length){const k=q.pop(),i=k%n,j=(k-i)/n;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const ii=i+a,jj=j+b;if(ii<0||jj<0||ii>=n||jj>=n)continue;const m=jj*n+ii;if(!seen[m]&&ok(k,m)){seen[m]=1;q.push(m)}}}
 // clearance: distance to a blocked cell or a height jump (cells a person cannot step to)
 const dist=new Float32Array(N).fill(1e9),Q=[]
 for(let k=0;k<N;k++){const i=k%n,j=(k-i)/n;let bar=block[k]&&block[k]!==3;if(!bar)for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const ii=i+a,jj=j+b;if(ii<0||jj<0||ii>=n||jj>=n)continue;const m=jj*n+ii;if(stair[k]>=0||stair[m]>=0)continue;if(Math.abs(Hh[m]-Hh[k])>.16&&!(block[m]===3||block[k]===3)){bar=true;break}}if(bar){dist[k]=0;Q.push(k)}}
 for(let h=0;h<Q.length;h++){const k=Q[h],i=k%n,j=(k-i)/n;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){if(!a&&!b)continue;const ii=i+a,jj=j+b;if(ii<0||jj<0||ii>=n||jj>=n)continue;const m=jj*n+ii,d=dist[k]+(a&&b?1.414:1)*C;if(d<dist[m]){dist[m]=d;Q.push(m)}}}
 const out={errors:[],warns:[],streets:[]}
 const E=(s)=>out.errors.push(s),W=(s)=>out.warns.push(s)
 const reach=(x,z)=>{const k=idx(x,z);return k>=0&&seen[k]&&!block[k]}
 const near=(x,z,r=1)=>{for(let a=-r;a<=r;a+=C)for(let b=-r;b<=r;b+=C)if(reach(x+a,z+b))return true;return false}
 for(const st of V.streets){let minc=1e9,where=null,bad=0,steep=0;const L=polyLen(st.pts);for(let s=0;s<=L;s+=.5){const p=at(st.pts,s),k=idx(p.x,p.z);if(k<0)continue;if(!seen[k]||block[k]&&block[k]!==3){bad++;where??=[p.x.toFixed(1),p.z.toFixed(1),why[k]||'unreached'];continue}let c=0;for(let u=-(st.w/2+.4);u<=st.w/2+.4;u+=C/2){const m=idx(p.x+p.tz*u,p.z-p.tx*u);if(m>=0&&seen[m])c=Math.max(c,dist[m]*2)}if(c<minc&&s>1.5&&s<L-1.5){minc=c;var cw=[p.x.toFixed(1),p.z.toFixed(1)]}
   const p2=at(st.pts,Math.min(L,s+.5));if(stair[k]<0&&Math.abs(g(p2.x,p2.z)-g(p.x,p.z))/.5>.36)steep++}
  const need=st.need??(st.kind==='alley'||st.kind==='path'?1.5:st.kind==='lane'?2.4:4)
  out.streets.push({id:st.id,kind:st.kind,w:st.w,len:+L.toFixed(1),minClear:+Math.min(minc,99).toFixed(2),at:cw})
  if(bad)E(`street ${st.id}: ${bad} samples blocked/unreached, first at ${where}`)
  if(minc<need-.26){let w0='',d0=1e9;const k0=idx(+cw[0],+cw[1]),i0=k0%n,j0=(k0-i0)/n;for(let a=-12;a<=12;a++)for(let b=-12;b<=12;b++){const ii=i0+a,jj=j0+b;if(ii<0||jj<0||ii>=n||jj>=n)continue;const m=jj*n+ii;if(dist[m]===0&&Math.hypot(a,b)<d0){d0=Math.hypot(a,b);w0=why[m]||('h-jump '+Hh[m].toFixed(1))}}E(`street ${st.id}: clear width ${minc.toFixed(2)} m < ${need} at ${cw} (by ${w0})`)}
  if(steep)W(`street ${st.id}: ${steep} samples steeper than .36 off stairs`)}
 for(const h of V.houses){if(!near(...h.parts.door,.6))E(`house ${h.id}: door point ${h.parts.door} not reachable`);if(h.groundHi-h.groundLo>1.3)W(`house ${h.id}: ground under it varies ${(h.groundHi-h.groundLo).toFixed(2)} m`)
  if(h.burn&&(h.floors>1||!['minka','farm','nagaya'].includes(h.type)))E(`house ${h.id}: burn on a ${h.type}/${h.floors}F`)}
 const tid=(x,z)=>{let b=-1,bh=-1e9;(V.terraces||[]).forEach((t,i)=>{if(inPoly(x,z,t.poly)&&t.h>bh){bh=t.h;b=i}});return b}
 for(const h of V.houses){const c=g(h.x,h.z),t0=tid(h.x,h.z);for(const [x,z] of [...h.parts.walls,...(h.parts.porchR||[])]){const x1=x+(h.x-x)*.06,z1=z+(h.z-z)*.06,e=g(x1,z1);if(Math.abs(e-c)>.35&&tid(x1,z1)!==t0){E(`house ${h.id} straddles a terrace edge (${c.toFixed(1)} vs ${e.toFixed(1)})`);break}}}
 for(const s of V.stairs||[]){const a=s.dir*D2R,ux=Math.sin(a),uz=Math.cos(a),bot=Hh[idx(s.at[0]-ux*.4,s.at[1]-uz*.4)],top=Hh[idx(s.at[0]+ux*(s.run+.4),s.at[1]+uz*(s.run+.4))];if(Math.abs(bot-s.h0)>.2||Math.abs(top-s.h1)>.2)E(`stair ${s.id}: ends at ${bot?.toFixed(2)} / ${top?.toFixed(2)}, wants ${s.h0} / ${s.h1}`)}
 for(const q of V.props||[]){if(!q.poly)continue;for(const h of V.houses)if([...q.poly,[q.x,q.z]].some(([x,z])=>inPoly(x,z,h.parts.walls)||(h.parts.porchR&&inPoly(x,z,h.parts.porchR)))){E(`prop ${q.kind} at ${q.x},${q.z} sits in house ${h.id}`);break}}
 // eave overlaps
 const sat=(A,B)=>{for(const P of [A,B])for(let i=0;i<P.length;i++){const [ax,az]=P[i],[bx,bz]=P[(i+1)%P.length],nx=bz-az,nz=ax-bx;let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const [x,z] of A){const v=x*nx+z*nz;a0=Math.min(a0,v);a1=Math.max(a1,v)}for(const [x,z] of B){const v=x*nx+z*nz;b0=Math.min(b0,v);b1=Math.max(b1,v)}if(a1<b0||b1<a0)return false}return true}
 const grow=(P,m)=>{const cx=P.reduce((s,p)=>s+p[0],0)/4,cz=P.reduce((s,p)=>s+p[1],0)/4;return P.map(([x,z])=>{const dx=x-cx,dz=z-cz,l=Math.hypot(dx,dz);return [x+dx/l*m,z+dz/l*m]})}
 for(let a=0;a<V.houses.length;a++)for(let b=a+1;b<V.houses.length;b++){const A=V.houses[a],B=V.houses[b];if(sat(grow(A.parts.eaves,.3),grow(B.parts.eaves,.0))&&Math.abs(A.eaveY-B.eaveY)<2.5)E(`eaves of ${A.id} and ${B.id} closer than .3 m`);if(sat(A.parts.walls,B.parts.walls))E(`walls of ${A.id} and ${B.id} overlap`)}
 // anchors
 const an=V.anchors;const pts=[]
 for(const k of ['poster','runner','officer','arrive','rest'])if(an[k])pts.push([k,an[k]])
 for(const k of ['well','fire'])if(an[k]&&!near(an[k][0],an[k][1],1.9))E(`anchor ${k} has no open ground beside it`)
 if(an.bell)pts.push(['bell door',an.bell.door])
 for(const [i,gp] of (an.guards||[]).entries())pts.push(['guard '+i+' '+gp[0],[gp[1],gp[2]]],...(gp[3]||[]).map((r,j)=>['guard '+i+' route '+j,r]))
 for(const [i,s] of (an.seats||[]).entries())pts.push(['seat '+i,s])
 for(const [i,s] of (an.work||[]).entries())pts.push(['work '+i,s])
 for(const [i,s] of (an.kneel||[]).entries())pts.push(['kneel '+i,s])
 for(const [i,s] of (an.npcs||[]).entries()){pts.push(['npc '+s.name,s.at]);for(const [j,r] of (s.route||[]).entries())pts.push(['npc '+s.name+' route '+j,r])}
 for(const [name,p] of pts)if(!near(p[0],p[1],.5))E(`anchor ${name} at ${p.map(v=>+v.toFixed?.(1)??v)} not on reachable open ground`)
 // dead pockets
 const lab=new Int32Array(N).fill(-1);let comps=[]
 for(let s=0;s<N;s++){if(block[s]||seen[s]||lab[s]>=0)continue;const id=comps.length;let st=[s],cnt=0,sx=0,sz=0;lab[s]=id;while(st.length){const k=st.pop();cnt++;const i=k%n,j=(k-i)/n;sx+=cx(i);sz+=cz(j);for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const ii=i+a,jj=j+b;if(ii<0||jj<0||ii>=n||jj>=n)continue;const m=jj*n+ii;if(!block[m]&&!seen[m]&&lab[m]<0&&ok(k,m)){lab[m]=id;st.push(m)}}}comps.push({cnt,x:sx/cnt,z:sz/cnt})}
 const core=V.core||34
 for(const c of comps)if(c.cnt*C*C>1.5&&Math.hypot(c.x,c.z)<core)E(`dead pocket ${(c.cnt*C*C).toFixed(1)} m² at ${c.x.toFixed(1)},${c.z.toFixed(1)}`)
 out.raster={n,x0,z0,C,block,seen,Hh,stair}
 return out
}
// ---------- draw ----------
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')
export function svg(V,res){
 const R=V.extent||46,K=10,M=R*K,WD=2*M,LG=420,W=WD+LG,Hpx=WD+70
 const X=x=>(x+R)*K,Z=z=>(z+R)*K+60,P=p=>p.map(([x,z])=>X(x).toFixed(1)+','+Z(z).toFixed(1)).join(' ')
 const o=[`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Hpx}" font-family="Menlo,monospace">`,`<rect width="${W}" height="${Hpx}" fill="#14161a"/>`]
 o.push(`<text x="12" y="26" fill="#f0e6cf" font-size="20" font-weight="bold">${esc(V.name)}</text><text x="12" y="48" fill="#c9b98f" font-size="13">${esc(V.char)}</text>`)
 // ground shading from the overlay ground, 1 m cells
 const g=V.g,hs=[];for(let z=-R;z<R;z+=1)for(let x=-R;x<R;x+=1)hs.push(g(x+.5,z+.5));const lo=Math.min(...hs.filter(h=>h>0)),hi=Math.max(...hs)
 let k=0;for(let z=-R;z<R;z+=1)for(let x=-R;x<R;x+=1){const h=hs[k++];let c;if(h<0.05)c='#1d3340';else{const t=Math.max(0,Math.min(1,(h-lo)/Math.max(1,hi-lo)));const r=Math.round(38+t*60),gg=Math.round(44+t*52),b=Math.round(34+t*30);c=`rgb(${r},${gg},${b})`}o.push(`<rect x="${X(x)}" y="${Z(z)}" width="${K+.5}" height="${K+.5}" fill="${c}"/>`)}
 // contour ticks every .5 m (marching squares-lite: draw cell edges where the band changes)
 k=0;const band=h=>Math.floor(h/.5);for(let z=-R;z<R-1;z+=1)for(let x=-R;x<R-1;x+=1){const a=hs[(z+R)*2*R+(x+R)],b=hs[(z+R)*2*R+(x+R+1)],c=hs[(z+R+1)*2*R+(x+R)];if(a<.05)continue;if(band(a)!==band(b))o.push(`<line x1="${X(x+1)}" y1="${Z(z)}" x2="${X(x+1)}" y2="${Z(z+1)}" stroke="#5d6a52" stroke-width="1" opacity=".7"/>`);if(band(a)!==band(c))o.push(`<line x1="${X(x)}" y1="${Z(z+1)}" x2="${X(x+1)}" y2="${Z(z+1)}" stroke="#5d6a52" stroke-width="1" opacity=".7"/>`)}
 // baked roads
 for(const r of map.roads){const S=V.site,pts=r.points.map(([x,z])=>[x-S.x,z-S.z]).filter(([x,z])=>Math.abs(x)<R+20&&Math.abs(z)<R+20);if(pts.length>1)o.push(`<polyline points="${P(pts)}" fill="none" stroke="#e8d9b0" stroke-width="${3*K}" opacity=".10" stroke-linejoin="round"/>`)}
 // terraces
 const tcol=['#6b8f5e','#8f8a5e','#8f6e5e','#6e6e8f','#5e8f8a']
 for(const [i,t] of (V.terraces||[]).entries()){o.push(`<polygon points="${P(t.poly)}" fill="${tcol[i%5]}" opacity=".28" stroke="#d8d0b8" stroke-width="1.5" stroke-dasharray="6 4"/>`);const cx=t.poly.reduce((s,p)=>s+p[0],0)/t.poly.length,cz=t.poly.reduce((s,p)=>s+p[1],0)/t.poly.length;o.push(`<text x="${X(t.label?.[0]??cx)}" y="${Z(t.label?.[1]??cz)}" fill="#f4eccd" font-size="15" font-weight="bold" text-anchor="middle" opacity=".85">${t.id} ${t.h.toFixed(1)}m</text>`)}
 for(const r of V.ramps||[])o.push(`<polygon points="${P(r.poly)}" fill="#c9a96b" opacity=".35" stroke="#c9a96b"/>`)
 // retaining wall faces from the raster: cells where height drops > .35 to the neighbour
 if(res){const {n,x0,z0,C,Hh,stair}=res.raster;const seg=[];for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){const k=j*n+i;for(const [a,b] of [[1,0],[0,1]]){const m=(j+b)*n+i+a;if(stair[k]>=0||stair[m]>=0)continue;if(Math.abs(Hh[k]-Hh[m])>.35&&Hh[k]>.05&&Hh[m]>.05){const x=x0+(i+a)*C,z=z0+(j+b)*C;seg.push(a?`M${X(x)},${Z(z)}v${C*K}`:`M${X(x)},${Z(z)}h${C*K}`)}}}if(seg.length)o.push(`<path d="${seg.join('')}" stroke="#e9e3d2" stroke-width="3.5" fill="none"/>`)}
 // streets
 const sc={main:'#b9a77e',lane:'#9c8d6a',alley:'#857659',path:'#7a7055'}
 for(const p of V.plazas||[])o.push(`<polygon points="${P(p.poly)}" fill="#a89770" opacity=".55" stroke="#d8c79c" stroke-width="1"/>`)
 for(const st of V.streets)o.push(`<polyline points="${P(st.pts)}" fill="none" stroke="${sc[st.kind]}" stroke-width="${st.w*K}" stroke-linejoin="round" stroke-linecap="round" opacity=".6"/>`)
 for(const st of V.streets){const m=at(st.pts,polyLen(st.pts)*(st.labelAt??.5));o.push(`<text x="${X(m.x)}" y="${Z(m.z)+4}" fill="#fff6dc" font-size="11" text-anchor="middle" opacity=".9">${st.id}</text>`)}
 // stairs and bridges
 for(const s of V.stairs||[]){if(!s.poly)continue;o.push(`<polygon points="${P(s.poly)}" fill="#d7d2c4" opacity=".75" stroke="#fff" stroke-width="1"/>`);const a=s.dir*D2R,steps=Math.round((s.h1-s.h0)/.18);for(let i=1;i<Math.abs(steps);i++){const u=s.run*i/Math.abs(steps),bx=s.at[0]+Math.sin(a)*u,bz=s.at[1]+Math.cos(a)*u,vx=Math.cos(a),vz=-Math.sin(a);o.push(`<line x1="${X(bx-vx*s.w/2)}" y1="${Z(bz-vz*s.w/2)}" x2="${X(bx+vx*s.w/2)}" y2="${Z(bz+vz*s.w/2)}" stroke="#444" stroke-width="1"/>`)}const tx=s.at[0]+Math.sin(a)*s.run,tz=s.at[1]+Math.cos(a)*s.run;o.push(`<line x1="${X(s.at[0])}" y1="${Z(s.at[1])}" x2="${X(tx)}" y2="${Z(tz)}" stroke="#b33" stroke-width="2" marker-end="url(#ar)"/>`)}
 for(const b of V.bridges||[])o.push(`<polygon points="${P(b.poly)}" fill="#8a6a48" stroke="#e0c090" stroke-width="1.5"/>`)
 o.splice(2,0,`<defs><marker id="ar" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 z" fill="#b33"/></marker></defs>`)
 // fences, solids
 for(const f of V.fences||[])o.push(`<polyline points="${P(f.pts)}" fill="none" stroke="#c8b48a" stroke-width="2" stroke-dasharray="${f.kind==='hedge'?'':'4 2'}"/>`)
 for(const p of V.fields||[])o.push(`<polygon points="${P(p.poly)}" fill="#3f5a3a" opacity=".8" stroke="#c8b48a" stroke-width="2" stroke-dasharray="4 2"/><text x="${X(p.poly.reduce((a,q)=>a+q[0],0)/p.poly.length)}" y="${Z(p.poly.reduce((a,q)=>a+q[1],0)/p.poly.length)}" fill="#cfe0b0" font-size="11" text-anchor="middle">${p.kind||'field'}</text>`)
 for(const p of V.water||[])o.push(`<polygon points="${P(p.poly)}" fill="#2b5a73" opacity=".95"/>`)
 for(const b of V.bridges||[])o.push(`<polygon points="${P(b.poly)}" fill="#8a6a48" stroke="#e0c090" stroke-width="1.5"/>`)
 for(const s of V.solids||[])o.push(`<polygon points="${P(s.poly)}" fill="${s.fill||'#3c5a3a'}" opacity=".7" stroke="#6f8a62"/>`)
 for(const w of V.water||[])o.push(`<polygon points="${P(w.poly)}" fill="#25485a" stroke="#6f9fb5"/>`)
 // houses
 for(const h of V.houses){const p=h.parts;o.push(`<polygon points="${P(p.eaves)}" fill="#26221f" opacity=".85" stroke="${h.burn?'#ff5533':'#55504a'}" stroke-width="${h.burn?3:1}"/>`)
  if(p.awning)o.push(`<polygon points="${P(p.awning)}" fill="#7d3c33" opacity=".7"/>`)
  o.push(`<polygon points="${P(p.walls)}" fill="${h.type==='kura'?'#cfc8b6':h.type==='shrine'||h.type==='hall'?'#8f3a2e':'#6e5a44'}" stroke="#e8dcc0" stroke-width="${h.floors>1?3:1.2}"/>`)
  if(p.porchR)o.push(`<polygon points="${P(p.porchR)}" fill="#9c7b55" stroke="#e8dcc0" stroke-width=".8"/>`)
  if(p.stepR)o.push(`<polygon points="${P(p.stepR)}" fill="#8d8a80" stroke="#cfcab8" stroke-width=".8"/>`)
  // ridge along w
  const a=ang(h),[rx,rz]=rot(h.w/2-.6,0,a);o.push(`<line x1="${X(h.x-rx)}" y1="${Z(h.z-rz)}" x2="${X(h.x+rx)}" y2="${Z(h.z+rz)}" stroke="#f3e3b8" stroke-width="${h.floors>1?2.5:1.5}" opacity=".8"/>`)
  o.push(`<circle cx="${X(p.door[0])}" cy="${Z(p.door[1])}" r="3" fill="#ffcf6a"/>`)
  o.push(`<text x="${X(h.x)}" y="${Z(h.z)+4}" fill="#fff" font-size="12" font-weight="bold" text-anchor="middle">${h.id}</text>`)}
 // props
 const pc={maple:'#d0482c',banner:'#c33',lamppost:'#fd8',torii:'#d33',stall:'#c96',tower:'#dcb',barrels:'#a77',woodpile:'#a86',cart:'#c96',laundry:'#ddd',lantern:'#fc6',stonelamp:'#bbb',well:'#7ac',tree:'#5a5',netrack:'#9a8',rack:'#9a8',boat:'#a85',fishrack:'#9a8',noticeboard:'#dc9',plant:'#6a6',pots:'#a97'}
 for(const q of V.props||[]){if(q.poly)o.push(`<polygon points="${P(q.poly)}" fill="${pc[q.kind]||'#9a9488'}" opacity=".9"/>`);else o.push(`<circle cx="${X(q.x)}" cy="${Z(q.z)}" r="${q.kind==='lantern'?4:3}" fill="${pc[q.kind]||'#9a9488'}"/>`)}
 // anchors
 const an=V.anchors,dot=(p,c,r,t)=>{o.push(`<circle cx="${X(p[0])}" cy="${Z(p[1])}" r="${r}" fill="${c}" stroke="#000" stroke-width="1"/>`);if(t)o.push(`<text x="${X(p[0])+r+2}" y="${Z(p[1])+4}" fill="${c}" font-size="11" font-weight="bold">${t}</text>`)}
 for(const e of an.entries||[])dot(e,'#7cf',6,'E')
 if(an.well)dot(an.well,'#5bf',6,'W');if(an.fire)dot(an.fire,'#f80',6,'F');if(an.poster)dot(an.poster,'#ff4',5,'P');if(an.bell){dot(an.bell.at,'#eb5',7,'B');dot(an.bell.door,'#eb5',3)};if(an.runner)dot(an.runner,'#eb5',4,'R');if(an.arrive)dot(an.arrive,'#7cf',5,'L');if(an.rest)dot(an.rest,'#cf9',5,'Z')
 for(const gp of an.guards||[]){for(const r of gp[3]||[])o.push(`<line x1="${X(gp[1])}" y1="${Z(gp[2])}" x2="${X(r[0])}" y2="${Z(r[1])}" stroke="#f44" stroke-dasharray="3 3"/>`);dot([gp[1],gp[2]],'#f33',5,gp[0]===an.guards[0][0]&&gp===an.guards[0]?'O '+gp[0]:gp[0].slice(0,4))}
 for(const s of an.kneel||[])dot(s,'#fa5',4,'k');for(const s of an.seats||[])dot(s,'#8e8',3.5);for(const s of an.work||[])dot(s,'#5c5',3.5)
 for(const s of an.npcs||[]){dot(s.at,'#e9f',4.5,s.name);if(s.route)o.push(`<polyline points="${P([s.at,...s.route])}" fill="none" stroke="#e9f" stroke-dasharray="2 3" opacity=".7"/>`)}
 // camera wedge at the main view
 if(V.view){const [vx,vz,deg]=V.view,a=deg*D2R,cx=vx-Math.sin(a)*12.5,cz=vz-Math.cos(a)*12.5,hf=39.5*D2R;o.push(`<polygon points="${P([[cx,cz],[cx+Math.sin(a-hf)*40,cz+Math.cos(a-hf)*40],[cx+Math.sin(a+hf)*40,cz+Math.cos(a+hf)*40]])}" fill="#fff" opacity=".05" stroke="#fff" stroke-opacity=".25" stroke-dasharray="5 5"/>`);dot([cx,cz],'#fff',4,'cam');dot([vx,vz],'#fff',3,'player')}
 // problems
 if(res){const {n,x0,z0,C,block,seen}=res.raster;const bad=[];const core=V.core||34;for(let k=0;k<n*n;k++){if(block[k]||seen[k])continue;const i=k%n,j=(k-i)/n,x=x0+(i+.5)*C,z=z0+(j+.5)*C;if(Math.hypot(x,z)<core)bad.push(`M${X(x-C/2)},${Z(z-C/2)}h${C*K}v${C*K}h${-C*K}z`)}if(bad.length)o.push(`<path d="${bad.join('')}" fill="#f0f" opacity=".45"/>`)}
 // frame, scale, north
 o.push(`<rect x="0" y="60" width="${WD}" height="${WD}" fill="none" stroke="#444"/>`)
 o.push(`<line x1="20" y1="${Hpx-20}" x2="${20+10*K}" y2="${Hpx-20}" stroke="#fff" stroke-width="3"/><text x="20" y="${Hpx-28}" fill="#fff" font-size="12">10 m</text>`)
 o.push(`<text x="${WD-40}" y="90" fill="#fff" font-size="16">N ↑</text>`)
 // legend
 const lx=WD+16;let ly=80;const line=(t,c='#ddd',s=12)=>{o.push(`<text x="${lx}" y="${ly}" fill="${c}" font-size="${s}">${esc(t)}</text>`);ly+=s+5}
 line('LEGEND','#fff',14);line('houses: id, ridge line, ● door point','#e8dcc0');line('thick outline = two storey','#e8dcc0');line('red outline = burns while held','#ff5533');line('brown band = engawa, grey = steps','#9c7b55');line('streets: main / lane / alley','#b9a77e');line('white lines = retaining wall faces','#e9e3d2');line('red arrow = stair, up','#d44');line('E entry  W well  F fire  P poster','#7cf');line('B bell  R runner  L landing  Z rest','#eb5');line('O officer, red = held soldiers','#f33');line('k kneel  green = seats / work','#8e8');line('magenta = unreachable (should be none)','#f0f');ly+=8
 line('HOUSES','#fff',14)
 for(const h of V.houses){line(`${h.id} ${h.type}${h.floors>1?' 2F':''} ${h.w}x${h.d} ${h.roof}${h.burn?' BURN':''}${h.role?' · '+h.role:''}`,h.burn?'#ff8866':'#d8d0bc',11)}
 ly+=6;line('CHECK','#fff',14);if(res){line(res.errors.length?res.errors.length+' errors':'walk check: pass',res.errors.length?'#f66':'#8e8',12);for(const e of res.errors.slice(0,8))line(e.slice(0,58),'#f88',10);for(const w of res.warns.slice(0,5))line(w.slice(0,58),'#fc8',10)}
 o.push('</svg>');return o.join('\n')
}
// a point beside a street: s along it, off = signed offset (+ = left of the drawn direction), returns [x,z,angleDeg along]
export function by(V,street,s,off=0){const st=V.streets.find(q=>q.id===street);const P=at(st.pts,s);return [+(P.x+P.tz*off).toFixed(1),+(P.z-P.tx*off).toFixed(1),Math.round(Math.atan2(P.tx,P.tz)/D2R)]}
export const prop=(kind,p,o={})=>({kind,x:p[0],z:p[1],a:o.a??p[2]??0,...o})
// A row of houses packed along a street. items: {id,type,w,d,gap (to the next house),set (street edge to steps),skew,...}
// A gap under 1.6 m is closed with a board fence + lean-to (solid), so no slot between houses is ever a pocket.
export function row(V,street,side,s0,items){let s=s0,prev=null;const out=[]
 for(const it of items){if(it.skip){s+=(prev?prev.w/2:0)+it.skip;prev=null;continue}const {id,type,w,d,gap=2,set=.6,...o}=it;if(prev)s+=prev.w/2+prev.gap+w/2;else s+=w/2
  const h=lot(V,id,street,s,side,set,type,w,d,o);h.row=street+side;h.s=+s.toFixed(1);h.gapAfter=gap;V.houses.push(h);out.push(h)
  if(prev&&prev.gap<1.6){const st=V.streets.find(q=>q.id===street),P=at(st.pts,s-w/2-prev.gap/2),Ls=side==='L'?1:-1,nx=P.tz*Ls,nz=-P.tx*Ls,d0=st.w/2+Math.max(prev.set,set)+2.1,d1=st.w/2+Math.min(prev.set+prev.d,set+d)+1.6
   const g=prev.gap/2+.05;V.solids.push({what:'board fence + lean-to between '+prev.id+' and '+id,poly:[[P.x+nx*d0-P.tx*g,P.z+nz*d0-P.tz*g],[P.x+nx*d0+P.tx*g,P.z+nz*d0+P.tz*g],[P.x+nx*d1+P.tx*g,P.z+nz*d1+P.tz*g],[P.x+nx*d1-P.tx*g,P.z+nz*d1-P.tz*g]],fill:'#5a4a3a'})}
  prev={id,w,gap,set,d}}
 return out}

// An alley from a street, starting in the gap after house `after` (row houses), running straight across to the street `to`.
export function alley(V,id,w,after,to,o={}){const A=V.houses.find(h=>h.id===after),st=V.streets.find(q=>q.id===A.street),sg=A.s+A.w/2+A.gapAfter/2+(o.shift||0)
 const P=at(st.pts,sg),Ls=A.row.endsWith('L')?1:-1,nx=P.tz*Ls,nz=-P.tx*Ls,T=V.streets.find(q=>q.id===to)
 let best=null;for(let d=st.w/2;d<40;d+=.25){const x=P.x+nx*d,z=P.z+nz*d;if(lineDist(x,z,T.pts)<.3){best=[x,z];break}}
 if(!best)throw new Error(V.name+' alley '+id+' never meets '+to)
 const start=[P.x+nx*(st.w/2-.5),P.z+nz*(st.w/2-.5)],pts=[start,...(o.bend?[[start[0]+nx*o.bend[0]+P.tx*o.bend[1],start[1]+nz*o.bend[0]+P.tz*o.bend[1]]]:[]),best]
 V.streets.push({id,kind:'alley',w,pts:pts.map(p=>p.map(v=>+v.toFixed(1)))});return V.streets.at(-1)}

// a prop hugging the side of a street: off>0 left side. long=true turns its long side along the street.
export function hug(V,kind,street,s,side,o={}){const st=V.streets.find(q=>q.id===street),f=PROPS[kind]||[.5,.5],long=o.long??(f[0]>f[1]*1.5),depth=long?f[1]:f[0],inside=o.inside??(st.kind==='alley'||st.kind==='main'),off=(inside?st.w/2-depth/2-.05:st.w/2+depth/2+.15)*(side==='L'?1:-1),p=by(V,street,s,off);V.props.push({kind,x:p[0],z:p[1],a:p[2]+(long?90:0),street,...o,_hug:[street,s,side,off]});return V.props.at(-1)}

// A straight flight: foot at `at`, climbing toward dir (deg, 0 = south/+z, 90 = east), riser .18, tread .32.
export function stair(V,id,at,dir,w,h0,h1){const n=Math.ceil(Math.abs(h1-h0)/.18),run=+(n*.32).toFixed(2);(V.stairs||=[]).push({id,at,dir,w,h0,h1,steps:n,run});return V.stairs.at(-1)}
// A flight whose TOP lands on the face line at `top` (the wall face), climbing toward dir.
export function stairTo(V,id,top,dir,w,h0,h1){const n=Math.ceil(Math.abs(h1-h0)/.18),run=n*.32,a=dir*D2R;return stair(V,id,[+(top[0]-Math.sin(a)*run).toFixed(2),+(top[1]-Math.cos(a)*run).toFixed(2)],dir,w,h0,h1)}
