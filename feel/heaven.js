// The First Shogun's own attacks. Each one is shown on the ground before it lands.
// Red on the ground: get out of it. Pale blue: it can be blocked.
import * as THREE from 'three'
import {blow,blows} from './enemy.js'
import {glyphs} from './ascii.js'
import {moves} from './player.js'
const V=THREE.Vector3,PI=Math.PI,ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)},rnd=(a,b)=>a+(b-a)*Math.random()
export const RED='#ff3326',BLUE='#a9dcff'
const C='Sword_Regular_C',crouch=t=>[t,'Crouch_Idle_Loop',0,t]
// Crouch, go up with the sword raised, come down with it.
const jump=(low,air,o)=>blow([crouch(low),[.16,C,.25,.5],[air-.28,C,.5,.56],[.12,C,.56,.7],[.35,C,.7,1],[.8,C,1.1,1.95]],low+air,{red:true,slam:true,still:true,fair:true,low,air,...o})
const throwB=(w,o)=>blow([[w*.78,'Sword_Regular_B',0,.14],[w*.22,'Sword_Regular_B',.14,.29],[.16,'Sword_Regular_B',.29,.5],[.65,'Sword_Regular_B_Rec',.2,.98]],w,{ranged:true,still:true,special:'wave',glint:true,...o})
const throwA=(w,o)=>blow([[w*.75,'Sword_Regular_A',0,.13],[w*.25,'Sword_Regular_A',.13,.25],[.14,'Sword_Regular_A',.25,.433],[.65,'Sword_Regular_A_Rec',.1,.95]],w,{ranged:true,still:true,special:'wave',...o})
// The high stance. He holds it, shows the line, then crosses it in one step.
const RUSH=.2
const charge=(w,o)=>blow([[w-RUSH,'Sword_Idle',0,w-RUSH],[RUSH,C,.56,.72],[.3,C,.72,1],[.75,C,1.1,1.95]],w,{red:true,still:true,fair:true,special:'charge',stance:w-RUSH,run:8,wide:.95,reach:8,sweep:[w-RUSH,w+.12],...o})
const quake=(w,o)=>blow([[w*.5,C,.25,.545],[w*.34,C,.545,.56],[w*.16,C,.56,.7],[.3,C,.7,1],[.8,C,1.1,1.95]],w,{red:true,slam:true,still:true,fair:true,quake:8.5,reach:2.5,...o})
// Each entry makes a fresh string. Numbers default to the First Shogun's.
export const special={
 leap:({low=.5,air=.75,up=5,reach=2.7,stick=1.3,at}={})=>[jump(low,air,{leap:up,reach,big:true,stick,at})],
 leaps:()=>[jump(.5,.75,{leap:5,reach:2.7,next:.35}),jump(.35,.7,{leap:5,reach:2.7,big:true,stick:1.5})],
 wave:(w=.9)=>[throwB(w)],
 waves:(w=.9,v=.6)=>[throwB(w,{next:.1}),throwA(v)],
 ring:(w=1,reach=3.5)=>[blows.cutB(w,{reach,still:true,big:true,spin:true,fair:true})],
 rain:(count=7,w=1)=>[blow([[w*.6,C,.25,.545],[w*.5,C,.545,.56],[count*.27,C,.56,.57],[.2,C,.57,.7],[.7,C,1.1,1.95]],w,{red:true,still:true,special:'rain',glint:true,count})],
 charge:(w=.9,o)=>[charge(w,{big:true,stick:1.2,...o})],
 // More than one crossing. Only the last one leaves him open.
 charges:(...w)=>(w.length?w:[.95,.7]).map((t,i,l)=>charge(t,i<l.length-1?{next:.22}:{big:true,stick:1.4})),
 quake:(w=1.1,o)=>[quake(w,{big:true,stick:1.4,...o})],
 // The one that kills. Long to start, honest about where it lands, and it does not forgive.
 heaven:()=>[jump(1.5,2,{leap:17,reach:4.2,kills:true,fair:false,stick:2.3})]
}
// The word for death, written where he will land. Only the deadly leap carries it.
let word=null
const death=()=>{if(!word){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='bold 220px "Hiragino Mincho ProN","Yu Mincho","MS Mincho","Noto Serif CJK JP",serif';g.fillText('死',128,138);word=new THREE.CanvasTexture(c)}return word}
// A circle on the ground that fills until the blow lands.
class Mark{
 constructor(scene,r,color,kills){
  this.g=new THREE.Group();this.r=r;const m=o=>glyphs(new THREE.MeshBasicMaterial({color,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,opacity:o}),{cell:[.07,.12],space:'rest',gap:.12})
  this.rim=new THREE.Mesh(new THREE.RingGeometry(r*.94,r,56).rotateX(-PI/2),m(.95));this.fill=new THREE.Mesh(new THREE.CircleGeometry(r*.94,40).rotateX(-PI/2),m(.3));this.g.add(this.rim,this.fill);this.scene=scene;scene.add(this.g)
  if(kills){const q=new THREE.Mesh(new THREE.PlaneGeometry(r*1.25,r*1.25).rotateX(-PI/2),glyphs(new THREE.MeshBasicMaterial({map:death(),color:'#ffffff',transparent:true,depthWrite:false}),{cell:[.1,.15],exact:true,space:'rest',gap:.5}));q.position.y=.03;q.renderOrder=3;this.word=q;const o=new THREE.Mesh(new THREE.RingGeometry(r*1.04,r*1.07,56).rotateX(-PI/2),m(.95));this.out=o;this.g.add(q,o)}
 }
 at(x,y,z,k,hot){this.g.position.set(x,y+.14,z);this.fill.scale.setScalar(Math.max(.02,Math.min(1,k)));this.fill.material.opacity=hot?.6:.32}
 remove(){this.scene.remove(this.g);for(const m of [this.rim,this.fill,this.word,this.out].filter(Boolean)){m.geometry.dispose();m.material.dispose()}}
}
// A lane on the ground that fills toward you.
class Lane{
 constructor(scene,long,wide,color=RED){
  this.g=new THREE.Group();const m=o=>glyphs(new THREE.MeshBasicMaterial({color,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,opacity:o}),{cell:[.07,.12],space:'rest',gap:.12}),flat=(w,l,x,z,mat)=>{const q=new THREE.Mesh(new THREE.PlaneGeometry(w,l).rotateX(-PI/2).translate(x,0,z),mat);this.g.add(q);return q}
  const edge=m(.95);flat(.09,long,-wide,long/2,edge);flat(.09,long,wide,long/2,edge);flat(wide*2,.09,0,long,edge);this.fill=flat(wide*1.9,long,0,long/2,m(.3));this.scene=scene;scene.add(this.g)
 }
 at(x,y,z,yaw,k,hot){this.g.position.set(x,y+.15,z);this.g.rotation.y=yaw;this.fill.scale.z=Math.max(.02,Math.min(1,k));this.fill.material.opacity=hot?.6:.32}
 remove(){this.scene.remove(this.g);for(const q of this.g.children){q.geometry.dispose();q.material.dispose()}}
}
const steel=glyphs(new THREE.MeshBasicMaterial({color:'#ffffff'}),{cell:[.05,.08],space:'rest',gap:.6})
const crescent=c=>glyphs(new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}),{cell:[.07,.11],space:'rest',gap:.2})
// Every ordinary red blow is written on the ground too: a lane for a thrust, a circle for everything else.
export class Ground{
 constructor(fight){this.fight=fight;this.marks=new Map()}
 clear(){for(const q of this.marks.values())q.mark.remove();this.marks.clear()}
 step(){
  const F=this.fight
  for(const e of F.enemies){
   const b=e.blow,on=e.dead===undefined&&e.attacking&&b.red&&!b.parry&&!(b.leap||b.quake||b.run||b.special||b.ranged||b.summon)&&!e.foe&&!e.fake&&!e.unseen_&&!(e.untold&&e.left>e.window*e.untold)&&!(F.wail&&e.left>e.window*.55);let q=this.marks.get(e)
   if(q&&(!on||q.b!==b)){q.mark.remove();this.marks.delete(e);q=null}
   if(!on)continue
   const r=b.reach*e.span;if(!q)this.marks.set(e,q={b,mark:b.lane?new Lane(F.scene,r,b.lane,RED):new Mark(F.scene,r,RED)})
   const k=e.t/b.contact,hot=e.left<.25;b.lane?q.mark.at(e.pos.x,e.pos.y,e.pos.z,e.goal,k,hot):q.mark.at(e.pos.x,e.pos.y,e.pos.z,k,hot)
  }
  for(const [e,q] of this.marks)if(!F.enemies.includes(e)){q.mark.remove();this.marks.delete(e)}
 }
}
// Adds the special attacks to a boss. Everything runs on game time, so slow motion slows it too.
export function heaven(e,fight){
 const P=fight.player,fx=fight.effects,scene=fight.scene,H=(x,z)=>e.constructor.world?.height(x,z)??e.pos.y
 let mark=null,waves=[],rain=[],quakes=[],dir=new V(0,0,1),gone=0,passed=false,now=null,from=new V(),to=new V(),left_=false,glint=0,run=0
 const ink=e.rank.look.trail||'#ffffff',pale=e.rank.spirit?'#f2fbff':ink,wound=(b,k=1)=>fight.hurt(e,Math.min(e.damage(b)*k,P.maxHp*.6)),tell=()=>e.trail.mesh.material.color.set(ink)
 const unmark=()=>{mark?.remove();mark=null}
 const end=()=>{unmark();for(const w of waves){scene.remove(w.m);w.m.geometry.dispose();w.m.material.dispose()}for(const s of rain){s.mark.remove();if(s.m){scene.remove(s.m);s.m.geometry.dispose()}}for(const q of quakes)q.mark.remove();waves=[];rain=[];quakes=[];fight.sky=false;e.lean=0}
 // Stay on the ground this duel belongs to.
 const slide=(d,n)=>{const h=e.home,q=e.pos.clone().addScaledVector(d,n);if(h&&q.distanceTo(h)>11.5&&q.distanceTo(h)>e.pos.distanceTo(h))return;e.pos.copy(q)}
 const start=b=>{
  unmark();now=b;left_=false;from.copy(e.pos);to.copy(P.pos)
  // drawn as large as what they hit: reach times his span
  if(b?.leap)mark=new Mark(scene,b.reach*e.span,RED,b.kills);else if(b?.spin)mark=new Mark(scene,b.reach*e.span,BLUE)
  else if(b?.quake)mark=new Mark(scene,b.reach*e.span,RED)
  else if(b?.run){mark=new Lane(scene,b.run,b.wide,b.parry?BLUE:RED);gone=0;run=0;passed=false;tell();fx.ring(e.pos.clone().setY(e.pos.y+.1),ink,2.2,.45)}
  fight.sky=b?.kills?1.45:b?.run||b?.special==='wave'?1.25:0
 }
 e.quake=b=>{const at=e.pos.clone().addScaledVector(new V(Math.sin(e.goal),0,Math.cos(e.goal)),1);quakes.push({at,r:b.reach*.7,far:b.quake,mark:new Mark(scene,1,RED)});fx.burst(at.clone().setY(at.y+.2),{count:60,color:'#b9a58a',speed:6,up:4,life:.8})}
 e.special=b=>{
  if(b.special==='charge'&&b.stick)e.stun(b.stick)
  if(b.special==='wave'){
   tell()
   const d=new V(Math.sin(e.goal),0,Math.cos(e.goal)),m=new THREE.Mesh(new THREE.RingGeometry(1.5,2.1,30,1,PI*.08,PI*.84).rotateX(PI/2),crescent(pale))
   m.position.copy(e.pos).addScaledVector(d,-.6);m.position.y+=1;m.rotation.y=Math.atan2(d.x,d.z);m.frustumCulled=false;scene.add(m);waves.push({m,d,go:0,done:false});fight.shake=Math.max(fight.shake,.06)
  }
  if(b.special==='rain')rain.push(...Array.from({length:b.count||7},(_,i)=>({wait:i*.27,t:0})).map(s=>({...s,mark:{remove(){}}})))
 }
 e.flying=()=>waves
 const step=dt=>{
  const b=e.blow,live=e.dead===undefined
  if(b!==now)start(b)
  // Nobody else may touch you while he is up there.
  if(live&&b?.kills&&e.t<b.contact)for(const o of fight.hostile)if(o!==e&&!o.attacking)o.wait=Math.max(o.wait,.7)
  // ---- leaps ----
  let lift=0
  if(live&&b?.leap&&e.t<b.contact){
   const t=e.t-b.low,u=t/b.air,left=b.contact-e.t
   if(t<0){
    // Gathering. Everything white around him is pulled in.
    if(b.kills)for(let i=0;i<2;i++){const a=rnd(0,6.283),r=rnd(2.2,3.6),p=new V(e.pos.x+Math.sin(a)*r,e.pos.y+rnd(.1,2.4),e.pos.z+Math.cos(a)*r);fx.burst(p,{count:1,color:Math.random()<.35?RED:'#ffffff',speed:.1,dir:e.pos.clone().setY(e.pos.y+1.1).sub(p).multiplyScalar(60),up:0,fall:0,life:.6,size:.12})}
    from.copy(e.pos);to.copy(b.at||P.pos)
   }else{
    if(!left_){left_=true;fx.ring(from.clone().setY(from.y+.1),'#ffffff',b.kills?7:3.5,.5);fx.burst(from.clone().setY(from.y+.2),{count:b.kills?70:30,color:'#e8eef1',speed:5,up:3,life:.7});fight.shake=b.kills?.16:.08}
    // He follows you in the air, then commits. After that the circle no longer moves.
    const lock=b.kills?.62:.3
    if(b.at)to.copy(b.at);else if(left>lock){const d=P.pos.clone().sub(to).setY(0),m=Math.min(d.length(),(b.kills?9:7)*dt);if(m>.001)to.addScaledVector(d.normalize(),m)}
    else if(!b.locked_){b.locked_=true;fx.ring(to.clone().setY(H(to.x,to.z)+.12),RED,b.reach*1.25,.35)}
    if(b.kills){const up=Math.min(1,t/.4),down=left/.26;lift=b.leap*Math.min(ease(up),down<1?down:1);e.pos.lerpVectors(from,to,ease(t/(b.air-lock)))}
    else{lift=b.leap*4*u*(1-u);e.pos.lerpVectors(from,to,ease(Math.min(1,u*1.15)))}
    e.sure=null;e.pos.y=H(e.pos.x,e.pos.z)
   }
   mark?.at(to.x,H(to.x,to.z),to.z,e.t/b.contact,left<(b.kills?.62:.3))
  }else if(live&&(b?.spin||b?.quake)&&e.t<b.contact){const d=b.quake?1:0;mark?.at(e.pos.x+Math.sin(e.goal)*d,e.pos.y,e.pos.z+Math.cos(e.goal)*d,e.t/b.contact,b.contact-e.t<.25)}
  else if(live&&b?.run&&e.t<b.contact){
   const go=b.contact-RUSH,left=go-e.t
   // Too close to read is too close. He steps back first, if there is room.
   if(e.t<.45&&e.pos.distanceTo(P.pos)<3.4)slide(e.pos.clone().sub(P.pos).setY(0).normalize(),dt*4.5)
   if(left>.3||dir.lengthSq()<.1)dir.copy(P.pos).sub(e.pos).setY(0).normalize()
   // He ends just behind you, not across the field, so his opening is yours.
   if(left>.3||!run)run=Math.max(4.2,Math.min(b.run,e.pos.distanceTo(P.pos)+2))
   if(left>0)from.copy(e.pos)
   else{
    if(!gone){fx.burst(e.pos.clone().setY(e.pos.y+.2),{count:26,color:pale,speed:4,up:2,life:.6});fight.shake=Math.max(fight.shake,.07)}
    const k=run*ease((e.t+dt-go)/RUSH);slide(dir,Math.max(0,k-gone));gone=Math.max(k,.001);e.lean=.8
    for(let i=0;i<3;i++)fx.burst(e.pos.clone().addScaledVector(dir,-Math.random()*1.5).setY(e.pos.y+rnd(.3,1.6)),{count:1,color:pale,speed:.5,up:.2,fall:0,life:.6,size:.12})
    const d=P.pos.clone().sub(from).setY(0),along=d.dot(dir),side=d.addScaledVector(dir,-along).length(),real=e.pos.clone().sub(from).setY(0).dot(dir)
    if(!passed&&!P.dead&&along>-.4&&along<real+1.2&&along<run+.8){passed=true;if(b.parry&&side<b.wide&&P.move===moves.block&&P.t<.5){const at=P.pos.clone().setY(P.pos.y+1.3);fx.burst(at,{count:70,color:'#9fe6ff',speed:8});fx.slash(at,.1,{length:9,color:'#bdefff',life:.4});P.gain(2);P.perfect=true;fight.freeze=.2;fight.shake=.14;e.parried_=(e.parried_||0)+1;e.stun(2)}else if(side<b.wide&&!(P.safe>0))wound(b)}
   }
   if(mark){mark.g.scale.z=run/b.run;mark.at(from.x,from.y,from.z,Math.atan2(dir.x,dir.z),e.t/go,left<.3)}
  }
  else if(mark){
   unmark();fight.sky=false
  }
  if(b?.leap&&e.t>=b.contact)fight.sky=false
  e.lift=lift>0?lift:Math.max(0,(e.lift||0)-dt*40)
  if(e.lean&&!(b?.run&&e.t<b.contact))e.lean*=1-Math.min(1,dt*9)
  // One full turn with the blade out.
  e.spin=live&&b?.spin?ease((e.t-b.contact+.22)/.4)*PI*2:0
  // ---- a light along the blade before anything thrown ----
  if(live&&b?.glint&&e.t<b.contact){glint-=dt;if(glint<=0&&e.sword?.parent){glint=.035;const g=e.sword.parent,p=new V(0,0,.2+.75*Math.random()).applyQuaternion(g.quaternion).add(g.position);fx.burst(p,{count:1,color:b.special==='rain'?RED:pale,speed:.4,up:.3,fall:0,life:.4,size:.12})}}
  // ---- flying cuts ----
  for(const w of waves){
   const s=13*dt;w.go+=s;w.m.position.addScaledVector(w.d,s);w.m.position.y+=(H(w.m.position.x,w.m.position.z)+1-w.m.position.y)*.2
   const r=P.pos.clone().sub(w.m.position).setY(0),along=r.dot(w.d),side=r.addScaledVector(w.d,-along).length(),edge=Math.sqrt(Math.max(0,4-side*side))
   if(Math.random()<.7)fx.burst(w.m.position.clone().addScaledVector(w.d,1.6),{count:1,color:pale,speed:1.2,up:.3,fall:1,life:.4,size:.1})
   if(!w.done&&side<1.95&&Math.abs(along-edge)<.55&&!P.dead){
    if(P.move===moves.block&&P.t<.45){w.done=true;w.go=99;const at=P.pos.clone().setY(P.pos.y+1.2);fx.burst(at,{count:46,color:'#9fe6ff',speed:7});fx.slash(at,.3,{length:2.4,color:'#bdefff'});P.gain(1);fight.freeze=.07;fight.shake=.08}
    else if(P.safe>0){w.done=true;P.gain(1)}
    else{w.done=true;wound({})}
   }
   w.m.material.opacity=Math.min(1,(17-w.go)/5)
  }
  waves=waves.filter(w=>{if(w.go<17)return true;scene.remove(w.m);w.m.geometry.dispose();w.m.material.dispose();return false})
  // ---- a ring running out along the ground ----
  for(const q of quakes){
   q.r+=dt*7.5;q.mark.g.scale.set(q.r,1,q.r);q.mark.at(q.at.x,q.at.y,q.at.z,.02,false);q.mark.fill.visible=false;q.mark.rim.material.opacity=Math.min(.95,(q.far-q.r)/2)
   if(Math.random()<.8){const a=rnd(0,6.283);fx.burst(new V(q.at.x+Math.sin(a)*q.r,q.at.y+.1,q.at.z+Math.cos(a)*q.r),{count:2,color:'#b9a58a',speed:1.5,up:2,life:.4})}
   const d=Math.hypot(P.pos.x-q.at.x,P.pos.z-q.at.z);if(!q.done&&Math.abs(d-q.r)<.35&&!P.dead){q.done=true;if(!(P.safe>0))wound({});else P.gain(1)}
  }
  quakes=quakes.filter(q=>{if(q.r<q.far)return true;q.mark.remove();return false})
  // ---- swords out of the sky, one after another, each where you stand ----
  // 1.1 m and 1.15 s: a fighter who keeps walking (combat pace, ~1 m/s) is out of each circle before its sword lands.
  for(const s of rain){
   s.wait-=dt;if(s.wait>0)continue
   if(!s.m){s.x=P.pos.x;s.z=P.pos.z;s.y=H(s.x,s.z);s.mark=new Mark(scene,1.1,RED);s.m=new THREE.Mesh(new THREE.BoxGeometry(.07,1.7,.025),steel);s.m.rotation.set(rnd(-.15,.15),rnd(0,3),rnd(-.15,.15));scene.add(s.m)}
   s.t+=dt;const T=1.15,d=T-s.t;s.m.position.set(s.x,s.y+.65+Math.max(0,d)*26,s.z);s.m.visible=d<.5
   if(d>0)s.mark.at(s.x,s.y,s.z,s.t/T,d<.2)
   else if(!s.hit){s.hit=true;s.mark.remove();fx.burst(new V(s.x,s.y+.2,s.z),{count:26,color:'#ffffff',speed:4.5,up:2,life:.5});fx.ring(new V(s.x,s.y+.1,s.z),'#ffffff',1.6,.3);if(!P.dead&&!(P.safe>0)&&Math.hypot(P.pos.x-s.x,P.pos.z-s.z)<1.1)wound({},.8)}
   else if(s.t>T+.7){scene.remove(s.m);s.m.geometry.dispose();s.gone=true}
  }
  rain=rain.filter(s=>!s.gone)
  if(!live||P.dead)end()
 }
 const contact=e.onContact;e.onContact=m=>{contact(m);if(m.kills){const p=e.pos.clone();fx.ring(p.clone().setY(p.y+.12),'#ffffff',10,.9);fx.ring(p.clone().setY(p.y+.14),RED,6,.6);fx.burst(p.clone().setY(p.y+.3),{count:170,color:'#ffffff',speed:11,up:5,life:1,size:.14});fight.shake=.4;fight.freeze=.1}}
 const update=e.update.bind(e),remove=e.remove.bind(e),stun=e.stun.bind(e)
 e.update=(dt,...a)=>{step(dt);update(dt,...a);if(e.blow?.run&&e.dead===undefined&&e.blow.contact-RUSH-e.t<.3)e.goal=Math.atan2(dir.x,dir.z)}
 e.remove=()=>{end();remove()}
 // Nothing reaches him in the air.
 e.stun=s=>{if(e.lift>.8&&e.blow?.leap&&e.t<e.blow.contact)return;stun(s)}
}
