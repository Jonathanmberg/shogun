// Village life. Who is outside at this hour, where they go, how they get there, and what they do when a fight starts.
// hamlet.js and places.js make the people. This file moves them: by day they draw water, work by the woodpile and the racks,
// mend nets on the shore, stop to talk in pairs and let children run; at dusk most go home through their doors,
// one or two stay by the fire and the watchman walks with his lantern. A fight sends everyone indoors.
// Paths go round walls and props on a small grid laid over each village, so nobody walks into a house or in place.
import * as THREE from 'three'
import {move,wrap,follow} from './fighter.js'
import {Person} from './people.js'
import {state} from './state.js'
import {rand} from './world.js'
const PI=Math.PI,smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
const loops={}
const pose=(kit,name)=>loops[name]||=move([[kit.clip[name].length*400,name,0,kit.clip[name].length*400]],{loop:true,grip:0,fade:.45,stay:true})
// Who walks about. Shopkeepers, smiths and anyone with a name keep to their place.
const GENERIC=/^(a farmer|a woman|an old man|an old woman|a weaver|a fisher|a fisher’s wife|a dock worker|a charcoal burner|a night watchman|a villager)$/
const roleOf=p=>p.role||(p.name==='a night watchman'?'watch':p.size<.8||p.name==='Mio'?'child':/fisher|dock/.test(p.name)?'fisher':/old/.test(p.name)?'old':/woman|weaver|wife/.test(p.name)?'woman':'farmer')
// What each kind of yard thing is for.
const WORK={yard:['Farm_Harvest','PickUp_Table','Interact','Farm_Watering'],wood:['PickUp_Table','TreeChopping_Loop'],straw:['PickUp_Table'],rack:['Farm_Harvest','Interact'],barrels:['Interact','PickUp_Table'],laundry:['Interact','Farm_Harvest'],cart:['PickUp_Table','Push_Loop'],fence:['Farm_Harvest','Farm_Watering','Fixing_Kneeling'],jars:['Fixing_Kneeling','Interact']}
const LIKES={woman:['yard','laundry','jars','rack','fence','barrels'],farmer:['yard','wood','straw','cart','fence','rack','barrels'],fisher:['yard','barrels','jars','laundry','cart'],old:['yard','jars','fence','straw']}
const CELL=.5

// ---------------- the walkable grid ----------------
class Nav{
 constructor(world,map,X,Z,H){
  this.world=world;this.map=map;this.n=Math.ceil(2*H/CELL);this.x0=X-H;this.z0=Z-H
  const N=this.n*this.n;this.block=new Uint8Array(N);this.g=new Float32Array(N);this.from=new Int32Array(N);this.seen=new Uint32Array(N);this.closed=new Uint32Array(N);this.stamp=0;this.row=0
 }
 // Built a few rows per frame so entering a village does not stutter. ms: at most so long at once.
 build(rows,ms=1e3){
  const {n,world,map}=this,h=(x,z)=>world.height(x,z),t0=performance.now()
  if(this.row>=n){if(!this.pruned){this.pruned=true;this.prune();if(ms<1e3)return false}return true}
  for(let k=0;k<rows&&this.row<n&&performance.now()-t0<ms;k++,this.row++){const j=this.row
   for(let i=0;i<n;i++){
    const x=this.x0+(i+.5)*CELL,z=this.z0+(j+.5)*CELL;let b=0
    if(!world.open(x,z)||map.height(x,z)<.35||map.stop?.(x,z))b=1
    else{const p={x,z};world.push(p,.4);if(Math.abs(p.x-x)+Math.abs(p.z-z)>.02)b=1
     else{const y=h(x,z);if(Math.abs(h(x+.3,z)-y)>.3||Math.abs(h(x-.3,z)-y)>.3||Math.abs(h(x,z+.3)-y)>.3||Math.abs(h(x,z-.3)-y)>.3)b=1}}
    this.block[j*n+i]=b
   }
  }
  return ms<1e3?false:this.row>=n&&this.build(rows,ms)
 }
 // Nobody wanders into a house unless going home through its door (that is walked by hand, not on the grid),
 // and only the largest piece of open ground counts: a spot in a pocket behind a wall or over a creek is never picked.
 prune(){
  const {n,block}=this,N=n*n
  for(const h of this.houses?.()||[]){const r=h.rect,m=Math.hypot(r.hx,r.hz),cs=Math.cos(r.a||0),sn=Math.sin(r.a||0)
   for(let z=r.z-m;z<=r.z+m;z+=CELL/2)for(let x=r.x-m;x<=r.x+m;x+=CELL/2){const c=this.cell(x,z),u=(x-r.x)*cs-(z-r.z)*sn,v=(x-r.x)*sn+(z-r.z)*cs;if(c>=0&&Math.abs(u)<r.hx-.7&&Math.abs(v)<r.hz-.75)block[c]=1}}
  const lab=new Int32Array(N).fill(-1),size=[],q=new Int32Array(N)
  for(let s=0;s<N;s++){if(block[s]||lab[s]>=0)continue;const id=size.length;let h=0,t=0;q[t++]=s;lab[s]=id
   while(h<t){const k=q[h++],i=k%n,j=(k-i)/n;for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=i+di,z=j+dj;if(x<0||z<0||x>=n||z>=n)continue;const c=z*n+x;if(!block[c]&&lab[c]<0){lab[c]=id;q[t++]=c}}}
   size.push(t)}
  const big=size.indexOf(Math.max(...size,0));if(big<0)return
  for(let c=0;c<N;c++)if(!block[c]&&lab[c]!==big)block[c]=1
 }
 cell(x,z){const i=Math.floor((x-this.x0)/CELL),j=Math.floor((z-this.z0)/CELL);return i<0||j<0||i>=this.n||j>=this.n?-1:j*this.n+i}
 at(c){return [this.x0+(c%this.n+.5)*CELL,this.z0+(Math.floor(c/this.n)+.5)*CELL]}
 free(x,z){const c=this.cell(x,z);return c>=0&&!this.block[c]}
 nearest(x,z,far=8){
  const c=this.cell(x,z);if(c<0)return -1;if(!this.block[c])return c
  const n=this.n,ci=c%n,cj=Math.floor(c/n);let best=-1,d0=1e9
  for(let r=1;r<=far&&best<0;r++)for(let dj=-r;dj<=r;dj++)for(let di=-r;di<=r;di++){if(Math.max(Math.abs(di),Math.abs(dj))!==r)continue;const i=ci+di,j=cj+dj;if(i<0||j<0||i>=n||j>=n)continue;const k=j*n+i;if(!this.block[k]){const d=di*di+dj*dj;if(d<d0){d0=d;best=k}}}
  return best
 }
 // A straight line is only taken where a body fits all along it: grid cells are half a metre, and a thin collider
 // (a stair cheek, a rail) can sit between two free cell centres, so the line itself is checked against the world too.
 los(ax,az,bx,bz){const L=Math.hypot(bx-ax,bz-az),s=Math.max(1,Math.ceil(L/.2)),q={x:0,z:0};for(let k=1;k<=s;k++){const t=k/s,x=ax+(bx-ax)*t,z=az+(bz-az)*t;if(!this.free(x,z))return false;q.x=x;q.z=z;this.world.push(q,.36);if(Math.abs(q.x-x)+Math.abs(q.z-z)>.02)return false}return true}
 // A* over the grid, then pulled straight wherever a person can see the next corner.
 find(ax,az,bx,bz){
  const s=this.nearest(ax,az),goal=this.nearest(bx,bz);if(s<0||goal<0)return null
  const end=this.at(goal),exact=goal===this.cell(bx,bz)?[bx,bz]:end
  if(s===goal||this.los(ax,az,exact[0],exact[1]))return [exact]
  const n=this.n,{g,from,seen,closed}=this,st=++this.stamp,gi=goal%n,gj=Math.floor(goal/n)
  const heap=[],push=(k,f)=>{heap.push([f,k]);let i=heap.length-1;while(i>0){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}}
  const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let i=0;for(;;){const l=i*2+1,r=l+1;let m=i;if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(r<heap.length&&heap[r][0]<heap[m][0])m=r;if(m===i)break;[heap[m],heap[i]]=[heap[i],heap[m]];i=m}}return top}
  const H=k=>{const dx=Math.abs(k%n-gi),dz=Math.abs(Math.floor(k/n)-gj);return Math.max(dx,dz)+.414*Math.min(dx,dz)}
  g[s]=0;seen[s]=st;from[s]=-1;push(s,H(s));let found=false,count=0
  while(heap.length&&count++<15000){
   const [,k]=pop();if(closed[k]===st)continue;closed[k]=st;if(k===goal){found=true;break}
   const i=k%n,j=Math.floor(k/n)
   for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){
    if(!di&&!dj)continue;const x=i+di,z=j+dj;if(x<0||z<0||x>=n||z>=n)continue;const q=z*n+x;if(this.block[q]||closed[q]===st)continue
    if(di&&dj&&(this.block[j*n+x]||this.block[z*n+i]))continue
    const c=g[k]+(di&&dj?1.414:1);if(seen[q]!==st||c<g[q]){seen[q]=st;g[q]=c;from[q]=k;push(q,c+H(q))}
   }
  }
  if(!found)return null
  const cells=[];for(let k=goal;k>=0;k=from[k])cells.push(this.at(k));cells.reverse();cells[cells.length-1]=exact
  const out=[];let a=[ax,az],i=0
  while(i<cells.length-1){let j=cells.length-1;while(j>i+1&&!this.los(a[0],a[1],cells[j][0],cells[j][1]))j--;out.push(cells[j]);a=cells[j];i=j}
  if(!out.length)out.push(exact)
  return out
 }
}

export function life(land){
 const {world,map,fight,player:P}=land
 const towns=land.towns_=new Map()
 land.peopleFar=40
 // Every person who fades instead of popping at the edge of sight.
 const prev=land.onEnter
 land.onEnter=(c,def)=>{prev?.(c,def);try{adopt(c,def)}catch(e){console.error('life',e)}try{seats(c)}catch(e){console.error('seats',e)}}
 // The mission card waits until no one is fighting you, so a stranger's name never sits over somebody else's sword.
 land.hud.cardWait=()=>fight.near(P.pos,16)||!!land.hud.foe

 function adopt(c,def){
  const s=map.site(def.id);if(!s||!(['village','port'].includes(s.icon)||def.id==='Hinata')||(def.id==='Hinata'&&(!state.flags.prologue||land.quiet))||state.flags['cursed:'+def.id])return
  // A laid-out village (villages.js) is bigger than its site radius: the grid covers its core.
  const lay=c.layout_||null
  const T={c,id:def.id,X:c.X,Z:c.Z,R:lay?Math.max(def.r||s.r||30,(lay.V?.core||34)):def.r||s.r||30,lay,fish:s.icon==='port'||def.id==='Kurohama Village'||s.land==='shore',wild:!!s.wild,people:[],t:0,seed:rand(c.X|0,c.Z|0,77)}
  T.nav=new Nav(world,map,c.X,c.Z,T.R+10);T.nav.houses=()=>[c,...land.live.values()].flatMap(o=>o.b?.houses||[])
  towns.set(c,T)
  // The kneeling folk of a held hamlet should not kneel on the same stones in every hamlet.
  const turn=T.seed*6.283
  for(const p of c.people){
   if(p.place!==def.id||p.dead!==undefined)continue
   if(T.wild&&p.bound&&p.held&&!lay){const dx=p.pos.x-c.X,dz=p.pos.z-c.Z,r=Math.hypot(dx,dz)*(.85+.35*rand(p.pos.x|0,p.pos.z|0,3)),a=Math.atan2(dz,dx)+turn,q=c.free(c.X+Math.cos(a)*r,c.Z+Math.sin(a)*r);p.at(q.x,q.z,Math.atan2(c.X-q.x,c.Z-q.z)+(rand(q.x|0,q.z|0,4)-.5)*1.2);p.home.copy(p.pos);p.face0=p.yaw}
   if(!(GENERIC.test(p.name)||p.name===''||p.name==='Mio'))continue
   manage(p,T)
  }
 }
 function manage(p,T){
  const k=T.people.length,r=(n)=>rand((T.c.X|0)+k*13,(T.c.Z|0)+n,k+5)
  const role=roleOf(p),owl=p.owl??(role==='watch'||(role==='old'&&r(1)<.6)||(role!=='child'&&r(2)<.15))
  p.life={T,role,owl,act:null,state:'idle',gone:0,inside:false,seen:0,
   wake:role==='watch'?.8+r(3)*.04:.21+r(3)*.08,sleep:role==='watch'?.25+r(4)*.03:owl?.9+r(4)*.08:role==='child'?.72+r(4)*.05:.75+r(4)*.07,
   pace:(role==='old'?.86:role==='child'?1:.96+r(5)*.1),home:-1,placed:false,calm:0,look:0}
  p.route0=p.route;p.route=null;p.stride=undefined
  p.update=update;T.people.push(p)
 }
 const out=(L,clock)=>{const {wake,sleep}=L;return wake<sleep?clock>=wake&&clock<sleep:clock>=wake||clock<sleep}

 // The rounds of the men who hold a village were drawn before all of its houses stood there: in eleven of fourteen towns one went through a wall, and now and
 // then somebody stayed in it, out of your reach and still in the fight (Okuyuki, 2026-12-25). Every leg goes along the streets now. pass: a corner, no rest there.
 function rounds(T){
  const {nav,c}=T,put=(x,z)=>{const k=nav.nearest(x,z,16);if(k<0)return null;const q={x,z};world.push(q,.42);return nav.free(x,z)&&Math.abs(q.x-x)+Math.abs(q.z-z)<.02?[x,z]:nav.at(k)}
  for(const g of c.groups)for(const e of g.members){
   if(e.dead!==undefined||e.ally||e.move)continue
   if(e.posts?.length>1){const L=e.posts.map(q=>put(q.x,q.z)).filter(Boolean),out=[];if(L.length<2)continue
    for(let i=0;i<L.length;i++){const a=L[i],b=L[(i+1)%L.length];out.push(new THREE.Vector3(a[0],0,a[1]));for(const [x,z] of (nav.find(a[0],a[1],b[0],b[1])||[]).slice(0,-1))out.push(Object.assign(new THREE.Vector3(x,0,z),{pass:true}))}
    e.posts=out;e.post=0}
   // Somebody who stands in a pocket between a wall and a cart steps out of it (nobody is near enough to see it yet).
   if(!nav.free(e.pos.x,e.pos.z)&&!e.aware&&P.pos.distanceTo(e.pos)>18){const q=put(e.pos.x,e.pos.z);if(q&&Math.hypot(q[0]-e.pos.x,q[1]-e.pos.z)<8.5&&Math.abs(world.height(q[0],q[1])-e.pos.y)<2){e.at(q[0],q[1],e.yaw);e.home?.copy(e.pos)}}}}
 // ---------------- places worth going to ----------------
 function spots(T){
  const {c,nav,X,Z}=T,S=T.spots={well:[],fire:[],doors:[],work:[],shore:[],open:[]}
  const ring=(x,z,m,n,list,o={})=>{for(let i=0;i<n;i++){const a=i/n*2*PI+T.seed,px=x+Math.cos(a)*m,pz=z+Math.sin(a)*m;if(nav.free(px,pz))list.push({x:px,z:pz,yaw:Math.atan2(x-px,z-pz),...o})}}
  const A=T.lay?.anchors
  if(A?.well)ring(A.well[0],A.well[1],1.65,7,S.well);else if(!nav.free(X,Z))ring(X,Z,1.65,7,S.well)
  const h=land.hearths.find(h=>h.c===c);if(h)ring(h.p.x,h.p.z,1.4,6,S.fire)
  for(const m of c.homes){if(m.o?.store||m.o?.ruin||!m.door||m.o?.inside===false)continue
   const f=[Math.sin(m.a),Math.cos(m.a)],e=nav.nearest(m.door[0],m.door[1],3);if(e<0)continue;const [dx,dz]=nav.at(e)
   // Kit houses are closed, on raised floors behind their steps: people fade in and out at the door point itself.
   if(m.kit){S.doors.push({x:dx,z:dz,yaw:m.a+PI,fx:f[0],fz:f[1],sill:[dx,dz],in:[dx,dz],kit:true,m});continue}
   S.doors.push({x:dx,z:dz,yaw:m.a+PI,fx:f[0],fz:f[1],sill:[m.x+f[0]*(m.d/2+.25),m.z+f[1]*(m.d/2+.25)],in:[m.x+f[0]*(m.d/2-1.1),m.z+f[1]*(m.d/2-1.1)],m})}
  for(const q of c.props_||[]){const kind=q.kind;if(!WORK[kind])continue;const f=[Math.sin(q.a),Math.cos(q.a)],d=kind==='fence'?1.2:kind==='laundry'?.9:kind==='rack'?.75:.95
   const px=q.x+f[0]*d,pz=q.z+f[1]*d,e=nav.nearest(px,pz,3);if(e<0)continue;const [x,z]=nav.at(e);S.work.push({x,z,yaw:Math.atan2(q.x-x,q.z-z),kind})}
  // The layout's own work spots (a yard, a plot, the drying racks) and seats.
  for(const [x0,z0] of A?.work||[]){const e=nav.nearest(x0,z0,4);if(e<0)continue;const [x,z]=nav.at(e);S.work.push({x,z,yaw:Math.atan2(x0-x,z0-z)+(x0===x&&z0===z?T.seed*6:0),kind:'yard'})}
  S.seat=[];for(const q of c.seats_||[]){if(nav.free(q.x,q.z))S.seat.push(q)}
  if(T.fish)for(let i=0;i<36;i++){const a=i/36*2*PI,m0=T.R*.45;for(let m=m0;m<T.R+8;m+=1.5){const x=X+Math.cos(a)*m,z=Z+Math.sin(a)*m,y=map.height(x,z);if(y<.35)break;const wx=x+Math.cos(a)*2.5,wz=z+Math.sin(a)*2.5;if(map.height(wx,wz)<.15&&nav.free(x,z)){S.shore.push({x,z,yaw:a<0?a:Math.atan2(Math.cos(a),Math.sin(a))});break}}}
  for(let i=0;i<40;i++){const a=i*2.4+T.seed*6,m=2.5+T.R*.55*Math.sqrt((i+.5)/40),x=X+Math.cos(a)*m,z=Z+Math.sin(a)*m;if(nav.free(x,z))S.open.push({x,z})}
  // Everyone gets a door. Families share.
  T.people.forEach((p,i)=>{p.life.home=S.doors.length?(i+Math.floor(T.seed*7))%S.doors.length:-1})
 }
 const pick=(list,r=Math.random())=>list.length?list[Math.floor(r*list.length)%list.length]:null
 const busy=(T,s)=>T.people.some(q=>q.life.act?.spot===s)
 const free=(T,list)=>pick(list.filter(s=>!busy(T,s)))

 // What to do next. A plan is a spot to walk to, a way to face, a pose and how long.
 // Personal space: nobody picks a place to stand within SPACE of the player. Doors are the exception (home is home).
 const SPACE=1.8,DISC=[];for(let x=-1.5;x<=1.5;x+=.5)for(let z=-1.5;z<=1.5;z+=.5)if(Math.hypot(x,z)<=1.5)DISC.push([x,z])
 const roomy=a=>!a||a.enter||Math.hypot(a.spot.x-P.pos.x,a.spot.z-P.pos.z)>SPACE+.4
 function choose(p){for(let i=0;i<4;i++){const a=choose0(p);if(roomy(a))return a;if(a?.partner){const q=a.partner;if(q.life?.act?.chat===a.chat){q.life.act=null;q.life.state='idle'}}}return null}
 function choose0(p){
  const L=p.life,T=L.T,S=T.spots,clock=state.clock,dusk=clock>.7&&clock<.84,role=L.role,r=Math.random()
  const home=S.doors[L.home]
  if(!out(L,clock)&&home)return {spot:home,enter:home,why:'home'}
  if(role==='watch'){const d=free(T,S.doors)||pick(S.open);return d&&{spot:{x:d.x+(d.fx||0)*1.6,z:d.z+(d.fz||0)*1.6,yaw:Math.random()*6.28},pose:'Idle_Lantern_Loop',dur:6+Math.random()*6,slow:true}}
  if(dusk&&S.fire.length&&r<.45){const s=free(T,S.fire);if(s)return {spot:s,pose:role==='child'?'Crouch_Idle_Loop':pick(['Crouch_Idle_Loop','Fixing_Kneeling']),dur:40+Math.random()*60}}
  if((clock>.8||clock<.22)&&S.fire.length){const s=free(T,S.fire);if(s)return {spot:s,pose:pick(['Crouch_Idle_Loop','Fixing_Kneeling','Crouch_Idle_Loop']),dur:60+Math.random()*90}}
  if(role==='child'){
   const k=T.people.find(q=>q!==p&&q.life.role==='child'&&q.life.state==='go'&&!q.life.inside)
   const base=k?k.pos:{x:T.X,z:T.Z},a=Math.random()*6.283,m=2+Math.random()*4,x=base.x+Math.cos(a)*m,z=base.z+Math.sin(a)*m
   if(Math.hypot(x-T.X,z-T.Z)<T.R*.55&&T.nav.free(x,z))return {spot:{x,z,yaw:null},run:true,pose:Math.random()<.25?'Crouch_Idle_Loop':null,dur:.4+Math.random()*(Math.random()<.2?6:1.4)}
   return {spot:pick(S.open),pose:null,dur:2+Math.random()*3}
  }
  // Two people who stop to talk.
  if(r<.2&&role!=='child'){const q=T.people.find(q=>q!==p&&!q.life.inside&&q.life.role!=='child'&&q.life.role!=='watch'&&q.life.state!=='go'&&!q.life.act?.partner&&q.talking!==true&&!q.bound&&q.pos.distanceTo(p.pos)<22)
   if(q){const mx=(p.pos.x+q.pos.x)/2,mz=(p.pos.z+q.pos.z)/2,e=T.nav.nearest(mx,mz,6);if(e>=0){const [x,z]=T.nav.at(e),a=Math.random()*PI,dx=Math.cos(a)*.62,dz=Math.sin(a)*.62
    if(T.nav.free(x+dx,z+dz)&&T.nav.free(x-dx,z-dz)){const dur=14+Math.random()*16,chat={}
     const mine={spot:{x:x+dx,z:z+dz,yaw:Math.atan2(-dx,-dz)},pose:pick(['Idle_Talking_Loop','Idle_FoldArms_Loop']),dur,partner:q,chat}
     q.life.act={spot:{x:x-dx,z:z-dz,yaw:Math.atan2(dx,dz)},pose:mine.pose==='Idle_Talking_Loop'?'Idle_FoldArms_Loop':'Idle_Talking_Loop',dur,partner:p,chat};start(q);return mine}}}}
  if(r<.32&&S.well.length&&role!=='fisher'){const s=free(T,S.well);if(s)return {spot:s,pose:role==='old'?'Idle_FoldArms_Loop':pick(['PickUp_Table','Interact']),dur:8+Math.random()*10}}
  if(role==='fisher'&&S.shore.length&&r<.7){const s=free(T,S.shore);if(s)return {spot:s,pose:pick(['Fixing_Kneeling','Idle_FoldArms_Loop','Fixing_Kneeling']),dur:30+Math.random()*40}}
  if(role==='old'&&S.fire.length&&r<.6){const s=free(T,S.fire);if(s)return {spot:s,pose:pick(['Crouch_Idle_Loop','Fixing_Kneeling']),dur:40+Math.random()*50}}
  if(S.seat?.length&&role!=='child'&&r<(role==='old'?.55:.4)){const s=free(T,S.seat);if(s)return {spot:s,pose:pick(['Sitting_Idle_Loop','Sitting_Talking_Loop','Sitting_Idle_Loop']),dur:25+Math.random()*40}}
  const likes=LIKES[role]||LIKES.farmer,jobs=S.work.filter(s=>likes.includes(s.kind)&&!busy(T,s))
  if(jobs.length&&r<.85){const s=pick(jobs);return {spot:s,pose:pick(WORK[s.kind]),dur:20+Math.random()*35}}
  const o=pick(S.open);return o&&{spot:{x:o.x,z:o.z,yaw:null},pose:null,dur:3+Math.random()*6,slow:true}
 }
 function start(p){
  const L=p.life,a=L.act;L.state='go';L.path=null;L.wp=0;L.tries=0;L.best=1e9;L.since=0;L.t=0
  if(p.move)p.stop(.3)
  route(p)
 }
 function route(p){const L=p.life,a=L.act,nav=L.T.nav
  // People standing still are in the way like a barrel is: plan round them.
  const marks=[];for(const q of [...land.people,P]){if(q===p||q.inside||(q!==P&&q.dead!==undefined)||(q.speed>.3&&!(q===P&&q.pos.distanceTo(p.pos)<3))||q.pos.distanceTo(p.pos)>30)continue
   for(const [ox,oz] of q===P?DISC:[[0,0],[.5,0],[-.5,0],[0,.5],[0,-.5]]){const c=nav.cell(q.pos.x+ox,q.pos.z+oz);if(c>=0&&!nav.block[c]&&Math.hypot(a.spot.x-q.pos.x-ox,a.spot.z-q.pos.z-oz)>.9&&Math.hypot(p.pos.x-q.pos.x-ox,p.pos.z-q.pos.z-oz)>.8){nav.block[c]=2;marks.push(c)}}}
  L.path=nav.find(p.pos.x,p.pos.z,a.spot.x,a.spot.z);for(const c of marks)nav.block[c]=0;L.wp=0;L.best=1e9;L.since=0;if(!L.path){L.act=null;L.state='idle'}}
 function end(p){const L=p.life,q=L.act?.partner;L.act=null;L.state='idle';if(p.move)p.stop(.35);if(q?.life.act?.chat&&q.life.act.chat===L.chatOf){q.life.act.dur=Math.min(q.life.act.dur,q.life.t+1+Math.random()*2)}}

 // ---------------- inside the house ----------------
 function hideIn(p,on){const L=p.life;L.inside=on;p.inside=on;if(on){L.gone=1;if(p.move)p.stop(.01);p.speed=0}}
 function emerge(p){
  const L=p.life,d=L.T.spots.doors[L.home];if(!d){hideIn(p,false);L.gone=0;return}
  p.at(d.in[0],d.in[1],d.yaw+PI);hideIn(p,false);L.gone=1;L.state='leave';L.door=d
 }

 // Each frame for a person on screen.
 function update(dt,player,time,wind,fight_){
  const L=this.life
  if(this.dead!==undefined||this.bound||this.talking||this.follow_||!L.T.ready)return Person.prototype.update.call(this,dt,player,time,wind,fight_)
  L.seen=L.T.t
  if(!L.placed){place(this)}
  const to=player.pos.clone().sub(this.pos).setY(0),far=to.length()
  // Trouble: indoors, now.
  if(fight.near(this.pos,15)&&L.state!=='enter'&&!L.fleeing){const home=nearestDoor(this);if(home){if(L.act?.partner)end(this);L.fleeing=true;L.act={spot:home,enter:home,run:true,why:'flee'};start(this)}}
  // A drawn sword close by: step back and watch it.
  if(player.drawn&&far<3&&!L.fleeing&&L.state!=='enter'&&L.state!=='leave'&&!L.backing&&this.dead===undefined){const a=Math.atan2(-to.x,-to.z),x=this.pos.x+Math.sin(a)*2.6,z=this.pos.z+Math.cos(a)*2.6
   if(L.T.nav.free(x,z)){if(L.act?.partner)end(this);L.backing=true;L.act={spot:{x,z,yaw:null},pose:'Idle_FoldArms_Loop',dur:4+Math.random()*3,watch:true};start(this)}}
  // Someone walking straight at a person who stands about: they make room.
  if(far<.95&&player.speed>.6&&!L.fleeing&&(L.state==='idle'||(L.state==='do'&&!L.act?.pose))){const sx=-Math.cos(player.yaw),sz=Math.sin(player.yaw),k=(to.x*sx+to.z*sz)>0?-1:1,x=this.pos.x+sx*k*1.3,z=this.pos.z+sz*k*1.3
   if(L.T.nav.free(x,z)){if(L.act?.partner)end(this);L.act={spot:{x,z,yaw:null},pose:null,dur:1.5+Math.random()*2,slow:true};start(this)}}
  L.t+=dt
  if(L.state==='leave'){
   const d=L.door,gx=d.x-this.pos.x,gz=d.z-this.pos.z,D=Math.hypot(gx,gz)
   L.gone=Math.max(0,L.gone-dt*1.4)
   if(d.kit&&D<.4&&L.gone>0)this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},d.yaw+PI,.25)
   else if(D<.4||this.blockedFor>.8){L.state='idle';L.gone=0}else this.locomote(dt,{dir:new THREE.Vector3(gx/D,0,gz/D),speed:this.pace.walk*this.size*.9,run:0,sneak:0},undefined,.25)
  }else if(L.state==='enter'){
   const d=L.door,goal=L.k?d.in:d.sill,gx=goal[0]-this.pos.x,gz=goal[1]-this.pos.z,D=Math.hypot(gx,gz)
   if(D<.3&&!L.k)L.k=1
   L.gone=L.k?Math.min(1,L.gone+dt*1.5):L.gone
   if(L.k&&d.kit){this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},d.yaw,.25);if(L.gone>=1){hideIn(this,true);L.state='in';L.fleeing=false;L.act=null;L.k=0}}else
   if(L.gone>=1||(L.k&&(D<.3||this.blockedFor>.5))){L.gone=1;hideIn(this,true);L.state='in';L.fleeing=false;L.act=null;L.k=0}
   else this.locomote(dt,{dir:new THREE.Vector3(gx/(D||1),0,gz/(D||1)),speed:this.pace.walk*this.size*(L.act?.run?1.2:.85),run:0,sneak:0},undefined,.25)
  }else if(L.state==='go')walk(this,dt,player)
  else if(L.state==='turn'){
   const a=L.act,face=a.spot.yaw
   this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},face??this.yaw,.3)
   if(face==null||Math.abs(wrap(this.yaw-face))<.14){L.state='do';L.t=0;if(a.chat)L.chatOf=a.chat}
  }else if(L.state==='do'){
   const a=L.act
   if(a.pose){if(!this.move)this.play(pose(this.kit,a.pose));this.goal=a.spot.yaw??this.yaw;this.look(dt,.3);this.tick(dt);this.speed=0}
   else{
    // Standing: looks about, and at you when you come close.
    L.look-=dt;if(L.look<0){L.look=2+Math.random()*4;L.lookAt=this.yaw+(Math.random()-.5)*1.6}
    const face=a.watch?Math.atan2(to.x,to.z):far<4.5?Math.atan2(to.x,to.z):L.lookAt??this.yaw
    this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},face,.35)
   }
   if(L.t>a.dur){L.backing=false;end(this)}
  }else if(L.state==='idle'){
   this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},undefined,.3)
   if(!L.wait||(L.wait-=dt)<0){L.wait=0;const a=choose(this);if(a){L.act=a;if(a.enter&&a.spot===a.enter&&Math.hypot(a.spot.x-this.pos.x,a.spot.z-this.pos.z)<.6){L.state='enter';L.door=a.enter;L.k=0}else start(this)}else L.wait=1+Math.random()*2}
  }
  // A glance at whoever walks past.
  if(!this.move&&far<4.5&&L.state!=='do'){const want=THREE.MathUtils.clamp(wrap(Math.atan2(to.x,to.z)-this.yaw),-1,1)+this.yaw;this.headYaw+=wrap(want-this.headYaw)*follow(.25,dt)}
  this.animate(dt,wind,time)
 }
 function walk(p,dt,player){
  const L=p.life,a=L.act,path=L.path
  if(!path){L.state='idle';return}
  while(L.wp<path.length-1&&Math.hypot(path[L.wp][0]-p.pos.x,path[L.wp][1]-p.pos.z)<.55)L.wp++
  // The player has come to stand where this one was going: go somewhere else instead of crowding them.
  if(!a.enter&&!a.partner&&!L.fleeing&&!L.backing&&!roomy(a)&&Math.hypot(a.spot.x-p.pos.x,a.spot.z-p.pos.z)<5){end(p);L.wait=.3+Math.random()*.6;return}
  const g=path[L.wp],last=L.wp===path.length-1,gx=g[0]-p.pos.x,gz=g[1]-p.pos.z,D=Math.hypot(gx,gz)
  // Close enough: someone already stands on the very spot, so stop beside them instead of circling it until giving up.
  if(last&&(D<(a.enter?.45:.3)||(!a.enter&&D<.9&&L.since>1.2))){
   if(a.enter){L.state='enter';L.door=a.enter;L.k=0;return}
   L.state=a.spot.yaw==null&&!a.pose?'do':'turn';L.t=0;if(L.state==='do'&&a.chat)L.chatOf=a.chat;return
  }
  // Progress check: no closer in three seconds, or held back by something, means find another way.
  const left=D+(path.length-1-L.wp)*2;if(left<L.best-.25){L.best=left;L.since=0}else L.since+=dt
  if(p.blockedFor>.6||L.since>3){p.blockedFor=0;if(++L.tries>3){end(p);L.wait=.5+Math.random();return}route(p);return}
  const dir=new THREE.Vector3(gx/D,0,gz/D)
  // Keep out of each other's way: lean right of anyone ahead, wait for someone right in front.
  let slow=1;const near=[...land.people.filter(q=>q!==p&&!q.inside&&q.shown&&q.dead===undefined&&Math.abs(q.pos.x-p.pos.x)<2&&Math.abs(q.pos.z-p.pos.z)<2),player]
  for(const q of near){const ox=q.pos.x-p.pos.x,oz=q.pos.z-p.pos.z,r=Math.hypot(ox,oz),R=q===player?(a.enter&&last?1.1:SPACE+.3):q.speed>.3?1.6:1.25;if(r>R||r<1e-3)continue
   const ahead=(ox*dir.x+oz*dir.z)/r;if(ahead<-.1)continue
   // Steer to the side the other is not on; straight ahead, everyone keeps right.
   let lx=-(ox-dir.x*(ox*dir.x+oz*dir.z)),lz=-(oz-dir.z*(ox*dir.x+oz*dir.z)),l=Math.hypot(lx,lz);if(l<.05){lx=-dir.z;lz=dir.x;l=1}
   const k=(R-r)/R*(q===player?1.6:1.1)*(.4+ahead);dir.x+=lx/l*k;dir.z+=lz/l*k
   if(r<.75&&ahead>.6)slow=Math.min(slow,q===player?.0:(q.life&&q.life.state!=='go')?.6:p.id_<q.id_?.0:.8)}
  // Waiting on someone who does not clear the way: after a moment, plan round them instead of standing there.
  if(slow===0){L.waitT=(L.waitT||0)+dt;if(L.waitT>1.5){L.waitT=0;if(++L.tries>3){end(p);L.wait=.5+Math.random();return}route(p);return}}else L.waitT=0
  dir.normalize()
  const child=L.role==='child',run=!!a.run,speed=(run?(child?p.pace.run*.55:p.pace.run*.75):p.pace.walk*p.size*L.pace*(a.slow?.85:1))*(last&&D<1.2?Math.max(.6,D/1.2):1)*slow
  p.locomote(dt,{dir,speed,run:run?1:0,sneak:0},undefined,.22)
  // Shoulders never pass through shoulders: ease apart when two are already touching.
  for(const q of near){if(q===player)continue;const ox=q.pos.x-p.pos.x,oz=q.pos.z-p.pos.z,r=Math.hypot(ox,oz);if(r<.6&&r>1e-3){const m=Math.min(.012,.6-r);p.pos.x-=ox/r*m;p.pos.z-=oz/r*m}}
 }
 function nearestDoor(p){const L=p.life,S=L.T.spots,foe=fight.nearest(p.pos);let best=null,s0=1e9;for(const d of S.doors){const dx=d.x-p.pos.x,dz=d.z-p.pos.z,dd=Math.hypot(dx,dz);let s=dd+(d===S.doors[L.home]?-3:0);if(foe){const ex=foe.pos.x-p.pos.x,ez=foe.pos.z-p.pos.z,e=Math.hypot(ex,ez)||1;if((dx*ex+dz*ez)/(dd*e||1)>.5&&dd>2)s+=20}if(s<s0){s0=s;best=d}}return best}
 // Where someone is at this hour when nobody saw them get there.
 function place(p){
  const L=p.life;L.placed=true;const a=choose(p);if(!a)return
  if(a.enter){hideIn(p,true);L.state='in';L.act=null;return}
  L.act=a;const s=a.spot,e=L.T.nav.nearest(s.x,s.z,4);if(e<0){start(p);return}
  p.at(s.x,s.z,s.yaw??p.yaw);L.state=a.pose?'do':'do';L.t=Math.random()*a.dur*.6;if(a.pose)p.play(pose(p.kit,a.pose))
  if(a.partner&&!a.partner.life?.act?.spot)a.partner=null
  if(a.partner){const q=a.partner;q.at(q.life.act.spot.x,q.life.act.spot.z,q.life.act.spot.yaw);q.life.state='do';q.life.t=L.t;q.life.placed=true;q.play(pose(q.kit,q.life.act.pose))}
 }

 // ---------------- every frame, for everyone in a live village ----------------
 let ids=0
 land.systems.push(dt=>{
  for(const [c,T] of towns){
   if(land.live.get(T.id)!==c){towns.delete(c);continue}
   T.t+=dt
   // On foot the village is still behind the fog: there is time. Whoever is already in it (a jump, waking up) gets it at once.
   if(!T.ready){if(T.nav.build(14,Math.hypot(P.pos.x-T.X,P.pos.z-T.Z)>T.R+4?2:1e3)){spots(T);T.ready=true;try{rounds(T)}catch(e){console.error('rounds',e)}}else continue}
   const clock=state.clock,danger=fight.near(new THREE.Vector3(T.X,P.pos.y,T.Z),T.R+12)
   for(const p of T.people){
    const L=p.life;p.id_??=++ids
    if(p.dead!==undefined||p.bound)continue
    if(!L.placed&&!p.shown){place(p)}
    // Inside: come out when the day starts and the fighting is over.
    if(L.inside){if(danger)L.calm=0;else L.calm+=dt;if(out(L,clock)&&L.calm>8&&Math.random()<dt*.25)emerge(p);continue}
    // Unseen for a while: skip ahead to where they were going.
    if(!p.shown&&L.act&&T.t-L.seen>6&&L.placed){
     const a=L.act;if(a.enter){hideIn(p,true);L.state='in';L.act=null;L.fleeing=false;continue}
     if(L.state==='go'||L.state==='turn'){p.at(a.spot.x,a.spot.z,a.spot.yaw??p.yaw);L.state='do';L.t=0;if(a.pose)p.play(pose(p.kit,a.pose))}
     L.seen=T.t
    }
    // Time to go home: finish what is in hand, a few at a time, then walk to the door.
    const late=!out(L,clock)&&!L.fleeing
    if(late&&!L.late&&L.act&&!L.act.enter){L.late=true;if(L.state==='do')L.act.dur=Math.min(L.act.dur,L.t+(p.shown?2+Math.random()*12:0));else if(L.state==='go'||L.state==='turn')end(p)}
    if(!late)L.late=false
   }
  }
  // Fade at the edge of sight, and in and out of doors. Glyphs drop away instead of a body popping.
  const P_=P.pos,edge=Math.max(34,(land.peopleFar||40)-6)
  for(const q of land.people){
   if(q.dead!==undefined)continue
   const own=q.life?q.life.gone:0;if(!q.life&&q.fx.gone.value!==(q.g_??0))continue
   const g=Math.max(own,smooth((q.pos.distanceTo(P_)-edge)/6));if(g===q.g_)continue
   q.fx.gone.value=g;q.g_=g;const show=g<.55
   if(q.shown_!==show){q.shown_=show;for(const m of q.props)if((m.bone==='handR'&&m!==q.sword)||m===q.carried)m.visible=show&&q.shown!==false;q.root.traverse(o=>{if(o.isMesh)o.castShadow=show});for(const c of q.cloths)c.mesh.castShadow=show}
  }
 })
 land.villages=towns
}

// Nobody sits on air. Whoever sits gets a crate, a stump or a flat stone under the hips (the Sitting clips put the hips
// about .4 m up and .08 m behind the feet' root, like the log at the Lone Pine). Whoever is kneeling now and would sit
// later, on the same spot with nothing under them, squats on the ground instead.
export const SEAT={h:.44,back:.04}
export function seat(b,x,z,a,k=Math.abs(Math.floor(x*7.3+z*13.1))%3,size=1){
 b.frame(x,z,a);const h=SEAT.h*size,y=-.12,z0=-SEAT.back*size,w=Math.min(1,.4+.6*size)
 if(k===0)b.box(0,y,z0,.52*w,h-y,.42*w,'#6a503a',[0,.12,0]).box(0,h-.02,z0,.56*w,.03,.46*w,'#4f3b2b',[0,.12,0])
 else if(k===1)b.add(new THREE.CylinderGeometry(.22*w,.27*w,h-y,10),'#5e4835',0,(h+y)/2,z0).add(new THREE.CircleGeometry(.22*w,10).rotateX(-Math.PI/2),'#8f7556',0,h+.002,z0)
 else b.add(new THREE.DodecahedronGeometry(.3*w).scale(1.1,(h-y)/(.6*w)+.02,.9),'#7b7a74',0,(h+y)/2,z0,[0,.5,0],.6)
}
function seats(c){
 // A laid-out village's seats: a stool, stump or stone at each, turned to the well or the fire. People sit there in the day.
 const A=c.layout_?.anchors;if(A&&!c.seats_){c.seats_=[];const to=A.fire||A.well||[c.X,c.Z]
  const benches=(c.layout_.props||[]).filter(q=>q.kind==='bench')
  for(const [x,z] of A.seats||[]){if(benches.some(q=>Math.hypot(q.x-x,q.z-z)<1.4))continue;const a=Math.atan2(to[0]-x,to[1]-z);seat(c.b,x,z,a);c.seats_.push({x,z,yaw:a})}}
 for(const p of c.people){if(p.life||p.seat_)continue
  if(p.was&&/^Sitting_/.test(p.was[0]||'')){p.was[0]='Crouch_Idle_Loop';continue}
  if(!/^Sitting_/.test(p.work||''))continue
  seat(c.b,p.pos.x,p.pos.z,p.face0||0,undefined,p.size||1);p.seat_=true
 }
}
