// The Headless One. He was an officer once. They took his head, and he has found it again: it hangs by its hair from his left hand and does the looking for him.
// He swings it, and he throws it at you with its mouth open. Knock it away at the last moment and he stands there blind, feeling his way back to it.
// His great attack: he throws it over you. Where it lands, a body grows out of its hair, and you stand between the two of them. Be gone when they both come, and they cut each other.
// In the last third he puts it back on.
import * as THREE from 'three'
import {blows} from './enemy.js'
import {wear} from './regalia.js'
import {glyphs} from './ascii.js'
import {S,CUT,SCHOOLS,teach} from './schools.js'
import {POSE} from './stances.js'
import {special,RED,BLUE} from './heaven.js'
import {lone,byHand,melt,Rope,keep,body,others} from './lone.js'
import * as sfx from './sfx.js'
const V=THREE.Vector3,PI=Math.PI,TAU=PI*2,UP=new V(0,1,0),NECK=1.52,rnd=(a,b)=>a+(b-a)*Math.random(),ease=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)},flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),{cutA,cutB,over,thrust}=blows
const EYE='#e2ff8a',HAIR='#17130f',BLOOD='#c8261e'
export const BLIND={stun:1.5,most:4.6,cut:1.35}
// ---------------- what he wears ----------------
wear['set:Head']=(K,f)=>{
 f.hat.visible=false;K.cuirass('#3d4d41','#b4583a');K.shoulders('#3d4d41','#b4583a',.25,4);K.skirt('#3d4d41','#b4583a',7,3)
 K.put('neck',new THREE.CylinderGeometry(.056,.07,.07,12),K.mat('#5a1512',{gap:.2}),[0,.0,0]);K.put('neck',new THREE.CylinderGeometry(.05,.054,.012,12),K.glow(BLOOD,.8),[0,.036,0])
 for(const [x,z,l,a] of [[.03,.05,.5,0],[-.045,.045,.34,.3],[.06,-.02,.26,1.4]])K.strip('neck',[x,.03,z],.035,l,'#7e1a16',{rows:8,a,lit:true,gap:.35})
 K.strip('spine003',[0,.19,-.16],.44,1.0,'#6a2019',{flare:1.35,rows:11,cols:5,gap:.12})}
// ---------------- how he stands ----------------
const held={left:[.4,-.36,.34]},R=(k,o)=>()=>CUT[k]({left:[.42,-.4,-.05],...o})
Object.assign(POSE,{
 headside:S([-.44,-.52,.1],[-.12,-.3,.9],{drop:.12,turn:-.25,lean:.06,len:.42,wide:.26,...held}),
 headtail:S([-.5,-.44,-.24],[-.3,-.1,-.9],{drop:.17,turn:-.6,lean:.1,len:.5,lead:'L',left:[.3,-.2,.5]}),
 headhigh:S([-.3,.34,-.04],[-.1,.5,-.8],{drop:.09,turn:-.35,lean:-.06,lead:'L',len:.44,left:[.32,-.12,.46]}),
 headpoint:S([-.42,-.24,-.2],[.06,0,1],{drop:.2,turn:-.85,lean:.08,len:.54,lead:'L',left:[.26,-.1,.52]}),
 headclash:S([-.32,-.36,.3],[-.05,.3,.95],{drop:.14,turn:-.3,len:.44,left:[.42,-.3,.3]}),
 // He holds it up, so that it can see you.
 headtalk:S([-.42,-.62,.06],[0,-.9,.3],{drop:.02,lean:.0,len:.14,wide:.18,left:[.16,.06,.46]}),
 headgrope:S([-.42,-.6,.2],[-.1,-.7,.6],{drop:.26,turn:0,lean:.5,len:.34,wide:.26,left:[.16,-.56,.56]})})
SCHOOLS.Head={clash:'headclash',high:'headhigh',side:'headside',tail:'headtail',point:'headpoint',one:true,away:'hop',
 a:[R('kesa'),R('rise'),R('flat')],b:[R('liftL'),R('flatL'),R('back')],over:[()=>CUT.cleave()],thrust:[R('reach')],charge:[R('flat')],
 walk:(e,dt,k)=>({dir:k.round(e.side).addScaledVector(k.to,(k.far-3.9)*.6),speed:1.5}),sway:[.04,.9]}
// ---------------- the head ----------------
export const face=()=>{
 const skin=melt([new THREE.SphereGeometry(.108,20,16).scale(.86,1.12,1),new THREE.CylinderGeometry(.062,.05,.075,12).translate(0,-.1,.03),new THREE.ConeGeometry(.019,.062,5).rotateX(-.35).translate(0,-.018,.112),new THREE.BoxGeometry(.142,.018,.034).translate(0,.034,.09),...[1,-1].flatMap(s=>[new THREE.SphereGeometry(.024,8,6).scale(1.25,.7,1).translate(s*.056,-.036,.082),new THREE.SphereGeometry(.02,8,6).scale(.6,1.3,1).translate(s*.097,-.01,-.004)])]),
  hair=melt([new THREE.SphereGeometry(.12,18,12,0,TAU,0,PI*.52).scale(.92,1.1,1.02).rotateX(-.55).translate(0,.012,-.012),...[1,-1].map(s=>new THREE.BoxGeometry(.03,.2,.1).translate(s*.1,-.05,-.03))]),
  mouth=melt([new THREE.BoxGeometry(.062,.03,.02).translate(0,-.082,.1)]),lit=melt([1,-1].map(s=>new THREE.BoxGeometry(.036,.013,.016).rotateZ(s*.3).translate(s*.042,.012,.1))),jaw=new THREE.BoxGeometry(.09,.032,.085).translate(0,-.15,.05)
 return {skin,hair,mouth,lit,jaw}}
class Head{
 constructor(e,fight,land){
  Object.assign(this,{e,fight,P:fight.player,land,p:e.pos.clone().add(new V(.4,.5,.3)),v:new V(),at:'hand',q:new THREE.Quaternion(),open:0,t:0,spin:0})
  const G=face(),M=(c,gap=.2,fine)=>glyphs(new THREE.MeshStandardMaterial({color:c,roughness:.7}),fine?{cell:[.0105,.0175],gap,space:'rest',exact:true}:{cell:[.02,.034],gap,space:'rest'}),B=c=>new THREE.MeshBasicMaterial({color:c})
  this.g=new THREE.Group();for(const [k,m] of [['skin',M('#e6dfc4',.5,true)],['hair',M('#3a3026',.1)],['mouth',B('#4a0c08')],['lit',B(EYE)],['jaw',M('#e6dfc4',.5,true)]]){this[k]=new THREE.Mesh(G[k],m);this[k].frustumCulled=false;this.g.add(this[k])}this.g.scale.setScalar(1.24)
  const lock=()=>new THREE.BoxGeometry(.034,.075,.02).translate(0,0,0);this.rope=new Rope(8,.3,{geo:new THREE.CylinderGeometry(.03,.034,.06,6),mat:M('#5b4c3a',.1),turn:.6});this.locks=[[.06,-.04,-.1],[-.06,-.04,-.1],[0,-.06,-.12],[.105,-.06,-.02],[-.105,-.06,-.02]].map(o=>({o:new V(...o),r:new Rope(8,.44,{geo:lock(),mat:M('#54463a',.1),drag:.96,fall:9})}))
  land.scene.add(this.g,this.rope.m,...this.locks.map(l=>l.r.m))}
 floor(x,z){return this.land.world.height(x,z)}
 hand(){return this.e.bone.handL.getWorldPosition(this.h||=new V())}
 // Where it looks: at you, always. up: which way its crown points.
 aim(dt,up,to,k=12){const m=new THREE.Matrix4(),z=to.clone().sub(this.p).normalize(),x=up.clone().cross(z);if(x.lengthSq()<1e-4)x.set(1,0,0);x.normalize();const y=z.clone().cross(x);m.makeBasis(x,y,z);this.q.slerp(new THREE.Quaternion().setFromRotationMatrix(m),1-Math.exp(-dt*k))}
 // Out of his hand and away.
 knock(d,n=6.4){this.at='ground';this.v.copy(d).multiplyScalar(n).setY(4.6);this.spin=14;this.axis=new V(d.z,0,-d.x);this.held=false;sfx.play('punch',{at:this.p,volume:.9,rate:.7});this.fight.effects.burst(this.p,{count:40,color:BLOOD,speed:5,up:1.5,fall:4,life:.7,size:.1})}
 update(dt){
  if(!dt)return;const {e,P}=this,h=this.hand(),b=e.move?.head?e.move:null,you=P.pos.clone().setY(P.pos.y+1.45),dead=e.dead!==undefined||e.dying_||e.kneels;let up=UP,hair=true,wide=0;this.t+=dt
  if(dead&&this.at!=='ground'&&(e.dead!==undefined)){this.at='ground';this.spin=0;this.v.set(0,0,0)}
  if(this.fly){wide=this.fly(dt)||0;hair=!!this.tied;up=this.up_||UP;this.aim(dt,up,this.see||you)}
  else if(this.at==='neck'){const n=e.bone.neck.getWorldPosition(new V()),q=e.bone.head.getWorldPosition(new V()).sub(n).normalize();this.p.copy(n).addScaledVector(q,.17);this.aim(dt,q,you.clone().lerp(n.clone().add(new V(Math.sin(e.yaw),0,Math.cos(e.yaw))),.4),16);hair=false}
  else if(this.at==='ground'){
   this.v.y-=12*dt;this.p.addScaledVector(this.v,dt);const y=this.floor(this.p.x,this.p.z)+.135;if(this.p.y<y){this.p.y=y;if(this.v.y<-1.6){this.v.y*=-.34;this.v.x*=.6;this.v.z*=.6;this.spin*=.55}else{const s=Math.exp(-dt*3.4);this.v.set(this.v.x*s,0,this.v.z*s);this.spin*=s}}
   if(this.spin>.8)this.q.premultiply(new THREE.Quaternion().setFromAxisAngle(this.axis,this.spin*dt));else if(!dead)this.aim(dt,UP,you,4);hair=false;wide=dead?0:.5+.5*Math.sin(this.t*17)}
  else if(b){
   const c=b.contact,left=c-e.t;if(this.m_!==b){this.m_=b;this.from=null;this.hit=false}
   if(b.head==='flail'){const a=e.t*(8+7*e.t/c),r=.62;if(left>.24)this.p.lerp(h.clone().add(new V(Math.sin(e.yaw)*Math.sin(a)*r,Math.cos(a)*r+.12,Math.cos(e.yaw)*Math.sin(a)*r)),1-Math.exp(-dt*30));else if(left>0){this.from||=this.p.clone();const u=1-left/.24;this.p.lerpVectors(this.from,you.clone().setY(P.pos.y+1.2),u*u);this.p.y+=.7*4*u*(1-u)*.5}else this.p.lerp(h.clone().add(new V(Math.sin(e.yaw)*.5,-.2,Math.cos(e.yaw)*.5)),1-Math.exp(-dt*9));wide=left>0&&left<.4?1:0}
   else{ // bite
    if(left>.3)this.p.lerp(h.clone().add(new V(-Math.sin(e.yaw)*.24,-.1+.1*Math.sin(this.t*40),-Math.cos(e.yaw)*.24)),1-Math.exp(-dt*22));else if(left>0){this.from||=this.p.clone();const u=1-left/.3;this.p.lerpVectors(this.from,you,Math.pow(u,1.2))}else if(left>-.12)this.p.addScaledVector(new V(Math.sin(e.yaw),0,Math.cos(e.yaw)),dt*2);else this.p.lerp(h.clone().setY(h.y-.3),1-Math.exp(-dt*12));wide=left<.6?1:left<1?.5:0;if(left>0&&left<.34&&Math.random()<dt*60)this.fight.effects.burst(this.p,{count:1,color:EYE,speed:.4,fall:0,life:.4,size:.12})}
   up=h.clone().sub(this.p);up=up.lengthSq()>.02&&left<.3?up.normalize().lerp(UP,.6).normalize():UP;this.aim(dt,up,you,22);this.v.set(0,0,0)}
  else{ // it hangs
   this.v.y-=13*dt;this.v.multiplyScalar(Math.exp(-dt*2.2));this.p.addScaledVector(this.v,dt);const d=this.p.clone().sub(h),l=d.length(),L=.36;if(l>L){d.divideScalar(l);this.p.copy(h).addScaledVector(d,L+(l-L)*Math.exp(-dt*22));const o=this.v.dot(d);if(o>0)this.v.addScaledVector(d,-o)}
   up=h.clone().sub(this.p).normalize().lerp(UP,.4).normalize();this.aim(dt,up,you,7);wide=.12+.12*Math.sin(this.t*2.2)}
  this.open+=(wide-this.open)*Math.min(1,dt*18);this.jaw.position.y=-.052*this.open;this.jaw.rotation.x=.35*this.open;this.mouth.scale.y=1+2.6*this.open;this.mouth.position.y=.13*this.open
  this.g.position.copy(this.p);this.g.quaternion.copy(this.q);const shut=dead&&this.t%1>-1;this.lit.visible=!shut
  this.rope.m.visible=hair&&this.g.visible;const top=new V(0,.13,-.02).applyQuaternion(this.q).add(this.p);if(hair){this.rope.len=Math.max(.24,h.distanceTo(top)*1.02);this.rope.update(dt,h,top)}else this.rope.first=true
  for(const l of this.locks){l.r.m.visible=this.g.visible;l.r.update(dt,l.o.clone().applyQuaternion(this.q).add(this.p),null,(x,z)=>this.floor(x,z)-.02)}}
 dispose(){this.rope.dispose();for(const l of this.locks)l.r.dispose();this.g.parent?.remove(this.g);for(const m of this.g.children){m.geometry.dispose();m.material.dispose()}}
}
// ---------------- what he does with it ----------------
const swingL=w=>[[0,S([-.44,-.5,.1],[-.1,-.4,.9],{drop:.1,turn:.2,len:.4,left:[.5,.1,.1]})],[w*.5,S([-.46,-.46,.06],[-.2,-.3,.9],{drop:.12,turn:.6,len:.42,left:[.46,.34,-.12]}),'io'],[w-.2,S([-.4,-.5,.1],[-.2,-.4,.9],{drop:.1,turn:.75,lean:-.1,lead:'L',len:.44,left:[.44,.42,-.2]})],[w,S([-.5,-.44,-.1],[-.5,-.2,.6],{drop:.24,turn:-.4,lean:.26,lead:'L',len:.6,left:[.08,-.02,.66]}),'in'],[w+.2,S([-.5,-.5,-.14],[-.5,-.3,.5],{drop:.27,turn:-.6,lean:.34,lead:'L',len:.62,left:[-.12,-.4,.56]}),'out'],[w+.6,POSE.headside]],
 throwL=w=>[[0,S([-.44,-.5,.1],[-.1,-.4,.9],{drop:.12,turn:.3,len:.42,left:[.4,.0,.2]})],[w-.42,S([-.36,-.44,.3],[0,-.1,1],{drop:.2,turn:.95,lean:-.08,lead:'L',len:.52,left:[.4,.12,-.36]}),'io'],[w-.3,S([-.36,-.44,.3],[0,-.1,1],{drop:.21,turn:1,lean:-.1,lead:'L',len:.54,left:[.4,.14,-.4]})],[w-.14,S([-.5,-.4,-.1],[-.4,0,.8],{drop:.26,turn:-.5,lean:.3,lead:'L',len:.66,left:[.06,-.04,.7]}),'in'],[w+.3,S([-.5,-.42,-.12],[-.4,-.1,.8],{drop:.27,turn:-.5,lean:.32,lead:'L',len:.66,left:[.06,-.1,.7]})],[w+.65,POSE.headside]]
const flail=(w=.8,o)=>byHand(cutB(w,{reach:3.4,head:'flail',...o}),swingL(w)),bite=(w=1.05,o)=>byHand(cutA(w,{reach:8,still:true,head:'bite',parry:true,...o}),throwL(w))
// ---------------- his great attack ----------------
const wake=h=>k=>{const {e,P,fx,fight}=k,H=h.head,O=others(k,'#8d9a78');let man=null
 const more=()=>{if(!man){man=body(fight,{robe:'#5a6440',body:'#2a2f1e',accent:'#8f9f62',hat:'#5a6440',rim:'#8f9f62',steel:'#f0f7cc',trail:EYE,weapon:'katana',set:'Hair',lite:true,size:1},'Head');man.fx.cut.value.set(0,-1,0,-NECK);man.ink_='#a9bf74'}}
 // Over your head in one high throw. It never stops looking at you.
 function*send(p,T=.62){const from=H.p.clone();let t=0;k.act([[0,POSE.headtail],[.26,throwL(1)[2][1],'io'],[.42,throwL(1)[3][1],'in'],[1.4,POSE.headside]],{grip:0});yield*k.wait(.3);const a=H.p.clone();sfx.play('swing_heavy',{at:e,volume:.6,rate:.7});H.tied=false;H.fly=dt=>{t+=dt;const u=Math.min(1,t/T);H.p.lerpVectors(a,p,u);H.p.y+=4*2.1*u*(1-u);return 1};yield*k.wait(T)}
 const wearIt=()=>{H.fly=dt=>{const n=man.bone.neck.getWorldPosition(new V()),q=man.bone.head.getWorldPosition(new V()).sub(n).normalize();H.p.copy(n).addScaledVector(q,.17);H.up_=q;return man.run_?1:.2}}
 return {*run(n){
   more();const own=H.at;yield*k.come(6.4);yield*k.room(4.6);k.light(.4,.45);let p=k.near(k.angle()+PI,4.6,3.2);yield*send(p.clone().setY(k.H(p.x,p.z)+1.62))
   // Out of the ground, a body for it, of nothing but hair.
   for(let i=0;i<4;i++)fx.burst(p.clone().setY(p.y+.2+.4*i),{count:20,color:'#6b7a4c',speed:1.6,up:1.4,fall:-.6,life:.8,size:.12});O.enter(man,p,{stand_:'headhigh',want:.02});wearIt();yield*k.wait(.42)
   const T=[.98,.9,.84][n-1];let side=0
   for(const q of [['him','it','both'],['it','him','it','both'],['him','it','both','it','both']][n-1]){
    if(q==='it'){O.cross(man,T,false,CUT.kesa(),POSE.headtail,{stay:true});yield*k.wait(T+.32)}
    else if(q==='him'){k.tint(BLUE);yield*k.blows(special.pass(T,{run:9,stick:0,big:false}));k.tint(k.ink);yield*k.wait(.05)}
    else{ // Both. From two sides, at the same moment.
     const a=k.angle();p=k.near(a+PI,4.6,3.4);if(p.distanceTo(man.pos)>1.6){O.dust(man);man.at(p.x,p.z,O.face({pos:p}));for(const c of man.cloths)c.first=true;O.dust(man)}yield*k.wait(.16);const r=O.cross(man,T+.12,true,CUT.flat(),POSE.headhigh,{stay:true}),hp=P.hp;k.tint(RED);yield*k.blows(special.charge(T+.1,{run:8.4,big:true,stick:0}),{tail:.12});k.tint(k.ink)
     if(!P.dead&&P.hp>=hp-.01&&r.shot?.past){const at=k.chest(e).lerp(k.chest(man),.5);sfx.play('cut_deep',{at:e,volume:.9});sfx.play('clash',{at:e,volume:.6});fx.burst(at,{count:70,color:BLOOD,speed:7,up:1.2,fall:5,life:.8,size:.11});fx.slash(at,.5,{length:3,color:'#ffffff',life:.25});fight.freeze=Math.max(fight.freeze,.12);fight.shake=Math.max(fight.shake,.2);e.hp=Math.max(1,e.hp-e.max*.05);e.flash?.();yield*k.wait(.5)}
     else yield*k.wait(.25)}
    if(man.pos.distanceTo(e.pos)<2){p=k.near(k.angle()+PI,4.4,3.2);O.dust(man);man.at(p.x,p.z,O.face({pos:p}));for(const c of man.cloths)c.first=true;O.dust(man)}}
   // Home, by the shortest way.
   O.leave(man);const a=H.p.clone();let t=0;H.up_=null;H.fly=dt=>{t+=dt;H.p.lerpVectors(a,own==='neck'?e.bone.head.getWorldPosition(new V()):H.hand().clone().setY(H.h.y-.3),ease(t/.34));return 1};yield*k.wait(.34);H.fly=null;H.at=own;H.v.set(0,0,0);yield*k.wait(.1)},
  draw(dt){if(!k.w&&e.aware)more();O.update(dt)},
  clear(){O.clear();H.fly=null;H.up_=null;H.tied=true;if(H.at!=='neck'&&H.at!=='ground')H.at='hand'},
  gone(){man?.remove();man=null}}}
wear['set:Hair']=(K,f)=>{f.hat.visible=false;for(let i=0;i<9;i++){const a=i/9*TAU;K.strip('spine003',[Math.sin(a)*.17,.2,Math.cos(a)*.13],.13,1.25+.2*(i%2),i%3?'#6d7a4a':'#9dae6a',{flare:1.3,a,rows:11,gap:.3,lit:i%2===0})}for(const s of 'LR')for(const x of [.02,.14])K.strip('upper_arm'+s,[(s==='L'?1:-1)*x,.04,0],.12,.5,'#6d7a4a',{flare:1.1,rows:7,gap:.14})}
// ---------------- where he lies ----------------
function ground(c,h){
 const {land}=h,b=c.b,Q=h.d.r,r=k=>{const n=Math.sin(k*57.9+c.X)*43758.5453;return n-Math.floor(n)}
 for(let i=0;i<13;i++){const a=i/13*TAU+.2,q=Q-1.2-1.6*r(i),x=Math.sin(a)*q,z=Math.cos(a)*q;if(z>Q*.55&&Math.abs(x)<3.4)continue;c.at(x,z,a+PI+.5*(r(i+20)-.5)).grave(.55+.55*r(i+5),r(i)<.5?'#5d5c55':'#4b4d45',.3*(r(i+9)-.5))}
 // His own is open. The lid lies beside it.
 c.at(0,-4.6,.12);b.box(0,.0,0,1.5,.04,2.5,'#050505');for(const [x,z,w,d] of [[-.95,0,.42,2.7],[.95,0,.42,2.7],[0,-1.45,2.3,.4]])b.box(x,-.05,z,w,.2+.12*r(x+z),d,'#3a332b',[0,.04,0]);b.box(1.95,.02,.5,1.2,.09,2.3,'#4b4034',[0,.5,.1]);c.at(0,-6.5,0).add(new THREE.BoxGeometry(.75,1.35,.26),'#5d5c55',0,.6,0,[-.12,0,.1],.6)
 // The block they used.
 c.at(4.7,-3.6,.7);b.box(0,0,0,.95,.42,.6,'#40291f');b.box(0,.42,.12,.95,.05,.36,'#2c1a14');for(let i=0;i<4;i++){const a=.6+i*1.45;c.at(Math.sin(a)*(Q-.4),Math.cos(a)*(Q-.4),a).stoneLamp?.(i%2===0)}
 for(const [x,z,l] of [[-5.6,-5,2.6],[5.9,-6.4,3.1]]){c.at(x,z,0).post(0,0,l,.07,'#3b3128');b.add(new THREE.TorusGeometry(.12,.022,5,10),'#8a7a55',0,l-.12,.06,[0,0,0],.5)}
 h.gone=()=>{h.head?.dispose();h.head=null}
 h.tick=dt=>{const e=h.e;if(e&&h.fight.enemies.includes(e)){if(!h.head||h.head.e!==e){h.head?.dispose();h.head=new Head(e,h.fight,land)}if(e.dead===undefined&&!e.hid)e.fx.cut.value.set(0,-1,0,-NECK);h.head.update(dt)}else if(h.head&&!h.fight.enemies.includes(h.head.e)){h.head.dispose();h.head=null}}
}
const LOOK={robe:'#445449',body:'#1a211c',accent:'#5c1d1a',hat:'#26302a',rim:'#8a4a34',steel:'#ece6d6',trail:'#d9e0c4',sleeve:.7,set:'Head',weapon:'katana',size:1}
export const headless={id:'head',name:'The Headless One',sign:'首',land:'cedar',r:13,points:4,from:2,task:'Find the headless one',why:'In the dark forest, among the old graves.',keep:'head',
 letter:{title:'A letter with blood on it',to:'To my brother',text:'They took an officer\'s head for something he did not do, and they buried him without it.\n\nHe has found it. He carries it by the hair, and it looks around for him. What it sees, he cuts.\n\nKnock it out of his hand. Then he is only a body.'},
 guard:'headclash',pose:'headtalk',way:'across',build:ground,
 make:h=>{const n=h.level(),e=h.fight.spawn({name:'The Headless One',hp:44+4.6*n,rest:[.55,1.05],pace:2.7,boss:true,skilled:true,armored:true,elite:true,look:LOOK,patterns:[[cutA(.5)]]},h.c.X,h.c.Z,{aware:false,danger:0,yaw:0});e.home=new V(h.c.X,e.pos.y,h.c.Z);teach(e,'Head');e.kuso_=true;e.fx.cut.value.set(0,-1,0,-NECK);return e},
 begin:(e,h)=>{const n=h.level(),{fight,P,fx}=h,k=1-.012*n,H=()=>h.head;let last=-1,blind=0
  const hand=[()=>[bite(1.05*k)],()=>[cutA(.54*k,{next:.28}),flail(.78*k)],()=>[flail(.8*k,{next:.3}),cutB(.5*k)],()=>[cutB(.52*k,{next:.26}),cutA(.48*k,{next:.3}),bite(.95*k)],()=>[flail(.76*k,{next:.32}),flail(.62*k,{next:.3}),over(.8*k,{red:true,big:true})],()=>[thrust(.62*k,{red:false,parry:true,reach:3.6,next:.3}),flail(.74*k)]],
   worn=[()=>[cutA(.5*k,{next:.24}),cutB(.46*k,{next:.24}),cutA(.46*k,{next:.26}),over(.76*k,{red:true,big:true})],()=>[thrust(.58*k,{red:false,parry:true,reach:3.7,next:.26}),cutB(.5*k)],()=>[cutB(.5*k,{next:.24}),cutA(.46*k,{next:.28}),special.pass(1.0*k,{run:8})[0]],()=>[over(.82*k,{red:true,big:true,next:.4}),cutA(.5*k)]]
  e.arts_=[...hand,...worn]
  lone(e,fight,{school:'Head',n,hard:.2+.05*n,haste:1.05+.015*n,strings:[1,2],tired:.95,great:wake(h),first:[9,11],gap:[22,28],hurt:[1,1.4],bite:.55,
   onPhase:ph=>{if(ph!==3||!H()||H().at==='neck')return;const q=H();q.fly=null;blind=0;e.aimAt=null;q.at='neck';e.retune?.({haste:1.16+.015*n,strings:[2,3],tired:.85});sfx.play('body_fall',{at:e,volume:.5,rate:1.4});fx.burst(e.pos.clone().setY(e.pos.y+1.55),{count:50,color:BLOOD,speed:4,up:1.4,fall:4,life:.8,size:.1})},
   choose:()=>{if(blind>0){e.wait=.3;return true}const l=H()?.at==='neck'?worn:hand;let i;do i=Math.floor(Math.random()*l.length);while(i===last&&l.length>1);last=i;e.begin(l[i]());return true}})
  // Met with the blade in the last moment, it flies out of his hand.
  const deflected=e.deflected;e.deflected=function(from){const b=this.blow||this.move,hit=fight.perfect_&&b?.head&&H()?.at==='hand'&&!this.sig_,r=deflected.call(this,from);if(!hit)return r
   const d=P.pos.clone().sub(this.pos).setY(0).normalize(),s=Math.random()<.5?1:-1;H().p.copy(fight.chest(P)).addScaledVector(d,-.6);H().knock(new V(-d.x*.35+d.z*s,0,-d.z*.35-d.x*s).normalize());this.pattern=null;this.stun(BLIND.stun);blind=BLIND.most;return true}
  const struck=e.struck;e.struck=function(d,from,o={}){return blind>0&&!o.lethal&&this.dead===undefined?struck.call(this,d*BLIND.cut,from,{...o,pierce:true}):struck.call(this,d,from,o)}
  const pace=e.pace_;e.pace_=dt=>blind>0&&H()&&!e.sig_?{dir:H().p.clone().sub(e.pos).setY(0).normalize(),speed:flat(H().p,e.pos)>.7?1.7:0}:pace?.(dt)
  const update=e.update.bind(e);e.update=(dt,...a)=>{if(blind>0){blind-=dt;const q=H();if(e.dead!==undefined||e.kneels||!q||q.at!=='ground')blind=0
     else{e.aimAt={pos:q.p};if(!e.opened&&!e.move)e.stand_='headgrope';if(!e.opened&&flat(q.p,e.pos)<.95||blind<=0){blind=0;q.at='hand';q.v.set(0,0,0);e.stand_=null;e.wait=Math.max(e.wait,.35);sfx.play('sword_draw',{at:e,volume:.35,rate:.6})}}
     if(blind<=0)e.aimAt=null}
    update(dt,...a)}},
 prize:()=>keep('head')}
