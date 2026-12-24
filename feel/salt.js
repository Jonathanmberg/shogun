// The salt yard: before Greed (Jonathan, 2026-12-24: "let it be to take over the salt holding place and free the slaves. thats it … and make it harder").
// The gate stands open, nobody needs to be kept out of here. His men hold the yard, a few at every post, and the ones who slept come out when there is
// noise. Then the man whose salt it is comes out himself. Then you cut the chains, and they walk home.
import * as THREE from 'three'
import {Builder} from './structures.js'
import {state} from './state.js'
import {dress} from './people.js'
import {move} from './fighter.js'
import {swing,chain,saltMat,ragged,rnd} from './talekit.js'
import {chief} from './chief.js'
import {wear} from './regalia.js'
import {crescent} from './bigfx.js'
import {special,RED} from './heaven.js'
import {PIC,front} from './signature.js'
import {CUT} from './schools.js'
import * as sfx from './sfx.js'
import * as music from './music.js'
const V=THREE.Vector3,PI=Math.PI,X=814,Z=489,G=Z-2,MID={x:X,z:Z-12.4},WHITE='#f4f8f8'
export const SALT={
 men:10,              // his men in the yard, before he comes out himself (two more after the third of the seven)
 shout:6,             // seconds one of them may see you before the bell wakes the rest
 hp:25}               // the salt master, at the very beginning (chief.js: more with every Sin)
// The three places men are chained, what they do there, and the way from there to the gate.
const POSTS=[{at:[-14.6,-13.6],men:[[-1.5,-.7],[1.3,-1.1]],work:'Farm_Harvest',way:[[-8,-10]]},{at:[11.6,-21.6],men:[[-1.5,.6],[1.4,.9]],work:'Fixing_Kneeling',way:[[7,-14.6]]},{at:[13.2,-6.6],men:[[-1.2,-1],[.9,1.4]],work:'Farm_Harvest',way:[[8,-8.2]]}]
// ---------------- the salt master ----------------
// A big man, white with it to the elbows. He works with the iron he makes them work with.
wear['set:Salt']=(K,f)=>{
 const cloth=K.mat('#d9d4c6',{gap:.2,cell:[.018,.03]}),iron=K.mat('#7d8386',{gap:.24,cell:[.02,.032]});f.hat.visible=false
 K.put('head',new THREE.SphereGeometry(.132,16,12),K.mat('#d8d6cd',{gap:.22,cell:[.012,.024]}),[0,.115,-.022]);for(let i=0;i<3;i++)K.put('head',new THREE.TorusGeometry(.136-.004*i,.017,6,22).rotateX(PI/2).scale(.98,1,1.08),cloth,[0,.112+.026*i,.004],[.12,0,.05*(i-1)])
 // A beard, stiff and white.
 for(const [x,l] of [[-.06,.2],[-.03,.27],[0,.31],[.03,.27],[.06,.2]])K.strip('head',[x,.02,.115],.042,l,'#e8e7e0',{flare:.7,rows:6,gap:.2})
 K.eyes('#0d0a0a',[0,.095,.132],.044,.08)
 // Salt on his arms and shoulders, and a wide belt with the keys to the chains.
 for(const [b,x] of [['forearmL',.13],['forearmR',-.13]])K.put(b,new THREE.CylinderGeometry(.056,.06,.24,10).rotateZ(PI/2),K.mat('#eef2f2',{gap:.42,cell:[.012,.018]}),[x,0,0])
 K.put('hips',new THREE.CylinderGeometry(.21,.215,.12,24,1,true).scale(1,1,.84),K.mat('#3a2c22',{gap:.26}),[0,.07,.006]);const ring=K.put('hips',new THREE.TorusGeometry(.07,.008,5,16),iron,[.2,-.03,.08],[0,.6,0]);for(let i=0;i<4;i++)K.put('hips',new THREE.BoxGeometry(.014,.13,.02),iron,[.185+.012*i,-.13-.01*(i%2),.06+.014*i],[.1*i,0,.12*(i-1.5)])
 // The iron: a spade as long as a man, and its edge is the only thing he keeps clean.
 for(const b of f.blades)b.visible=false
 const blade=new THREE.Shape();blade.moveTo(0,-.13);blade.lineTo(.36,-.17);blade.quadraticCurveTo(.5,0,.36,.17);blade.lineTo(0,.13);blade.closePath();const flat=new THREE.ExtrudeGeometry(blade,{depth:.014,bevelEnabled:false}).translate(0,0,-.007).rotateY(-PI/2).translate(0,0,1.02)
 f.sword.add(new THREE.Mesh(new THREE.CylinderGeometry(.02,.024,1.2,8).rotateX(PI/2).translate(0,0,.5),K.mat('#6d553c',{gap:.24})),new THREE.Mesh(flat,iron),new THREE.Mesh(new THREE.CylinderGeometry(.034,.03,.14,8).rotateX(PI/2).translate(0,0,1.02),iron),new THREE.Mesh(new THREE.TorusGeometry(.42,.006,4,20,.86).rotateY(-PI/2).rotateX(-.43).translate(0,0,1.05),K.glow('#ffffff',.9)))
 let t=0;f.haunt=(dt,fx)=>{if(f.hid||(t-=dt)>0)return;t=.16;fx.burst(new V(f.pos.x+rnd(-.5,.5),f.pos.y+rnd(.6,1.9),f.pos.z+rnd(-.5,.5)),{count:1,color:WHITE,speed:.15,up:0,fall:.7,life:1.1,size:.06})}
}
const MASTER={name:'The Salt Master',hp:SALT.hp,rest:[.6,1.2],pace:1.9,skilled:true,armored:true,patterns:[],look:{robe:'#b9b2a2',body:'#6a5a4b',accent:'#8a2a2a',hat:'#2a2522',hair:'#e8e7e0',rim:'#ffffff',steel:'#e9f0f2',trail:'#f2f7f8',bare:true,size:1.26,set:'Salt',lite:true,weapon:'katana'}}
// His great attack: he digs in, and it comes at you by the spadeful, so hard that it cuts (block). Then the iron itself (dash).
const big={wide:.42,len:.6},cloud=(fx,p,n=14,up=2)=>fx.burst(p,{count:n,color:WHITE,speed:3.2,up,fall:5,life:.8,size:.13})
const WIND=world=>k=>{
 const {e,fx,fight,box,P}=k,arcs=[0,1,2].map(()=>crescent('#eef6f8'));for(const m of arcs){m.visible=false;box.add(m)}let na=0
 return {
  *run(n){
   const N=k.small?1:[2,3,4][n-1]
   yield*k.come(6.4);yield*k.room(5);k.light(.42,.25);k.act([[0,PIC.drag],[.4,PIC.drag],[.82,PIC.heave,'in'],[1.3,PIC.heave]]);sfx.play('step_snow',{at:e,volume:1,rate:.55});yield*k.wait(.72,dt=>{if(Math.random()<dt*50)cloud(fx,front(e,.9,.2),2,3)})
   for(let i=0;i<N;i++){
    const t=i?.5:.42;k.soon(false,t+(k.far()-1.4)/12);k.swing(CUT[['rise','flatL','kesa','back'][i%4]](big),t);yield*k.wait(t)
    const m=arcs[na++%3],from=front(e,1.2,1.1);m.visible=true;m.material.opacity=1;sfx.play('swing_heavy',{at:e,volume:.8});sfx.play('step_snow',{at:e,volume:1,rate:1.3});cloud(fx,from,30);fight.shake=Math.max(fight.shake,.06)
    k.throwAt(from,12,{k:.8,front:.5,wide:1.5,life:1.15,draw(dt,s){m.position.set(s.p.x,P.pos.y+1.05,s.p.z);m.rotation.set(0,Math.atan2(s.v.x,s.v.z),0);m.rotateZ([.35,-.45,1,-.9][i%4]);m.material.opacity=Math.min(1,(s.life-s.t)*4);for(let j=0;j<3;j++)if(Math.random()<dt*70)fx.burst(s.p.clone().setY(P.pos.y+rnd(.5,1.7)),{count:1,color:WHITE,speed:1.4,up:.6,fall:4,life:.5,size:.12})},met(){m.visible=false;this.gone=true;cloud(fx,k.chest(),34)},hit(){m.visible=false;this.gone=true;cloud(fx,k.chest(),24);world.white=.55;fight.later(.7,()=>{world.white=0})},off(){m.visible=false}})
    yield*k.wait([.56,.5,.44][n-1])}
   k.light(.3,.5);k.tint(RED);k.act([[0,PIC.sink],[.5,PIC.aloft,'out'],[1.1,PIC.aloft]]);k.soon(true,1.3);yield*k.wait(.5,dt=>k.gather(dt,RED,.8,1.6))
   yield*k.blows(special.charge(.85,{run:8,stick:0,big:true}));yield*k.wait(.1)},
  clear(){for(const m of arcs)m.visible=false}}}

export const salt=land=>{
 const {player:P,fight,effects:fx,world}=land,H=(x,z)=>world.height(x,z)

 // ================= the yard =================
 const build=c=>{
  const b=c.b
  c.at(0,-2).palisade(-20,0,-2.45,0);b.palisade(2.45,0,20,0);b.palisade(-20,0,-20,-24.6);b.palisade(20,0,20,-24.6);b.palisade(-20,-24.6,20,-24.6)
  for(const x of [-2.45,2.45]){b.post(x,0,4.6,.2,'#4a3a2f');b.round(x,0,.27)}b.box(0,4.35,0,5.9,.26,.34,'#4a3a2f');b.box(0,4.75,0,6.9,.16,.5,'#3d3129')
  c.at(-4.8,-.6).banner('#b08a30',4);c.at(4.8,-.6).banner('#b08a30',4);for(const [x,z] of [[-6.2,-3.6],[5.8,.6],[-11.6,-17],[10.2,-17.4],[-10.6,-8.2],[10.6,-9.4],[17.6,-17.6]])c.at(x,z).poleLamp()
  // The salt: one hill of it, and smaller ones that are still being raked together.
  const white=saltMat({cell:[.05,.08]}),heaps=[[2.6,-21.6,4.8,3,2.5],[-15,-7.6,2,1.15,1.6],[-17,-22,1.7,.95,1.5],[16.8,-21.6,1.9,1.1,1.6]]
  const spill=saltMat({color:'#c9d2d6',cell:[.045,.075],gap:.05,fragment:'if(hash(id)>.62-.5*smoothstep(.35,1.,length(vRest.xz)/vRest.y))discard;outgoingLight*=.8;'});for(const [x,z,r] of [[2.6,-21.6,6.8],[-15,-7.6,3.5],[-17,-22,3],[16.8,-21.6,3.2],[0,-6,3.2],[0,-12.4,5.4],...POSTS.map(q=>[...q.at,2.5])]){const m=new THREE.Mesh(new THREE.CircleGeometry(r,40).rotateX(-PI/2).translate(0,r,0),spill);m.position.set(X+x,H(X+x,Z+z)+.03-r,Z+z);b.group.add(m)}
  for(const [x,z,rx,h,rz] of heaps){const m=new THREE.Mesh(new THREE.SphereGeometry(1,30,14,0,6.283,0,1.57).scale(rx,h,rz),white);const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++){const q=Math.sin(p.getX(i)*2.1+x)*Math.cos(p.getZ(i)*1.7);p.setY(i,Math.max(-.2,p.getY(i)*(1+.1*q)))}m.geometry.computeVertexNormals();m.position.set(X+x,H(X+x,Z+z)-.12,Z+z);m.castShadow=m.receiveShadow=true;b.group.add(m);c.at(x,z);b.round(0,0,Math.min(rx,rz)*.93,h<1.6)}
  // Where the sea is boiled down: long iron pans over fire, under a roof that has no walls.
  c.at(-9.4,-21.4,.1);b.shed(6.4,3.6,2.7,'#5b4d3a');for(const z of [-.75,.75]){b.box(0,.42,z,5,.16,1,'#4b4a47');b.box(0,.57,z,4.8,.04,.84,'#aeb9ba');for(const x of [-2.2,0,2.2])b.box(x,0,z,.4,.42,.7,'#6b6157')}b.wall(0,0,2.6,1.3)
  c.fires=[[-10.9,-22],[-8.1,-20.6],[-9.6,-22.2]].map(([x,z])=>new V(X+x,H(X+x,Z+z)+.2,Z+z))
  c.at(17.6,-4.6,-.5).crates(3);c.at(-18,-4.6,.4).jars(5,'#8d8f8c');c.at(-9.4,-4.2,.2).crates(2);c.at(8.2,-4.2).rack();c.at(18.2,-10.8,.3).jars(4,'#8d8f8c');c.at(-17.6,-17.4,1.2).cart()
  // The barracks: where his men sleep, beside the gate.
  c.at(14.6,-13.6,-PI/2);b.house({w:5.2,d:3.8,h:2.5,wall:'#6d6456',roof:'#3f4648',inside:false})
  for(const q of POSTS){c.at(...q.at);b.post(0,0,1.7,.15,'#3a2f28');b.round(0,0,.22);b.add(new THREE.TorusGeometry(.2,.04,6,12).rotateX(PI/2),'#6f7274',0,1.35,0)}
  // The gate: two leaves of wood, and nobody has closed them for years.
  const leaves=[-1,1].map(side=>{const l=new Builder(world,'saltleaf'+side);l.frame(X+side*2.3,G,0);for(let i=0;i<7;i++)l.box(-side*(.17+i*.325),.16,0,.3,2.95+.12*Math.sin(i*2.3+side),.13,i%3?'#5c4735':'#6a5340');for(const y of [.75,2.3])l.box(-side*1.12,y,.1,2.22,.2,.08,'#3d3129');for(const y of [.75,2.3])l.box(-side*.2,y,.14,.5,.3,.05,'#55534f');l.finish();return l})
  for(const [i,l] of leaves.entries()){const side=i?1:-1;swing(l.group,X+side*2.3,G,-side*1.78)}
  c.tick(dt=>{
   if(!c.after)for(const f of c.fires)if(Math.random()<dt*26)fx.flame(f,dt,{color:'#ff8a3c',core:'#ffe2a8',size:.34,rate:9});if(!c.after&&Math.random()<dt*7)fx.puff(new V(X-9.4+rnd(-2.2,2.2),H(X-9.4,Z-21.4)+.8,Z-21.4+rnd(-.8,.8)),'#dfe8ea',.5,2)})
  c.onLeave=()=>{for(const l of leaves)l.remove()}
 }

 // ================= people of the yard =================
 // Two men on every post, and the iron that holds them.
 const rakers=s=>s.men_||=POSTS.map((q,i)=>{
  const [px,pz]=q.at,men=q.men.map(([x,z],j)=>{const m=s.person({x:X+px+x,z:Z+pz+z,yaw:Math.atan2(-x,-z)+.7*(j?1:-1),look:ragged(i*2+j,i===2&&!j?{size:.9}:{}),work:q.work});m.boy_=i===2&&!j;return m})
  const iron=s.build(X+px,Z+pz,0,b=>{for(const [x,z] of q.men)chain(b,[0,1.35,0],[x*.82,.28,z*.82],.32)})
  return {i,x:X+px,z:Z+pz,way:q.way,men,iron,free:false}})
 // While there is fighting they are down on the ground, as far as the chain lets them.
 const cower=(s,men,on)=>{if(s.low_===on)return;s.low_=on;for(const q of men)if(!q.free)for(const m of q.men){m.work=on?'Crouch_Idle_Loop':'Idle_Loop';m.stop?.(.3)}}
 const goes=(m,points,end)=>{const next=()=>{const p=points.shift();if(!p){m.onArrive=null;m.home.copy(m.pos);end?.(m);return}m.follow_=new V(X+p[0],0,Z+p[1]);m.onArrive=next};m.work='Idle_Loop';m.stop?.(.3);next()}
 // The old man outside has been standing there for a long time.
 const father=s=>s.person({name:'the salt carrier',x:X+5.4,z:Z+10.5,yaw:-2.6,look:dress('old',0),talk:async(t,q)=>t.say(q.name,'My boy rakes salt in there. Nine years now.')})

 // ================= 1 · his men =================
 const yard=async s=>{
  await s.enter(X+1.5,Z+15,PI);music.set(null);const men=rakers(s),late=[],w=[],more=state.sins>2?2:0,N=SALT.men+more;s.old_=father(s)
  // Whoever you killed before you fell stays dead.
  const dead=s.memo.dead||=[];let no=0
  const at=(kind,x,z,o,then)=>{const id=no++;if(dead.includes(id))return;const e=s.foe(kind,X+x,Z+z,o);e.no_=id;w.push(e);then(e)},still=yaw=>e=>s.still(e,yaw),walks=(l,v)=>e=>s.walks(e,l,v)
  at('Spearman',-3.5,.8,{group:'salt gate',yaw:.1},still(.1));at('Recruit',3.5,.6,{group:'salt gate',yaw:-.1},still(-.1))
  at('Recruit',-9.4,-12,{group:'salt left'},walks([[X-9.4,Z-13.6],[X-12.6,Z-10.6],[X-6.2,Z-9.4]]));at('Spearman',-12.4,-15.4,{group:'salt left',yaw:-1.9},still(-1.9))
  at('Recruit',7.6,-17,{group:'salt back'},walks([[X+7.6,Z-17],[X-3,Z-17.4,PI],[X+7,Z-14.4]]));at('Duelist',9.8,-19.4,{group:'salt back',yaw:2.4},still(2.4))
  at('Captain',1.6,-12.6,{group:'salt captain',yaw:0},cap=>{cap.rank={...cap.rank,calls:false};s.walks(cap,[[X+1.6,Z-10.4,0],[X-3.4,Z-14],[X+5,Z-13.4]],1)})
  // The bell: the ones who slept come out, once. If nobody ever saw you, they come to see why it is so quiet.
  let rung=false;const beds=[['Heavy',10.4,-13.4],['Recruit',10.6,-11.4],['Recruit',10.6,-15.4],['Spearman',9.6,-10.4],['Duelist',9.6,-16.2]].slice(0,3+more).map((q,i)=>[...q,20+i]).filter(q=>!dead.includes(q[3]))
  const bell=()=>{if(rung)return;rung=true;sfx.play('bell',{at:{pos:new V(X+12,H(X,Z)+3,Z-13)},volume:.45,rate:1.5})
   for(const [k,x,z,id] of beds){const e=s.foe(k,X+x,Z+z,{yaw:-PI/2,group:'salt sleepers'});e.no_=id;e.fadeIn=.6;late.push(e)}s.rouse(late)}
  const left=()=>s.alive([...w,...late]).length+(rung?0:beds.length);let shown=-1,said=false,quiet=0
  await s.until(dt=>{
   for(const e of [...w,...late])if(e.dead!==undefined&&!dead.includes(e.no_))dead.push(e.no_)
   const n=N-left();if(n!==shown){shown=n;s.tell('Take the salt yard','Kill his men. '+n+' of '+N)}
   if(!rung&&(w.some(e=>e.dead===undefined&&e.aware&&(e.shout_=(e.shout_||0)+dt)>SALT.shout)||!s.alive(w).length))bell()
   cower(s,men,fight.near(P.pos,13)&&w.concat(late).some(e=>e.aware&&e.dead===undefined))
   if(!said&&s.near(s.old_.pos.x,s.old_.pos.z,8.5)&&!fight.near(P.pos,9)){said=true;s.say('salt_8').catch(()=>{})}
   quiet=rung&&!left()?quiet+dt:0;return quiet>0&&(!P.move||quiet>1.1)})}

 // ================= 2 · the one whose salt it is =================
 const master=async s=>{
  await s.enter(X-1,Z-6,PI);music.set(null);const men=rakers(s);cower(s,men,true);s.old_||=father(s)
  s.tell('Kill the salt master','He is coming out.');await s.wait(s.again?.4:1.6)
  const from=s.again?[MID.x,Z-17]:[X+10.8,Z-13.6],e=s.foe(structuredClone(MASTER),...from,{yaw:s.again?0:-PI/2,group:'salt master',danger:0});e.fadeIn=.7;sfx.play('door_slam',{at:e,volume:.7});land.glance(e.pos,1.5)
  // A spadeful into your eyes: for a breath you see nothing but the light on his iron, and he comes out of it.
  const eyes=i=>{const d=e.pos.distanceTo(P.pos);if(i%4!==2||d>6.4||d<1.7||P.dead)return false;e.play(fling);e.wait=1.05;fight.later(.42,()=>{if(e.dead!==undefined||!s.open)return;const a=Math.atan2(P.pos.x-e.pos.x,P.pos.z-e.pos.z);for(let i=0;i<8;i++)fx.puff(new V(e.pos.x+Math.sin(a+rnd(-.3,.3))*(.8+i*.6),e.pos.y+1.2,e.pos.z+Math.cos(a+rnd(-.3,.3))*(.8+i*.6)),'#f2f6f6',.9,3);sfx.play('swish',{at:e,volume:.8});sfx.play('step_snow',{at:e,volume:1,rate:1.3});if(e.pos.distanceTo(P.pos)<6.8&&!(P.safe>.3)){world.white=.8;fight.later(1.4,()=>{world.white=0});e.wait=.4}});return true}
  s.off(()=>{world.white=0})
  await chief(s,e,{name:'The Salt Master',sign:'塩漬',title:'Greed’s man',at:MID,hp:SALT.hp,school:'Mountain',way:'cleave',lines:['The Salt Master: We do not bury them. We salt them, and sell them back to their mothers.'],kit:{choose:eyes,great:WIND(world)}})
  world.white=0;s.tell('','')}
 const fling=move([[.4,'Sword_Regular_B',0,.2],[.16,'Sword_Regular_B',.2,.46],[.5,'Sword_Regular_B_Rec',.2,.8]],{grip:.4,fade:.1})

 // ================= 3 · the chains =================
 const chop=move([[.2,'Sword_Regular_C',.2,.46],[.14,'Sword_Regular_C',.46,.72],[.4,'Sword_Regular_C',.72,1.05]],{fade:.08})
 const chains=async s=>{
  await s.enter(X,Z-9,PI);music.set(null);const men=rakers(s),old=s.old_||=father(s);cower(s,men,false);let gone=0
  const say=()=>s.tell('Free the chained men','Cut the chains. '+men.filter(q=>q.free).length+' of 3');say()
  // They go out through the gate, the way they came in. The old man finds the one he waited for.
  const home=(m,q,j)=>goes(m,[...q.way.map(p=>[p[0]+.8*j,p[1]+.9*j]),[-.7+1.4*j,-5.4],[-.7+1.4*j,3],...(m.boy_?[[4.2,9.4]]:[[(j?1:-1)*3,11]])],()=>{gone++;if(m.boy_){m.home.copy(m.pos);m.face0=Math.atan2(old.pos.x-m.pos.x,old.pos.z-m.pos.z);old.goal=Math.atan2(m.pos.x-old.pos.x,m.pos.z-old.pos.z)}else goes(m,[[(j?1:-1)*34,24+3*q.i]])})
  const cut=q=>new Promise((ok,no)=>{s.used({x:q.x,z:q.z,r:2.4,label:'Cut the chain',when:()=>!fight.near(P.pos,7)}).then(async()=>{
   s.hold(true);P.yaw=P.goal=Math.atan2(q.x-P.pos.x,q.z-P.pos.z);P.draw(true);P.play(chop);await s.wait(.34);const at=new V(q.x,H(q.x,q.z)+1.15,q.z);sfx.play('clash',{at:{pos:at},volume:.5});sfx.play('coins',{at:{pos:at},volume:.35,rate:.7});fx.burst(at,{count:26,color:'#ffd9a0',speed:4,up:1,fall:6,life:.4})
   q.free=true;world.release(q.iron.owner_);q.iron.group.visible=false;say();q.men.forEach((m,j)=>{m.stop?.(.3);m.work='Idle_Loop';s.wait(.5+.5*j).then(()=>home(m,q,j)).catch(()=>{})});await s.wait(.5);s.hold(false);P.draw(false);if(men.filter(o=>o.free).length===1)s.say('salt_10').catch(()=>{});ok()}).catch(no)})
  await Promise.all(men.map(cut));s.tell('','')
  let t=0;await s.until(dt=>(t+=dt)>2.4);await s.say('salt_12');t=0;await s.until(dt=>(t+=dt)>7||gone>3);await s.wait(1.2)}

 return {id:'salt',sin:'Greed',name:'The Salt Gate',title:'The salt yard',at:[X,Z],r:40,reach:30,back:[X+2,Z+28],text:'Take the salt yard',why:'His slaves are in there. Free them.',clear:[[X-10,Z-14,11.5],[X+10,Z-14,11.5],[X,Z-8,9],[X-16,Z-22,6],[X+16,Z-22,6],[X-16,Z-6,6],[X+16,Z-6,6]],first:'Take his salt yard first.',
  note:'His men are dead, and so is the one who sold them. The people who raked his salt went home.',place:build,parts:[yard,master,chains]}
}
