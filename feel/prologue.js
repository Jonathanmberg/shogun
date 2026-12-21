// The opening. An order, a refusal, one sword too many, and a grave that did not hold.
import * as THREE from 'three'
import {glyphs} from './ascii.js'
import {dress} from './people.js'
import {Builder} from './structures.js'
import {Fighter,move,smooth} from './fighter.js'
import {state,save,note,changed} from './state.js'
import {Enemy,blows,ranks,kind,bow} from './enemy.js'
import {look} from './player.js'
import {sins,rankOf} from './sins.js'
import {openingScreens} from './gold.js'
const V=THREE.Vector3,PI=Math.PI
const coat=(o={})=>({robe:'#5d5347',body:'#332e29',accent:'#4a3d31',hat:'#6d6148',rim:'#8d8676',steel:'#d7dde0',trail:'#ff8c70',lite:true,...o})
const hold=(clip,t,o)=>move([[900,clip,t,t]],{grip:0,stay:true,fade:.3,...o})
const breathe=(clip,fade=.3)=>move([[900,clip,0,900]],{loop:true,grip:0,stay:true,fade})
const {cutA,cutB,thrust}=blows
// A bare hilltop. The whole valley lies to the south.
export const GRAVE=[442,295]
export function prologue(land){
 const {hud,fight,player:P,effects:fx,world,scene,film}=land,site=land.map.site('Hinata'),masa=sins.find(s=>s.sin==='Pride'),[GX,GZ]=GRAVE
 const wait=s=>new Promise(r=>land.timers.push({t:s,r})),until=f=>new Promise(r=>land.timers.push({f,r}))
 const turn=(from,to)=>Math.atan2(to.x-from.x,to.z-from.z),flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
 // While staged, the keys do nothing and nobody attacks.
 const staged=on=>{land.staged=land.busy=P.locked=on;document.body.classList.toggle('scene',on)}
 land.prologue=c=>{
  c.at(-2,-9).well();c.reserve(-2,-9,3);c.reserve(0,0,6);c.at(6,6).stoneLamp();c.at(-7,-5).stoneLamp();c.at(-6,6).stoneLamp()
  ;[.6,1.8,2.9,4,5.1].forEach((a,i)=>c.house(a,15,i?5:5.5,4.5));const shed=c.spot(3.4,2.8,3.45,10);if(shed)c.b.shed(3.2,2.6,2.1);c.at(7,-6,.4).cart()
  // They are on their knees before he gets there.
  c.folk=[['woman',2],['man',3],['woman',0],['old',0],['man',1],['child',1],['man',4]].map(([k,i],n)=>{const p=c.person({name:'a villager',look:dress(k,i),x:c.X-5.4+n*1.8,z:c.Z+3.4+(n%2)*.5,yaw:PI,brave:true,work:'Fixing_Kneeling'});p.bound=true;return p})
  land.scene_=c
 }
 land.add('The Grave',GX,GZ,7,c=>{
  for(const [x,z,h,t] of [[-3.1,.4,.7,.05],[3.2,-.5,.55,-.09],[-5.2,-1.4,.5,.1],[5.4,.6,.8,.02],[1.9,-3.4,.6,.06],[-1.8,-3.1,.75,-.05]])c.at(x,z).grave(h,'#6a675f',t)
  // His has a stake, not a stone.
  c.at(0,-1.25).box(0,0,0,.16,1.5,.05,'#8a7554',[.05,0,.08])
  c.at(0,0);c.b.add(new THREE.CircleGeometry(.72,18).rotateX(-PI/2).scale(1,1,1.5),'#060504',0,.07,0)
  for(let i=0;i<46;i++){const a=i*2.4+Math.sin(i*5)*.3,r=1+.5*Math.abs(Math.sin(i*7.3));c.b.add(new THREE.DodecahedronGeometry(.04+.09*Math.abs(Math.sin(i*3.1))).scale(1.3,.55,1),'#5d4c3a',Math.sin(a)*r*.85,.03,Math.cos(a)*r*1.3,[0,i,0])}
  land.graveyard=c
 })
 const soldier=(m,o={})=>{const at=m.pos.clone(),yaw=m.yaw,l=m.dressed;land.kill_(m);const e=fight.spawn({...ranks[kind.Recruit],...o,look:{...l,unarmed:false}},at.x,at.z,{aware:true,yaw});e.wait=.8;return e}
 // Runs the whole opening. Resolves when the land is open.
 land.begin=async()=>{
  land.quiet=true;land.frozenClock=true;world.rain=true;state.clock=.93;P.noDraw=true
  const road=land.map.roads.find(r=>r.name==='Hinata').points,home=q=>Math.hypot(q[0]-site.x,q[1]-site.y)
  const all=home(road[0])<home(road.at(-1))?[...road].reverse():road,path=all.slice(Math.max(0,all.findIndex(q=>home(q)<46))),start=path[0]
  land.pin='Hinata';land.go(start[0],start[1],turn({x:start[0],z:start[1]},{x:site.x,z:site.y}));land.stream(P.pos,true);const c=land.scene_
  hud.dark(false);await film.play(openingScreens);hud.dark(true);await hud.fade(0)
  // ---- the road ----
  const names=[['Commander Kuroda',{size:1.1,helmet:true,crest:'#b9b2a0',robe:'#3c4450'}],...Array.from({length:5},(_,i)=>['a soldier',{size:.98+.03*(i%3),helmet:i%2===1}])]
  const aside=(i,s)=>{const q=path[Math.min(path.length-1,i)],n=path[Math.min(path.length-1,i+1)],d=Math.hypot(n[0]-q[0],n[1]-q[1])||1;return [q[0]-(n[1]-q[1])/d*s,q[1]+(n[0]-q[0])/d*s]}
  const men=names.map(([name,o],i)=>{const q=aside(i?0:2,i?(i%2?1.3:-1.3):0),back=i?-Math.floor((i-1)/2)*1.7:0,d=new V(path[2][0]-start[0],0,path[2][1]-start[1]).normalize(),dressed=coat(o),m=c.person({name,look:dressed,x:q[0]+d.x*back,z:q[1]+d.z*back,yaw:P.yaw,brave:true});m.dressed=dressed;return m}),[kuroda,...rest]=men
  men.forEach((m,i)=>{const stop=[c.X+(i?5+Math.sin(i*2.2)*2.5:0),c.Z-(i?6+Math.cos(i*2.2)*3:1)];m.route=[...path.map((q,k)=>aside(k,i?(i%2?1.2:-1.2):0)),stop];m.home.set(stop[0],0,stop[1]);m.pause=0;m.leg=0;m.always=true;m.stride=1.75;const up=m.update;m.update=function(dt,...a){if(this.route&&this.leg<this.route.length){const behind=home([P.pos.x,P.pos.z])-home([this.pos.x,this.pos.z]);this.pause=behind>11?.2:0;if(this.leg===this.route.length-1&&Math.hypot(this.pos.x-stop[0],this.pos.z-stop[1])<.8)this.route=null}up.call(this,dt,...a)}})
  hud.hint('<b>W A S D</b> Walk');hud.task('Walk to Hinata');hud.goal(new V(c.X,0,c.Z),'Hinata');const from=P.pos.clone()
  let moved=false;await until(()=>{if(!moved&&P.pos.distanceTo(from)>5){moved=true;hud.hint(null)}return Math.hypot(P.pos.x-c.X,P.pos.z-c.Z)<10})
  // ---- the order ----
  P.locked=true;hud.hint(null);hud.goal(null);hud.task('');await hud.fade(1)
  const post=[[1.7,-1.6],[-6.4,-1.2],[6.6,-1.4],[-4.2,-5],[4.4,-5.2],[1,-7]];men.forEach((m,i)=>{m.route=null;if(m.move)m.stop(.1);m.at(c.X+post[i][0],c.Z+post[i][1],0);m.home.copy(m.pos);m.face0=0})
  land.go(c.X-.9,c.Z-.4,0);land.shot={pitch:43,yaw:0,distance:15.5,fog:[22,46],ahead:[.9,0,1.3],ease:.7,cut:true};P.locked=false;P.rooted=true;await wait(.6);await hud.fade(0);await wait(1.6)
  hud.sub('Commander Kuroda','Nobody lives.',4.5);await wait(1.2)
  // Walking does nothing. The only thing that works is the sword.
  P.noDraw=false;P.refuse=true;hud.hint('<b class="sheath"></b>Click');let drawn=false;P.onRefuse=()=>{drawn=true}
  ;(async()=>{await wait(11);if(!drawn)hud.sub('Commander Kuroda','Did you not hear me?',3.5)})()
  await until(()=>drawn);P.refuse=P.rooted=false;P.onRefuse=null;land.shot=null;hud.hint(null);P.draw(true);P.calmFor=0;fx.slash(P.pos.clone().setY(P.pos.y+1.2),.2,{length:2.4,width:.07,life:.35});fight.shake=.06
  await wait(.8);hud.sub('Commander Kuroda','Him first, then.',3)
  kuroda.follow_=new V(c.X+3,0,c.Z-7.5)
  // ---- the soldiers, then the commander ----
  const blocks=fight.blocks||0,did=n=>P.style.includes(n),again=list=>{if(!P.dead)return;P.dead=false;P.move=null;P.hp=P.maxHp;P.safe=2.2;P.calmFor=0;fight.puff(P,30);for(const e of list)if(e.dead===undefined){e.hp=e.max;e.wait=2}}
  let foes=[soldier(rest[0],{patterns:[[blows.chopSlow(1)]]})]
  hud.hint('<b>F</b> Block when the mark appears')
  await until(()=>{again(foes);if((fight.blocks||0)>blocks)hud.hint('<b>Click</b> Cut');return foes.every(e=>e.dead!==undefined)})
  foes=[soldier(rest[1]),soldier(rest[2])];foes[1].wait=2.4;hud.hint('<b>Click</b> Cut')
  let cuts=0;await until(()=>{again(foes);if(P.streak>=2&&!cuts){cuts=1;hud.hint((fight.blocks||0)>blocks?null:'<b>F</b> Block when the mark appears')}return foes.every(e=>e.dead!==undefined)})
  await wait(.9)
  const k=kuroda.pos.clone();land.kill_(kuroda);const boss=fight.spawn({name:'Commander Kuroda',hp:11,rest:[.9,1.5],pace:2.2,skilled:true,armored:true,patterns:[[cutA(.75)],[blows.over(.85)]],look:{...kuroda.dressed,rim:'#e8c878'}},k.x,k.z,{aware:true});boss.noCounter=true;boss.wait=1.2;hud.boss(boss);P.hp=P.maxHp
  P.style=['down','rise'];let part=0;hud.hint('<b>Hold click</b> Release to lunge')
  await until(()=>{again([boss]);if(part===0&&did('lunge')){part=1;hud.hint('<b>Space</b> Dash')}if(part===1&&did('dash')){part=2;hud.hint(null)}
   if(!boss.low&&boss.hp<=6&&boss.dead===undefined){boss.low=true;boss.rank={...boss.rank,patterns:[[cutA(.62),cutB(.6)],[thrust(.9,{stick:1})]]};if(part<2)hud.hint('<b>Space</b> Dash')}return boss.dead!==undefined})
  hud.hint(null);hud.boss(null);await wait(1.8)
  // ---- they run ----
  const left=rest.slice(3);c.folk.forEach((p,i)=>land.timers.push({t:.15*i+.25*(i%3),r:()=>{p.set('Idle_Loop');p.bound=false;const s=p.pos.x<P.pos.x?-1:1;p.follow_=new V(p.pos.x+s*4,0,c.Z-40)}}))
  left.forEach((m,i)=>m.home.set(c.X+(i?7:-7),0,c.Z-3));await wait(5.5);hud.task('')
  // ---- Masanori ----
  let at=path.length-1;while(at>0&&Math.hypot(path[at][0]-P.pos.x,path[at][1]-P.pos.z)<21)at--
  const e=fight.spawn({...rankOf(masa),patterns:[[cutA(.62,{next:.4}),cutB(.6,{big:true})],[cutA(.6,{next:.5}),thrust(.95,{still:true,reach:5})],[cutB(.6,{next:.85}),cutA(.52,{next:.32}),cutB(.5,{big:true})]],rest:[1,1.7],pace:1.25,openRate:3.4},path[at][0],path[at][1],{aware:false})
  e.draw(false);e.noCounter=true;e.trail.mesh.material.color.set(masa.look.trail);e.locked_=true
  let leg=at+1,there=false;e.patrol=function(dt){const near=flat(this.pos,P.pos)<6.2,q=leg<path.length&&!near?{x:path[leg][0],z:path[leg][1]}:P.pos,d=new V(q.x-this.pos.x,0,q.z-this.pos.z);if(leg<path.length&&d.length()<1.2)leg++;if(near||there){there=true;this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},turn(this.pos,P.pos),.2)}else this.locomote(dt,{dir:d.normalize(),speed:1.5,run:0,sneak:0},undefined,.2)}
  e.struck=function(d,from,o){if(this.move?.open)this.stop(.05);if(!this.aware)return 'blocked';return Enemy.prototype.struck.call(this,0,from,{...o,lethal:false,pierce:false,heavy:false,holy:false})}
  land.glance(e.pos,5);let clock=0;await until(()=>{clock+=1/60;return there||clock>26})
  // The soldiers who are left make room for him.
  for(const m of left)if(land.people.includes(m)){m.talking=m.bound=true;m.stop(.1);m.face0=m.goal=turn(m.pos,e.pos);m.play(bow(2.4));land.timers.push({t:2.5,r:()=>{m.talking=m.bound=false;m.stop(.3);m.follow_=new V(start[0],0,start[1])}})}
  await wait(1);hud.sub('Masanori','You disobeyed.',3.6);await wait(2.2);e.draw(true);await wait(.8)
  P.hp=P.maxHp;e.home=e.pos.clone();e.aware=true;e.wait=.7;hud.boss(e,masa)
  // He never hurries and never takes a wound. Nothing he does may end it before he decides to.
  e.damage=b=>Math.min(b.big?1:.8,Math.max(0,P.hp-.35));clock=0
  await until(()=>{clock+=1/60;return clock>66||(clock>18&&P.hp<=1)})
  await cut(e)
  hud.boss(null);fight.reset();land.pin=null;land.leave('Hinata');world.hush=false
  await wait(2.8);await land.grave()
 }
 // One movement. He has already walked past.
 const cut=async e=>{
  staged(true);hud.sub('','',.01);P.release();P.poise(false);P.grabbed=null;P.dead=false;if(P.move)P.stop(.25);fight.clash=null;e.pattern=null;if(e.move)e.stop(.3);e.aware=false;e.wait=99;P.safe=99
  let ready=false,t=0;e.patrol=function(dt){const d=flat(this.pos,P.pos),to=turn(this.pos,P.pos),away=new V(-Math.sin(to),0,-Math.cos(to)),step=!ready&&d<4.8&&t<2.2;t+=dt;this.locomote(dt,{dir:away,speed:step?1.5:0,run:0,sneak:0},to,.12);this.raised=step?0:Math.min(1,(this.raised||0)+dt*2.2)}
  const dir=e.pos.clone().sub(P.pos).setY(0).normalize();let yaw=Math.atan2(dir.z,-dir.x);if(Math.abs(yaw)>PI/2)yaw-=Math.sign(yaw)*PI
  P.goal=Math.atan2(dir.x,dir.z);world.hush=true
  land.shot={pitch:34,yaw:yaw*180/PI,distance:21,fog:[26,52],ahead:[dir.x*1.6,0,dir.z*1.6],ease:.55}
  await wait(3);ready=true;P.goal=turn(P.pos,e.pos);await wait(.35)
  const go=P.pos.clone().sub(e.pos).setY(0),D=go.length();go.normalize();e.onContact=()=>{};e.raised=0;e.play(land.moves.reed);e.goal=e.yaw=Math.atan2(go.x,go.z);e.reach(D+2.9,go,0,.12)
  await wait(.1);const neck=P.bone.neck.getWorldPosition(new V());fx.slash(neck,.06,{length:13,width:.1,life:.55});await wait(.12)
  fight.freeze=1.15;await wait(1.15);P.safe=99
  const body=behead(go);await wait(.75);e.draw(false);P.play(land.moves.death);await wait(.62)
  hud.dark(true);body();land.shot=null;P.reset();P.safe=0
 }
 // The hat goes, and takes his head with it.
 const behead=go=>{
  const g=new THREE.Group(),hat=P.hat.clone(),from=P.hat.getWorldPosition(new V()),spin=P.hat.parent.quaternion.clone(),skull=new THREE.Mesh(new THREE.SphereGeometry(.12,12,10),glyphs(new THREE.MeshStandardMaterial({color:look.body}),{cell:[.03,.05],space:'rest'}))
  g.position.copy(from);g.quaternion.copy(spin);hat.position.set(0,0,0);skull.position.y=-.07;g.add(hat,skull);scene.add(g);P.hat.visible=false
  const was=P.bone.head.scale.clone();P.pose=function(dt){Fighter.prototype.pose.call(this,dt);this.bone.head.scale.setScalar(.001);this.bone.head.updateMatrixWorld(true)}
  const v=go.clone().multiplyScalar(.9).setY(.9);let on=true;until(()=>{if(!on)return true;const dt=1/60,floor=world.height(g.position.x,g.position.z)+.13;v.y-=9.8*dt;g.position.addScaledVector(v,dt);if(g.position.y<floor){g.position.y=floor;v.y*=-.25;v.x*=.9;v.z*=.9}g.rotateX(dt*3.2*Math.min(1,v.length()));return false})
  return ()=>{on=false;scene.remove(g);skull.geometry.dispose();delete P.pose;P.bone.head.scale.copy(was);P.hat.visible=true}
 }
 // ---- the grave ----
 // It holds twice as badly the second time.
 land.grave=async again=>{
  land.quiet=true;land.frozenClock=true;world.rain=true;state.clock=.2;P.noDraw=true;staged(true);hud.dark(true);state.flags.grave=true;save();world.reach=4
  P.reset();P.draw(false);P.redress({...look,bare:true,body:'#a89d8c',hair:'#5c564e'});land.go(GX,GZ,0);P.pos.set(GX,world.height(GX,GZ),GZ);P.yaw=P.headYaw=P.goal=0;P.sheath.visible=false;const ground=P.pos.y
  const heap=new THREE.SphereGeometry(1,30,14,0,PI*2,0,PI/2),hp=heap.attributes.position;for(let i=0;i<hp.count;i++){const x=hp.getX(i),y=hp.getY(i),z=hp.getZ(i),n=Math.sin(x*7+z*3)*.05+Math.sin(z*9-x*5)*.05+Math.sin(x*17+z*13)*.03;hp.setXYZ(i,x*(.92+n),y*(.3+n)+n*.3*y,z*(1.45+n))}heap.computeVertexNormals()
  const earth=new THREE.Mesh(heap,glyphs(new THREE.MeshStandardMaterial({color:'#7a654b',roughness:1}),{cell:[.045,.075],space:'rest',land:true}));earth.position.set(GX,ground-.03,GZ);earth.receiveShadow=true;scene.add(earth)
  const straw=P.hat.clone();straw.visible=true;straw.position.set(GX,ground+1.42,GZ-1.2);straw.rotation.set(.5,0,.14);scene.add(straw)
  // He stands upright in the dark under it. Only what breaks the ground can be seen.
  let dug=0,push=0,side=1,lift=-2.2,depth=-2.2,out=0;P.away=true;for(const q of P.cloths)q.floor=-999;P.play(breathe('Idle_Loop'));P.lift=lift;P.settle=()=>{P.pos.y=ground}
  P.pose=function(dt){
   Fighter.prototype.pose.call(this,dt);const w=1-out;if(w<.01)return
   const turn_=new THREE.Quaternion().setFromAxisAngle(new V(0,1,0),this.yaw)
   for(const [s,x] of [['L',1],['R',-1]]){const mine=side===(s==='L'?1:-1)?push:0,S=this.bone['upper_arm'+s].getWorldPosition(new V()),up=1-smooth((dug-.55)/.45),
     high=new V(x*.12,.56+.16*mine,.1+.05*mine),low=new V(x*(.5-.14*mine),Math.min(.3,ground+.08-S.y+.28*mine),.28+.12*mine),T=S.clone().add(low.lerp(high,up).applyQuaternion(turn_)),H=this.bone['hand'+s].getWorldPosition(new V());this.arm(s,H.lerp(T,w),new V(x,.1,.5).applyQuaternion(turn_))}
  }
  land.shot={pitch:40,yaw:0,distance:8.2,fog:[12,34],ahead:[0,-.55,0],cut:true};await wait(1.2);hud.slow(0,2.6);await wait(2.6)
  hud.hint('<b>Click</b> Dig');const spot=new V(GX,ground+.35,GZ)
  const dig=ev=>{if(ev.type==='keydown'&&(ev.repeat||!['Space','KeyE','KeyF','Enter'].includes(ev.code)))return;ev.preventDefault?.();if(push>.45||dug>=1)return;dug=Math.min(1,dug+1/14);push=1;side=-side;fight.shake=Math.max(fight.shake,.035+.03*dug)
   spot.set(GX+side*-.2,ground+.5*(1-dug)+.1,GZ+.1);fx.burst(spot,{count:16+Math.round(26*dug),color:'#8a7253',speed:2.4+1.6*dug,up:2.6,life:.8,size:.1,spread:.5});if(dug>.1)hud.hint(null)}
  addEventListener('pointerdown',dig);addEventListener('keydown',dig)
  await until(()=>{const dt=1/60;push=Math.max(0,push-dt*2.6);if(dug<1)dug=Math.max(0,dug-dt*.012);depth=-2.2+1.02*smooth(dug);lift+=(depth+.07*push-lift)*.12;P.lift=lift;earth.scale.y=1-dug+.06*push;earth.position.y=ground-.03-.1*dug;earth.visible=dug<.97;return dug>=1&&push<=0})
  removeEventListener('pointerdown',dig);removeEventListener('keydown',dig);scene.remove(earth);earth.geometry.dispose()
  // Both hands on the edge, and out.
  let t=0;await wait(.7);const low=lift;P.play(breathe('Crouch_Idle_Loop',.9));await until(()=>{t+=1/60;const k=smooth(t/1.7);P.lift=low*(1-k);out=smooth((t-.7)/1);P.pos.z=GZ+1.25*k;side=t<.8?1:-1;push=.6*Math.abs(Math.sin(t*4));if(t%.1<1/60)fx.burst(P.pos.clone().setY(ground+.15),{count:6,color:'#8a7253',speed:2,up:1.5,life:.6,size:.1});return t>1.75})
  P.lift=0;delete P.pose;delete P.settle;P.away=false;P.sure=null;P.play(hold('Fixing_Kneeling',.5,{fade:.5}));await wait(2)
  // His hat hangs on the stake. He puts it back on.
  scene.remove(straw);P.redress(look);P.draw(false);P.sheath.visible=false;P.stop(.8);await wait(1.3)
  // The country he was killed for.
  world.flood=1.9;P.goal=0;land.shot={pitch:13,yaw:180,distance:25,fog:[70,185],ahead:[0,1.6,0],ease:1.5};state.clock=.24;await wait(3.4);if(!again)hud.name('SHOGUN');await wait(7);land.shot=null;world.flood=1;await wait(1.6);world.reach=2
  staged(false);if(!again)return robber()
  land.quiet=land.frozenClock=false;P.noDraw=false;P.safe=0;world.rain=false;state.clock=.27;state.pos=[P.pos.x,P.pos.z];land.refreshLook();hud.task('');land.lastGoal=null;land.point('The First Shogun’s sword and armor are yours.',2);changed();save()
 }
 // A man who digs up the dead, and the sword he found first.
 const robber=async()=>{
  const c=land.graveyard,at=c.free(GX+5.5,GZ+7.5),b=new Builder(world,'old blade');b.frame(at.x,at.z,.4).box(0,0,0,.05,.8,.02,'#f4fbff',[.1,0,.07],b.lit);b.box(.0,.8,.08,.16,.03,.1,'#c7a15a',[.1,0,.07],b.lit);b.box(.0,.83,.09,.045,.26,.045,'#c9c6ba',[.1,0,.07],b.lit);b.frame(at.x+.9,at.z+.5).lamp(0,.2,0);b.finish();b.lamps.forEach(l=>c.b.lamps.push(l))
  const q=c.person({name:'a grave robber',look:dress('man',4,{robe:'#4d463c'}),x:at.x+1.1,z:at.z-.5,yaw:-1.2,brave:true,work:'Fixing_Kneeling'});q.always=true
  hud.hint('<b>W A S D</b> Walk');hud.goal(new V(at.x,0,at.z),'');const from=P.pos.clone();let seen=false,gone=0
  c.use({x:at.x,z:at.z,r:2,label:()=>'Take your sword',when:()=>!c.armed,act:async()=>{c.armed=true}})
  await until(()=>{if(P.pos.distanceTo(from)>2)hud.hint(null);if(!seen&&P.pos.distanceTo(q.pos)<6.5){seen=true;q.set('Idle_Loop');hud.sub('Grave robber','That one was dead.',3.2);land.timers.push({t:.9,r:()=>{q.follow_=new V(GX+26,0,GZ+24)}})}if(seen)gone+=1/60;return c.armed})
  hud.hint(null);hud.goal(null);b.remove();land.finishPrologue('silent',true);P.draw(true);P.calmFor=0;fx.slash(P.pos.clone().setY(P.pos.y+1.2),.2,{length:2.4,width:.07,life:.35})
  if(gone<1.5)await wait(1.5-gone);await wait(1);const s=q.pos.distanceTo(P.pos)<14?q.pos.clone():new V(P.pos.x+9,0,P.pos.z+6);land.kill_(q)
  const rags=i=>({...ranks[kind.Recruit],name:'Grave robber',look:{...ranks[kind.Recruit].look,robe:['#4d463c','#5a4a3a'][i],body:'#2b2621',bare:true}})
  for(let i=0;i<2;i++){const w=c.free(s.x+i*1.6,s.z+i*1.2),e=fight.spawn(rags(i),w.x,w.z,{aware:true,group:'robbers'});e.wait=1.6+i*1.4}
  hud.sub('Grave robber','Then kill it again.',3.2)
 }
 // Everything the rest of the game expects once the opening is over.
 land.finishPrologue=(choice,stay)=>{
  staged(false);state.flags.prologue=choice||'silent';world.rain=false;world.flood=1;world.reach=2;land.shot=null;land.quiet=false;land.frozenClock=false;P.noDraw=P.refuse=P.rooted=false;state.clock=.27;state.points=2;land.pin=null;hud.sub('','',.01);hud.hint(null);hud.timer(null);hud.boss(null);hud.goal(null)
  if(!stay){land.leave('Hinata');fight.reset();const a=land.map.site('Aoba Village');land.go(a.x-9,a.y+7,0);P.reset();P.draw(false)}
  note('The Shogun','The Shogun.');state.pos=[P.pos.x,P.pos.z];land.refreshLook();changed();save()
 }
}
