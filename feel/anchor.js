// The Drowned Ferryman. He has no sword. He has the anchor of the boat that went down with him, on nine metres of chain.
// It turns beside him, and then it comes at you. Meet it with the blade in the last moment and it is you who holds the other end: he is torn off his feet and lands in front of you.
// It also comes back: thrown past you, it lies there until he pulls.
// His great attack: he throws it straight up into the dark, and it comes down where you stand. Then he pulls his ship out of the night, and it goes through you.
import * as THREE from 'three'
import {blows} from './enemy.js'
import {wear} from './regalia.js'
import {glyphs} from './ascii.js'
import {S,CUT,SCHOOLS,teach} from './schools.js'
import {POSE} from './stances.js'
import {RED,BLUE} from './heaven.js'
import {lone,byHand,melt,Rope,keep} from './lone.js'
import * as sfx from './sfx.js'
const V=THREE.Vector3,PI=Math.PI,TAU=PI*2,UP=new V(0,1,0),rnd=(a,b)=>a+(b-a)*Math.random(),ease=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)},flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),{cutA,cutB,over}=blows
const SEA='#8fd6c8',IRON='#8ba1a5'
// ---------------- what he wears ----------------
wear['set:Chain']=(K,f)=>{
 f.hat.visible=false
 K.put('head',new THREE.SphereGeometry(.129,16,12,0,TAU,0,PI*.55).rotateX(-.45),K.mat('#10181a',.2),[0,.112,-.014]);for(const [x,l,a] of [[0,.42,0],[.08,.36,-.6],[-.08,.38,.6],[.115,.3,-1.2],[-.115,.3,1.2]])K.strip('head',[x,.1,-.12+Math.abs(x)*.6],.08,l,'#121c1f',{flare:.8,a,rows:8,gap:.12})
 K.put('head',new THREE.CylinderGeometry(.135,.128,.1,20,1,true),K.mat('#46605c',{gap:.3}),[0,.03,.005]);K.eyes(SEA,[0,.105,.135],.04,.1)
 // A net over his back, full of glass floats. The chain he does not need goes round him.
 for(const [x,a] of [[-.17,.35],[0,0],[.17,-.35]])K.strip('spine003',[x,.2,-.15],.3,1.12,'#74a89b',{flare:1.7,a,rows:12,cols:5,gap:.02})
 const ring=new THREE.TorusGeometry(.05,.016,5,9).scale(.72,1.2,1),l=[];for(let j=0;j<2;j++)for(let i=0;i<30;i++){const u=i/30*TAU,x=Math.sin(u)*(.225+.02*j),z=Math.cos(u)*(.19+.02*j);l.push(ring.clone().rotateY((i%2)*PI/2).rotateZ(PI/2).rotateY(-u).translate(x,.17*Math.cos(u+.9)-.06*j,z+.01))}
 K.put('spine003',melt(l),K.mat(IRON,{gap:.4}),[0,0,0]);const ball=new THREE.SphereGeometry(.068,12,9),g=K.glow('#6fc9b8',.34);for(const [x,y,z,s] of [[.2,-.03,-.13,1],[.25,-.17,-.02,.8],[-.21,-.1,-.12,1.15],[.1,-.2,-.2,.9]]){const m=K.put('hips',ball,g,[x,y,z]);m.scale.setScalar(s)}
 for(const s of [1,-1])for(let i=0;i<5;i++)K.put('upper_arm'+(s>0?'L':'R'),new THREE.ConeGeometry(.026+.008*(i%2),.05,6),K.mat('#8c9a92',{gap:.4}),[s*(.0+.035*i),.075+.012*(i%3),.03*Math.sin(i*2)],[0,0,-s*.3])}
// ---------------- how he stands ----------------
const wide={wide:.3,len:.48},up=(x,z,o)=>S([-.2+x,.46,.06+z],[x*2,1,z*2],{drop:.12,lean:-.04,left:[.3,-.34,.3],...wide,...o})
Object.assign(POSE,{
 chainside:S([-.44,-.34,.16],[-.1,.3,.9],{drop:.14,turn:-.35,lean:.04,left:[.26,-.44,.26],...wide}),
 chaintail:S([-.5,-.3,-.04],[-.2,.3,.8],{drop:.2,turn:-.6,lean:.08,left:[.24,-.36,.36],...wide}),
 chainhigh:up(0,0),
 chainpoint:S([-.52,-.1,-.12],[-.3,.5,.7],{drop:.2,turn:-.7,lean:.02,left:[.24,-.22,.46],...wide}),
 chainclash:S([-.3,-.28,.36],[.0,.5,.8],{drop:.16,turn:-.2,lean:.1,left:[.22,-.3,.4],...wide}),
 chaintalk:S([-.34,-.78,.1],[0,-.8,.4],{drop:.02,lean:.05,len:.16,wide:.2,left:[.3,-.74,.1]})})
SCHOOLS.Chain={clash:'chainclash',high:'chainhigh',side:'chainside',tail:'chaintail',point:'chainpoint',one:true,away:'hop',
 a:[()=>CUT.kesa({left:[.3,-.4,.1]})],b:[()=>CUT.flat({left:[.4,-.4,0]})],over:[()=>CUT.cleave()],thrust:[()=>CUT.reach()],charge:[()=>CUT.flat()],
 walk:(e,dt,k)=>({dir:k.round(e.side).addScaledVector(k.to,(k.far-5.3)*.9),speed:Math.abs(k.far-5.3)>1.2?2.7:1.3}),sway:[.05,1]}
// The body's part of a throw: the arm goes round over his head, then all of him goes after it.
const turns=(w,rel,tail)=>{const l=[[0,up(-.1,0)]];const n=Math.max(2,Math.round((w-rel)/.17));for(let i=1;i<n;i++){const a=i*PI/2;l.push([i/n*(w-rel),up(.12*Math.sin(a),.12*Math.cos(a),{turn:-.25*Math.cos(a)}),'io'])}l.push([w-rel,S([-.5,.26,-.3],[-.4,.7,-.5],{drop:.16,turn:-.9,lean:-.1,lead:'L',left:[.2,-.12,.5],...wide})],[w-rel*.35,S([-.1,.06,.62],[.1,.1,1],{drop:.24,turn:.35,lean:.24,len:.64,left:[.4,-.4,-.3]}),'in'],[w+.2,S([.08,-.2,.6],[.2,-.1,1],{drop:.27,turn:.55,lean:.3,len:.66,left:[.42,-.44,-.34]}),'out'],[w+tail,POSE.chainside]);return l}
const spun=w=>{const [a,b,c]=CUT.whirl({left:[.4,-.36,-.1]}),q=.52,T=-a.spin;return [[0,up(0,0)],[w*.3,up(.1,.1),'io'],[w-q,{...a,spin:0}],[w,{...b,spin:T},'io'],[w+.16,{...c,spin:T},'out'],[w+.6,{...c,spin:T}]]}
const heft=w=>[[0,up(-.05,0)],[w*.5,up(.1,.05),'io'],[w-.22,S([-.14,.46,-.2],[-.05,.3,-.95],{drop:.04,lean:-.26,len:.46,left:[.18,.44,-.16],...wide})],[w,S([-.08,-.34,.6],[0,-.3,1],{drop:.28,lean:.42,len:.66,left:[.1,-.36,.58]}),'in'],[w+.7,S([-.08,-.62,.5],[0,-.5,.9],{drop:.3,lean:.5,len:.66,left:[.1,-.62,.5]}),'out'],[w+1.2,POSE.chainside]]
const haul=w=>[[0,up(-.1,0)],[.24,up(.12,0),'io'],[.42,S([-.1,.0,.6],[.1,.1,1],{drop:.22,turn:.35,lean:.2,len:.6,left:[.4,-.4,-.3]}),'in'],[w-.24,S([-.2,-.24,.6],[0,.1,1],{drop:.2,turn:.2,lean:.1,len:.5,left:[.02,-.3,.52]})],[w,S([-.42,-.4,-.2],[-.1,.2,.9],{drop:.32,turn:-.8,lean:-.22,len:.62,left:[-.1,-.36,.1]}),'in'],[w+.5,POSE.chainside]]
const cast=(w=.98,o)=>byHand(cutA(w,{reach:9,still:true,anchor:'throw',weak:1,...o}),turns(w,.27,.5)),
 sweep=(w=1.12,o)=>byHand(cutB(w,{reach:8,still:true,red:true,big:true,anchor:'sweep',...o}),spun(w)),
 drop=(w=1.12,o)=>byHand(over(w,{reach:9,still:true,red:true,big:true,anchor:'drop',lane:1.7,lock:.26,stick:1.5,...o}),heft(w)),
 hook=(w=1.5,o)=>byHand(cutA(w,{reach:9,still:true,parry:true,anchor:'hook',...o}),haul(w)),
 club=(w=.62,o)=>byHand(cutB(w,{reach:2.7,anchor:'club',...o}),(([a,b,c])=>[[0,a],[w-.13,a],[w,b,'in'],[w+.12,c,'out'],[w+.5,c]])(CUT.cleave({wide:.3})))
// ---------------- the anchor ----------------
const iron=()=>{const arm=new THREE.TorusGeometry(.33,.04,7,18,PI*.92).rotateZ(PI*1.04).translate(0,-.08,0),l=[new THREE.CylinderGeometry(.034,.05,.86,8),new THREE.TorusGeometry(.085,.021,6,14).translate(0,.5,0),new THREE.CylinderGeometry(.026,.026,.72,7).rotateZ(PI/2).rotateY(PI/2).translate(0,.33,0),arm];for(const s of [1,-1])l.push(new THREE.ConeGeometry(.1,.26,4).scale(1,1,.4).rotateZ(-s*.42).translate(s*.33,-.02,0),new THREE.SphereGeometry(.04,7,6).translate(0,.33,s*.36));return melt(l)}
class Anchor{
 constructor(e,fight,land){
  Object.assign(this,{e,fight,P:fight.player,land,p:e.pos.clone().add(new V(-.6,.5,.4)),v:new V(),a:0,state:'hang',t:0,from:null,mark:null})
  const M=c=>glyphs(new THREE.MeshStandardMaterial({color:c,roughness:.5,metalness:.3}),{cell:[.024,.04],gap:.34,space:'rest'});this.mat=M(IRON);this.g=new THREE.Mesh(iron(),this.mat);this.g.castShadow=true;this.g.frustumCulled=false
  this.rope=new Rope(44,1.7,{geo:new THREE.TorusGeometry(.046,.0145,5,9).scale(.72,1.3,1),mat:M('#b4c8cb'),turn:PI/2});land.scene.add(this.g,this.rope.m);this.last=this.p.clone()}
 floor(x,z){return this.land.world.height(x,z)}
 hand(){return this.e.bone.handR.getWorldPosition(this.h||=new V())}
 // Round and round. up: over his head, else beside him like a wheel.
 round(dt,w,r,up){const e=this.e,h=this.hand(),was=this.a;this.a+=w*dt;if(Math.floor(this.a/TAU)!==Math.floor(was/TAU))sfx.play('swing_heavy',{at:e,volume:.18+.02*w,rate:.62+.02*w})
  const a=this.a,q=this.q||=new V();return up?q.set(h.x+Math.sin(a)*r,h.y+.32+.1*Math.sin(a*2),h.z+Math.cos(a)*r):q.set(h.x+Math.sin(e.yaw)*Math.sin(a)*r-Math.cos(e.yaw)*.22,h.y+Math.cos(a)*r+.1,h.z+Math.cos(e.yaw)*Math.sin(a)*r+Math.sin(e.yaw)*.22)}
 to(p,k,dt){this.p.lerp(p,1-Math.exp(-dt*k))}
 land_(p){this.p.copy(p);this.p.y=this.floor(p.x,p.z)+.22;const fx=this.fight.effects;fx.puff?.(this.p,'#8fa39c',2.4,40);fx.burst(this.p,{count:26,color:SEA,speed:4,up:2.4,fall:6,life:.6,size:.1})}
 update(dt){
  if(!dt)return;const {e,P}=this,b=e.blow?.anchor?e.blow:e.move?.anchor?e.move:null,h=this.hand();this.t+=dt;this.last.copy(this.p);let free=false
  const at=P.pos.clone().setY(P.pos.y+1.05),face=new V(Math.sin(e.goal),0,Math.cos(e.goal))
  if(e.dead!==undefined||e.dying_||e.kneels)free=true
  else if(this.fly){this.fly(dt)}                                      // his great attack has it (below)
  else if(b){
   const c=b.contact,t=e.t,left=c-t,k=b.anchor;if(this.move!==b){this.move=b;this.from=null;this.hit=false;this.spot=null}
   if(k==='throw'){if(left>.27)this.to(this.round(dt,10+9*t/c,1.25+.55*t/c,true),26,dt);else if(left>0){this.from||=this.p.clone();const u=1-left/.27;this.p.lerpVectors(this.from,at,Math.pow(u,1.25))}else{if(!this.hit){this.hit=true;this.spot=P.pos.clone().addScaledVector(face,1.5);this.p.copy(at)}if(left>-.3){this.to(this.spot.clone().setY(this.floor(this.spot.x,this.spot.z)+.2),20,dt)}else this.to(h.clone().add(new V(-.3,-.5,.2)),8,dt)}}
   else if(k==='sweep'){const u=Math.max(0,1-left/.52),d=Math.max(3.1,flat(e.pos,P.pos));if(left>.52)this.to(this.round(dt,9+6*t/c,1.6,true),26,dt);else{const a=Math.atan2(P.pos.x-e.pos.x,P.pos.z-e.pos.z)-TAU*.94*(1-(left>0?ease(u*.5)*2*(u<.5?1:1)*.5+u*.5:1))+(left<0?-left*7*Math.max(0,1+left*1.6):0),r=1.8+(d-1.8)*Math.min(1,u*1.6);this.a=a;this.to(new V(e.pos.x+Math.sin(a)*r,e.pos.y+.5+.9*Math.max(0,1-u*2.4),e.pos.z+Math.cos(a)*r),left>0?40:24,dt);if(Math.random()<dt*50)this.fight.effects.burst(this.p,{count:1,color:RED,speed:.5,fall:0,life:.4,size:.13})}}
   else if(k==='drop'){const u=t/c;if(u<.52)this.to(this.round(dt,11,1.5,true),26,dt);else if(left>.2){this.to(h.clone().addScaledVector(face,-1.2).setY(h.y+3.4),13,dt)}else if(left>0){this.from||=this.p.clone();this.spot||=P.pos.clone();const q=1-left/.2;this.p.lerpVectors(this.from,this.spot,q);this.p.y=this.from.y+(this.floor(this.spot.x,this.spot.z)+.2-this.from.y)*q*q}else{if(!this.hit){this.hit=true;this.land_(this.spot||P.pos);this.stuck=1.5}}}
   else if(k==='hook'){if(left>c-.3)this.to(this.round(dt,15,1.3,true),28,dt);else if(left>c-.62){this.from||=this.p.clone();const s=e.side||1;this.spot||=P.pos.clone().addScaledVector(face,2.3).addScaledVector(new V(face.z,0,-face.x),s*.95);const q=1-(left-(c-.62))/.32;this.p.lerpVectors(this.from,this.spot,q);this.p.y+=1.2*4*q*(1-q)*.35;this.thud=false}else if(left>.2){if(!this.thud){this.thud=true;this.land_(this.spot);sfx.play('swing_heavy',{at:{pos:this.spot},volume:.5,rate:.5})}if(Math.random()<dt*34)this.fight.effects.burst(this.p,{count:1,color:BLUE,speed:.6,up:.8,fall:0,life:.5,size:.13})}else{this.from=null;if(!this.pulled||this.pulled!==b){this.pulled=b;sfx.play('rift_drag',{at:e,volume:.9,rate:1.3});this.start=this.p.clone()}const q=1-Math.max(0,left)/.2;if(left>0)this.p.lerpVectors(this.start,at,q*q);else this.to(h.clone().addScaledVector(face,.6).setY(h.y-.4),16,dt)}}
   else this.to(h.clone().addScaledVector(e.steelAt().dir,.62),40,dt)
  }else if(this.stuck>0&&e.opened)this.stuck-=dt
  else if(this.held>0){this.held-=dt;this.to(P.pos.clone().addScaledVector(new V(Math.sin(P.yaw),0,Math.cos(P.yaw)),.6).setY(P.pos.y+.35),20,dt)}
  else if(e.gathering)this.to(this.round(dt,e.stand_==='chainhigh'?11:8,e.stand_==='chainhigh'?1.35:.86,e.stand_==='chainhigh'),22,dt)
  else if(e.aware&&!e.opened&&!e.move)this.to(this.round(dt,6.4,.8,false),16,dt)
  else free=true
  // Let go of: it swings from his hand, and drags behind him.
  if(free){this.v.y-=13*dt;this.v.multiplyScalar(Math.exp(-dt*1.6));this.p.addScaledVector(this.v,dt);const d=this.p.clone().sub(h),L=1.35,l=d.length();if(l>L){const n=d.divideScalar(l);this.p.copy(h).addScaledVector(n,L+(l-L)*Math.exp(-dt*14));const o=this.v.dot(n);if(o>0)this.v.addScaledVector(n,-o)}const y=this.floor(this.p.x,this.p.z)+.2;if(this.p.y<y){this.p.y=y;this.v.y=0;this.v.multiplyScalar(Math.exp(-dt*9))}}
  else this.v.copy(this.p).sub(this.last).divideScalar(dt).clampLength(0,14)
  const y=this.floor(this.p.x,this.p.z)+.16;if(this.p.y<y)this.p.y=y
  // It hangs along its chain.
  this.rope.len=Math.max(1.25,h.distanceTo(this.p)*1.03);const top=this.p.clone(),pull=this.rope.first?UP.clone():this.rope.pull().negate();this.g.quaternion.slerp(this.o||=new THREE.Quaternion(),0);this.o.setFromUnitVectors(UP,pull.lengthSq()>.1?pull:UP);this.g.quaternion.copy(this.o);this.g.position.copy(top).addScaledVector(pull,-.44)
  this.rope.update(dt,h,top,(x,z)=>this.floor(x,z))
  const m=this.glow||null,c=this.mat.emissive;c.lerp(m?Anchor[m]:Anchor.none,1-Math.exp(-dt*12));const hot=b&&b.contact!==undefined&&e.t<b.contact&&e.t>b.contact*.35;if(!this.fly)this.glow=hot?b.red?'red':b.parry?'blue':null:null}
 dispose(){this.rope.dispose();this.g.parent?.remove(this.g);this.g.geometry.dispose();this.mat.dispose()}
}
Anchor.none=new THREE.Color(0,0,0);Anchor.red=new THREE.Color(1.5,.12,.08);Anchor.blue=new THREE.Color(.25,.65,1.4)
// ---------------- his ship ----------------
const LEN=15
class Ship{
 constructor(scene){
  const u=this.u={now:{value:0},k:{value:0}},A=18,B=8,p=[],uv=[],ix=[],W=s=>2.15*Math.min(1,Math.sqrt(s*2.3))*(1-.16*s*s),D=s=>3+1.9*(1-s)**2.4+.7*s**4,K=s=>-.7+1.9*(1-s)**3.2
  // (Two halves, so that the letters read the right way round on both sides.)
  for(const g of [1,-1]){const o=p.length/3;for(let i=0;i<=A;i++)for(let j=0;j<=B;j++){const s=i/A,q=j/B,y=K(s)+(D(s)-K(s))*q**1.55,x=g*W(s)*q**.5;p.push(x,y,-s*LEN+1.9*(1-s)**2*(y/3));uv.push(g*s*LEN,q*3.4)}
   for(let i=0;i<A;i++)for(let j=0;j<B;j++){const a=o+i*(B+1)+j,b=a+B+1;ix.push(a,b,a+1,a+1,b,b+1)}}
  const hull=new THREE.BufferGeometry();hull.setAttribute('position',new THREE.Float32BufferAttribute(p,3));hull.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));hull.setIndex(ix);hull.computeVertexNormals()
  const M=(c,f)=>glyphs(new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}),{cell:[.17,.28],exact:true,gap:.06,uniforms:u,fragmentHead:'uniform float now,k;',fragment:f})
  const sail=new THREE.PlaneGeometry(4.4,4.2,10,10),q=sail.attributes.position,w=sail.attributes.uv;for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i);w.setXY(i,x,y);q.setZ(i,.8*Math.cos(x*.6)*Math.cos(y*.5))}
  this.g=new THREE.Group();const hullM=new THREE.Mesh(hull,M(SEA,'{float edge_=abs(fract(vSheet.y*1.1)-.5);outgoingLight*=k*(.32+.5*step(.36,edge_)+.5*hash(floor(vSheet*vec2(.4,1.1))));if(hash(id+3.)<.12)discard;}')),post=M('#d8fff4','{outgoingLight*=k*.8;}')
  const mast=new THREE.Mesh(melt([new THREE.CylinderGeometry(.1,.16,7.4,7).translate(0,5.4,-6.4),new THREE.CylinderGeometry(.07,.07,5,6).rotateZ(PI/2).translate(0,8.2,-6.4),new THREE.CylinderGeometry(.09,.05,2.6,6).rotateX(PI/2-.5).translate(0,5.6,1.9)]),post),cloth=new THREE.Mesh(sail.translate(0,6.1,-6.2),M('#bfe9df','{float hole_=hash(floor(id*.24)+7.);if(hole_<.3||hash(id)<.2)discard;outgoingLight*=k*(.3+.3*hole_);}'))
  this.g.add(hullM,mast,cloth);for(const m of this.g.children)m.frustumCulled=false;this.g.visible=false;scene.add(this.g)}
 dispose(){this.g.parent?.remove(this.g);for(const m of this.g.children){m.geometry.dispose();m.material.dispose()}}
}
// ---------------- his great attack ----------------
const tide=h=>k=>{const {e,P,fx,fight}=k,A=h.anchor,ship=h.ship=new Ship(h.land.scene);let run=null
 const mist=(p,n=20)=>fx.burst(p,{count:n,color:SEA,speed:2.6,up:.6,fall:-.4,life:1.1,size:.15,spread:1.4})
 // Straight up. Nobody sees it any more. Then the chain goes slack.
 function*fall(T,last){
  k.act([[0,POSE.chainhigh],[.2,S([-.2,-.62,.3],[0,-.4,.9],{drop:.34,lean:.3,left:[.1,-.6,.34],...wide}),'io'],[.4,up(0,.06,{lean:-.24,left:[.12,.5,.1]}),'in'],[8,up(0,.06,{lean:-.24,left:[.12,.5,.1]})]],{grip:0})
  let t=0;const from=A.p.clone();A.fly=dt=>{t+=dt;const q=Math.min(1,t/.42),b=k.chest(e,1.9);A.p.set(b.x,b.y+12*q*q,b.z);A.g.visible=q<.96};sfx.play('swing_heavy',{at:e,volume:.7,rate:.5});yield*k.wait(.5)
  // It comes down where you are, and keeps after you until the last moment.
  const at=P.pos.clone();let s=0,hit=false;const q=k.shoot({p:at.clone(),red:true,big:true,life:T+1.6,when:()=>{if(flat(at,P.pos)>2.1&&T-s<.35)return 9;return T-s},draw:dt=>{s+=dt;if(s<T-.42)at.lerp(P.pos,1-Math.exp(-dt*7))}})
  A.glow='red';A.fly=dt=>{const l=T-s;at.y=k.H(at.x,at.z);if(l>.3){A.p.set(at.x,at.y+10,at.z);A.g.visible=false;if(Math.random()<dt*70)fx.burst(new V(at.x+rnd(-.9,.9),at.y+rnd(1.6,5),at.z+rnd(-.9,.9)),{count:1,color:RED,speed:.2,dir:new V(0,-1,0).multiplyScalar(20),up:0,fall:3,life:.5,size:.13})}else if(l>0){A.g.visible=true;A.p.set(at.x,at.y+.3+10*(l/.3),at.z)}else{if(!hit){hit=true;A.p.copy(at);A.land_(at);sfx.play('slam',{at:{pos:at},volume:1});fight.shake=Math.max(fight.shake,.26)}A.p.set(at.x,at.y+.24,at.z)}}
  yield*k.wait(T+(last?.5:.25));A.g.visible=true;A.glow=null;sfx.play('rift_drag',{at:e,volume:.6,rate:1.2});if(!last){let r=0;const s0=A.p.clone();A.fly=dt=>{r+=dt;const u=Math.min(1,r/.3);A.p.lerpVectors(s0,k.chest(e,1.7),u);A.p.y+=1.4*u*(1-u)};yield*k.wait(.3)}}
 // The chain goes out into the dark behind him and does not come back. He leans on it.
 function*sail(T,speed){
  const d=k.to(),far=T*speed+1;const o=e.pos.clone().addScaledVector(d,-3);k.act([[0,POSE.chainside],[.3,S([-.3,-.1,-.5],[-.1,.2,-1],{drop:.2,turn:-1.2,lean:-.1,left:[.1,-.2,-.3],...wide}),'in'],[.55,S([-.16,-.12,.34],[0,.2,.9],{drop:.3,turn:.3,lean:.6,len:.7,left:[.08,-.1,.36]}),'io'],[1.3,S([-.16,-.2,.4],[0,.2,.9],{drop:.36,turn:.2,lean:.72,len:.74,left:[.08,-.18,.42]})],[6,S([-.16,-.2,.4],[0,.2,.9],{drop:.36,turn:.2,lean:.72,len:.74,left:[.08,-.18,.42]})]],{grip:0});let g=0;const s0=A.p.clone();A.fly=dt=>{g+=dt;const u=Math.min(1,g/.4),p=e.pos.clone().addScaledVector(d,-9*u);A.p.set(s0.x+(p.x-s0.x)*u,k.H(p.x,p.z)+1.4+1.6*u,s0.z+(p.z-s0.z)*u);A.g.visible=u<.9}
  sfx.play('rift_drag',{at:e,volume:1,rate:.7});yield*k.wait(.5);sfx.play('boss_quake',{volume:.7,rate:.6});sfx.play('soot_hum',{volume:1,rate:.6})
  const dir=k.to(),side=new V(dir.z,0,-dir.x),bow=P.pos.clone().addScaledVector(dir,-far);let t=0,gone=false;ship.g.visible=true
  run={dt(dt){t+=dt;ship.u.now.value+=dt;if(T-t>.55){const l=P.pos.clone().sub(bow).dot(side);bow.addScaledVector(side,l*(1-Math.exp(-dt*5)))}bow.addScaledVector(dir,speed*dt);ship.g.position.set(bow.x,k.H(P.pos.x,P.pos.z)-.2+.16*Math.sin(t*3),bow.z);ship.g.rotation.set(.03*Math.sin(t*2.3),Math.atan2(dir.x,dir.z),.05*Math.sin(t*1.9));const past=t-T;ship.u.k.value=Math.min(1,t*2)*Math.max(0,1-Math.max(0,past-.7)/.5)
    if(!gone&&bow.clone().sub(e.pos).dot(dir)>-1.4){gone=true;mist(k.chest(e),50);k.w&&(k.w.gone=true);e.hide(true);A.g.visible=A.rope.m.visible=false}
    for(let i=0;i<3;i++){const s=rnd(-1,1);fx.burst(new V(bow.x+side.x*s*1.6-dir.x*rnd(0,5),bow.y+rnd(.1,.7),bow.z+side.z*s*1.6-dir.z*rnd(0,5)),{count:1,color:Math.random()<.5?'#ffffff':SEA,speed:3,dir:side.clone().multiplyScalar(Math.sign(s)*.8),up:1.6,fall:5,life:.7,size:.13})}
    fight.shake=Math.max(fight.shake,.05+.12*Math.max(0,1-Math.abs(past)));if(past>1.25){ship.g.visible=false;run=null}}}
  k.shoot({p:bow,red:true,big:true,life:T+.6,when:()=>{const q=P.pos.clone().sub(bow),l=Math.abs(q.dot(side));return l>2.7?9:q.dot(dir)/speed-.05}})
  yield*k.wait(T+.55)
  // He comes off the bow behind you.
  const p=k.near(Math.atan2(dir.x,dir.z),4.4,3);e.pos.set(p.x,k.H(p.x,p.z),p.z);e.sure=null;for(const c of e.cloths)c.first=true;const w=k.to();e.yaw=e.headYaw=e.goal=Math.atan2(w.x,w.z);k.act([[0,POSE.chainside],[.5,POSE.chainside]],{grip:0});e.hide(false);if(k.w)k.w.gone=false;e.fx.gone.value=0;A.g.visible=A.rope.m.visible=true;A.rope.first=true;A.p.copy(k.chest(e,.4));A.fly=null;mist(k.chest(e),36);sfx.play('body_fall',{at:e,volume:.5,rate:.8})}
 return {*run(n){
   yield*k.come(7);yield*k.room(5.6);k.light(.2,.5);const T=[1.2,1.08,.98][n-1]
   for(let i=0;i<[1,2,2][n-1];i++)yield*fall(T,i===[1,2,2][n-1]-1);A.fly=null
   yield*sail([1.75,1.6,1.5][n-1],[11,12.5,14][n-1]);if(n===3){yield*fall(.95,false);yield*fall(.9,true)}A.fly=null;yield*k.wait(.15)},
  draw(dt){run?.dt(dt)},
  clear(){run=null;ship.g.visible=false;A.fly=null;A.glow=null;A.g.visible=A.rope.m.visible=true;if(e.hid&&!e.away_)e.hide(false)},
  gone(){ship.dispose()}}}
// ---------------- where he waits ----------------
// Which way the water is, and how far.
const sea=(H,X,Z,R,far=30)=>{let b=null;for(let i=0;i<24;i++){const a=i/24*TAU;for(let r=R;r<R+far;r+=1.5)if(H(X+Math.sin(a)*r,Z+Math.cos(a)*r)<.05){if(!b||r<b.r)b={a,r};break}}return b}
function ground(c,h){
 const {land}=h,b=c.b,R=h.d.r,r=k=>{const n=Math.sin(k*71.3+c.Z)*43758.5453;return n-Math.floor(n)},W='#3f4440'
 // The pier nobody takes any more, and what is left of the boats.
 const w=sea((x,z)=>land.world.height(x,z),c.X,c.Z,R-2)||{a:-2.3,r:R+4},px=Math.sin(w.a),pz=Math.cos(w.a),far=Math.max(R-3,w.r-6)
 c.at(px*far,pz*far,w.a);for(let i=0;i<16;i++){if(!(i>3&&r(i)<(i>10?.6:.2)))for(let j=0;j<2;j++)b.box(.14*(r(i+j*4)-.5),.05,i+.25+j*.5,2.2,.1,.42,'#5d625a',[0,.06*(r(i+j)-.5),.05*(r(i*3+j)-.5)]);if(i%2===0)for(const x of [-1.1,1.1])b.post(x,i+.4,1.5+1.3*r(i+x+5)+1.9,.1,W,-1.9)}b.deck(0,5.4,1.15,5.6,.16)
 const put=(a,q)=>[Math.sin(w.a+a)*q,Math.cos(w.a+a)*q];{const [x,z]=put(.75,R-.6);c.at(x,z,w.a+1.9).boat(4.6)}{const [x,z]=put(-1.0,R-.4);c.at(x,z,w.a-.6).boat(3.9)}
 for(let i=0;i<8;i++){const a=i/8*TAU+.4,x=Math.sin(a)*(R-.8),z=Math.cos(a)*(R-.8);if((x*px+z*pz)>R*.72)continue;c.at(x,z,a).post(0,0,1.7+1.1*r(i),.12,W);b.round?.(0,0,.2);if(i%2)for(let j=0;j<7;j++)b.add(new THREE.TorusGeometry(.13,.02,5,10),'#7f7a63',0,1+.055*j,0,[PI/2,j*.4,0])}
 for(let i=0;i<3;i++){const a=i*2.1+1;c.at(Math.sin(a)*(R-2.6),Math.cos(a)*(R-2.6),a*2).add(new THREE.CylinderGeometry(.03,.045,.8,7),IRON,0,.3,0,[.5,0,.3]).add(new THREE.TorusGeometry(.3,.04,6,14,PI),IRON,.12,.05,.1,[.5,0,PI+.3])}
 b.lamps.push({p:new V(c.X+px*(far+4),land.world.height(c.X+px*far,c.Z+pz*far)+2.6,c.Z+pz*(far+4)),color:'#7fd8c8',place:c.def.id})
 h.gone=()=>{h.anchor?.dispose();h.anchor=null}
 h.tick=dt=>{const e=h.e;if(e&&h.fight.enemies.includes(e)){if(!h.anchor||h.anchor.e!==e){h.anchor?.dispose();h.anchor=new Anchor(e,h.fight,land)}h.anchor.update(dt)}else if(h.anchor&&!h.fight.enemies.includes(h.anchor.e)){h.anchor.dispose();h.anchor=null}}
}
const LOOK={robe:'#2f484c',body:'#152022',accent:'#5b7d77',hat:'#10181a',rim:'#5f8a80',steel:'#cfe6e0',trail:SEA,sleeve:.8,set:'Chain',weapon:'none',size:1}
export const chain={id:'chain',name:'The Drowned Ferryman',sign:'水鬼',land:'shore',r:13,points:4,from:1,near:(X,Z,map)=>sea((x,z)=>map.height(x,z),X,Z,9,12),task:'Find the drowned ferryman',why:'On the coast, at the old pier.',keep:'chain',
 letter:{title:'A wet letter',to:'To the harbor master',text:'Nobody takes the old pier any more, and you know why.\n\nHe went down with his boat, and he came up again. He did not let go of the anchor. He swings it, and it comes back. It always comes back.\n\nSend somebody. Not one of us.'},
 guard:'chainclash',pose:'chaintalk',way:'cleave',build:ground,
 make:h=>{const n=h.level(),e=h.fight.spawn({name:'The Drowned Ferryman',hp:40+8.5*n,rest:[.6,1.1],pace:2.3,boss:true,skilled:true,armored:true,elite:true,look:LOOK,patterns:[[cast(1)]]},h.c.X,h.c.Z,{aware:false,danger:0,yaw:0});e.home=new V(h.c.X,e.pos.y,h.c.Z);teach(e,'Chain');e.kuso_=true;return e},
 begin:(e,h)=>{const n=h.level(),{fight,P}=h,k=1-.012*n;let last=-1
  const L=[()=>[cast(.98*k,{next:.34}),cast(.8*k,{big:true})],()=>[sweep(1.12*k)],()=>[hook(1.5*k)],()=>[cast(.95*k,{next:.4}),drop(1.12*k)],()=>[hook(1.42*k,{next:.4}),cast(.82*k)],()=>[sweep(1.1*k,{next:.5}),cast(.9*k,{big:true})]]
  e.arts_=L
  lone(e,fight,{school:'Chain',n,hard:.12+.05*n,haste:1.02+.015*n,strings:[1,2],tired:1.05,great:tide(h),first:[7,9],gap:[12,16],hurt:[1,1.4],bite:.5,
   choose:()=>{const d=flat(e.pos,P.pos);if(d<2.5&&Math.random()<.65){e.begin([club(.6*k,{next:.3}),club(.52*k)]);return true}let i;do i=Math.floor(Math.random()*(e.phase_>1?6:4));while(i===last);last=i;e.begin(L[i]());return true}})
  // Your blade in the chain at the last moment: he comes to you.
  const deflected=e.deflected;e.deflected=function(from){const b=this.blow||this.move,perfect=fight.perfect_&&(b?.anchor==='throw'||b?.anchor==='hook');const r=deflected.call(this,from);if(!perfect||this.sig_)return r
   const d=P.pos.clone().sub(this.pos).setY(0),l=d.length();this.pattern=null;this.stun(1.5);if(h.anchor)h.anchor.held=.9;if(l>2.2){this.reach(l-1.7,d.normalize(),0,.26);sfx.play('rift_drag',{at:this,volume:.9,rate:1.5});h.fx.burst(fight.chest(this),{count:30,color:SEA,speed:5,life:.5})}return true}},
 prize:()=>keep('chain')}
