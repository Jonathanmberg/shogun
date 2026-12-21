// One scene in every land that only its commander could have made. No one explains them.
import * as THREE from 'three'
import {Builder} from './structures.js'
import {seat} from './routines.js'
import {is as keyIs} from './keys.js'
import {dress} from './people.js'
import {move} from './fighter.js'
import {look as mine} from './player.js'
import {glyphs} from './ascii.js'
import {glowMat} from './arenas/props.js'
import {sins,rankOf} from './sins.js'
import {state,save,note,give,befriend,changed} from './state.js'
import {scenes} from './territories.js'
const V=THREE.Vector3,PI=Math.PI,rnd=(a,b)=>a+(b-a)*Math.random(),wait=t=>new Promise(r=>waits.push({t,r})),waits=[]
// Runs f every step until it says stop, however fast the screen is drawn.
const until=f=>new Promise(r=>waits.push({t:1e9,r,f}))
const sitting=move([[900,'Sitting_Idle_Loop',0,900]],{loop:true,grip:0,stay:true,fade:.4}),eating=move([[900,'Consume',0,900]],{loop:true,grip:0,stay:true,fade:.4}),lying=move([[900,'Death01',2.38,2.39]],{stay:true,grip:0,fade:0}),raise=move([[1.1,'Sword_Regular_C',.1,.3],[.12,'Sword_Regular_C',.3,.62],[.6,'Sword_Regular_C',.62,.9]],{fade:.2}),draw_=move([[.12,'Sword_Regular_A',.1,.4],[.4,'Sword_Regular_A',.4,.8]],{fade:.03})
const dark=c=>glyphs(new THREE.MeshBasicMaterial({color:c,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}),{cell:[.16,.26],gap:.25,vertex:'vSheet=vec2(position.x,-position.z);'})
export function commanders(land){
 const {fight,player:P,effects:fx,hud,world,map}=land,F=()=>state.flags,H=(x,z)=>world.height(x,z),far=c=>Math.hypot(P.pos.x-c.X,P.pos.z-c.Z)
 const at=(x,z,y=.1)=>new V(x,H(x,z)+y,z),chest=p=>p.pos.clone().setY(p.pos.y+1.1)
 land.systems.push(dt=>{for(let i=waits.length;i--;){const w=waits[i];if(w.f?w.f(dt):(w.t-=dt)<=0)waits.splice(i,1)[0].r()}})
 const scene=(id,build)=>{const w=scenes.find(s=>s.land===id),s=map.site(w.name);land.add(w.name,s.x,s.y,s.r,c=>{c.key='scene:'+id;c.done=()=>!!F()[c.key];c.name_=w.name;build(c)})}
 const won=(c,text,points,coins)=>{if(c.done())return;F()[c.key]=true;state.coins+=coins;hud.float('+'+coins+' coins');note(c.name_,text);land.point(c.name_+'.',points);changed();save()}
 const body=(c,x,z,kind,i,yaw=i*1.7,look)=>{const p=c.person({name:'',look:look||dress(kind,i),dx:x-c.X,dz:z-c.Z,yaw,brave:true});p.bound=true;p.dead=9;p.play(lying);return p}
 // Anything the scene put into the fight leaves with it.
 const foe=(c,kind,x,z,o={})=>{const e=fight.spawn(kind,x,z,{aware:false,group:c.key,...o});(c.men||=[]).push(e);return e}
 const gone=c=>{for(const e of c.men||[])if(fight.enemies.includes(e)){e.remove();fight.enemies.splice(fight.enemies.indexOf(e),1)}c.men=[]}
 const listen=(c,type,f)=>{const g=e=>{if(!land.staged)f(e)};addEventListener(type,g,true);const off=()=>removeEventListener(type,g,true);(c.offs||=[]).push(off);return off}
 const still=e=>{e.patrol=function(dt){if(this.move)this.tick(dt);else this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},this.facing,.2)}}

 // ================= Genzō · the salt =================
 scene('plains',c=>{
  const G=c.Z-2;c.at(0,-2).palisade(-17,0,-2.3,0);c.b.palisade(2.3,0,17,0);for(const x of [-2.3,2.3]){c.b.post(x,0,4.4,.18,'#4a3a2f');c.b.round(x,0,.25)}c.b.box(0,4.3,0,5.4,.22,.3,'#4a3a2f');c.at(-4.4,-3.6).banner('#b08a30',4);c.at(4.4,-3.6).banner('#b08a30',4);c.at(6.5,1.5).box(0,0,0,1.5,.8,.8,'#6b4e22');c.b.round(0,0,.9)
  for(let i=0;i<4;i++)c.at(3.2+i*.7,-1.1).post(0,0,2.6,.05,'#4a3a2f')
  const salt=glyphs(new THREE.MeshStandardMaterial({color:'#f4f6f6',roughness:1}),{cell:[.03,.05],space:'rest',gap:.2});c.at(-6,3).jars(5,'#8d8f8c')
  if(c.done()){body(c,c.X+3.4,c.Z+1.2,'old',1);return}
  const men=[[-3.4,.2],[3.4,-.2],[-2.7,-5],[4,-6]].map(([x,z],i)=>{const e=foe(c,i<2?'Spearman':'Recruit',c.X+x,c.Z+z,{yaw:0,facing:0});still(e);return e})
  // The cart is built once where it starts and moved as one piece.
  const b=new Builder(world,'saltcart');b.frame(c.X,c.Z+12,0);b.cart();{const m=new THREE.Mesh(new THREE.SphereGeometry(1,20,10,0,6.283,0,1.5).scale(.62,.42,1.08),salt);m.position.set(c.X,H(c.X,c.Z+12)+.72,c.Z+12);m.castShadow=true;b.group.add(m)}b.box(0,.6,-1.9,.08,.08,1.9,'#4a3a2f');b.finish();world.release('saltcart');const y0=H(c.X,c.Z+12)
  const lump=new THREE.Mesh(new THREE.SphereGeometry(.34,12,8).scale(1,.55,1.5),salt),spot=new THREE.Mesh(new THREE.RingGeometry(.2,.3,20).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:'#ff3326',depthTest:false})),spear=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,3.2,6),new THREE.MeshBasicMaterial({color:'#e9ecec'}));for(const m of [lump,spot,spear]){m.visible=false;m.frustumCulled=false;c.b.group.add(m)}
  const man=c.person({name:'the salt carrier',look:dress('old',0),dx:-1.2,dz:9.4,yaw:PI,brave:true,talk:async(t,q)=>t.say(q.name,c.inside?'…':'They look under everything.')})
  let z=c.Z+12,lane=0,hits=0,off=null,shown=0;const place=()=>{const y=H(c.X,z);b.group.position.set(0,y-y0,z-c.Z-12);if(c.inside){P.pos.set(c.X,y,z);P.sure=null;shown+=(lane*.36-shown)*.25;lump.position.set(c.X+shown,y+1.12,z)}}
  const out=spotted=>{c.inside=false;off?.();land.shot=null;hud.hint('');P.locked=false;P.hide(false);P.rooted=false;for(const m of [lump,spot,spear])m.visible=false;P.at(c.X+1.6,z+.4,spotted?PI:0);P.sure=null;P.safe=1;if(spotted){P.draw(true);for(const e of men)if(e.dead===undefined)fight.alert(e)}}
  c.shift=d=>{lane=Math.max(-1,Math.min(1,lane+d))}
  const roll=to=>until(dt=>{z-=1.7*dt;man.follow_=new V(c.X-1.2,0,z-2.6);return z<=to||!c.inside})
  c.use({dx:1.5,dz:12.2,r:2.2,label:()=>'Climb under the salt',when:()=>!c.inside&&!c.used&&men.every(e=>!e.aware),act:async t=>{
   c.used=c.inside=true;await t.fade(.35);P.draw(false);P.locked=true;P.hide(true);lump.visible=true;lane=0;place();land.shot={pitch:60,yaw:0,distance:9.5,fog:[14,40],ease:.5};await t.fade(0)
   off=listen(c,'keydown',e=>{const d=keyIs(e.code,'left')?-1:keyIs(e.code,'right')?1:0;if(d&&!e.repeat)c.shift(d)});journey().catch(()=>{})
  }})
  const journey=async()=>{
   await roll(G+1.6);await wait(.8);hud.sub('a guard','Salt?',1.6);await wait(1.8);hud.sub('the salt carrier','Salt.',1.4);await wait(1.5);hud.hint('A and D: move under the salt')
   for(let n=0;n<6&&c.inside;n++){
    const k=n<1?lane:[-1,0,1][Math.floor(rnd(0,2.99))],two=n>3&&Math.random()<.6?[k,k===0?1:0]:[k],t=n<2?1.15:.85,y=H(c.X,z)
    for(const q of two){
     spot.visible=true;spot.position.set(c.X+q*.36,y+1.36,z+.1);{let a=0;await until(dt=>{a+=dt;spot.scale.setScalar(Math.max(1,1.9-.9*a*two.length/t));return a>=t/two.length})}
     spear.visible=true;spear.position.set(c.X+q*.36,y+1.9,z+.1);spot.visible=false;fx.burst(spear.position.clone().setY(y+1.2),{count:18,color:'#ffffff',speed:2.4,up:2,life:.45});fight.shake=Math.max(fight.shake,.09)
     if(lane===q){hits++;P.safe=0;P.hp=Math.max(.4,P.hp-.7);hud.pain();fx.burst(spear.position.clone().setY(y+1.1),{count:26,color:'#c22b35',speed:1.6,up:1,life:.8});salt.color.lerp(new THREE.Color('#8e1b22'),.45)}
     await wait(.3);spear.visible=false;if(hits>1){await wait(.3);hud.sub('a guard','The salt is red.',2);return out(true)}await wait(.18)
    }
   }
   hud.hint('');await wait(.5);hud.sub('a guard','Go.',1.4);await wait(.9);await roll(c.Z-13);out(false);await wait(.6);land.run(async t=>{await t.say('','Somebody else was under the salt. The spears found him days ago.')});won(c,'I went through his gate under a load of salt. I was not alone under there.',3,45)
   body(c,c.X+1.5,z+1.4,'man',2)
  }
  c.tick(dt=>{if(c.inside)P.locked=true,P.safe=Math.max(P.safe,.1);place();if(!c.done()&&men.every(e=>e.dead!==undefined)&&!c.inside){won(c,'His gate on the salt road has nobody left to stand at it.',2,30)}})
  c.onLeave=()=>{if(c.inside)out(false);c.offs?.forEach(f=>f());b.remove();gone(c)}
 })

 // ================= Isamu · both flags are his =================
 scene('war',c=>{
  const A='#6d2b27',B='#34475e',drum=c.at(0,-22);drum.add(new THREE.CylinderGeometry(.9,.9,1.1,20).rotateX(PI/2),'#6e2a22',0,1.7,0);drum.add(new THREE.CircleGeometry(.84,20),'#d8ccb0',0,1.7,.56);for(const x of [-.8,.8])drum.box(x,0,0,.16,2.2,1,'#4a3a2f');drum.round(0,0,1)
  for(let i=0;i<14;i++){const a=i*2.399,r=6+i*1.25;c.at(Math.cos(a)*r,Math.sin(a)*r*.9-1,i).banner(i%2?A:B,1.4+.8*(i%3))}
  for(let i=0;i<7;i++){const a=i*2.1+1,r=5+i*2.1;body(c,c.X+Math.cos(a)*r,c.Z+Math.sin(a)*r*.9,'man',i,undefined,{...dress('man',i),robe:i%2?A:B})}
  if(c.done())return
  const pairs=[],spots=[[-4,9],[5,6],[-9,3],[1,0],[9,-2],[-5,-6],[5,-9],[-1,-14],[-11,-12],[11,-13]]
  const kind=s=>({...dress('hat',s),robe:s?A:B,accent:s?'#d8ccb0':'#b9c4d0',body:'#2b2826',hat:'#3a332c',unarmed:false,weapon:'katana',steel:'#cfd4d6'})
  for(const [x,z] of spots){const a=rnd(0,6.283),q=[0,1].map(s=>{const p=c.person({name:'',look:kind(s),dx:x+Math.sin(a+s*PI)*.95,dz:z+Math.cos(a+s*PI)*.95,yaw:a+PI+s*PI,brave:true,work:'Sword_Regular_A'});p.draw(true);p.t=rnd(0,1);return p});pairs.push({q,x:c.X+x,z:c.Z+z,t:rnd(0,1),n:0})}
  // Whoever comes close with a blade out is one more enemy to both of them.
  const turn=p=>{p.over=true;for(const q of p.q){const e=foe(c,'Duelist',q.pos.x,q.pos.z,{aware:true,yaw:q.yaw});e.rank={...e.rank,look:q.look_};e.redress({...e.rank.look});c.people.splice(c.people.indexOf(q),1);land.people.splice(land.people.indexOf(q),1);q.remove()}}
  let rain=1.5,drops=[];const cuts=['Sword_Regular_A','Sword_Regular_B','Sword_Regular_C','Sword_Block']
  c.stop=async()=>{
   if(c.over)return;c.over=true;fx.burst(at(c.X,c.Z-21.2,1.7),{count:60,color:'#d8ccb0',speed:4,up:2,life:.9});for(const p of pairs)if(!p.over)for(const q of p.q){q.set('Idle_Loop');q.draw(false);q.face0=Math.atan2(c.X-q.pos.x,c.Z-20-q.pos.z)}
   await wait(1.6);land.run(async t=>{await t.say('a soldier','We heard the drum. Nobody told us why.');await t.say('','Two flags. The same hand sewed both.')});won(c,'Two armies and one drum. Both of them belong to Isamu. He lets them practice on each other.',3,60)
  }
  c.use({dx:0,dz:-20.4,r:2.6,urgent:true,label:()=>'Cut the drum',when:()=>!c.over,act:()=>c.stop()})
  c.tick(dt=>{
   if(c.over)return
   for(const p of pairs){if(p.over)continue;p.t-=dt;if(p.t<=0){p.t=rnd(.55,1.15);const s=p.n++%2;p.q[s].set(cuts[Math.floor(rnd(0,3))]);p.q[1-s].set('Sword_Block');const m=new V(p.x,H(p.x,p.z)+1.25,p.z);if(Math.hypot(P.pos.x-p.x,P.pos.z-p.z)<24)fx.burst(m,{count:9,color:'#ffd9a0',speed:4,life:.25})}
    const d=Math.hypot(P.pos.x-p.x,P.pos.z-p.z);if(d<(P.drawn||P.run>.5?3.4:1.9)&&!P.dead)turn(p)}
   if(!c.told&&far(c)<26&&!land.busy){c.told=true;hud.hint('Shift: go slowly. Nobody here looks up for that');land.after(6,async()=>hud.hint(''))}
   if(far(c)<24&&!P.dead&&!land.busy){rain-=dt;if(rain<=0){rain=rnd(.5,1.1);const a=rnd(0,6.283),r=rnd(0,3.2),x=P.pos.x+P.vel.x*.9+Math.sin(a)*r,z=P.pos.z+P.vel.z*.9+Math.cos(a)*r;drops.push({x,z,t:1.05,b:0})}}
   for(const d of drops){d.t-=dt;d.b-=dt;if(d.b<=0&&d.t>0){d.b=.17;fx.ring(at(d.x,d.z,.07),'#ff5a3c',1.1,.2)}
    if(d.t<=.16&&!d.shown){d.shown=true;fx.slash(at(d.x,d.z,1.8),PI/2,{length:3.6,width:.03,color:'#ffe3c8',life:.2})}
    if(d.t<=0){fx.burst(at(d.x,d.z),{count:8,color:'#8d7a5c',speed:2,up:1.5,life:.4});if(Math.hypot(P.pos.x-d.x,P.pos.z-d.z)<1&&!(P.safe>0)&&!P.dead)fight.hurt({pos:new V(d.x+.1,P.pos.y,d.z),rank:{}},.6)}}
   drops=drops.filter(d=>d.t>0)
  })
  c.onLeave=()=>{hud.hint('');gone(c)}
 })

 // ================= Ren · your hat, your robe =================
 scene('cedar',c=>{
  for(const [a,d,y] of [[.5,17,0],[2.4,18,0],[3.9,16,0]]){const s=c.house(a,d,5.5,4.5,{wall:'#2a2624',roof:'#1d1a19',ruin:1,lit:false});if(s)body(c,s.door[0],s.door[1],a>3?'woman':'man',Math.round(a),a)}
  for(let k=0;k<7;k++){const a=k*.9+.3;c.at(Math.cos(a)*(7+k%3*3),Math.sin(a)*(7+k%3*3)).post(0,0,5+k%3,.35,'#3a2c26');c.b.round(0,0,.45)}
  if(c.done()){body(c,c.X,c.Z-2,'man',1);return}
  c.person({name:'a woman',look:dress('woman',1),dx:1,dz:14,yaw:0,work:'Fixing_Kneeling',brave:true,talk:async(t,q)=>t.say(q.name,c.caught?'…':'You came back. There is nobody left.')})
  const man=foe(c,'Duelist',c.X,c.Z-8,{yaw:0,facing:0,name:'the other hat',greet:''});man.rank={...man.rank,look:{...mine,ghost:false}};man.redress({...mine});man.max=man.hp=5
  const posts=[[0,-8],[13,-13],[16,2],[6,11],[-8,12],[-15,0],[-12,-12]].map(([x,z])=>c.free(c.X+x,c.Z+z));let leg=0,run=false,rest=0,traps=0,trail=0
  c.tick(()=>{if(!c.looked&&far(c)<17&&!land.busy){c.looked=true;land.glance(man.pos,3)}});man.struckWas=man.struck;man.struck=function(...a){return this.aware?this.struckWas(...a):(stand(),'blocked')}
  const stand=()=>{if(man.aware)return;c.caught=true;man.stop(.1);fight.alert(man);fx.ring(at(man.pos.x,man.pos.z),'#e9e6da',3,.4)}
  man.patrol=function(dt){
   const d=this.pos.distanceTo(P.pos);if(this.move)return this.tick(dt)
   if(!run){this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},Math.atan2(P.pos.x-this.pos.x,P.pos.z-this.pos.z),.2);if(d<9&&!P.dead&&(rest-=dt)<=0){run=true;leg=(leg+1)%posts.length}return}
   if(d<2.3)return stand()
   const g=new V(posts[leg].x-this.pos.x,0,posts[leg].z-this.pos.z),D=g.length();trail-=dt;if(trail<=0){trail=.22;fx.burst(at(this.pos.x,this.pos.z),{count:3,color:'#8d8678',speed:.7,up:.8,life:.6})}
   if(D<1){if(d>11){run=false;rest=.5}else leg=(leg+1)%posts.length;if(traps<2&&leg%3===2){traps++;for(const s of [-1,1]){const m=foe(c,'Masked',P.pos.x+s*4.5,P.pos.z-3,{aware:true});fx.burst(chest(m),{count:30,color:'#1c1916',speed:2,life:.6});m.wait=1}}return}
   this.locomote(dt,{dir:g.normalize(),speed:this.pace.run*(traps>1?.74:.84),run:1,sneak:0},undefined,.16)
  }
  man.onFall=()=>{c.caught=true;land.after(1.4,async t=>{await t.say('','Under the hat, a farmer. The sword is tied to his hand.');const a=rnd(0,6.283),g=foe(c,'Duelist',c.X+Math.cos(a)*15,c.Z-13,{name:''});g.redress({...mine});still(g);g.struck=()=>'passed';Object.defineProperty(g,'solid',{get:()=>false});g.unseen_=true;land.glance(g.pos,3.4);await wait(2.4);fight.puff(g,90);gone(c);won(c,'A man in my hat burned these houses. He was a farmer. Ren dresses them and lets them go.',3,50)})}
  c.onLeave=()=>gone(c)
 })

 // ================= Daigo · sit and eat =================
 scene('blossom',c=>{
  c.at(0,-2).box(0,.42,0,1.5,.1,9,'#5c3a2a');for(const z of [-3.8,0,3.8])c.b.box(0,0,z,1.1,.42,.2,'#3a2620');c.b.wall(0,0,.8,4.5);seat(c.b,c.X,c.Z+3.4,PI,0);c.at(0,-2);for(let i=0;i<9;i++)c.b.add(new THREE.SphereGeometry(.16,9,6,0,6.283,0,1.5).rotateX(PI),['#a7874d','#7d4a3a','#b9b2a0'][i%3],(i%2?.36:-.36),.68,-3.8+i*.95)
  c.at(-8,-7).jars(6);c.at(8,-7).crates(5);c.at(-9,4).crates(4);for(const x of [-5.5,5.5])c.at(x,-9).banner('#b59a58',4.4);for(const x of [-5,5])c.at(x,5).stoneLamp(true)
  const thin=[[-2.2,-3.8,0],[2.2,-2.6,1],[-2.2,-.6,2],[2.2,.8,3]].map(([x,z,i])=>c.person({name:'a servant',look:dress(i%2?'woman':'man',i,{size:.9}),dx:x,dz:z,yaw:x<0?PI/2:-PI/2,work:'Fixing_Kneeling',brave:true,talk:async(t,q)=>t.say(q.name,c.done()?'We buried the rest of it.':'Do not ask what it is.')}))
  if(c.done())return
  const D=sins.find(s=>s.sin==='Gluttony'),dead=()=>!!F()['sin:Gluttony'],men=[[-6,-6],[6,-5],[-7,3],[7,4]].map(([x,z],i)=>{const e=foe(c,i?'Recruit':'Captain',c.X+x,c.Z+z,{name:'his guard',calls:false});still(e);e.rank={...e.rank,calls:false};e.facing=Math.atan2(-x,-z);return e})
  let him=null;if(!dead()){him=foe(c,rankOf(D),c.X,c.Z-7.4,{yaw:0,fixed:true});him.patrol=function(dt){if(!this.move)this.play(eating);this.tick(dt)};him.struck=()=>{rise();return 'blocked'};him.unseen_=true}
  const leave=()=>{if(!him)return;const h=him;him=null;fight.puff(h,90);if(fight.enemies.includes(h)){h.remove();fight.enemies.splice(fight.enemies.indexOf(h),1)}}
  const rise=()=>{if(c.up)return;c.up=true;land.shot=null;hud.hint('');P.locked=false;P.rooted=false;P.stop(.1);P.draw(true);c.offs?.forEach(f=>f());c.seat=false;leave();for(const e of men)if(e.dead===undefined){e.stop(.1);fight.alert(e)}}
  let sign=0,killer=null
  // The only question at this table is when you stop sitting.
  c.draw=()=>{if(!c.seat||c.up)return;if(sign>0&&killer){sign=0;P.safe=1;rise();P.play(draw_);const k=killer;fx.slash(chest(k),.2,{length:4.5,width:.1,color:'#ffffff',life:.4});fight.freeze=.16;k.hp=0;k.die();c.clean=true;hud.sub(D.name,'Good. You were hungry.',2.4)}else rise()}
  c.use({dx:0,dz:3.9,r:2,urgent:true,label:()=>dead()?'Look at the table':'Sit down',when:()=>!c.up&&!c.seat&&men.every(e=>!e.aware),act:async t=>{
   if(dead())return t.say('','Somebody has set it again.')
   await t.fade(.3);c.seat=true;P.at(c.X,c.Z+3.4,PI);P.sure=null;P.draw(false);P.locked=true;P.play(sitting);land.shot={pitch:34,yaw:0,distance:12.5,fog:[16,44],ahead:[0,0,-3],ease:.4};await t.fade(0);listen(c,'mousedown',()=>c.draw());meal()}})
  const meal=async()=>{
   const on=()=>c.seat&&!c.up;hud.sub(D.name,'Sit. Eat.',2);await wait(2.2);if(!on())return;hud.hint('Click: draw your sword');P.hp=P.maxHp;hud.sub('','The meat is warm.',2.6);await wait(3.4);if(!on())return
   killer=men[0];killer.patrol=function(dt){if(this.move)return this.tick(dt);const g=new V(c.X-this.pos.x,0,c.Z+4.9-this.pos.z),q=g.length();if(q>.25)this.locomote(dt,{dir:g.normalize(),speed:1.3,run:0,sneak:.6},undefined,.2);else{this.there=true;this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},PI,.2)}}
   hud.sub('','There is a ring in it. It is still on.',3.2);{let w=0;await until(dt=>(w+=dt)>15||killer.there||!on())}if(!on())return;await wait(rnd(.5,2.2));if(!on())return
   killer.play(raise);sign=1.05;{let b=0;await until(dt=>{sign-=dt;b-=dt;if(b<=0){b=.16;fx.ring(at(P.pos.x,P.pos.z,.1),'#ff3326',1.6,.2)}return sign<=0||!on()})}
   if(!on())return;sign=0;P.safe=0;rise();fight.hurt(killer,1.5)
  }
  c.tick(()=>{if(c.seat&&!c.up)P.locked=true,P.safe=Math.max(P.safe,.1);if(c.up&&!c.done()&&men.every(e=>e.dead!==undefined)&&!P.dead){won(c,c.clean?'I ate at Daigo’s table until his man stood behind me. Then I stopped eating.':'I sat at Daigo’s table. I know where the meat came from.',c.clean?3:2,c.clean?70:40);befriend('Hanada',1);for(const p of thin){p.set('Idle_Loop')}}})
  c.onLeave=()=>{if(c.seat&&!c.up){land.shot=null;P.locked=false;hud.hint('')}c.offs?.forEach(f=>f());gone(c)}
 })

 // ================= Sōen · twice a day =================
 scene('shore',c=>{
  const tide=world.u.tide,G=H(c.X,c.Z),top=G+1.15,high=c.free(c.X+8,c.Z-22),spots=[[0,0],[-6,3],[6,4],[-3,-6],[5,-5],[0,8]]
  for(const [x,z] of spots){c.at(x,z).post(0,-.4,2.4,.1,'#3f3a33');c.b.round(0,-.4,.14)}for(let i=0;i<10;i++){const a=i*.63;c.at(Math.cos(a)*11,Math.sin(a)*11).post(0,-.4,1.5+.5*(i%3),.08,'#4d4a40')}
  if(c.done()){spots.forEach(([x,z],i)=>{if(!(F().cells||[]).includes(i))body(c,c.X+x+.4,c.Z+z+.3,'man',i)});return}
  let t=-1,saved=[],down=0,risen=0;const held=spots.map(([x,z],i)=>{const p=c.person({name:'a prisoner',look:dress(['man','woman','old'][i%3],i,{robe:'#6d6a60'}),dx:x+.35,dz:z+.35,yaw:i,work:'Fixing_Kneeling',bound:true,brave:true});p.i=i
   c.use({x:p.pos.x,z:p.pos.z,r:1.8,urgent:true,label:()=>'Cut the rope',when:()=>p.bound&&p.dead===undefined&&!c.over,act:()=>{p.bound=false;p.stop(.3);p.set('Idle_Loop');p.home.set(high.x,H(high.x,high.z),high.z);p.follow_=p.home.clone().add(new V((i%3)*1.1-1.1,0,(i>>1)*.9));saved.push(i);fx.burst(chest(p),{count:10,color:'#c9b990',speed:2,life:.4})}});return p})
  c.start=()=>{t=0;hud.sub('a prisoner','It is coming back.',2.6)}
  c.tick(dt=>{
   if(t<0){if(far(c)<15&&!land.busy)c.start();return}
   if(!c.over){t+=dt;const k=Math.min(1,t/52);tide.value=top*k;hud.timer('The tide',1-k)
    if(risen<3&&t>[10,24,38][risen]){risen++;for(let i=0;i<2;i++){const a=rnd(0,6.283),x=c.X+Math.cos(a)*9,z=c.Z+Math.sin(a)*9,e=foe(c,'Drowned',x,z,{aware:true});e.emerge?.();fx.burst(at(x,z,.3),{count:34,color:'#bfe6f2',speed:3,up:3,life:.7})}}
    for(const p of held)if(p.bound&&p.dead===undefined&&tide.value>H(p.pos.x,p.pos.z)+.95){p.dead=0;p.play(lying);for(let i=0;i<4;i++)world.ripple(p.pos.x+rnd(-.5,.5),p.pos.z+rnd(-.5,.5));fx.burst(chest(p),{count:20,color:'#dff4ff',speed:1,up:1.4,life:1})}
    if(k>=1||held.every(p=>!p.bound||p.dead!==undefined)){c.over=true;hud.timer(null);down=tide.value;F().cells=saved;const n=saved.length;if(P.dead)return;land.after(2.4,async q=>{await q.say('',n===6?'Six ropes. Nobody on them.':n?n+' of six. The water takes the others out and brings them back.':'The water goes out again. They are still there.')});won(c,n+' of six came up from the low cells. The sea does Sōen’s work twice a day.',n>4?3:n>1?2:1,12*n);if(n>2)befriend('Isohama',1)}
   }else if(down>0){down=Math.max(0,down-dt*.09);tide.value=down}
  })
  c.onLeave=()=>{tide.value=0;hud.timer(null);gone(c)}
 })

 // ================= Ayame · stand still =================
 scene('snow',c=>{
  const night=()=>world.night>.55,L=15,lamps=[[-9,12,.5,-.3],[9,-1,.56,.4],[-9,-14,.62,1]].map(([x,z,w,p],i)=>{c.at(x,z).tower(4.6);return {x:c.X+x,z:c.Z+z,side:Math.sign(-x),w,p,i,on:true,hold:0}})
  for(const [x,z] of [[0,17],[-3,10],[4,7],[-1,1],[4,-3],[-3,-5],[1,-11],[-4,-14],[3,-18]]){c.at(x,z,x*.4).add(new THREE.DodecahedronGeometry(1.25).scale(1,1,.95),'#7a7d82',0,.45,0);c.b.round(0,0,1.05)}
  for(let i=0;i<7;i++){const p=c.person({name:'',look:dress(['man','woman','child','old'][i%4],i,{robe:'#8d989f',body:'#6a757c'}),dx:-4.5+i*1.5,dz:-25.4+.5*(i%2),yaw:0,brave:true});p.bound=true;p.fx.gone.value=.12;if(i%2)p.carry=1}
  if(c.done())return
  for(const l of lamps){const g=new THREE.CircleGeometry(L,18,-.115,.23).rotateX(-PI/2),q=g.attributes.position;{const n=q.count,C=new Float32Array(n*3),c0=new THREE.Color('#ffdca0');for(let i=0;i<n;i++){const k=i===0?1:.55;C[i*3]=c0.r*k;C[i*3+1]=c0.g*k;C[i*3+2]=c0.b*k}g.setAttribute('color',new THREE.BufferAttribute(C,3))}
   // The beam on the snow is letters that light by chance (glowMat), strongest at the lamp, not a flat solid wedge.
   l.m=new THREE.Mesh(g,glowMat);l.m.renderOrder=3;l.base=q.array.slice();l.m.frustumCulled=false;l.m.visible=false;c.b.group.add(l.m)
   l.eye=new THREE.Mesh(new THREE.SphereGeometry(.3,10,8),new THREE.MeshBasicMaterial({color:'#ffdca0'}));l.eye.position.set(l.x,H(l.x,l.z)+5.4,l.z);c.b.group.add(l.eye)
   c.use({x:l.x+l.side*2.1,z:l.z,r:1.9,urgent:true,label:()=>'Cut the lamp rope',when:()=>l.on&&night()&&!c.done(),act:()=>{l.on=false;l.m.visible=l.eye.visible=false;fx.burst(new V(l.x,H(l.x,l.z)+4,l.z),{count:50,color:'#ffcf8a',speed:3,life:.9})}})}
  c.use({dx:0,dz:22.5,r:2.4,label:()=>'Wait for the dark',when:()=>!night(),act:async t=>{await t.fade(1);if(state.clock>.9)state.days++;state.clock=.93;world.day=.93;world.daylight(1);save();await t.fade(0)}})
  let a=0,end=false;c.lamps=lamps;c.sees=(l,wide=.115)=>{const x=P.pos.x-l.x,z=P.pos.z-l.z,d=Math.hypot(x,z),o=Math.atan2(Math.sin(Math.atan2(-z,x)-l.a),Math.cos(Math.atan2(-z,x)-l.a));return d>1.6&&d<L&&Math.abs(o)<wide&&!world.hidden({x:l.x+l.side*1.7,z:l.z},P.pos)}
  c.tick(dt=>{
   const dark=night();a+=dt;for(const l of lamps){l.eye.visible=l.on&&dark;l.m.visible=l.on&&dark;if(!l.on||!dark)continue
    const mid=l.side>0?0:PI;if(l.hold>0){l.hold-=dt;const to=Math.atan2(-(P.pos.z-l.z),P.pos.x-l.x);l.a+=Math.atan2(Math.sin(to-l.a),Math.cos(to-l.a))*Math.min(1,dt*3)}else l.a=mid+Math.sin(a*l.w+l.p*3)*.95
    {const red=l.hold>0;if(l.red_!==red){l.red_=red;const C=l.m.geometry.attributes.color,c0=new THREE.Color(red?'#ff7a5a':'#ffdca0');for(let i=0;i<C.count;i++){const k=i===0?1:.55;C.setXYZ(i,c0.r*k,c0.g*k,c0.b*k)}C.needsUpdate=true}}
    // The beam lies on the snow, so it has to follow the ground.
    const q=l.m.geometry.attributes.position,C=Math.cos(l.a),S=Math.sin(l.a);for(let i=0;i<q.count;i++){const x=l.base[i*3],z=l.base[i*3+2],X=l.x+x*C+z*S,Z=l.z-x*S+z*C;q.setXYZ(i,X,H(X,Z)+.22,Z)}q.needsUpdate=true
    if(!c.done()&&!P.dead&&c.sees(l)){l.seen=(l.seen||0)+dt;if(l.seen>.32&&!(l.hold>0)&&!(l.rest>a)){c.spotted=(c.spotted||0)+1;l.hold=2;l.rest=a+5;l.shots=2;l.next=.55;fx.ring(at(P.pos.x,P.pos.z),'#ff7a5a',2.4,.4);hud.pain()}}else l.seen=0
    if(l.hold>0&&l.shots&&(l.next-=dt)<=0){l.shots--;l.next=.5;if(!world.hidden({x:l.x+l.side*1.7,z:l.z},P.pos))fight.shoot(new V(l.x+l.side*.6,H(l.x,l.z)+4.6,l.z),P)}}
   if(!end&&!c.done()&&P.pos.z<c.Z-21.5&&Math.abs(P.pos.x-c.X)<12&&!P.dead&&(dark||lamps.every(l=>!l.on))){end=true;for(const l of lamps)l.hold=0;land.after(.8,async t=>{await t.say('','They did what she told them. They stood still.')});won(c,'Seven people at the end of the lamp road, frozen on their feet. Ayame told them the light would pass.',3,50);for(const l of lamps)l.on=false}
  })
 })
}
