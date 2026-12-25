// The great blows of the bosses. Nothing is drawn on the ground (Jonathan, 2026-12-23): his guard shows it, then the light on the steel.
// Red light: dash. Blue light: block at the last moment. No light: block. There is no rolling and no running, so nothing here asks for it.
import * as THREE from 'three'
import {blow,blows} from './enemy.js'
import {glyphs} from './ascii.js'
const V=THREE.Vector3,PI=Math.PI,ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)},rnd=(a,b)=>a+(b-a)*Math.random()
export const RED='#ff3326',BLUE='#a9dcff'
const C='Sword_Regular_C',crouch=t=>[t,'Crouch_Idle_Loop',0,t]
// Crouch, go up with the sword raised, come down with it.
const jump=(low,air,o)=>blow([crouch(low),[.16,C,.25,.5],[air-.28,C,.5,.56],[.12,C,.56,.7],[.35,C,.7,1],[.8,C,1.1,1.95]],low+air,{k:'leap',red:true,slam:true,still:true,fair:true,low,air,...o})
const throwB=(w,o)=>blow([[w*.78,'Sword_Regular_B',0,.14],[w*.22,'Sword_Regular_B',.14,.29],[.16,'Sword_Regular_B',.29,.5],[.65,'Sword_Regular_B_Rec',.2,.98]],w,{k:'b',ranged:true,still:true,special:'wave',glint:true,...o})
const throwA=(w,o)=>blow([[w*.75,'Sword_Regular_A',0,.13],[w*.25,'Sword_Regular_A',.13,.25],[.14,'Sword_Regular_A',.25,.433],[.65,'Sword_Regular_A_Rec',.1,.95]],w,{k:'a',ranged:true,still:true,special:'wave',...o})
// The high stance. He holds it, shows the line, then crosses it in one step.
const RUSH=.2
const charge=(w,o)=>blow([[w-RUSH,'Sword_Idle',0,w-RUSH],[RUSH,C,.56,.72],[.3,C,.72,1],[.75,C,1.1,1.95]],w,{k:'charge',red:true,still:true,fair:true,special:'charge',stance:w-RUSH,run:8,wide:.95,reach:8,sweep:[w-RUSH,w+.12],tail:!!o?.parry,...o,...(o?.parry?{red:false}:{})})
// Everything he has, straight down.
const slam=(w,o)=>blow([[w*.5,C,.25,.545],[w*.34,C,.545,.56],[w*.16,C,.56,.7],[.3,C,.7,1],[.8,C,1.1,1.95]],w,{k:'over',red:true,slam:true,fair:true,reach:3,big:true,stick:1.4,...o})
// Each entry makes a fresh string. Numbers default to the First Shogun's.
export const special={
 leap:({low=.5,air=.75,up=5,reach=2.7,stick=1.3,at}={})=>[jump(low,air,{leap:up,reach,big:true,stick,at})],
 leaps:()=>[jump(.5,.75,{leap:5,reach:2.7,next:.35}),jump(.35,.7,{leap:5,reach:2.7,big:true,stick:1.5})],
 wave:(w=.9)=>[throwB(w)],
 waves:(w=.9,v=.6)=>[throwB(w,{next:.1}),throwA(v)],
 ring:(w=1,reach=3.5)=>[blows.cutB(w,{reach,still:true,big:true,spin:true,fair:true})],
 charge:(w=.9,o)=>[charge(w,{big:true,stick:1.2,...o})],
 // More than one crossing. Only the last one leaves him open.
 charges:(...w)=>(w.length?w:[.95,.7]).map((t,i,l)=>charge(t,i<l.length-1?{next:.22}:{big:true,stick:1.4})),
 slam:(w=1,o)=>[slam(w,o)],
 // From the low guard, across the whole field in one cut. It can be met: F as he arrives.
 pass:(w=1.1,o)=>[charge(w,{parry:true,big:true,stick:1.3,...o})],
 // Many quick cuts in one breath, and the point at the end.
 flurry:(n=4,w=.36)=>[...Array.from({length:n},(_,i)=>(i%2?blows.cutB:blows.cutA)(i?w:.5,{next:i===n-1?.26:.15})),blows.thrust(.62,{red:false,parry:true,reach:3.8,big:true,stick:1})],
 // The one that kills. Long to start, honest about where it lands, and it does not forgive.
 heaven:()=>[jump(1.5,2,{leap:17,reach:4.2,kills:true,fair:false,stick:2.3})]
}
const crescent=c=>glyphs(new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}),{cell:[.07,.11],space:'rest',gap:.2})
// Adds the special attacks to a boss. Everything runs on game time, so slow motion slows it too.
export function heaven(e,fight){
 const P=fight.player,fx=fight.effects,scene=fight.scene,H=(x,z)=>e.constructor.world?.height(x,z)??e.pos.y
 let waves=[],dir=new V(0,0,1),gone=0,passed=false,now=null,from=new V(),to=new V(),left_=false,glint=0,run=0
 const ink=e.rank.look.trail||'#ffffff',pale=e.rank.spirit?'#f2fbff':ink,wound=(b,k=1)=>fight.hurt(e,Math.min(e.damage(b)*k,P.maxHp*.6)),tell=()=>e.trail.mesh.material.color.set(ink)
 const end=()=>{for(const w of waves){scene.remove(w.m);w.m.geometry.dispose();w.m.material.dispose()}waves=[];fight.sky=false;e.lean=0}
 // Stay on the ground this duel belongs to.
 // He never runs off his own ground. In a duel that is the ring you fight in, not the place where he used to wait: that one can lie outside of it,
 // and then every rush at you was refused and he just stood there (found 2026-12-23, Genzō).
 const slide=(d,n)=>{const A=e.arena,h=A||e.home,q=e.pos.clone().addScaledVector(d,n),R=A?A.r+2.5:11.5,far=p=>Math.hypot(p.x-h.x,p.z-h.z);if(h&&far(q)>R&&far(q)>far(e.pos))return;e.pos.copy(q)}
 const start=b=>{
  now=b;left_=false;e.past_=false;e.early_=b?.run?.12:0;from.copy(e.pos);to.copy(P.pos)
  if(b?.run){gone=0;run=0;passed=false;tell()}
  fight.sky=b?.kills?1.45:b?.run||b?.special==='wave'?1.25:0
 }
 e.special=b=>{
  if(b.special==='charge'&&b.stick)e.stun(b.stick)
  if(b.special==='wave'){
   tell()
   const d=new V(Math.sin(e.goal),0,Math.cos(e.goal)),m=new THREE.Mesh(new THREE.RingGeometry(1.5,2.1,30,1,PI*.08,PI*.84).rotateX(PI/2),crescent(pale))
   m.position.copy(e.pos).addScaledVector(d,-.6);m.position.y+=1;m.rotation.y=Math.atan2(d.x,d.z);m.frustumCulled=false;scene.add(m);waves.push({m,d,go:0,done:false});fight.shake=Math.max(fight.shake,.06)
  }
 }
 e.flying=()=>waves
 const step=dt=>{
  const b=e.blow,live=e.dead===undefined
  if(b!==now)start(b)
  // Nobody else may touch you while he is up there.
  if(live&&b?.kills&&e.t<b.contact)for(const o of fight.hostile)if(o!==e&&!o.attacking)o.wait=Math.max(o.wait,.7)
  // ---- leaps ----
  // He comes down a step short of you, never inside you.
  const beside=()=>{const d=from.clone().sub(P.pos).setY(0),n=d.length();return n>.05?P.pos.clone().addScaledVector(d,Math.min(1.2,n)/n):P.pos.clone()}
  let lift=0
  if(live&&e.move?.air_){const u=Math.min(1,e.t/e.move.air_);lift=e.move.up_*4*u*(1-u)} // a long step back through the air (schools.js)
  if(live&&b?.leap&&e.t<b.contact){
   const t=e.t-b.low,u=t/b.air,left=b.contact-e.t
   if(t<0){
    // Gathering. Everything white around him is pulled in.
    if(b.kills)for(let i=0;i<2;i++){const a=rnd(0,6.283),r=rnd(2.2,3.6),p=new V(e.pos.x+Math.sin(a)*r,e.pos.y+rnd(.1,2.4),e.pos.z+Math.cos(a)*r);fx.burst(p,{count:1,color:Math.random()<.35?RED:'#ffffff',speed:.1,dir:e.pos.clone().setY(e.pos.y+1.1).sub(p).multiplyScalar(60),up:0,fall:0,life:.6,size:.12})}
    from.copy(e.pos);to.copy(b.at||beside())
   }else{
    if(!left_){left_=true;fx.ring(from.clone().setY(from.y+.1),'#ffffff',b.kills?7:3.5,.5);fx.burst(from.clone().setY(from.y+.2),{count:b.kills?70:30,color:'#e8eef1',speed:5,up:3,life:.7});fight.shake=b.kills?.16:.08}
    // He follows you in the air, then commits. After that he no longer turns.
    const lock=b.kills?.62:.3
    if(b.at)to.copy(b.at);else if(left>lock){const d=beside().sub(to).setY(0),m=Math.min(d.length(),(b.kills?9:7)*dt);if(m>.001)to.addScaledVector(d.normalize(),m)}
    if(b.kills){const up=Math.min(1,t/.4),down=left/.26;lift=b.leap*Math.min(ease(up),down<1?down:1);e.pos.lerpVectors(from,to,ease(t/(b.air-lock)))}
    else{lift=b.leap*4*u*(1-u);e.pos.lerpVectors(from,to,ease(Math.min(1,u*1.15)))}
    e.sure=null;e.pos.y=H(e.pos.x,e.pos.z)
   }
  }
  else if(live&&b?.run&&e.t<b.contact){
   const go=b.contact-RUSH,left=go-e.t
   // Too close to read is too close. He steps back first, if there is room.
   // (e.aimAt: he runs at a spot, not at you. The blind one does, when he has lost you. bell.js)
   const at=e.aimAt?.pos||P.pos
   if(e.t<.45&&e.pos.distanceTo(at)<3.4)slide(e.pos.clone().sub(at).setY(0).normalize(),dt*4.5)
   if(left>.3||dir.lengthSq()<.1)dir.copy(at).sub(e.pos).setY(0).normalize()
   // He ends just behind you, not across the field, so his opening is yours.
   if(left>.3||!run)run=Math.max(4.2,Math.min(b.run,e.pos.distanceTo(at)+2))
   if(left>0)from.copy(e.pos)
   // How long before the end of the rush he is at you. The mark, the dash and the guard are timed for that moment: they used to be timed for the end of it,
   // and from close by the triangle was only there half as long as for any other blow (found 2026-12-25).
   if(!passed){const gap=left>0?e.pos.distanceTo(P.pos):P.pos.clone().sub(from).setY(0).dot(dir),x=Math.max(0,Math.min(1,(gap-1.2)/run));e.early_=RUSH*(.5+Math.sin(Math.asin(1-2*x)/3))}
   else{
    if(!gone){fx.burst(e.pos.clone().setY(e.pos.y+.2),{count:26,color:pale,speed:4,up:2,life:.6});fight.shake=Math.max(fight.shake,.07)}
    const k=run*ease((e.t+dt-go)/RUSH);slide(dir,Math.max(0,k-gone));gone=Math.max(k,.001);e.lean+=(.8-e.lean)*Math.min(1,dt*18)
    for(let i=0;i<3;i++)fx.burst(e.pos.clone().addScaledVector(dir,-Math.random()*1.5).setY(e.pos.y+rnd(.3,1.6)),{count:1,color:pale,speed:.5,up:.2,fall:0,life:.6,size:.12})
    const d=P.pos.clone().sub(from).setY(0),along=d.dot(dir),side=d.addScaledVector(dir,-along).length(),real=e.pos.clone().sub(from).setY(0).dot(dir)
    if(!passed&&!P.dead&&along>-.4&&along<real+1.2&&along<run+.8){passed=e.past_=true;if(b.parry&&side<b.wide&&fight.guarding(Math.max(.52,e.duel?fight.win(e)+.08:0))){const at=P.pos.clone().setY(P.pos.y+1.3);fx.burst(at,{count:70,color:'#9fe6ff',speed:8});fx.slash(at,.1,{length:9,color:'#bdefff',life:.4});P.gain();P.perfect=true;fight.freeze=.2;fight.shake=.14;e.parried_=(e.parried_||0)+1;e.stun(2)}else if(side<b.wide&&!(P.safe>0))wound(b)}
   }
  }
  else if(run&&!b?.run){run=0;fight.sky=false}
  if(b?.leap&&e.t>=b.contact)fight.sky=false
  e.lift=lift>0?lift:Math.max(0,(e.lift||0)-dt*9)
  if(e.lean&&!(b?.run&&e.t<b.contact))e.lean*=1-Math.min(1,dt*9)
  // One full turn with the blade out.
  e.spin=live&&b?.spin?ease((e.t-b.contact+.22)/.4)*PI*2:0
  // ---- a light along the blade before anything thrown ----
  if(live&&b?.glint&&e.t<b.contact){glint-=dt;if(glint<=0&&e.sword?.parent){glint=.035;const g=e.sword.parent,p=new V(0,0,.2+.75*Math.random()).applyQuaternion(g.quaternion).add(g.position);fx.burst(p,{count:1,color:pale,speed:.4,up:.3,fall:0,life:.4,size:.12})}}
  // ---- flying cuts ----
  for(const w of waves){
   const s=13*dt;w.go+=s;w.m.position.addScaledVector(w.d,s);w.m.position.y+=(H(w.m.position.x,w.m.position.z)+1-w.m.position.y)*.2
   const r=P.pos.clone().sub(w.m.position).setY(0),along=r.dot(w.d),side=r.addScaledVector(w.d,-along).length(),edge=Math.sqrt(Math.max(0,4-side*side))
   if(Math.random()<.7)fx.burst(w.m.position.clone().addScaledVector(w.d,1.6),{count:1,color:pale,speed:1.2,up:.3,fall:1,life:.4,size:.1})
   if(!w.done&&side<1.95&&Math.abs(along-edge)<.55&&!P.dead){
    if(fight.guarding(.48)){w.done=true;w.go=99;const at=P.pos.clone().setY(P.pos.y+1.2);fx.burst(at,{count:46,color:'#9fe6ff',speed:7});fx.slash(at,.3,{length:2.4,color:'#bdefff'});P.gain();fight.freeze=.07;fight.shake=.08}
    else if(P.safe>0){w.done=true;P.gain()}
    else{w.done=true;wound({})}
   }
   w.m.material.opacity=Math.min(1,(17-w.go)/5)
  }
  waves=waves.filter(w=>{if(w.go<17)return true;scene.remove(w.m);w.m.geometry.dispose();w.m.material.dispose();return false})
  if(!live||P.dead)end()
 }
 const contact=e.onContact;e.onContact=m=>{contact(m);if(m.kills){const p=e.pos.clone();fx.ring(p.clone().setY(p.y+.12),'#ffffff',10,.9);fx.ring(p.clone().setY(p.y+.14),RED,6,.6);fx.burst(p.clone().setY(p.y+.3),{count:170,color:'#ffffff',speed:11,up:5,life:1,size:.14});fight.shake=.4;fight.freeze=.1}}
 const update=e.update.bind(e),remove=e.remove.bind(e),stun=e.stun.bind(e)
 e.update=(dt,...a)=>{step(dt);update(dt,...a);if(e.blow?.run&&e.dead===undefined&&e.blow.contact-RUSH-e.t<.3)e.goal=Math.atan2(dir.x,dir.z)}
 e.remove=()=>{end();remove()}
 // Nothing reaches him in the air.
 e.stun=s=>{if(e.lift>.8&&e.blow?.leap&&e.t<e.blow.contact)return;stun(s)}
}
