// The ones you saved. Nobody ever says a word about it.
//  · Everyone you pull out from under a rope, a sword or a boot runs, and is kept (state.saved: what he looked like).
//  · They light a fire in a hollow near Aoba. Each one you save is there. The camp grows: a fire, then roofs, then spears,
//    then they stand in rows in the dark and practise. When you walk in, they get up off the ground.
//  · Seven bare posts stand at its edge. When a commander dies, what is left of him is nailed to one.
//  · When all seven are nailed up, they line the road to the temple on their knees, and stand as you pass.
//    (The opening: "The ones left alive learned to kneel.")
//  · The tithe: soldiers on the road with boys on a rope, the thing the opening tells you about.
//  · Straw men at the edge of the field by Aoba: they can be cut, and the strings are taught there, never in a fight.
import * as THREE from 'three'
import {dress} from './people.js'
import {move} from './fighter.js'
import {state,save,changed,give,grantPoint} from './state.js'
import {lands} from './territories.js'
import {paint} from './nature.js'
import {solidMaterial} from './structures.js'
import {moves} from './player.js'
import * as sfx from './sfx.js'
const V=THREE.Vector3,PI=Math.PI,f=()=>state.flags,flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const MOST=24 // how many faces are kept; the count itself goes on in flags.savedN
export const count=()=>f().savedN||0
const poses={},hold=(n,a)=>poses[n+a]||=move([[900,n,a,a+.01]],{stay:true,grip:0,fade:.35}),drill=move([[.55,'Sword_Regular_C',.1,.5],[.16,'Sword_Regular_C',.5,.75],[.2,'Sword_Regular_C',.75,1],[.9,'Sword_Regular_C',1.1,1.9]],{fade:.15})

export function kin(land){
 const {map,fight,player:P,effects:fx,hud}=land,W=()=>land.world,E=land.encounters,aoba=map.site('Aoba Village')
 land.kin={count,add(p,k){f().savedN=count()+1;const s=p.kin_||{k:k||'man',i:Math.floor(Math.random()*20)};state.saved=[...(state.saved||[]),{k:s.k,i:s.i}].slice(-MOST);changed();save()}}
 // Ground near Aoba, away from everything, not where the first stranger waits.
 const find=(R,rings,min)=>{const F=land.firstStranger;for(const r of rings)for(let k=0;k<32;k++){const q=k/32*6.283+2.2,x=aoba.x+Math.cos(q)*r,z=aoba.y+Math.sin(q)*r;if(E.ground(x,z,R,.1)&&E.clear_(x,z,R)&&(!F||Math.hypot(F[0]-x,F[1]-z)>min))return [x,z,Math.atan2(aoba.x-x,aoba.y-z)]}return null}

 // ================= the camp =================
 const HOME=find(9,[100,112,125,140,90,155,170],70)
 land.kinCamp=HOME
 if(HOME){W().clearings.push({x:HOME[0],y:HOME[1],r:11});land.add('the ones you saved',HOME[0],HOME[1],10,c=>camp(c,HOME[2]))}
 function camp(c,a){
  const n=count();if(!n)return
  const {X,Z,b}=c,L=(u,v)=>[Math.cos(a)*u+Math.sin(a)*v,-Math.sin(a)*u+Math.cos(a)*v] // v: toward Aoba, the way in
  const fire=E.fireAt(c,X,Z,{size:n<4?.7:1})
  const seats=Math.min(6,n);for(let i=0;i<Math.max(2,Math.ceil(seats/2));i++){const q=a+PI+(i-1)*1.25,x=Math.sin(q)*2.4,z=Math.cos(q)*2.4;c.at(x,z,q).add(new THREE.CylinderGeometry(.2,.23,1.9,8).rotateZ(PI/2),'#5e4835',0,.2,0,[0,0,0],.4)}
  if(n>3){c.at(...L(-5.6,-3),a+.7).shed(3.2,2.4,2.1,'#6d6450');c.at(...L(-3.4,-5.4),a).crates(2)}
  if(n>7){c.at(...L(5.4,-3.6),a-.7).tent(3.4,2.8,1.9,'#6d6450');c.at(...L(5.8,1),a-PI/2).spears(5)}
  if(n>12){c.at(...L(0,-7.4),a).shed(4.4,2.4,2.2,'#5f573f');c.at(...L(-6.2,1.6),a+PI/2).spears(6)}
  // The seven posts, in a row by the way in. Bare until their men are dead.
  lands.filter(l=>l.sin).forEach((l,i)=>{const [x,z]=L((i-3)*1.35+(i>2?1.1:-1.1),8.2);c.at(x,z,a+(i%3-1)*.12).post(0,0,2.1+.12*(i%2),.09,'#4a3a2f');b.round(0,0,.12)
   if(!f()['sin:'+l.sin])return
   const col=new THREE.Color(l.color).getStyle()
   b.add(new THREE.SphereGeometry(.17,12,8,0,6.283,0,1.7),'#2b2d30',0,2.16,.02,[.12,0,.1*(i%2?1:-1)]);b.add(new THREE.CylinderGeometry(.19,.27,.1,12,1,true),'#35383b',0,2.06,.02,[.12,0,0]);b.box(0,1.15,.11,.34,.85,.03,col,[0,0,.05]);b.box(0,1.94,.12,.05,.05,.12,'#8f8a80')})
  // Who is here: the last ones you saved.
  const here=(state.saved||[]).slice(-14),people=[],armed=n>7,rows=n>12
  here.forEach((s,i)=>{
   const guard=armed&&s.k!=='child'&&i<(rows?8:3),stick=guard?{weapon:'spear',unarmed:false}:{}
   let o
   if(rows&&guard){const [x,z]=L((i%4-1.5)*1.7,3.6+Math.floor(i/4)*1.9);o={dx:x,dz:z,yaw:a}}
   else if(guard){const q=a+[.9,-.9,PI][i],m=7.2;o={dx:Math.sin(q)*m,dz:Math.cos(q)*m,yaw:q}}
   else{const j=i-(armed?(rows?8:3):0),q=a+PI+(j-2.5)*.62;if(j<6)o={dx:Math.sin(q)*2.45,dz:Math.cos(q)*2.45,yaw:q+PI,sit:true};else{const [x,z]=L(-4+j*.9,-4.4);o={dx:x,dz:z,yaw:a}}}
   const p=c.person({name:'',look:dress(s.k,s.i,stick),brave:true,...o,work:o.sit?'Sitting_Idle_Loop':i%2?'Idle_FoldArms_Loop':'Idle_Loop'})
   if(guard){p.draw(true);p.work='Idle_Torch_Loop'}
   p.guard_=guard;p.t_=i%4*.02;people.push(p)
  })
  let up=false,beat=1.2,row=0
  c.tick(dt=>{
   const d=flat(P.pos,{x:X,z:Z});if(d<12&&!f().kinSeen){f().kinSeen=true;changed();save()}
   // You walk in. One after another they get up off the ground and turn to you. Nobody kneels.
   if(!up&&d<8.5&&!fight.near(P.pos,14)){up=true;people.forEach((p,i)=>land.timers.push({t:.25+i*.16,r:()=>{p.stop(.5);p.lift=0;p.work='Idle_Loop'}}))}
   if(up){for(const p of people)p.face0=Math.atan2(P.pos.x-p.pos.x,P.pos.z-p.pos.z);if(d>26){up=false;for(const p of people)if(p.guard_)p.set('Idle_Torch_Loop'),p.face0=a;else if(p.sit){p.set('Sitting_Idle_Loop');p.face0=Math.atan2(X-p.pos.x,Z-p.pos.z)}else p.face0=a}return}
   // Until then: the rows cut together, a little out of time.
   if(rows&&d<34&&(beat-=dt)<=0){beat=2.5;people.forEach((p,i)=>{if(p.guard_)land.timers.push({t:.04*(i*7%5),r:()=>{if(!up&&p.shown)p.play(drill)}})})}
  })
  c.use({dx:0,dz:0,r:2.6,label:()=>'Sleep by the fire',when:()=>!fight.near(P.pos,16),act:()=>land.rest('Somebody keeps watch.')})
  // What they leave for you: something for every four of them, and a skill point at five, ten and fifteen.
  const due=Math.floor(n/4),[gx,gz]=L(2.6,2.2)
  if(due>(f().kinGift||0)){const m=c.at(gx,gz,a).box(0,0,0,.6,.1,.45,'#6b5338');void m;b.add(new THREE.SphereGeometry(.2,10,7).scale(1,.75,1),'#8a7a5c',0,.2,0)
   c.use({dx:gx,dz:gz,r:1.8,label:()=>'Take what they left for you',when:()=>due>(f().kinGift||0),act:async t=>{const g=f().kinGift=(f().kinGift||0)+1;for(const it of [['Linen Bandage','Rice Ball'],['Star Iron'],['Linen Bandage','Whetstone'],['Lacquer Plate']][(g-1)%4])if(give(it))t.float(it);changed();save()}})}
  for(const k of [5,10,15])if(n>=k&&!f()['kinPoint'+k]){f()['kinPoint'+k]=true;land.timers.push({t:4,r:()=>grantPoint(1,k+' people are alive because of you.')})}
 }
 const goals0=land.goals;land.goals=function(){const out=goals0.call(this);if(HOME&&f().prologue&&count()&&!f().kinSeen)out.push({id:'kin',text:'See who lit the fire near Aoba',why:'The ones you cut loose all ran the same way.',where:'A hollow near Aoba',at:[HOME[0],HOME[1]],color:'#ffb36a',name:'A fire'});return out}
 // Someone new since the camp was built: build it again before you see it.
 let built=0;land.systems.push(()=>{const n=count();if(n===built)return;if(!HOME||flat(P.pos,{x:HOME[0],z:HOME[1]})>45){built=n;if(land.live.has('the ones you saved'))land.refresh('the ones you saved')}})

 // ================= the road to the temple =================
 {const s=map.site('Shogun’s Temple');land.add('the road up',s.x,s.y+50,20,c=>{
  if(f().shogun||state.sins<7)return
  const who=(state.saved||[]).slice(-16);who.forEach((s,i)=>{const side=i%2?1:-1,z=16-Math.floor(i/2)*4.4,arm=s.k!=='child'&&i%3!==2
   const p=c.person({name:'',look:dress(s.k,s.i,arm?{weapon:'spear',unarmed:false}:{}),dx:side*(4.7+(i%3)*.35),dz:z,yaw:side>0?-PI/2:PI/2,brave:true,work:'Fixing_Kneeling'});p.bound=true;p.play(hold('Fixing_Kneeling',.4));p.down_=true})
  c.tick(()=>{for(const p of c.people)if(p.down_&&flat(p.pos,P.pos)<6.5){p.down_=false;p.stop(.7);p.bound=false;p.work='Idle_Loop';if(p.weapon==='spear')p.draw(true);p.home.copy(p.pos)}else if(!p.down_)p.face0=Math.atan2(P.pos.x-p.pos.x,P.pos.z-p.pos.z)})
 })}

 // ================= the tithe =================
 const ropeGeo=paint(new THREE.CylinderGeometry(.022,.022,1,5).rotateX(PI/2),'#a89468')
 E.types.push(['tithe',.24])
 E.build.tithe=(c,ev)=>{
  const {villager,thank,flee,harden,pool}=E.build,side=ev.a+PI/2,d=[Math.sin(side),Math.cos(side)],kinds=pool(c.X,c.Z),cap=Math.random()<.35
  // They cross in front of you, one way, in a column: a man ahead with the rope, the boys, and men behind.
  const lead=-9,go=70,route=o=>[[d[0]*(o+go),d[1]*(o+go)],[d[0]*(o+go*2),d[1]*(o+go*2)]]
  const at=(o,u=0)=>[d[0]*o+d[1]*u,d[1]*o-d[0]*u],list=[[cap?'Captain':'Duelist',...at(lead),{route:route(lead),yaw:side}],[kinds[0],...at(lead-10,.7),{route:route(lead-10),yaw:side}],[kinds[2],...at(lead-10.6,-.8),{route:route(lead-10.6),yaw:side}],['Recruit',...at(lead-5,1.9),{route:route(lead-5),yaw:side}]]
  const boys=[['child'],['man',.84],['child']].map(([k,size],i)=>{const n=Math.floor(Math.random()*9),[x,z]=at(lead-2.2-i*2.1),p=villager(c,k,n,{dx:x,dz:z,yaw:side});p.kin_={k,i:n};p.kind_=k;return p})
  const ropes=boys.map(()=>{const m=new THREE.Mesh(ropeGeo,solidMaterial);m.frustumCulled=false;land.scene.add(m);return m})
  const g=c.group(ev.gid,list,{again:0,reward:()=>{ev.done=true;for(const m of ropes)m.visible=false;boys.forEach((p,i)=>{p.follow_=null;p.stop(.3);if(i===0)thank(p,p.kind_);else land.timers.push({t:1.4+i*.7,r:()=>flee(p,p.kind_)})})}})
  if(!g)return;const men=g.members;for(const e of men){if(e.rank.captain)harden(e,1.15,1.1);e.rank={...e.rank,pace:e.rank.pace}}
  let woke=false
  c.tick(()=>{
   if(ev.done)return
   const m=men.find(e=>e.dead===undefined);if(m&&!woke){ev.x=m.pos.x;ev.z=m.pos.z;const q=land.defs.find(q=>q.id===ev.id);if(q){q.x=m.pos.x;q.z=m.pos.z}}
   if(!woke&&men.some(e=>e.aware||e.dead!==undefined)){woke=true;boys.forEach(p=>{p.follow_=null;p.bound=true;p.stop(.2);p.play(hold('Crouch_Idle_Loop',.3))})}
   if(!woke)boys.forEach((p,i)=>{const to=i?boys[i-1]:men[0];p.follow_=flat(p.pos,to.pos)>2.1?to:null;if(!p.follow_){p.home.copy(p.pos);p.face0=Math.atan2(to.pos.x-p.pos.x,to.pos.z-p.pos.z)}})
   // The rope: neck to neck, until the first blow, then it lies where it fell.
   ropes.forEach((r,i)=>{const p=boys[i],to=i?boys[i-1]:men[0],A=p.pos.clone().setY(p.pos.y+1.28*(p.size||1)),B=to.pos.clone().setY(to.pos.y+(i?1.28*(to.size||1):.95));if(woke&&!i){r.visible=false;return}r.position.lerpVectors(A,B,.5);r.lookAt(B);r.scale.z=A.distanceTo(B)})
  })
  const was=c.onLeave;c.onLeave=()=>{was?.();for(const r of ropes)land.scene.remove(r)}
 }

 // ================= the straw men =================
 // Between Aoba and the field where the first stranger waits, so you pass them on your first errand.
 const F=land.firstStranger,YARD=(()=>{if(!F)return null;const dx=F[0]-aoba.x,dz=F[1]-aoba.y;for(const k of [.62,.66,.58,.7,.54,.74])for(const o of [0,5,-5,9,-9,14,-14]){const l=Math.hypot(dx,dz),x=aoba.x+dx*k-dz/l*o,z=aoba.y+dz*k+dx/l*o;if(E.ground(x,z,4,.1)&&land.defs.every(q=>q.id==='the waiting man'?Math.hypot(q.x-x,q.z-z)>16:Math.hypot(q.x-x,q.z-z)>q.r+5))return [x,z,Math.atan2(aoba.x-x,aoba.y-z)]}return null})()
 land.strawYard=YARD
 const stub=paint(new THREE.CylinderGeometry(.2,.23,.95,12).translate(0,.95,0),'#a58f58',.35),top=paint(new THREE.CylinderGeometry(.17,.2,.62,12),'#b59e63',.35),cord=paint(new THREE.TorusGeometry(.2,.022,5,14).rotateX(PI/2),'#5d4a2a'),head=paint(new THREE.ConeGeometry(.42,.24,12),'#8a7a54',.2)
 const straw=[]
 if(YARD){W().clearings.push({x:YARD[0],y:YARD[1],r:6});land.add('straw men',YARD[0],YARD[1],5,c=>{
  const a=YARD[2]
  for(const [i,u] of [-2.1,0,2.1].entries()){const x=Math.cos(a)*u+Math.sin(a)*(i%2*.9),z=-Math.sin(a)*u+Math.cos(a)*(i%2*.9);c.at(x,z,a).post(0,0,.6,.05,'#4a3a2f');c.b.round(0,0,.22)
   const g=new THREE.Group(),up=new THREE.Group();g.position.set(c.X+x,W().height(c.X+x,c.Z+z)-.05,c.Z+z);g.rotation.y=a;for(const [m,y] of [[stub,0],[cord,.62],[cord,1.2]]){const q=new THREE.Mesh(m,solidMaterial);q.position.y=y;q.castShadow=true;g.add(q)}
   for(const [m,y] of [[top,0],[cord,.12],[head,.4]]){const q=new THREE.Mesh(m,solidMaterial);q.position.y=y;q.castShadow=true;up.add(q)}up.position.y=1.74;g.add(up);land.scene.add(g);straw.push({g,up,t:0,v:new V(),r:0,c})}
  c.at(Math.sin(a)*-2.6,Math.cos(a)*-2.6,a).logs?.(1.2)
  let shown=-1,t=0
  const TEACH=['Click, click, click, click · the fourth turns','Click, then hold · breaks a raised guard','<b>Space</b>, then click · through him','<b>F</b> at the last moment, then click · the point','Hold right click, click, click · down and up again','Click while you back off · keep him away']
  // Never in a fight: here, with nobody to hurt.
  c.tick(dt=>{const near=flat(P.pos,{x:c.X,z:c.Z})<6&&!fight.near(P.pos,20)&&!land.quiet&&!land.busy&&!land.chat;if(!near){if(shown>=0){shown=-1;hud.hint(null)}return}if((t-=dt)<=0||shown<0){t=5;shown=(shown+1)%TEACH.length;hud.hint(TEACH[shown])}})
  const was=c.onLeave;c.onLeave=()=>{was?.();if(shown>=0)hud.hint(null);for(const s of straw.splice(0))land.scene.remove(s.g)}
 })}
 const hit0=P.onContact;P.onContact=m=>{hit0(m);if(!straw.length||m.act||m===moves.use)return
  const dir=new V(Math.sin(P.goal),0,Math.cos(P.goal));let n=0
  for(const s of straw){const d=s.g.position.clone().sub(P.pos).setY(0),far=d.length();if(s.t>0||far>(m.wide||2.4)||!m.wide&&far>.7&&d.normalize().angleTo(dir)>1.1)continue
   s.t=9;n++;s.v.set(dir.x*1.2+Math.cos(P.goal)*.8,1.6,dir.z*1.2-Math.sin(P.goal)*.8);s.r=m.angle||.4;const at=s.g.position.clone().setY(s.g.position.y+1.45);fx.slash(at,m.angle||0,{length:2.6,width:.1,life:.2});fx.burst(at,{count:26,color:'#c9b274',speed:3.4,up:1,life:.8,size:.07,dir})}
  if(n){fight.freeze=Math.max(fight.freeze,.07);fight.shake=Math.max(fight.shake,.05);sfx.play('armor_hit',{at:straw[0].g.position,volume:.5,rate:.7})}}
 // The cut half slides off, falls and lies there; after a while somebody has tied a new one.
 land.systems.push(dt=>{for(const s of straw){if(!(s.t>0))continue;s.t-=dt;const q=s.up;if(s.t<=0){q.position.set(0,1.74,0);q.rotation.set(0,0,0);s.v.set(0,0,0);continue}
  if(q.position.y>.2){s.v.y-=9*dt;const c=Math.cos(s.g.rotation.y),n=Math.sin(s.g.rotation.y);q.position.x+=(s.v.x*c-s.v.z*n)*dt;q.position.z+=(s.v.x*n+s.v.z*c)*dt;q.position.y=Math.max(.2,q.position.y+s.v.y*dt);q.rotation.z=Math.min(1.5,q.rotation.z+3.2*dt);q.rotation.x+=s.r*dt}}})
}
