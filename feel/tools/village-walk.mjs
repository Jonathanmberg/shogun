// Walk check for the laid-out villages, on the game's own ground: map.js with the village overlay (villages.js), the
// colliders and decks village() hands to the world, the house footprints (walls + engawa + steps are one collider in
// houses.js) and the layout props. Movement is world.js can(): open ground always takes you, steep ground only down,
// never into water or fields (map.stop) unless a deck crosses it. Used by tools/check-walk.mjs (all 15 villages).
import {village,KEYS,inPoly,houseParts,rot} from '../villages.js'
const D2R=Math.PI/180,C=.25
// Prop footprints [w,d] (the plan toolkit's table); null = you walk over or through it.
export const PROPS={
 barrels:[1.5,1.4],barrel:[.8,.8],woodpile:[1.9,.7],cart:[1.6,2.6],laundry:[.25,.25],pots:[.9,.6],plant:[.5,.5],lantern:[.35,.35],stonelamp:[.6,.6],
 bucket:[.45,.45],crates:[1.3,1.1],straw:[2.1,.9],rack:[3.4,.5],netrack:[4,.6],fence:null,well:[2.2,2.2],bench:[1.8,.6],jizo:[2.4,.7],hokora:[1.3,1.1],
 boat:[1.6,4.4],noticeboard:[2,.6],poster:[.3,.3],fishrack:[3.4,.7],vats:[2.6,1.4],kiln:[2,2],anvil:[1,1],tree:[1.2,1.2],sake:[1.4,1.4],mat:[2.4,1.8],
 bamboo:[1,1],planter:[1.2,.6],drain:null,pole:[.3,.3],torii:null,cloth:null,firepit:[2,2],sign:[.3,.3],stall:[2.8,1.8],dummy:[.6,.6],trough:[1.6,.6],
 bridge:null,jetty:null,maple:[1.4,1.4],banner:[.3,.3],bannerpole:[.4,.4],produce:[1.6,1],drycrops:null,bench2:[1.8,.6],lamppost:[.4,.4],shrinebox:[1,1],hedgeblock:[1,1],wheel:[1,3.6],bell:[3.6,3.6],tower:[3.2,3.2],gate:null,hedge:null,graves:[3,1.2],shelf:[1.6,.5],tub:[1,1]}
export function checkVillage(map,key){
 const R=village(key,map),V=R.V,X=R.X,Z=R.Z,ext=V.extent||46,n=Math.round(2*ext/C),N=n*n,x0=X-ext,z0=Z-ext
 const cx=i=>x0+(i+.5)*C,cz=j=>z0+(j+.5)*C,idx=(x,z)=>{const i=Math.floor((x-x0)/C),j=Math.floor((z-z0)/C);return i<0||j<0||i>=n||j>=n?-1:j*n+i}
 const H=new Float32Array(N),G=new Float32Array(N),deck=new Uint8Array(N),block=new Uint8Array(N),stop=new Uint8Array(N),open=new Uint8Array(N),stair=new Uint8Array(N),nat=new Uint8Array(N),why=new Array(N)
 const deckAt=(x,z)=>{let best=null;for(const d of R.decks){const dx=x-d.x,dz=z-d.z,c=Math.cos(d.a),s=Math.sin(d.a);if(Math.abs(dx*c-dz*s)<d.hx&&Math.abs(dx*s+dz*c)<d.hz&&(!best||d.y>best.y))best=d}return best}
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=cx(i),z=cz(j),k=j*n+i,g=map.height(x,z),d=deckAt(x,z);G[k]=g;H[k]=d?Math.max(d.y,g):g;deck[k]=d?1:0;stop[k]=map.stop(x,z)?1:0;open[k]=d||map.open(x,z)?1:0;const sr=map.groundSrc(x,z);stair[k]=sr==='stair'?1:0;nat[k]=sr==='nat'?1:0}
 const fill=(p,tag)=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const [x,z] of p){a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,z);d=Math.max(d,z)}for(let z=c;z<=d+C;z+=C/2)for(let x=a;x<=b+C;x+=C/2){if(!inPoly(x,z,p))continue;const k=idx(x,z);if(k>=0){block[k]=1;why[k]=tag}}}
 const rectPoly=(x,z,hx,hz,a)=>{const c=Math.cos(a),s=Math.sin(a);return [[-hx,-hz],[hx,-hz],[hx,hz],[-hx,hz]].map(([u,v])=>[x+u*c+v*s,z-u*s+v*c])}
 // houses: walls + engawa + steps (one collider in houses.js)
 for(const h of V.houses){const P=houseParts(h);for(const p of [P.walls,P.porchR,P.stepR].filter(Boolean))fill(p.map(([x,z])=>[X+x,Z+z]),'house '+h.id)}
 for(const q of R.props){const f=PROPS[q.kind];if(f===undefined)throw new Error(R.name+' prop kind '+q.kind);if(!f||q.walk)continue;const w=q.w??f[0],d=q.d??f[1],p=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([u,v])=>{const [dx,dz]=rot(u,v,q.a);return [q.x+dx,q.z+dz]});fill(p,q.kind)}
 for(const f of R.fences)for(let i=1;i<f.pts.length;i++){const [ax,az]=f.pts[i-1],[bx,bz]=f.pts[i],L=Math.hypot(bx-ax,bz-az);for(let t=0;t<=L;t+=C/2){const k=idx(ax+(bx-ax)*t/L,az+(bz-az)*t/L);if(k>=0){block[k]=1;why[k]='fence'}}}
 for(const s of R.solids)fill(s.poly,'lean-to')
 for(const b of R.colliders)fill(rectPoly(b.x,b.z,b.hx,b.hz,b.a),b.cheek?'stair cheek':'wall')
 // world.can() on the raster, 4-neighbour steps of 0.25 m
 const can=(k,m)=>{if(block[m])return false;if(stop[m]&&!stop[k]&&!deck[m])return false;if(open[m])return true;if(G[m]<=-.45)return false;return G[m]<=H[k]+.08*C+.012}
 const flood=(seeds,fwd)=>{const seen=new Uint8Array(N),q=[...seeds];for(const s of seeds)seen[s]=1;while(q.length){const k=q.pop(),i=k%n,j=(k-i)/n;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const ii=i+a,jj=j+b;if(ii<0||jj<0||ii>=n||jj>=n)continue;const m=jj*n+ii;if(!seen[m]&&(fwd?can(k,m):can(m,k))){seen[m]=1;q.push(m)}}}return seen}
 const errors=[],warns=[],E=s=>errors.push(s),W=s=>warns.push(s)
 const seeds=[];for(const e of R.anchors.entries){const k=idx(...e);if(k<0||block[k]){E('entry blocked '+e.map(v=>(v-(v===e[0]?X:Z)).toFixed(1)));continue}seeds.push(k)}
 const F=flood(seeds,true),B=flood(seeds,false),ok=k=>k>=0&&F[k]&&B[k]&&!block[k]
 const L=(x,z)=>[(x-X).toFixed(1),(z-Z).toFixed(1)]
 const near=(x,z,r)=>{for(let a=-r;a<=r;a+=C)for(let b=-r;b<=r;b+=C)if(ok(idx(x+a,z+b)))return true;return false}
 for(const h of R.houses)if(!near(...h.door,.6))E(`house ${h.id}: door point ${L(...h.door)} not reachable`)
 const A=R.anchors
 for(const k of ['well','fire'])if(A[k]&&!near(...A[k],1.9))E(`anchor ${k} at ${L(...A[k])} has no reachable ground beside it`)
 const pts=[];for(const k of ['poster','runner','arrive'])if(A[k])pts.push([k,A[k]]);if(A.bell)pts.push(['bell door',A.bell.door])
 A.guards.forEach((g,i)=>{pts.push(['guard '+i+' '+g.kind,[g.x,g.z]]);(g.route||[]).forEach((r,j)=>pts.push(['guard '+i+' route '+j,r]))})
 for(const [nm,l] of [['seat',A.seats],['work',A.work],['kneel',A.kneel]])l.forEach((p,i)=>pts.push([nm+' '+i,p]))
 for(const q of A.npcs){pts.push(['npc '+q.name,q.at]);(q.route||[]).forEach((r,j)=>pts.push(['npc '+q.name+' route '+j,r]))}
 for(const [nm,p] of pts)if(!near(p[0],p[1],.5))E(`anchor ${nm} at ${L(...p)} not on reachable ground`)
 // clear width: distance to the nearest cell you cannot stand on
 const dist=new Float32Array(N).fill(1e9),Q=[];for(let k=0;k<N;k++)if(!ok(k)){dist[k]=0;Q.push(k)}
 for(let h=0;h<Q.length;h++){const k=Q[h],i=k%n,j=(k-i)/n;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){if(!a&&!b)continue;const ii=i+a,jj=j+b;if(ii<0||jj<0||ii>=n||jj>=n)continue;const m=jj*n+ii,d=dist[k]+(a&&b?1.414:1)*C;if(d<dist[m]){dist[m]=d;Q.push(m)}}}
 const streets=[]
 for(const st of R.streets){let len=0;for(let i=1;i<st.pts.length;i++)len+=Math.hypot(st.pts[i][0]-st.pts[i-1][0],st.pts[i][1]-st.pts[i-1][1])
  let minc=1e9,at=null,bad=0,first=null
  for(let s=0;s<=len;s+=.5){let r=s,p=null;for(let i=1;i<st.pts.length;i++){const [ax,az]=st.pts[i-1],[bx,bz]=st.pts[i],l=Math.hypot(bx-ax,bz-az);if(r<=l||i===st.pts.length-1){const t=Math.min(1,r/l);p={x:ax+(bx-ax)*t,z:az+(bz-az)*t,tx:(bx-ax)/l,tz:(bz-az)/l};break}r-=l}
   const k=idx(p.x,p.z);if(k<0)continue;if(!ok(k)&&s>.6&&s<len-.6){bad++;first??=[...L(p.x,p.z),why[k]||(stop[k]?'water/field':'unreached')];continue}
   let c=0;for(let u=-(st.w/2+.4);u<=st.w/2+.4;u+=C/2){const m=idx(p.x+p.tz*u,p.z-p.tx*u);if(m>=0&&ok(m))c=Math.max(c,dist[m]*2)}
   if(c<minc&&s>1.5&&s<len-1.5){minc=c;at=L(p.x,p.z)}}
  const need=st.kind==='alley'||st.kind==='path'?1.5:st.kind==='lane'?2.4:4
  streets.push({id:st.id,min:+Math.min(minc,99).toFixed(2),need})
  if(bad)E(`street ${st.id}: ${bad} samples blocked/unreached, first at ${first}`)
  if(minc<need-.26){let w0='',d0=1e9;const k0=idx(+at[0]+X,+at[1]+Z),i0=k0%n,j0=(k0-i0)/n;for(let a=-12;a<=12;a++)for(let b=-12;b<=12;b++){const ii=i0+a,jj=j0+b;if(ii<0||jj<0||ii>=n||jj>=n)continue;const m=jj*n+ii;if(dist[m]===0&&Math.hypot(a,b)<d0){d0=Math.hypot(a,b);w0=why[m]||(stop[m]?'stop':'unreached h'+H[m].toFixed(2))}}// where a lane crosses a flight sideways the stair's cheek narrows it for a step: a warning, not a failure
   const ax=+at[0]+X,az=+at[1]+Z,byStair=R.stairs.some(s=>{const ux=Math.sin(s.dir),uz=Math.cos(s.dir),dx=ax-s.foot[0],dz=az-s.foot[1],u=dx*ux+dz*uz,v=Math.abs(dx*uz-dz*ux);return u>-.8&&u<s.run+.8&&v<s.w/2+.8})
   ;(byStair&&minc>=1.4?W:E)(`street ${st.id}: clear width ${minc.toFixed(2)} < ${need} at ${at} (by ${w0}${byStair?', beside a stair':''})`)}}
 // wall climbs: a step up of more than .45 m that the game allows, off stairs and decks
 let climbs=0,cfirst=null
 for(let k=0;k<N;k++){if(!ok(k))continue;const i=k%n,j=(k-i)/n;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const ii=i+a,jj=j+b;if(ii<0||jj<0||ii>=n||jj>=n)continue;const m=jj*n+ii;if(!ok(m)||stair[k]||stair[m]||deck[k]||deck[m]||nat[k]&&nat[m])continue;if(H[m]-H[k]>.5&&can(k,m)&&(map.groundSrc(cx(i),cz(j),true)[1]===key||map.groundSrc(cx(m%n),cz((m-m%n)/n),true)[1]===key)){climbs++;cfirst??=L(cx(i),cz(j))+' '+H[k].toFixed(2)+'->'+H[m].toFixed(2)+' '+map.groundSrc(cx(i),cz(j))+'/'+map.groundSrc(cx(m%n),cz((m-m%n)/n))}}}
 if(climbs)E(`${climbs} wall climbs (step up > .5 m the game allows), first at ${cfirst}`)
 // stairs: ground at the foot and the head matches the flight
 for(const s of R.stairs){const hh=(x,z)=>{const d=deckAt(x,z),g=map.height(x,z);return d?Math.max(d.y,g):g},bot=hh(s.foot[0]-Math.sin(s.dir)*.4,s.foot[1]-Math.cos(s.dir)*.4),top=hh(s.top[0]+Math.sin(s.dir)*.4,s.top[1]+Math.cos(s.dir)*.4);if(Math.abs(bot-s.h0)>.2||Math.abs(top-s.h1)>.2)E(`stair ${s.id}: ground ${bot.toFixed(2)} / ${top.toFixed(2)}, flight ${s.h0} / ${s.h1}`);if(!near(...s.foot,.6)||!near(...s.top,.8))E(`stair ${s.id}: foot or head not reachable`)}
 // dead pockets inside the core: open free ground you can't reach
 const lab=new Int32Array(N).fill(-1),core=V.core||34;let pockets=0
 for(let s0=0;s0<N;s0++){if(block[s0]||stop[s0]||!open[s0]||G[s0]<.05||(F[s0]&&B[s0])||lab[s0]>=0)continue;let st=[s0],cnt=0,sx=0,sz=0;lab[s0]=s0;while(st.length){const k=st.pop();cnt++;const i=k%n,j=(k-i)/n;sx+=cx(i);sz+=cz(j);for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const ii=i+a,jj=j+b;if(ii<0||jj<0||ii>=n||jj>=n)continue;const m=jj*n+ii;if(lab[m]<0&&!block[m]&&!stop[m]&&open[m]&&G[m]>=.05&&!(F[m]&&B[m])&&can(k,m)){lab[m]=s0;st.push(m)}}}
  if(cnt*C*C>1.5&&Math.hypot(sx/cnt-X,sz/cnt-Z)<core){pockets++;E(`dead pocket ${(cnt*C*C).toFixed(1)} m² at ${L(sx/cnt,sz/cnt)}`)}}
 let reach=0;for(let k=0;k<N;k++)if(ok(k))reach++
 return {key,name:R.name,errors,warns,streets,reach:Math.round(reach*C*C),walls:R.walls.length,colliders:R.colliders.length,decks:R.decks.length,raster:{n,x0,z0,C,F,B,block,H,stop,why}}
}
export const checkAll=(map,keys=KEYS)=>keys.map(k=>checkVillage(map,k))
