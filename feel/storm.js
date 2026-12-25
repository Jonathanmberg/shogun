// Mission 6, "The white storm" (plan/story-2.md). On the white road the snow takes everything but the next few steps. The bare feet of a child go through it.
// Her voice calls from the other side, and everybody who went to it is still standing there.
//  1  walk   the road is gone. The first lamp, and a man beside it who can still speak
//  2  line   a column of men, frozen as they walked, and the lamp they came to for its warmth
//  3  ice    a lake with the dead under it. It breaks when you run
//  4  her    she stands beside the way with her back to you, and the small feet go past her
import * as THREE from 'three'
import {glyphs} from './ascii.js'
import {move} from './fighter.js'
import {dress} from './people.js'
import {TRAIL,LONG,STAGES,LAKE,lake,along} from './stages.js'
import {FOOT} from './whitewoman.js'
import {son} from './boy.js'
import {rnd,clamp,smooth,chop,puppet} from './talekit.js'
import * as sfx from './sfx.js'
import * as music from './music.js'
const V=THREE.Vector3,PI=Math.PI,UP=new V(0,1,0),X=563,Z=107
export const STORM={
 step:.5,          // meters between two of his steps
 ahead:7,          // so far in front of you he walks
 keep:3.2,         // so far behind you the snow has filled them
 pace:5.4,         // how fast he can go
 lost:5.4,         // meters off his track before it counts as lost
 cold:{way:.0062,still:.0095,lost:.036,fight:.0015,lamp:-.42}, // a share of the cold each second: going, standing, off the track, in a fight, at a lamp
 bite:[.5,2.4],    // health it takes when there is no warmth left in you, and how often
 gust:5,           // seconds the wind takes his track away
 run:2.5,          // faster than this the ice does not hold
 hands:[[244,1.25],[263,1.1],[281,.95]]} // where one of them reaches through the ice, and how long you have
const ICY=['Cross the ice','Crouch. It breaks when you run.'],ICE=['#4a6070','#3f5463','#566c7b','#46596a']
// Men who stood too long, and what is left of travellers. Snow lies on every hat.
const frozen=(i,o={})=>({robe:ICE[i%4],body:'#273642',accent:'#c4dbe6',hat:i%3?'#dfeaf0':'#8ba1ad',rim:'#f2f9fc',steel:'#e4f6ff',trail:'#d8eef8',lite:true,weapon:i%4===1?'spear':'katana',...o})
const folk=(i,o={})=>({...dress(['man','old','woman','man'][i%4],i),robe:ICE[(i+1)%4],body:'#2c3b47',accent:'#9fb7c3',hair:'#dfe9ee',...o})
const dead=i=>({...dress(i%3===1?'woman':'man',i),robe:['#a9c0cc','#93acb9','#b7cbd5'][i%3],body:'#c6dae3',accent:'#cfe2eb',hair:'#0c1418'})
// How they stand. (kneel.js)
const kneeling={down:1,fl:[.15,.075,-.42],fr:[-.15,.075,-.45],tl:1.25,tr:1.25}
const POSES={
 walk:{fl:[.1,.09,.32],fr:[-.11,.15,-.32],tr:.9,lean:.24,bow:.16,look:.95,hl:[.2,.95,.24],hr:[-.22,.9,-.05],wl:.8,wr:.8},
 walk2:{fl:[.11,.15,-.3],fr:[-.1,.09,.3],tl:.9,lean:.26,bow:.12,look:.95,hl:[-.1,1.06,.26],hr:[.1,.98,.26],wl:1,wr:1},
 reach:{fl:[.1,.09,.28],fr:[-.1,.12,-.26],tr:.6,lean:.34,hr:[-.14,1.3,.66],wr:1,hl:[.3,.86,-.08],wl:.7},
 hug:{hl:[-.13,1.08,.25],hr:[.13,1,.27],wl:1,wr:1,bow:.5,lean:.16},
 kneel:{...kneeling,lean:.42,bow:.5,hl:[.16,.4,.34],hr:[-.16,.4,.34],wl:1,wr:1},
 beg:{...kneeling,lean:.4,bow:-.1,hl:[.16,1.02,.64],hr:[-.18,.94,.62],wl:1,wr:1},
 sit:{...kneeling,down:1.05,lean:.5,bow:.75,hl:[-.13,.62,.3],hr:[.13,.56,.32],wl:1,wr:1}}
// Where a face should be: nothing.
const blank=K=>K.put('head',new THREE.SphereGeometry(.118,20,16).scale(.93,1.2,.95),K.mat('#e9f1f5',{gap:.6,cell:[.0105,.0175]}),[0,.088,.031])
// The side nearest to `from` from which nobody stands before the lens.
const freeSide=(c,from,d,l,r=.62)=>{for(const o of [.55,-.55,.85,-.85,1.2,-1.2,1.6,-1.6,2,-2]){const a=from+o,x=Math.sin(a),z=Math.cos(a);if(l.every(p=>{const u=p.x-c.x,v=p.z-c.z,t=clamp(u*x+v*z,.25,d+.5);return Math.hypot(u-x*t,v-z*t)>r}))return a}return from+.5}
const light=move([[1.1,'Interact',.2,1.2]],{grip:0,fade:.2})
// ---- his track ----
// A few steps in front of you a child is walking whom you do not see. When you stand he waits. The snow fills his steps behind you.
class Track{
 constructor(s,q,n=56){Object.assign(this,{s,q,n,head:0,last:-1,list:[],on:true,m:s.add(new THREE.InstancedMesh(FOOT(),new THREE.MeshBasicMaterial({color:'#070f15'}),n))});this.m.frustumCulled=false;this.m.count=0;this.M=new THREE.Matrix4();this.Q=new THREE.Quaternion();this.K=new V()}
 from(m){this.head=m;this.last=Math.floor(m/STORM.step);this.list.length=0}
 update(dt){
  const {s,q}=this,{P,fx}=s,k=STORM.step,to=Math.min(q.end??LONG,q.m+STORM.ahead)
  if(this.on&&!q.blow&&this.head<to)this.head=Math.min(to,this.head+STORM.pace*dt)
  while(this.on&&(this.last+1)*k<=this.head){const i=++this.last,left=i%2?1:-1,m=i*k,p=spot(s,m,left*.12+.3*Math.sin(m*.37)),near=p.distanceTo(P.pos);this.list.push({m,left,p:p.setY(p.y+.055),yaw:way(m)-.11*Math.cos(m*.37)-left*.07,k:0,a:0});if(this.list.length>this.n)this.list.shift()
   if(this.q.t>.5){sfx.play('step_snow',{at:{pos:p},volume:clamp(.5-near*.03,.12,.5),rate:1.45});fx.burst(p.clone(),{count:3,color:'#f4fafc',speed:.9,up:1.1,fall:5,life:.35,size:.07})}}
  for(const o of this.list){const gone=q.blow||o.m<q.m-STORM.keep;o.k+=((gone?0:1)-o.k)*Math.min(1,dt*(gone?q.blow?5:1.6:14))}
  this.list=this.list.filter(o=>o.k>.03||o.m>q.m);if(q.blow&&!this.list.length){this.last=Math.floor((q.m+.5)/k);this.head=q.m+.5}
  let i=0;for(const o of this.list){this.M.compose(o.p,this.Q.setFromAxisAngle(UP,o.yaw+PI),this.K.set(-o.left*1.8*o.k,1,1.6*o.k));this.m.setMatrixAt(i++,this.M)}
  this.m.count=i;this.m.instanceMatrix.needsUpdate=true}
}
// ---- the way: m meters along it, off meters to its right ----
const S=STAGES.storm
const way=m=>{const i=Math.round(clamp(m,0,LONG)),a=TRAIL[Math.max(0,i-2)],b=TRAIL[Math.min(LONG,i+2)];return Math.atan2(b[0]-a[0],b[1]-a[1])}
const uv=(m,off=0)=>{m=clamp(m,0,LONG);const i=Math.min(LONG-1,Math.floor(m)),t=m-i,a=TRAIL[i],b=TRAIL[i+1],w=way(m);return [a[0]+(b[0]-a[0])*t-Math.cos(w)*off,a[1]+(b[1]-a[1])*t+Math.sin(w)*off]}
const spot=(s,m,off=0,y=0)=>{const [u,v]=uv(m,off);return s.at(S.x+u,S.z+v,y)}
// ---- ice ----
// A web of cracks that runs out from the middle: boards in the order in which they open.
// (hole: so far out from the middle nothing is drawn, there is only water)
const web=(R,n=8,hole=0)=>{
 const l=[],run=(x,z,a,d,w,deep)=>{while(d<R){const L=rnd(.16,.36),b=a+rnd(-.5,.5),x1=x+Math.sin(b)*L,z1=z+Math.cos(b)*L;if(Math.hypot(x,z)>=hole)l.push([d,x,z,x1,z1,w*(1-d/R)+.009]);if(deep&&Math.random()<.34)run(x1,z1,b+(Math.random()<.5?1:-1)*rnd(.5,1.1),d+L+R*.25,w*.6,deep-1);x=x1;z=z1;a=a*.7+b*.3;d+=L}}
 for(let i=0;i<n;i++)run(0,0,i/n*6.283+rnd(-.3,.3),0,.04,2);l.sort((a,b)=>a[0]-b[0])
 const p=[];for(const [,x,z,x1,z1,w] of l){const L=Math.hypot(x1-x,z1-z)||1,a=-(z1-z)/L*w/2,b=(x1-x)/L*w/2;p.push(x+a,0,z+b,x1+a*.8,0,z1+b*.8,x1-a*.8,0,z1-b*.8,x+a,0,z+b,x1-a*.8,0,z1-b*.8,x-a,0,z-b)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));return g}
const lit=()=>new THREE.MeshBasicMaterial({color:'#dcf0f9',side:THREE.DoubleSide})

export const storm=land=>{
 const {player:P,fight,effects:fx}=land,world=()=>land.world,K=()=>land.knees.kit,feel=()=>window.feel
 // ================= what the road looks like =================
 const place=c=>{
  const b=c.b;for(const [x,z] of [[4.2,-9.6],[7.4,-8.6]])c.at(x,z,.3).stoneLamp(c.after);c.at(8.8,-6.2,.5).spears(4);c.at(-3.6,4.4,-.7).grave(.7,'#8b9197',.12);c.at(-4.6,3.6,-.4).grave(.55,'#7c848b',-.1)
  // Hats on sticks: everybody who went in.
  for(let i=0;i<7;i++){const x=1.2+1.15*i+.3*Math.sin(i*2.1),z=-2.6-1.05*i+.5*Math.cos(i*3.3);c.at(x+2.6,z+2.2,i).post(0,0,1.05+.12*(i%3),.035,'#4b3d30',.06*Math.sin(i*4));c.b.add(new THREE.ConeGeometry(.34,.17,12,1,true),['#a9a08a','#8f8a7c','#b5ad98'][i%3],0,1.12+.12*(i%3),0,[.12*Math.sin(i),0,.1*Math.cos(i*2)],.3)}
  if(!c.after)c.person({name:'',look:folk(1),dx:-1.4,dz:2.4,yaw:PI*1.32,work:'Idle_Loop'})}

 // ================= the storm itself =================
 const blizzard=(s,cold=0)=>{
  if(s.snow)return s.snow;const W=world(),U=land.lens.last.uniforms,q=s.snow={t:0,thick:1,near:0,hush:0,blow:0,g:0,cold,bite:0,m:0,d:0,lamps:[],todo:[],end:null},far=land.peopleFar;q.track=new Track(s,q);land.peopleFar=15
  s.off(()=>{W.storm=null;W.close=W.pale=0;U.frost.value=0;land.peopleFar=far||40})
  s.tick(dt=>{
   q.t+=dt;q.blow=Math.max(0,q.blow-dt);q.g+=((q.blow>0?1:0)-q.g)*(1-Math.exp(-dt*3.2));W.white=W.pale=q.thick;W.close=2.2*q.g+q.near
   W.storm={wind:(.9+2.4*q.g)*(1-q.hush*.9),air:['#f2f7f9',3*(1-.5*q.hush),1.2+1.4*q.g,1.2+.6*q.g],loud:(.6+.4*q.g)*(1-.85*q.hush)};if(q.g>.2)fight.shake=Math.max(fight.shake,.05*q.g)
   if(!land.map.stage)return
   {const [d,m]=along(P.pos.x-S.x,P.pos.z-S.z,q.m-26,q.m+26);q.m=m;q.d=d}
   // Everybody on the way is put there a little before you come, one after the other.
   if(q.todo.length&&q.t>.2&&(q.wait_=(q.wait_||0)-dt)<=0){const i=q.todo.findIndex(o=>o.m<q.m+38);if(i>=0){q.todo.splice(i,1)[0].f();q.wait_=.05}}
   // The cold.
   const c=STORM.cold,warm=q.lamps.some(l=>l.on&&Math.hypot(l.p.x-P.pos.x,l.p.z-P.pos.z)<4.4),hot=fight.hostile.some(e=>e.aware&&Math.hypot(e.pos.x-P.pos.x,e.pos.z-P.pos.z)<11)
   q.cold=clamp(q.cold+dt*(warm?c.lamp:s.locked?0:hot?c.fight:q.d>STORM.lost?c.lost:P.speed>.6?c.way:c.still));U.frost.value+=(smooth((q.cold-.18)/.82)-U.frost.value)*Math.min(1,dt*2.4)
   if(q.cold<1)q.bite=Math.min(q.bite,.6);else if(!s.locked&&(q.bite-=dt)<=0){q.bite=STORM.bite[1];fight.hurt({pos:P.pos.clone().add(new V(Math.sin(P.yaw),0,Math.cos(P.yaw))),rank:{}},STORM.bite[0])}
   q.track.update(dt)})
  return q}
 // The wind takes everything for a few seconds. Whoever goes on walking now goes the wrong way.
 const gust=(s,t=STORM.gust)=>{const q=s.snow;q.blow=t;sfx.play('boss_wave',{at:P,volume:.4,rate:.55});sfx.play('swish',{at:P,volume:.5,rate:.5,delay:.2})}
 // Her voice, from a place in the snow.
 const call=(s,p,id)=>{const r=new V();return s.say(id,{from:()=>{const d=new V().subVectors(p,P.pos),L=Math.max(1,d.length());r.set(1,0,0).applyQuaternion(land.camera.quaternion);return [d.dot(r)/L*.95,clamp(1.1-L/30,.2,.95)]}}).catch(()=>{})}
 // Whoever stands there stands there for good. One picture of him is worked out, then none any more.
 const statue=(s,m,off,yaw,pose,look,o={})=>{const h={q:null,m,off,look,...o};s.snow.todo.push({m,f:()=>{if(h.never)return;const p=spot(s,m,off),q=h.q=s.person({x:p.x,z:p.z,yaw,look,work:'Idle_Loop'});q.unseen_=true;q.draw?.(false);puppet(q,yaw);const k=K();if(typeof pose==='function')pose(q,k);else k.act(q,[{t:.01,hard:true,held:1,...pose}]);let t=0;const off_=s.tick(dt=>{if(q.shown&&(t+=dt)>.35){q.update=()=>{};off_()}})}});return h}
 // He was not dead enough.
 const wake=(s,h,kind,wait=.6)=>{
  if(!h?.q||h.q.gone_)return null;const q=h.q,at=q.pos.clone(),c=at.clone().setY(at.y+1),e=s.foe(kind,at.x,at.z,{look:{...h.look,unarmed:false,bare:h.look.bare,weapon:kind==='Spearman'?'spear':'katana'},yaw:q.yaw,group:'the frozen',danger:0,greet:''})
  e.rank={...e.rank,jerks:true,ice:true,skilled:false,armored:false,calls:false,captain:false,name:''};s.gone(q);e.draw(true);const was=e.onDeath;e.onDeath=()=>{was?.();shatter(e.pos,70)}
  shatter(at,54);sfx.play('crack',{at:{pos:at},volume:.85,rate:rnd(.9,1.2)});fight.alert(e);e.keen_=e.awareSeen_=e.engaged_=true;e.wait=wait+rnd(0,.5);return e}
 const shatter=(p,n)=>{const c=new V(p.x,p.y+1,p.z);fx.burst(c,{count:n,color:'#d5e6ee',speed:4.2,up:1.4,fall:7,life:.8,size:.12});fx.burst(c,{count:n/3|0,color:'#7f98a6',speed:3,up:.8,fall:8,life:.7,size:.16})}
 // A stone lamp with snow on it. Its light is the only thing you see from far away.
 const lamp=(s,m,off,on)=>{
  const p=spot(s,m,off),yaw=way(m),b=s.build(p.x,p.z,yaw,b=>{b.stoneLamp(false);b.add(new THREE.ConeGeometry(.47,.2,4).rotateY(PI/4),'#e8f0f4',0,1.9,0,[0,0,0],.2);b.add(new THREE.SphereGeometry(.7,10,5,0,6.283,0,PI/2).scale(1,.28,.8),'#dfe9ee',.1,-.06,.2,[0,0,0],.25)}),l={p:new V(p.x,p.y+1.38,p.z),m,on:false,b}
  l.light=()=>{if(l.on)return;l.on=true;const c=s.add(new THREE.Mesh(new THREE.BoxGeometry(.31,.27,.31),new THREE.MeshBasicMaterial({color:'#ffc873',fog:false})));c.position.copy(l.p);c.rotation.y=yaw;s.lamp(l.p.clone().setY(l.p.y+.2),'#ffae58',2.6);let t=0;s.tick(dt=>{if((t-=dt)<0){t=.12;fx.burst(l.p.clone().setY(l.p.y+.2),{count:1,color:'#ffb45e',speed:.3,up:1.2,fall:-.6,life:.7,size:.05})}})}
  if(on)l.light();s.snow.lamps.push(l);return l}
 // Resolves when you have lit it. For a breath you see what stands around you.
 const kindle=async(s,l,clear=.5)=>{
  await s.used({x:l.p.x,z:l.p.z,r:2.3,label:'Light the lamp',when:()=>!fight.near(P.pos,8)});const q=s.snow;s.hold(true);P.yaw=P.goal=Math.atan2(l.p.x-P.pos.x,l.p.z-P.pos.z);P.draw(false);P.play(light)
  await s.wait(.5);sfx.play('knife',{at:P,volume:.3,rate:1.7});await s.wait(.35);sfx.play('knife',{at:P,volume:.34,rate:1.9});fx.burst(l.p,{count:12,color:'#ffd79a',speed:1.6,up:.6,life:.25,size:.05});await s.wait(.22);l.light();sfx.play('stones_light',{at:P,volume:.34,rate:1.1});q.hush=.7;q.thick=clear;await s.wait(.7);s.hold(false)}
 // You begin at a lamp that burns (after a fall, or when you come back).
 const begin=async(s,m,lampAt)=>{const [u,v]=uv(m);await s.enter(u,v,way(m),'storm');const q=blizzard(s);q.m=Math.round(m);if(!q.lamps.some(l=>Math.abs(l.m-lampAt)<2))lamp(s,lampAt,1.7,true);if(!q.started){q.track.from(m-.6);q.started=true;feel().cam.pitch=22}q.thick=1;q.near=0;q.hush=0;s.tell('Follow the small footprints','');return q}

 // ================= 1 · into the white =================
 const walk=async s=>{
  await s.enter(X+6.4,Z-9.6,PI*1.2);music.set('silent');s.tell('Follow the road','');const W=world(),q=blizzard(s);q.thick=0;q.hush=1
  // It comes from the front. Where you stand when there is nothing left does not matter any more.
  let k=0;await s.until(dt=>{k+=dt/7.5*(P.speed>.5?1:.55);q.thick=smooth(k);q.hush=1-smooth(k*1.3);return k>=1&&W.wt>.965})
  const veil=document.createElement('div');Object.assign(veil.style,{position:'fixed',inset:0,background:'#97a5ae',opacity:0,transition:'opacity .45s',zIndex:3,pointerEvents:'none'});document.body.append(veil);s.off(()=>veil.remove())
  sfx.play('boss_wave',{at:P,volume:.45,rate:.5});await s.wait(.05);veil.style.opacity=1;await s.wait(.6)
  const [u,v]=uv(5);await s.stage('storm',u,v,way(5));q.m=5;q.t=0;q.track.from(4.4);q.started=true;feel().cam.pitch=22;await s.wait(.4);veil.style.opacity=0;s.tell('Follow the small footprints','')
  // Three who heard her.
  statue(s,33,-10.6,way(33)+PI/2,POSES.reach,frozen(0,{weapon:'none',unarmed:true}));statue(s,35,-11.8,way(35)+PI/2-.3,POSES.beg,folk(3));statue(s,31.4,-12.4,way(33)+PI/2+.4,POSES.hug,folk(1))
  // The first one you meet sits right beside the way.
  statue(s,21,-1.9,way(21)+1.1,POSES.sit,folk(0));{const p=spot(s,19.4,-3.4);s.build(p.x,p.z,way(19)+.5,b=>{b.cart();b.add(new THREE.SphereGeometry(1,10,5,0,6.283,0,PI/2).scale(1,.4,1.3),'#e3ecf0',0,.55,0,[0,0,0],.25)})}
  const l=lamp(s,66,1.7),man=statue(s,66.3,3.05,way(66)+PI*.62,(q,k)=>k.act(q,[{t:.01,hard:true,held:1,...POSES.sit,sh:.8,br:1.4}]),folk(4,{hair:'#3b444a',robe:'#5a6a74'}))
  s.wait(1.5).then(()=>s.until(()=>q.m>27)).then(async()=>{gust(s);await s.wait(.7);await call(s,spot(s,34,-10),'storm_1');await s.wait(1.6);if(q.m<50)await call(s,spot(s,34,-10),'storm_1')}).catch(()=>{})
  let told=false;s.tick(()=>{if(q.cold>.55&&!told){told=true;s.tell('Find a lamp','You are freezing. Follow the small footprints.')}})
  await s.until(()=>s.near(l.p.x,l.p.z,5.4));s.tell('Light the lamp','');await kindle(s,l,.62);s.tell('','')
  if(man.q){const m=man.q;m.update=function(dt,p,t,w){this.yaw=this.goal=this.headYaw=this.turn_;this.tick(dt);this.animate(dt,w,t)};K().act(m,[{t:.8,bow:.1,look:.3,held:1}]);await s.wait(.6);await s.say('storm_6');K().act(m,[{t:1.6,bow:.95,look:0,sh:0,br:0,lean:.62}]);await s.wait(1.4)}else await s.wait(1.5)}

 // ================= 2 · the column =================
 const line=async s=>{
  const q=await begin(s,67.5,66),men=[]
  // They walked one behind the other. Every head is turned to the same side.
  for(let i=0;i<9;i++){const m=88+i*2.5;men.push(statue(s,m,-1.15+.16*Math.sin(i*2.3),way(m),i%2?POSES.walk:POSES.walk2,frozen(i)))}
  // A window with light behind it, where no house is, and those who knelt down before it.
  const at=spot(s,105,15.2),face=way(105)+PI/2,win=new THREE.Group(),pane=new THREE.MeshBasicMaterial({color:'#ffb45c',fog:false,transparent:true});for(const x of [-1,1])for(const j of [-1.5,-.5,.5,1.5])for(const y of [0,1,2]){const m=new THREE.Mesh(new THREE.PlaneGeometry(.23,.27),pane);m.position.set(x*.62+j*.27,1.05+y*.32,0);win.add(m)}
  win.position.copy(at);win.rotation.y=face;s.add(win);let glow=1,out=false;const lit_=s.lamp(at.clone().setY(at.y+1.4),'#ffa348',1.6)
  s.tick(dt=>{if(!out&&Math.hypot(P.pos.x-at.x,P.pos.z-at.z)<7.2){out=true;gust(s,3.4);sfx.play('vanish',{at:{pos:at},volume:.35,rate:.7})}glow+=((out?0:.82+.18*Math.sin(q.t*3.1)*Math.sin(q.t*7.3))-glow)*Math.min(1,dt*(out?9:4));pane.opacity=glow;win.visible=glow>.02;lit_.k=1.6*glow})
  for(const [m,o,t,p] of [[103,11.4,0,'kneel'],[104.6,12.6,.2,'beg'],[106.4,11.9,-.2,'kneel'],[107.8,10.6,-.4,'reach']])statue(s,m,o,face+PI+t,POSES[p],folk(m|0))
  s.until(()=>q.m>92).then(async()=>{gust(s,3.6);await s.wait(.8);await call(s,at,'storm_2')}).catch(()=>{})
  // "He is asleep": bare feet, larger ones, turn off the way here.
  const w=way(156)+PI/2;let wrong=null;s.until(()=>q.m>141).then(()=>{const n=24,m=wrong=s.add(new THREE.InstancedMesh(FOOT(),new THREE.MeshBasicMaterial({color:'#12212b'}),n)),M=new THREE.Matrix4(),Q=new THREE.Quaternion();for(let i=0;i<n;i++){const e=i%2?1:-1,p=spot(s,156+e*.1,-.7-i*.46,.055);m.setMatrixAt(i,M.compose(p,Q.setFromAxisAngle(UP,w+PI),new V(-e*1.75,1,1.75)))}m.frustumCulled=false}).catch(()=>{})
  statue(s,154.6,-12.2,w+1.1,POSES.kneel,folk(2));statue(s,157.2,-12.6,w-.9,POSES.kneel,folk(5));statue(s,156,-13.6,w+PI,POSES.sit,folk(6))
  s.until(()=>q.m>149).then(async()=>{gust(s,4.4);await s.wait(.7);await call(s,spot(s,157,-11),'storm_3')}).catch(()=>{})
  // The lamp they all came to for its warmth.
  const l=lamp(s,205,1.6),ring=[];for(let i=0;i<13;i++){const a=i/13*6.283+.25*Math.sin(i*5),r=2.9+1.5*(i%3)+.4*Math.sin(i*3.1),x=Math.sin(a)*r,z=Math.cos(a)*r,c=way(205),m=205+z,off=1.6+x;if(Math.abs(off)<1&&z<0)continue;ring.push(statue(s,m,off,Math.atan2(-(-Math.cos(c)*x+Math.sin(c)*z),-(Math.sin(c)*x+Math.cos(c)*z)),[POSES.beg,POSES.reach,POSES.hug,POSES.kneel][i%4],frozen(i,i%4===0||i%4===3?{weapon:'none',unarmed:true}:{})))}
  // Three of the column were not dead. They let you go by first.
  await s.until(()=>q.m>112);{const l=[men[8],men[6],men[4]].map((h,i)=>wake(s,h,['Recruit','Spearman','Duelist'][i],.8+.7*i)).filter(Boolean);if(l.length){s.tell('Kill the frozen men','They are behind you.');q.near=-2.5;await s.done(l);q.near=0;s.tell('Follow the small footprints','')}}
  let told=false;s.tick(()=>{if(q.cold>.62&&!told){told=true;s.tell('Find a lamp','You are freezing. Follow the small footprints.')}})
  await s.until(()=>s.near(l.p.x,l.p.z,5.4));s.tell('Light the lamp','');await kindle(s,l,.36);s.tell('','');await s.wait(2.6)
  // They want the fire.
  sfx.play('crack',{at:P,volume:.5,rate:.8});await s.wait(.7);q.thick=.8;q.hush=.3;const up=ring.filter(h=>h.q&&h.q.pos.distanceTo(P.pos)>1.6).sort((a,b)=>a.q.pos.distanceTo(P.pos)-b.q.pos.distanceTo(P.pos)),kinds=['Recruit','Duelist','Spearman','Recruit','Duelist','Recruit'];let i=0
  s.tell('Kill the frozen men','They want the fire.');const a=[0,1,2].map(()=>wake(s,up[i],kinds[i++],.7)).filter(Boolean);await s.until(()=>s.alive(a).length<2);const b=[0,1,2].map(()=>wake(s,up[i],kinds[i++],.8)).filter(Boolean);await s.done([...a,...b]);await s.wait(1.1);q.thick=1;q.hush=0}

 // ================= 3 · the lake =================
 const sheet=s=>{
  const mid=[(LAKE.a[0]+LAKE.b[0])/2,(LAKE.a[1]+LAKE.b[1])/2],L=Math.hypot(LAKE.b[0]-LAKE.a[0],LAKE.b[1]-LAKE.a[1]),yaw=Math.atan2(LAKE.b[0]-LAKE.a[0],LAKE.b[1]-LAKE.a[1]),x=S.x+mid[0],z=S.z+mid[1],R=LAKE.r-.5
  for(const [hx,hz] of [[R,L/2],[R*.92,L/2+R*.36],[R*.72,L/2+R*.68],[R*.4,L/2+R*.9]])world().deck({x,z,hx,hz,a:yaw,y:LAKE.y+.02,owner:'white lake'});s.off(()=>world().release('white lake'))
  const g=new THREE.PlaneGeometry(2*R+3,L+2*R+3).rotateX(-PI/2),black=s.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:'#04080c'})));black.position.set(x,LAKE.y-.62,z);black.rotation.y=yaw
  const u={a:{value:new THREE.Vector2(S.x+LAKE.a[0],S.z+LAKE.a[1])},b:{value:new THREE.Vector2(S.x+LAKE.b[0],S.z+LAKE.b[1])},veil:{value:.9}}
  // Only the strokes of its letters are there: between them you look down.
  const ice=s.add(new THREE.Mesh(g.clone(),glyphs(new THREE.MeshBasicMaterial({color:'#ffffff'}),{cell:[.1,.165],uniforms:u,gap:.05,line:0,vertex:'{vec4 w_=modelMatrix*vec4(position,1.);vSheet=vec2(w_.x,-w_.z);}',fragmentHead:'uniform vec2 a,b;float n_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}',
   fragment:`{vec2 p_=vWorld.xz,d_=b-a;float q_=length(p_-a-d_*clamp(dot(p_-a,d_)/dot(d_,d_),0.,1.)),e_=q_-${(LAKE.r-.35).toFixed(2)}+.5*(n_(p_*1.3)-.5);if(e_>0.)discard;
    float s_=smoothstep(.56,.72,n_(p_*.34)*.7+n_(p_*1.1)*.3),r_=smoothstep(-2.6,-.1,e_);if(hash(id+31.)>.34+.66*max(s_,r_))discard;outgoingLight=mix(vec3(.16,.27,.34),vec3(.74,.84,.89),max(s_*.8,r_))*(.6+.6*n_(p_*2.7));}`})));ice.position.set(x,LAKE.y+.035,z);ice.rotation.y=yaw;ice.renderOrder=1
  // ---- under it ----
  const list=[],bottom=LAKE.y-.6;for(let i=0;i<7;i++){const m=236+i*8.6,off=[1.4,-1.8,.4,2.6,-.6,-2.8,1][i],p=spot(s,m,off),q=s.person({x:p.x,z:p.z,yaw:way(m)+rnd(-1,1),look:dead(i),work:'Idle_Loop'});// (thin_: he is under the ice, you do not bump into him. Before, he pushed you back over the whole lake, 2026-12-25.)
   q.unseen_=q.always=q.thin_=true;puppet(q);const k=K();k.tips(q);q.settle=function(){for(const c of this.cloths)c.floor=bottom};q.pos.y=LAKE.y-.44
   const o={q,a:rnd(0,6.28),w:rnd(-.16,.16),r:.5+i*.62,v:rnd(.7,1.15),up:0,low:{tip:-1.5,down:k.flatOut(q),go:-.02,lean:-.06,bow:.05,fl:[.16,.1,.82],fr:[-.16,.08,.8],wl:1,wr:1,hl:[.26,.16,-.62],hr:[-.3,.14,-.58]}};k.act(q,[{t:.01,hard:true,held:1,...o.low}]);list.push(o)}
  s.tick(dt=>{for(const o of list){const {q}=o;q.pos.y+=((LAKE.y-(o.up?.38:.46))-q.pos.y)*Math.min(1,dt*4);if(o.up)continue;if(o.flee>0)o.flee-=dt;o.a+=o.w*dt;const on=lake(P.pos.x-S.x,P.pos.z-S.z)<LAKE.r+1,r=o.r+(o.flee>0?5:0),x=(on?P.pos.x:q.pos.x+Math.sin(o.a))+Math.sin(o.a)*r*(on?1:0),z=(on?P.pos.z:q.pos.z+Math.cos(o.a))+Math.cos(o.a)*r*(on?1:0),a=x-q.pos.x,b=z-q.pos.z,L=Math.hypot(a,b)||1,v=Math.min(o.v,L*.9)*dt,nx=q.pos.x+a/L*v,nz=q.pos.z+b/L*v
    if(lake(nx-S.x,nz-S.z)<LAKE.r-3.4){q.pos.x=nx;q.pos.z=nz}if(L>.4){let d=Math.atan2(a,b)+PI-q.turn_;d=Math.atan2(Math.sin(d),Math.cos(d));q.turn_+=d*Math.min(1,dt*1.1)}}})
  return list}
 const crack=(s,p,R=1.6,T=.35,n=8,hole=0)=>{const g=web(R,n,hole),m=s.add(new THREE.Mesh(g,lit())),all=g.attributes.position.count;m.position.set(p.x,LAKE.y+.06,p.z);m.frustumCulled=false;m.renderOrder=2;let t=0;const off=s.tick(dt=>{t+=dt;g.setDrawRange(0,Math.floor(all/6*Math.min(1,t/T))*6);if(t>T)off()});(s.cracks_||=[]).push(m);if(s.cracks_.length>12)s.cracks_.shift().removeFromParent();return m}
 const lens=()=>feel().cam.yaw*180/PI
 const ice=async s=>{
  const q=await begin(s,207,205),under=sheet(s),shore=lamp(s,303,-1.7);let told=false,stress=0,mark=0,held=false
  const on=()=>lake(P.pos.x-S.x,P.pos.z-S.z)<LAKE.r-1.4
  // It holds a man who goes slowly.
  s.tick(dt=>{
   if(!told&&lake(P.pos.x-S.x,P.pos.z-S.z)<LAKE.r+3.4){told=true;q.hush=.75;s.tell(...ICY)}
   if(!on()||held){if(!held)stress=Math.max(0,stress-dt);mark=Math.min(mark,stress);return}
   const v=P.speed;stress=Math.max(0,stress+dt*(v>STORM.run?.34+.16*(v-STORM.run):v>.3?-.1:-.22));const step=[.22,.48,.74][Math.round(mark*10)]??9
   if(stress>=step){mark+=.1;crack(s,P.pos,.8+mark*5,.25,6+mark*20|0);sfx.play('crack',{at:P,volume:.5+mark*1.4,rate:.8-mark});fight.shake=Math.max(fight.shake,.1+mark*.4)}
   if(stress<.1)mark=0;if(stress>=1){stress=0;mark=0;held=true;plunge(s).then(()=>{held=false}).catch(()=>{})}})
  // One of them has your foot.
  const grab=async T=>{
   held=true;s.hold(true);P.stop?.(.1);P.draw(false);await s.wait(.24);const o=under.filter(o=>!o.up).sort((a,b)=>a.q.pos.distanceTo(P.pos)-b.q.pos.distanceTo(P.pos))[0],b=o.q,y=P.yaw,k=K(),l=[-.12,-.42];o.up=1;b.turn_=y
   const tx=P.pos.x-(l[0]*Math.cos(y)+l[1]*Math.sin(y))+Math.sin(y)*.12,tz=P.pos.z-(-l[0]*Math.sin(y)+l[1]*Math.cos(y))+Math.cos(y)*.12;let t=0;const x0=b.pos.x,z0=b.pos.z;s.shot({pitch:17,yaw:lens(),distance:5.4,at:P.pos.clone(),ahead:0,fog:[6,16],ease:.35,play:true})
   await s.until(dt=>{t+=dt/.4;const e=smooth(t);b.pos.x=x0+(tx-x0)*e;b.pos.z=z0+(tz-z0)*e;return t>=1});crack(s,P.pos,1.5,.16,9);sfx.play('crack',{at:P,volume:1,rate:.7});sfx.play('wade',{at:P,volume:.6,rate:.8});fight.shake=.35;fx.burst(P.pos.clone().setY(LAKE.y+.1),{count:40,color:'#dcecf3',speed:3.4,up:2,fall:8,life:.6,size:.1})
   k.act(b,[{t:.14,hr:[-.12,.8,-.42],hl:[.2,.46,-.5],wl:1,wr:1}]);k.act(P,[{t:.18,held:.8,lean:.55,bow:.5,fl:[.16,.09,.24],fr:[-.16,.09,-.2]}]);await s.wait(.16)
   s.tell('Cut the hand off','Press when the ring closes.');const r=await s.ring({key:'attack',at:()=>new V(P.pos.x,LAKE.y+.5,P.pos.z),seconds:T,good:.28,after:.12});s.tell(...ICY);land.knees.cast.get(P)?.off()
   if(r==='hit'){P.draw(true);P.play(chop);await s.wait(.32);sfx.play('cut',{at:P,volume:.8});fx.burst(P.pos.clone().setY(LAKE.y+.3),{count:26,color:'#8fb2c2',speed:3.4,up:1.2,fall:7,life:.5,size:.09});stress=Math.min(.7,stress+.1)}
   else{s.hurt(b.pos,.8);stress=Math.min(.9,stress+.3);await s.wait(.3)}
   k.act(b,[{t:.35,...o.low}]);await s.wait(.35);o.up=0;o.flee=3;P.draw(false);s.shot(null);s.hold(false);held=false}
  // Through it, up to the arms in black water.
  const plunge=async()=>{
   s.hold(true);P.stop?.(.05);P.draw(false);await s.wait(.1);const y=LAKE.y,p=P.pos.clone(),k=K(),yaw=P.yaw;for(const m of s.cracks_||[])if(Math.hypot(m.position.x-p.x,m.position.z-p.z)<2.6)m.visible=false;crack(s,p,2.9,.2,11,.86);sfx.play('beam_collapse',{at:P,volume:.5,rate:1.3});sfx.play('crack',{at:P,volume:1,rate:.55});fight.shake=.5
   const hole=s.add(new THREE.Mesh(new THREE.CircleGeometry(.95,11),new THREE.MeshBasicMaterial({color:'#020507'})));{const a=hole.geometry.attributes.position;for(let i=1;i<a.count;i++){const f=rnd(.78,1.2);a.setXYZ(i,a.getX(i)*f,a.getY(i)*f,0)}}hole.rotation.x=-PI/2;hole.position.set(p.x,y+.05,p.z);hole.renderOrder=2
   P.settle=()=>{for(const c of P.cloths)c.floor=y-1.5};const undo=s.off(()=>{delete P.settle});s.shot({pitch:20,yaw:lens(),distance:5.6,at:new V(p.x,y-.35,p.z),ahead:0,fog:[6,17],ease:.3,play:true});k.act(P,[{t:.16,held:1,hl:[.5,1.55,.1],hr:[-.5,1.55,.1],wl:1,wr:1},{t:.5,hl:[.42,1.16,.46],hr:[-.42,1.16,.46],lean:.3,sh:1,br:3}])
   let t=0,low=1.02;await s.until(dt=>{t+=dt/.3;P.pos.y=y-low*smooth(t);return t>=1});sfx.play('wade',{at:P,volume:1,rate:.7});fx.burst(p.clone().setY(y+.1),{count:70,color:'#b9d3de',speed:4.2,up:2.6,fall:8,life:.8,size:.12});s.snow.cold=Math.min(1,s.snow.cold+.35)
   const bob=s.tick(()=>{P.pos.y=y-low+.03*Math.sin(s.t*6)});s.tell('Climb out','Press when the ring closes.');await s.wait(.5)
   for(let n=0;n<2;){const r=await s.ring({key:'interact',at:()=>new V(p.x,y+.75,p.z),seconds:1.25-.15*n,good:.3,after:.12});if(r==='hit'){n++;low-=.3;sfx.play('wade',{at:P,volume:.6});k.act(P,[{t:.12,lean:.55,hl:[.34,1.06,.5],hr:[-.34,1.06,.5]},{t:.4,lean:.36}])}else{sfx.play('wade',{at:P,volume:.8,rate:.6});s.hurt(p.clone().add(new V(0,0,1)),.8)}await s.wait(.3)}
   bob();s.tell(...ICY);t=0;const f=new V(Math.sin(yaw),0,Math.cos(yaw));k.act(P,[{t:.5,...kneeling,down:.96,lean:.8,hl:[.26,.12,.6],hr:[-.26,.12,.6],bow:.5}]);await s.until(dt=>{t+=dt/.7;const e=smooth(t);P.pos.set(p.x+f.x*1.35*e,y-low*(1-e),p.z+f.z*1.35*e);return t>=1});undo();sfx.play('step_snow',{at:P,volume:.6})
   await s.wait(.7);k.act(P,[{t:.5,held:0,lean:.2}],[],()=>land.knees.cast.get(P)?.off());await s.wait(.5);P.sure=null;s.shot(null);s.hold(false)}
  for(const [m,T] of STORM.hands){await s.until(()=>q.m>=m&&!held&&on()&&!s.locked);await grab(T)}
  await s.until(()=>q.m>292);q.hush=0;s.tell('Follow the small footprints','');await s.until(()=>s.near(shore.p.x,shore.p.z,5.4));s.tell('Light the lamp','');await kindle(s,shore,.6);await s.wait(1.6);q.thick=1;q.hush=0}

 // ================= 4 · she =================
 const her=async s=>{
  const q=await begin(s,305,303);q.end=399.4
  statue(s,322.6,11,way(322)-PI/2,POSES.sit,folk(0));statue(s,324.4,11.6,way(324)-PI/2-.4,POSES.kneel,folk(7))
  s.until(()=>q.m>315).then(async()=>{gust(s,4);await s.wait(.8);await call(s,spot(s,323,11),'storm_4')}).catch(()=>{})
  // The only color in all this white.
  const AT=[348,3.1],p=spot(s,...AT),face=way(348)-PI/2+.35,men=[];for(const [dm,off,k,pose] of [[-2.3,3.7,1.9,'reach'],[-1.5,5.6,.8,'beg'],[1.1,6.1,-.4,'reach'],[2.6,4.2,-1.6,'beg'],[2.1,1.9,-2.5,'hug']]){const h=spot(s,AT[0]+dm,off);men.push(statue(s,AT[0]+dm,off,Math.atan2(p.x-h.x,p.z-h.z),POSES[pose],frozen(men.length,pose==='beg'?{weapon:'none',unarmed:true}:{})))}
  let she=null;q.todo.push({m:348,f:()=>{she=s.person({x:p.x,z:p.z,yaw:face,look:{...dress('woman',1,{robe:'#8d4a45'}),also:blank},work:'Idle_Loop'});she.unseen_=true;puppet(she,face)}})
  const went=()=>{if(!she||she.gone_)return;const c=she.pos.clone().setY(she.pos.y+1);fx.burst(c,{count:150,color:'#e9f2f6',speed:3.4,up:.8,fall:2.4,life:1.3,size:.12});fx.burst(c,{count:40,color:'#8d4a45',speed:1.6,up:.4,fall:2,life:1.1,size:.12});sfx.play('vanish',{at:{pos:p},volume:.6,rate:.8});s.gone(she)}
  await s.until(()=>q.m>331);q.hush=1;s.until(()=>q.m>337).then(()=>call(s,p,'storm_1')).catch(()=>{})
  const passed=s.until(()=>q.m>353.5&&'passed'),touched=s.used({x:p.x,z:p.z,r:1.7,label:'Touch her',when:()=>she&&!she.gone_&&q.m<353.5}).then(()=>'touched');const how=await Promise.race([passed,touched])
  if(how==='touched'){
   s.hold(true);P.draw(false);P.yaw=P.goal=Math.atan2(p.x-P.pos.x,p.z-P.pos.z);const k=K(),mid=P.pos.clone().lerp(p,.6);k.act(P,[{t:.9,held:1,hr:[-.12,1.3,.6],wr:1,lean:.14}]);const round=men.filter(h=>h.q).map(h=>h.q.pos);s.shot({pitch:5,yaw:freeSide(mid,P.yaw+PI,5.2,round,.75)*180/PI,distance:5.2,at:mid.setY(mid.y+.35),ahead:0,fog:[7,15],ease:.6});await s.wait(1.5)
   // She turns round.
   let t=0;const a=face,b=Math.atan2(P.pos.x-p.x,P.pos.z-p.z),d=Math.atan2(Math.sin(b-a),Math.cos(b-a));const turn=s.until(dt=>{t+=dt/1.7;she.turn_=a+d*smooth(t);return t>=1});sfx.play('crack',{at:{pos:p},volume:.35,rate:.5});await turn;s.shot({pitch:2,yaw:freeSide(p,b,2.3,[...round,P.pos],.5)*180/PI,distance:2.3,at:p.clone().setY(p.y+.62),ahead:0,fog:[7,15],cut:true});await s.wait(.5);await s.say('storm_5');await s.wait(.35);went();q.cold=Math.max(q.cold,.7);q.hush=0
   land.knees.cast.get(P)?.off();await s.wait(.5);s.shot(null);s.hold(false);q.near=-1.5;const l=men.map((h,i)=>wake(s,h,['Duelist','Recruit','Spearman','Recruit','Duelist'][i],.5+.3*i)).filter(Boolean);s.tell('Kill the frozen men','They touched her too.');await s.done(l);q.near=0;s.tell('Follow the small footprints','');await s.wait(.8)}
  else{call(s,p,'storm_5');await s.wait(1.2);s.until(()=>q.m>357).then(went).catch(()=>{});q.hush=0}
  // ---- the end of it ----
  await s.until(()=>q.m>368);let boy=null;q.todo.push({m:0,f:()=>{const g=spot(s,401,0);boy=s.person({x:g.x,z:g.z,yaw:way(400),look:son(),work:'Idle_Loop'});boy.unseen_=boy.always=true;puppet(boy,way(400));boy.fx.gone.value=.05}})
  s.tick(()=>{const k=smooth((q.m-370)/22);q.thick=1-k*.97;q.hush=k;q.cold=Math.max(0,q.cold-.0016*k*4);land.peopleFar=15+20*k})
  await s.until(()=>q.m>380);s.tell('','');await s.until(()=>boy&&Math.hypot(boy.pos.x-P.pos.x,boy.pos.z-P.pos.z)<4.6)
  // As always when you come near.
  let g=.05;await s.until(dt=>{g+=dt/1.5;boy.fx.gone.value=g;return g>=1.05});s.gone(boy);await s.wait(1.9);await s.fade(1);s.after();s.ashore(X-7.6,Z+4.4,-PI/2);await s.wait(.3);land.hud.fade(0)}

 return {id:'storm',sin:'Lust',name:'The White Road',title:'The white storm',at:[X,Z],r:13,reach:16,leash:50,back:[X+6.4,Z-9.6],clear:[[X,Z,9]],text:'Go to the white road',why:'Whoever walks it at night does not come down again.',first:'Cross the white road first.',place,
  note:'It called in her voice. I followed the small feet and not the voice. Everybody who did otherwise is still standing there.',parts:[walk,line,ice,her]}
}
