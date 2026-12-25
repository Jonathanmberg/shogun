// The Hundred Eyes (Jonathan, 2026-12-24: "sharingan must be obtained by beating a hidden boss. after you beat him you get it… after a sin is killed, like the fifth,
// it goes on your map, something like "Forbidden art"… you dont go back to the rock"; "he can use it once in the game to give you half health. while he uses it you cannot move").
// A thin man in a robe the color of soot. His own eyes are bandaged. The robe is full of others and they are shut. The more he bleeds, the more of them open, and
// whatever is open looks at you.
//  · What you did to him last he does to you: your own cuts, in your order, with your light on his blade.
//  · Eyes in the air: they open round you, one after another looks at you, and he comes out of it (white: block. red: dash).
//  · Once, when he has lost half of what he had: the red world. This time it is his. You stand there, he walks, he cuts one time, and half of what you have left is gone.
import * as THREE from 'three'
import {state,save,changed,learn,note} from './state.js'
import {blows} from './enemy.js'
import {Cloth} from './cloth.js'
import {wear} from './regalia.js'
import {glyphs} from './ascii.js'
import {S,CUT,SCHOOLS,teach} from './schools.js'
import {POSE} from './stances.js'
import {special,heaven,RED,BLUE} from './heaven.js'
import {tempo} from './tempo.js'
import {vanishing} from './vanish.js'
import {duel} from './duel.js'
import {signature} from './signature.js'
import {blockTime,dashTime} from './fair.js'
import {ABOUT,EYENAME,owned} from './arts.js'
import {eye as world_,openTheirs,shutTheirs} from './sharingan.js'
import {name as keyName} from './keys.js'
import * as sfx from './sfx.js'
const V=THREE.Vector3,PI=Math.PI,TAU=PI*2,rnd=(a,b)=>a+(b-a)*Math.random(),ease=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)},{cutA,cutB,over,thrust}=blows
export const GAZE={at:.55,    // he opens it when this much of his health is left
 takes:.5,                    // of what you still have. It never kills
 walk:1.15,blink:[.62,.5,.62], // seconds: he walks at you, then stands left of you, right of you and behind you
 after:.55}                   // and stands there with his back to you
// ---------------- eyes ----------------
// Every eye there is: on the robe, on the stones, in the air. One almond each, w by h meters. open 0..1, look: where it looks (-1..1), ink: the color of the ring in it.
const SLEEP=[.36,.34,.33],HOT=[1,.13,.1],COLD=[.62,.84,1]
export class Lids{
 constructor(n,{w,h,cell,solid=false,gone}){
  const g=this.g=new THREE.PlaneGeometry(w,h),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<4;i++)uv.setXY(i,p.getX(i),p.getY(i))
  this.n=n;this.open=new Float32Array(n);this.look=new Float32Array(n*2);this.ink=new Float32Array(n*3);this.u={now:{value:0},...(gone?{gone}:{})};for(let i=0;i<n;i++)this.ink.set(HOT,i*3)
  for(const [k,a,s] of [['open',this.open,1],['look',this.look,2],['ink',this.ink,3]]){const q=new THREE.InstancedBufferAttribute(a,s);q.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,q)}
  const f=x=>x.toFixed(4)
  this.m=new THREE.InstancedMesh(g,glyphs(new THREE.MeshBasicMaterial({color:'#ffffff',side:THREE.DoubleSide}),{cell,exact:true,gap:solid?1:.5,line:.6,uniforms:this.u,
   vertexHead:'attribute float open;attribute vec2 look;attribute vec3 ink;varying float vO;varying vec2 vL;varying vec3 vI;',vertex:'vO=open;vL=look;vI=ink;',
   fragmentHead:'uniform float now;varying float vO;varying vec2 vL;varying vec3 vI;',
   // Two lids that meet in a line when it is shut, a white, a ring that turns and a hole.
   fragment:`{vec2 p_=${solid?'vSheet':'(id+.5)*cell'}/vec2(${f(w/2)},${f(h/2)});float k_=1.-p_.x*p_.x,up_=mix(-.2,.92,vO)*k_,lo_=mix(-.2,-.74,vO)*k_,b_=${solid?'.17':'.13'};
    float in_=step(0.,k_)*step(lo_,p_.y)*step(p_.y,up_),lid_=step(-.06,k_)*(1.-smoothstep(b_*.6,b_,min(abs(p_.y-up_),abs(p_.y-lo_))));
    if(in_+lid_<.04)discard;
    vec2 q_=(p_-vL*vec2(.4,.24))*vec2(${f(w/h)},1.);float r_=length(q_),a_=atan(q_.y,q_.x)+now*.7;
    vec3 c_=${solid?'vec3(.34,.3,.27)':'vec3(.86,.82,.78)'}*(1.-.6*smoothstep(.3,1.,abs(p_.x)));
    float ring_=smoothstep(.74,.66,r_),dark_=smoothstep(.1,.05,abs(r_-.68))+smoothstep(.07,.03,abs(r_-.42))*step(.35,abs(sin(a_*2.5)))+smoothstep(.24,.19,r_);
    c_=mix(c_,vI*(${solid?'.7':'1.15'}-.5*r_),ring_);c_*=1.-.93*clamp(dark_,0.,1.)*step(r_,.8);
    outgoingLight=mix(c_*in_*smoothstep(0.,.14,vO),mix(${solid?'vec3(.13,.015,.022)':'vec3(.3,.05,.07)'},${solid?'vec3(.09,.02,.03)':'vI*.7'},smoothstep(.0,.6,vO)),clamp(lid_,0.,1.));}`}),n)
  this.m.frustumCulled=false;const none=new THREE.Matrix4().makeScale(0,0,0);for(let i=0;i<n;i++)this.m.setMatrixAt(i,none)}
 set(i,matrix,open,x,y,ink){this.m.setMatrixAt(i,matrix);this.open[i]=open;this.look[i*2]=x;this.look[i*2+1]=y;if(ink)this.ink.set(ink,i*3)}
 done(dt){this.u.now.value+=dt;this.m.instanceMatrix.needsUpdate=true;for(const k of ['open','look','ink'])this.g.attributes[k].needsUpdate=true}
 dispose(){this.m.parent?.remove(this.m);this.g.dispose();this.m.material.dispose();this.m.dispose()}
}
// Where something looks that sits at p with these axes, when it looks at that point.
const D=new V(),glance=(p,x,y,at)=>{D.copy(at).sub(p).normalize();return [Math.max(-1,Math.min(1,D.dot(x)*1.3)),Math.max(-1,Math.min(1,D.dot(y)*1.3))]}
// ---------------- the eyes he wears ----------------
// They sit on the cloth itself and move with it. It behaves like one more piece of cloth, so everything that hides or takes off his clothes takes them too.
class Worn{
 constructor(f,count){
  this.f=f;this.l=[];this.first=true;this.was_=this.all=0;this.geometry={dispose(){}};const r=(a,b=0)=>{const n=Math.sin(a*127.1+b*311.7)*43758.5453;return n-Math.floor(n)}
  const robe=f.robe,s=f.sleeves;for(let i=0;i<count;i++){const row=2+Math.floor((robe.rows-4)*((i*.5698403+.13)%1));this.l.push({on:robe,i:Math.floor(robe.cols*((i*.7548777+.07)%1)),j:row,s:.72+.75*r(i,1)})}
  for(const k of [0,1])for(let i=0;i<5;i++)this.l.push({on:s[k],i:Math.floor(s[k].cols*((i*.381966+.2*k)%1)),j:2+i%(s[k].rows-3),s:.62+.4*r(i,2+k)})
  for(let i=0;i<13;i++){const a=i*2.399+.4+r(i,7),y=-.04+.34*((i*.5698403+.2)%1);this.l.push({bone:'spine003',at:[Math.sin(a)*(.2-.12*Math.max(0,y-.12)),y,Math.cos(a)*(.162-.1*Math.max(0,y-.12))],a,s:.66+.4*r(i,5)})}
  // The one under the bandage.
  this.l.push({bone:'head',at:[0,.1,.142],a:0,s:1.5,own:true})
  this.l.forEach((q,i)=>{q.th=q.own?9:r(i,9);q.o=0;q.shut=0});this.lids=new Lids(this.l.length,{w:.15,h:.088,cell:[.009,.015],solid:true,gone:f.fx?.gone});this.mesh=this.lids.m;this.bone='hips'
 }
 place(){}shift(){}step(){}
 update(){
  const f=this.f,now=f.fx.uTime.value,dt=Math.max(0,Math.min(.5,now-this.was_))||.004;this.was_=now;const wound=f.max?1-Math.max(0,f.hp)/f.max:0,dead=f.dead!==undefined||f.dying_,at=f.gazeAt_;this.all=f.wide_>0?Math.min(1.3,this.all+dt*1.3):0;const m=this.m||=new THREE.Matrix4(),x=this.x||=new V(),y=this.y||=new V(),z=this.z||=new V(),p=this.p_||=new V(),a=this.a||=new V(),q=this.q_||=new THREE.Quaternion()
  this.l.forEach((e,i)=>{
   // Which of them are open: a few at first, more with every wound, all of them while he looks at you like that.
   let want=dead?0:e.own?(f.bare_?1:0):f.wide_>0&&this.all>=e.th?1:wound*1.12+.1>=e.th?.8:0;if(want&&(e.shut-=dt)<0){if(e.shut<-.13)e.shut=rnd(2.5,8);want=0}
   e.o+=(want-e.o)*Math.min(1,dt*(dead?3:want?7:16))
   if(e.on){const c=e.on,P=c.p,C=c.cols,k=(e.j*C+e.i)*3,l=(e.j*C+(e.i+C-1)%C)*3,r=(e.j*C+(e.i+1)%C)*3,u=((e.j-1)*C+e.i)*3,d=((Math.min(c.rows-1,e.j+1))*C+e.i)*3;let cx=0,cy=0,cz=0;for(let n=0;n<C;n++){const o=(e.j*C+n)*3;cx+=P[o];cy+=P[o+1];cz+=P[o+2]}
    p.fromArray(P,k);y.fromArray(P,u).sub(a.fromArray(P,d)).normalize();x.fromArray(P,r).sub(a.fromArray(P,l)).normalize();z.crossVectors(x,y).normalize();a.set(cx/C,cy/C,cz/C).sub(p);if(z.dot(a)>0){z.negate();x.negate()}y.crossVectors(z,x).normalize();p.addScaledVector(z,.014)}
   else{f.frame(e.bone,q);f.bone[e.bone].getWorldPosition(p);z.set(Math.sin(e.a),0,Math.cos(e.a)).applyQuaternion(q);y.set(0,1,0).applyQuaternion(q);x.crossVectors(y,z).normalize();y.crossVectors(z,x);a.set(...e.at).multiplyScalar(f.size).applyQuaternion(q);p.add(a)}
   const [lx,ly]=at?glance(p,x,y,at):[0,0],s=f.size*e.s*(f.wide_>0?1.22:1)*(e.own&&!f.bare_?0:1);m.makeBasis(x,y,z).scale(a.set(s,s,s)).setPosition(p);this.lids.set(i,m,e.o,lx,ly)})
  this.lids.done(dt)}
}
wear['set:Eyes']=(K,f)=>{
 const m=(c,g=.2)=>K.mat(c,{gap:g}),band='#ded6c6'
 f.hat.visible=false
 // Hair he has not cut since, and the bandage with its two long ends.
 K.put('head',new THREE.SphereGeometry(.128,18,12,0,TAU,0,PI*.56).rotateX(-.5),m('#141118',.14),[0,.112,-.014])
 for(const [x,z,w,l,a] of [[0,-.125,.12,1.02,0],[.075,-.1,.09,.9,-.5],[-.075,-.1,.09,.94,.5],[.118,-.03,.06,.62,-1.2],[-.118,-.03,.06,.66,1.2]])K.strip('head',[x,.12,z],w,l,'#17131b',{flare:1.25,a,rows:12,gap:.14})
 const cloth=K.put('head',new THREE.CylinderGeometry(.136,.137,.064,26,1,true),m(band,.42),[0,.098,.004]);K.put('head',new THREE.CylinderGeometry(.139,.139,.02,26,1,true),m('#c9c0ae',.42),[0,-.012,0],[.16,0,.1],cloth)
 for(const s of [1,-1])K.strip('head',[s*.035,.1,-.14],.05,s>0?.86:1.04,band,{flare:1.1,rows:13,gap:.3})
 K.put('hips',new THREE.TorusGeometry(.172,.014,6,28).rotateX(PI/2).scale(1,1,.84),m('#5d0f18',.3),[0,.1,0]);for(const x of [-.05,.02])K.strip('hips',[x,.1,.15],.05,.62,'#5d0f18',{flare:1.2,rows:9})
 f.lift_=on=>{f.bare_=on;cloth.visible=!on}
 const worn=new Worn(f,f.look_?.lite?16:34);f.hangs.push(worn);f.cloths.push(worn);f.scene.add(worn.mesh)
}
// ---------------- how he holds a sword ----------------
// Loose, in one hand, behind him, as if he had forgotten it. The other hand is always before his chest: two fingers up.
const seal=[.05,-.25,.36]
Object.assign(POSE,{
 eyesside:S([-.46,-.78,-.08],[-.42,-.62,-.5],{drop:.05,turn:-.22,lean:.02,len:.26,wide:.16,left:seal}),
 eyestail:S([-.56,-.62,-.28],[-.62,.12,-.78],{drop:.2,turn:-.62,lean:.2,len:.5,lead:'L',left:[.12,-.22,.42]}),
 eyeshigh:S([-.34,.34,-.06],[-.3,.62,-.72],{drop:.09,turn:-.4,lean:-.07,lead:'L',len:.4,left:[.08,-.2,.42]}),
 eyespoint:S([-.34,-.06,-.16],[.12,-.06,1],{drop:.2,turn:-.85,lean:.08,len:.54,lead:'L',left:[.2,-.16,.5]}),
 eyesclash:S([-.5,-.3,.1],[-.72,.68,.1],{drop:.1,turn:-.3,lean:.02,len:.4,left:[.02,-.12,.34]}),
 eyestalk:S([-.4,-.82,.04],[-.2,-.9,.3],{drop:.01,lean:-.03,len:.16,wide:.13,left:[.04,-.26,.32]}),
 // In the red world: the sword simply hangs, and he does not hurry.
 eyeswalk:S([-.42,-.82,0],[-.28,-.8,.34],{drop:.02,lean:.05,len:.2,wide:.14,left:[.3,-.8,.04]})
})
const O=(k,o)=>()=>CUT[k](o),hand={left:seal},free={left:[.4,-.36,-.06]}
SCHOOLS.Eyes={clash:'eyesclash',high:'eyeshigh',side:'eyesside',tail:'eyestail',point:'eyespoint',one:true,away:'slide',
 a:[O('rise',hand),O('whirl',free),O('kesa',hand)],b:[O('liftL',hand),O('flatL',free),O('back',hand)],over:[O('men')],thrust:[O('reach',{left:[.3,-.36,-.44]})],charge:[O('flat',hand)],
 // Round you, without a sound, and then he stands and lets you look at him.
 walk:(e,dt,k)=>k.t%2.3<1.5?{dir:k.round(e.side).addScaledVector(k.to,(k.far-4.1)*.35),speed:1.7}:null,sway:[.04,1.3]}
const PIC={sign:S([-.5,-.8,-.06],[-.45,-.6,-.45],{drop:.02,lean:-.05,len:.22,wide:.16,left:[.02,-.03,.3]}),
 lift0:S([-.44,-.82,0],[-.3,-.75,.3],{drop:.02,lean:.1,len:.2,wide:.14,left:[.07,.04,.2]}),
 lift1:S([-.44,-.82,0],[-.3,-.75,.3],{drop:.0,lean:-.08,len:.2,wide:.14,left:[.26,-.34,.3]})}
// ---------------- the man ----------------
const LOOK={robe:'#191620',body:'#0e0d11',accent:'#17141b',hat:'#121014',rim:'#7d1420',steel:'#ffecea',trail:'#ff5a64',sleeve:1.18,set:'Eyes',weapon:'katana',size:1}
const rank=n=>{const k=1-.012*Math.max(0,n-5);return {name:'The Hundred Eyes',hp:100+8*Math.max(0,n-5),rest:[.5,1],pace:2.9,boss:true,skilled:true,armored:true,elite:true,look:LOOK,
 patterns:[[cutA(.5*k,{next:.2}),cutB(.42*k,{next:.2}),cutA(.44*k)],[cutB(.5*k,{next:.68}),cutA(.42*k,{next:.2}),cutB(.46*k,{big:true})],[cutA(.46*k,{next:.2}),over(.7*k,{red:true,big:true})],[cutB(.5*k,{next:.3}),thrust(.66*k,{red:false,parry:true,reach:3.6})]]}}
// What you did last: your own cuts, as he does them.
function copying(P){let was=null;const l=[]
 return {see(){const m=P.last_;if(m===was)return;was=m;if(m&&m.contact&&m.nth!==undefined&&!m.far&&!m.pass){l.push(m);if(l.length>4)l.shift()}},get n(){return l.length},
  // The first one a little slower than yours, so that you can see what it is going to be.
  list(){const W=[.6,.44,.46,.62];return l.map((m,i)=>{const last=i===l.length-1,w=W[i],b=(m.nth===1?cutB:m.nth===3?over:cutA)(w,{next:last?undefined:.17,big:last,red:false,copied:true})
   if(!m.keys){delete b.k;return b}
   const s=w/m.contact,t=q=>q<=m.contact?q*s:w+(q-m.contact);b.length=Math.max(b.length,w+.5);b.segments=[[b.length,'Sword_Idle',0,b.length]];b.keys=m.keys.map(([q,p,x])=>[t(q),p,x]).filter(k=>k[0]<=b.length);b.sweep=m.sweep?[t(m.sweep[0]),t(m.sweep[1])]:null;b.grip=m.grip??1;return b})}}}
export function hundred(e,fight,n=5){
 const P=fight.player,fx=fight.effects,seen=copying(P);let k=0,gazed=false
 teach(e,'Eyes');e.perfectWin=blockTime('sin',Math.min(1,n/7));e.redLead=dashTime('sin',Math.min(1,n/7));e.guardRate=.3;e.noCounter=true;e.kuso_=true
 heaven(e,fight);const arts=[()=>special.pass(1.02,{run:9}),()=>special.ring(1,3.4),()=>special.leap({low:.5,air:.72,up:3.4}),()=>special.waves(.92,.62)]
 e.choose=()=>{
  if(!gazed&&e.hp<=e.max*GAZE.at&&!P.dead&&!(P.hidden>0)&&!world_.on&&Math.hypot(e.pos.x-P.pos.x,e.pos.z-P.pos.z)<10&&e.signature){gazed=true;return e.signature('gaze')}
  k++;if(e.due?.())return e.vanish(Math.random()<.25)
  if(k%3===2&&seen.n>1)return e.copy_()
  if(k%4===0)return e.begin(arts[(k/4-1)%arts.length]());e.begin()}
 e.copy_=()=>{e.mine_=1;e.trail.mesh.material.color.copy(P.trail.mesh.material.color);e.wide_=1.2;return e.begin(seen.list())}
 tempo(e,fight,{haste:1.14,strings:[2,3],tired:.78,hold:[.45,1],rows:3,bite:.5})
 duel(e,fight,{opening:false,phases:true,segs:5,allow:4})
 vanishing(e,fight,{ash:'#26222c',pale:'#ff8f96',ring:'#ff5a64',first:13,gap:[17,24],away:[.9,1.6]})
 e.damage=b=>(b?.big?1.5:1.05)*(b?.copied?.9:1)
 const update=e.update.bind(e);e.update=(dt,...a)=>{seen.see();e.gazeAt_=P.pos.clone().setY(P.pos.y+1.45);if(e.wide_>0)e.wide_-=dt;if(e.mine_&&!e.pattern&&!e.gathering&&!e.attacking){e.mine_=0;e.trail.mesh.material.color.set(LOOK.trail)}update(dt,...a)}
 signature(e,'Eyes',fight,{make:great,first:[5.5,7],gap:[11,14]})
 return e
}
// ---------------- what only he does ----------------
function great(k){
 const {e,P,fx,fight,box}=k,sky=new Lids(6,{w:2.3,h:1.3,cell:[.052,.086]}),M=new THREE.Matrix4(),x=new V(),y=new V(0,1,0),z=new V();box.add(sky.m);let up=[],held=false
 const out=()=>{fx.burst(k.chest(e),{count:46,color:'#2b2631',speed:3,fall:-.6,life:.8,size:.15,spread:.6});fx.burst(k.chest(e),{count:16,color:'#ff5a64',speed:4,fall:0,life:.4,size:.1});k.w.gone=true;e.hide(true);sfx.play('vanish',{at:e,volume:.45,rate:1.2})}
 const back=(p,pose,to=k.to)=>{e.pos.set(p.x,k.H(p.x,p.z),p.z);e.sure=null;for(const c of e.cloths)c.first=true;const d=to();e.yaw=e.headYaw=e.goal=Math.atan2(d.x,d.z);k.act([[0,pose],[8,pose]],{grip:0});e.fade=e.turnBack=0;e.from_=null;e.key_=pose;e.trail.list.length=0;e.hide(false);k.w.gone=false;e.fx.gone.value=0;fx.burst(k.chest(e),{count:22,color:'#ff8f96',speed:3,fall:0,life:.4,size:.1})}
 const hold=on=>{if(on===held)return;held=on;P.rooted=P.refuse=on;if(on){P.release?.();P.poise?.(false);P.pressed=P.queued=null;P.onRefuse=null}}
 // Eyes open in the dark round you. He leaves, and comes out of the one that looks at you.
 function*eyes(n){
  const N=[3,4,5][n-1],T=[1.12,.98,.88][n-1];yield*k.come(6.6);yield*k.room(5);k.light(.26,.5);e.wide_=2.4
  k.act([[0,POSE.eyesside],[.45,PIC.sign,'io'],[30,{...PIC.sign,lean:-.02}]],{grip:0});yield*k.wait(.4)
  up=k.round(N,5.2,3.7).map((q,i)=>({foot:q.p.clone(),p:new V(q.p.x,k.H(q.p.x,q.p.z)+rnd(1.75,2.35),q.p.z),o:0,want:.72,wait:.13*i,ink:[...SLEEP],to:SLEEP,s:rnd(.86,1.08)}))
  sfx.play('soot_hum',{at:e,volume:.8,rate:1.3});sfx.play('rattle_bell',{volume:.35,rate:.8});yield*k.wait(.5+.12*N);out()
  // Never the one next to the last one.
  const order=[];{let i=Math.floor(rnd(0,N));const left=new Set(up.keys());while(left.size){while(!left.has(i))i=(i+1)%N;order.push(i);left.delete(i);i=(i+Math.floor(N/2))%N}}
  for(let i=0;i<N;i++){
   const q=up[order[i]],red=i===N-1||n===3&&i===2,run=.62;q.to=red?HOT:COLD;q.want=1.05;q.big=1.18;sfx.play('stab_out',{at:{pos:q.foot},volume:.35,rate:red?.7:1.2})
   k.soon(red,T,{pos:q.p.clone().setY(q.p.y-1.05),size:1});yield*k.wait(T-run*.9)
   back(q.foot,POSE[red?'eyeshigh':'eyespoint']);q.want=0;q.big=1.6;if(k.w.soon)k.w.soon.who=null;fight.glint(e,red?'red':'blue');k.tint(red?RED:BLUE)
   yield*k.blows(red?special.charge(run,{run:9,stick:0,big:true}):special.pass(run,{run:9,stick:0,big:false}),{tail:.16})
   k.tint(k.ink);if(i<N-1){out();yield*k.wait(.16)}}
  yield*k.wait(.1)}
 // Once. He takes the bandage off.
 function*gaze(){
  yield*k.come(6.4);yield*k.room(5.6);k.light(.1,.85,3);e.wide_=1.2
  k.act([[0,POSE.eyesside],[.42,PIC.lift0,'io'],[.62,PIC.lift0],[.92,PIC.lift1,'out'],[8,PIC.lift1]],{grip:0});sfx.play('soot_hum',{at:e,volume:1,rate:.9});yield*k.wait(.66);e.lift_?.(true);e.wide_=9;sfx.play('sword_draw',{at:e,volume:.4,rate:.7});yield*k.wait(.5)
  const total=GAZE.walk+GAZE.blink[0]+GAZE.blink[1]+GAZE.blink[2]+GAZE.after+.5;if(P.dead||!openTheirs(fight,e,total/.9+.6)){e.wide_=0;return}
  hold(true);fight.slow=0;fight.freeze=0
  // He walks at you. Nothing you press does anything.
  e.stand_='eyeswalk';if(e.move)e.stop(.15);k.w.walk=()=>({dir:k.to(),speed:k.far()>2.6?2.1:0});yield*k.wait(GAZE.walk);k.w.walk=null
  // The eye you look with is behind you: he is never where it is not looking.
  const f=P.yaw,at=(a,r)=>{const p=k.near(f+a,r,1.4);return p}
  for(const [i,a,r] of [[0,1.35,2.3],[1,-1.5,2],[2,2.75,2.1]]){
   out();back(at(a,r),i===2?CUT.flat({left:[.3,-.8,.04]})[0]:POSE.eyeswalk);sfx.play('rattle_bell',{clean:true,volume:.6,rate:1.1+.12*i});yield*k.wait(GAZE.blink[i]-(i===2?.24:0))}
  // Through you, and past you.
  const d=k.to(),go=e.pos.clone(),L=k.far()+2.3;k.swing(CUT.flat({left:[.3,-.8,.04]}),.2);let t=0;while(t<.26){t+=yield;const u=ease(t/.26),p=go.clone().addScaledVector(d,L*u);if(Math.abs(k.H(p.x,p.z)-P.pos.y)<1.6){e.pos.x=p.x;e.pos.z=p.z;e.sure=null}e.goal=e.yaw=Math.atan2(d.x,d.z)}
  sfx.play('cut_deep',{clean:true,volume:1});sfx.play('swing_heavy',{clean:true,volume:.8});const c=k.chest();fx.slash(c,.08,{length:7,width:.09,color:'#ffffff',life:.6});fx.burst(c,{count:80,color:'#ff2b20',speed:7,up:1.4,fall:1.6,life:1.1,size:.15,dir:d})
  P.hurt(e.pos.clone().addScaledVector(d,-L*2),P.hp*GAZE.takes);fight.pain=1;fight.shake=Math.max(fight.shake,.3);P.safe=Math.max(P.safe,1.6);e.gave_=(e.gave_||0)+1
  yield*k.wait(GAZE.after,()=>{e.goal=Math.atan2(d.x,d.z)});free_()}
 const free_=()=>{hold(false);shutTheirs();e.wide_=0}
 return {*run(n){if(n==='gaze')yield*gaze();else yield*eyes(n)},
  draw(dt){if(!up.length)return;let live=false
   up.forEach((q,i)=>{if((q.wait-=dt)<0){q.o+=(q.want-q.o)*Math.min(1,dt*(q.want?6:12));q.b=(q.b||1)+((q.big||1)-(q.b||1))*Math.min(1,dt*9)}for(let j=0;j<3;j++)q.ink[j]+=(q.to[j]-q.ink[j])*Math.min(1,dt*9)
    z.copy(P.pos).setY(P.pos.y+1.3).sub(q.p).normalize();x.crossVectors(y,z).normalize();const s=q.o>.02||q.want?q.s*(q.b||1):0;M.makeBasis(x,new V().crossVectors(z,x),z).scale(new V(s,s,s)).setPosition(q.p.x,q.p.y+.05*Math.sin(k.time*1.7+i*2),q.p.z)
    const hot=q.to!==SLEEP;sky.set(i,M,Math.max(0,q.o),hot?0:.7*Math.sin(k.time*.9+i*2.1),hot?0:.3*Math.sin(k.time*1.3+i),q.ink);if(q.o>.02||q.want||q.wait>0)live=true
    if(hot&&q.want&&Math.random()<dt*40){const a=rnd(0,TAU);fx.burst(q.p.clone().addScaledVector(x,Math.cos(a)*1.1).setY(q.p.y+Math.sin(a)*.6),{count:1,color:q.to===HOT?RED:BLUE,speed:.3,up:-.4,fall:.5,life:.7,size:.12})}})
   for(let i=up.length;i<6;i++)sky.set(i,M.makeScale(0,0,0),0,0,0);sky.done(dt);if(!live)up=[]},
  clear(){for(const q of up)q.want=0;if(held||world_.theirs>0)free_();if(e.hid&&!e.away_)e.hide(false)},
  gone(){if(held||world_.theirs>0)free_();sky.dispose()}}
}
// ---------------- where he waits ----------------
// Seven black stones in a ring under the red moon. Each has one eye in it. They were all shut until the fifth one died.
const STONES=7
function ground(c,h){
 const {land,P}=h,g=c.b,R=h.d.r-1.6,H=(x,z)=>land.world.height(c.X+x,c.Z+z),r=k=>{const n=Math.sin(k*127.1+c.X)*43758.5453;return n-Math.floor(n)}
 const splinter=(w,t,d,n)=>{const q=new THREE.BoxGeometry(w,t,d,4,9,3),p=q.attributes.position;for(let i=0;i<p.count;i++){const u=p.getY(i)/t+.5,k=(1-.42*u*u)*(1+.12*Math.sin(u*9+n+p.getX(i)*4));p.setXYZ(i,p.getX(i)*k+.12*t*.1*Math.sin(u*2+n),p.getY(i)+(u>.98?.3*Math.sin(p.getX(i)*5+n)*w:0),p.getZ(i)*k*(1-.25*u))}q.computeVertexNormals();return q}
 const lids=new Lids(STONES,{w:.98,h:.56,cell:[.03,.05]}),at=[]
 for(let i=0;i<STONES;i++){const a=i/STONES*TAU+.45,x=Math.sin(a)*R,z=Math.cos(a)*R,t=2.7+1.1*r(i),w=1.05+.3*r(i+9);if(!c.free?.(x,z)&&c.free)continue
  c.at(x,z,a+PI).add(splinter(w,t,.62,i*3),'#221f28',0,t/2-.25,0,[.05*(r(i+3)-.5),0,.1*(r(i+4)-.5)],.7);g.round?.(0,0,.62)
  for(let j=0;j<3;j++)c.at(x+(r(i*7+j)-.5)*2.4,z+(r(i*5+j)-.5)*2.4).add(new THREE.DodecahedronGeometry(.13+.16*r(i+j*3)),'#1b191f',0,.05,0,[i,j,0],.6)
  const n=new V(-Math.sin(a),0,-Math.cos(a)),y=new V(0,1,0),X=new V().crossVectors(y,n);at.push({p:new V(c.X+x,H(x,z)+1.62+.16*r(i+6),c.Z+z).addScaledVector(n,.37),n,x:X,y,o:0,th:r(i+20),b:rnd(0,5)})}
 for(const i of [1,4])if(at[i])g.lamps.push({p:at[i].p.clone().addScaledVector(at[i].n,1.6).setY(at[i].p.y+.5),color:'#ff5a5a',place:c.def.id})
 land.scene.add(lids.m);const M=new THREE.Matrix4()
 h.eyes=at;h.lids=lids;h.gone=()=>lids.dispose()
 h.tick=dt=>{const e=h.e,far=Math.hypot(P.pos.x-c.X,P.pos.z-c.Z),fight_=e&&e.dead===undefined&&e.aware,all=world_.theirs>0||h.last>0,eye=P.pos.clone().setY(P.pos.y+1.5);if(h.last>0)h.last-=dt;if(e&&!e.aware&&e.dead===undefined){h.film=land.stare?.on?(h.film||0)+dt:0;e.gazeAt_=eye;e.wide_=h.film>.4?1:0}
  at.forEach((q,i)=>{q.b-=dt;const blink=q.b<0;if(q.b<-.14)q.b=rnd(2,7);let want=all?1:!h.open?0:fight_?.62:far<h.d.r+9?.34:0;if(blink&&!all)want=0;q.o+=(want-q.o)*Math.min(1,dt*(want?4:14))
   const [lx,ly]=glance(q.p,q.x,q.y,eye);M.makeBasis(q.x,q.y,q.n).setPosition(q.p);lids.set(i,M,q.o,lx,ly,all||fight_&&e.hp<e.max*GAZE.at?HOT:[.8,.2,.18])});lids.done(dt);h.gift?.(dt)}
}
// It is yours the moment he falls. The last of his eyes opens over him, looks at you once, and goes in.
function gift(h,e){
 const {land,P,hud,fx,c}=h,had=owned(EYENAME)
 if(!had){learn(EYENAME,true);const s=state.slots||(state.slots=[null,null,null]);if(!s.includes(EYENAME)&&s.includes(null)){s[s.indexOf(null)]=EYENAME;state.flags['slot:'+EYENAME]=true}note(EYENAME,ABOUT[EYENAME]);changed();save()}
 const one=new Lids(1,{w:2.1,h:1.2,cell:[.046,.076]}),M=new THREE.Matrix4(),p=e.pos.clone().setY(e.pos.y+1.9),x=new V(),z=new V(),up=new V(0,1,0);land.scene.add(one.m);let t=0,o=0,done=false;h.last=2.6;sfx.play('soot_hum',{at:e,volume:.8,rate:1.2})
 const end=h.gone;h.gone=()=>{end?.();if(!done)one.dispose()}
 h.gift=dt=>{if(done)return;t+=dt;const go=Math.max(0,t-1.9)/.45,to=P.pos.clone().setY(P.pos.y+1.5),at=p.clone().lerp(to,ease(go));o+=((t<.35?0:1)-o)*Math.min(1,dt*6);const s=(1+.12*ease((t-1.2)/.7))*(1-.9*ease(go));z.copy(to).sub(p).setY(0).normalize();x.crossVectors(up,z).normalize();M.makeBasis(x,up,z).scale(new V(s,s,s)).setPosition(at);one.set(0,M,o,0,-.2,HOT);one.done(dt)
  if(go>0)fx.burst(at,{count:3,color:RED,speed:1.2,up:.2,fall:0,life:.6,size:.13})
  if(go>=1){done=true;one.dispose();h.gone=end;fx.burst(to,{count:90,color:'#ff2b20',speed:6,up:1,fall:0,life:.9,size:.14});h.fight.shake=Math.max(h.fight.shake,.14)
   if(had)return
   P.stamina=P.maxStamina;sfx.play('skill',{volume:.8});hud.title(EYENAME,'','sin');const i=(state.slots||[]).indexOf(EYENAME);land.after(3,()=>hud.toast(i>=0?'Press '+keyName('tech'+(i+1))+' to use '+EYENAME+'.':'Put it on a key on the Arts page.',true))}}
}
export const eyes={id:'eyes',name:'The Hundred Eyes',sign:'百目',land:'west',r:15,sins:5,points:6,kind:'eye',of:['forbidden'],dot:'Forbidden art',task:'Take the forbidden art',why:'A man in the Far West has it. He will not give it to you.',
 owned:()=>owned(EYENAME),guard:'eyesclash',face:{seconds:3},pose:'eyestalk',way:'neck',at:[0,0],
 build:ground,
 make:h=>{const n=h.level(),e=h.fight.spawn(rank(n),h.c.X,h.c.Z,{aware:false,danger:0,yaw:0});e.home=new V(h.c.X,e.pos.y,h.c.Z);teach(e,'Eyes');e.kuso_=true;return e},
 begin:(e,h)=>hundred(e,h.fight,h.level()),
 prize:gift}
