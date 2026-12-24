// The Paper Man. Somebody wrote him, one slip after another, until there was enough of him to get up.
// He is a heap of paper until you come near. Cut him three times and he is paper again, blows past you and gets up somewhere else.
// He throws himself at you a sleeve at a time, he runs through you as a swarm, and he folds men out of single sheets who cut when he does.
// His great attack: sheets as tall as men stand up round you, all of them blank. Then one of them is written on. That is where he is: cut it before it is finished.
import * as THREE from 'three'
import {blows} from './enemy.js'
import {wear} from './regalia.js'
import {glyphs} from './ascii.js'
import {S,CUT,SCHOOLS,teach} from './schools.js'
import {POSE} from './stances.js'
import {special,RED,BLUE} from './heaven.js'
import {lone,byHand,keep} from './lone.js'
import {sag,slip} from './arenas/craft.js'
import * as sfx from './sfx.js'
const V=THREE.Vector3,Q=THREE.Quaternion,PI=Math.PI,TAU=PI*2,UP=new V(0,1,0),rnd=(a,b)=>a+(b-a)*Math.random(),ease=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)},flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),{cutA,cutB}=blows
const PAPER='#d9cfb6',LIGHT='#eadfc4',SEAL='#c4202a'
export const APART={cuts:3,open:4,fly:.62,near:3.5}   // so many cuts and he comes apart (open: when he had nothing to block them with); how long he is in the air; how far from you he gets up
const std=(c,o)=>new THREE.MeshStandardMaterial({color:c,roughness:.92,side:THREE.DoubleSide,emissive:c,emissiveIntensity:.07,...o})
const rustle=(at,n=3,v=.55)=>{for(let i=0;i<n;i++)sfx.play('step_grass',{at,volume:v,rate:1.7+.5*Math.random(),delay:i*.055})}
// What is written on him: the one word that made him get up.
let sign_=null;const sign=()=>sign_||=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,256,256);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='900 232px "Hiragino Mincho ProN","Yu Mincho","MS Mincho",serif';g.fillText('生',128,136);return new THREE.CanvasTexture(c)})()
// ---------------- what he is made of ----------------
wear['set:Paper']=(K,f)=>{
 f.hat.visible=false;const page=(o,m=PAPER)=>glyphs(std(m),{cell:[.024,.04],exact:true,page:.44,uniforms:f.fx,...o}),row='{float l_=fract(vSheet.x/.15);outgoingLight*=(l_<.1?.22:1.)*(.8+.34*hash(floor(vSheet/vec2(.15,.29))));}'
 // Long slips side by side instead of cloth.
 f.sheath.visible=false;for(const c of [f.robe,...f.sleeves,f.scarf])c.mesh.material=page({fragment:row});for(const c of f.coats)c.material=page({cell:[.02,.034],space:'rest',vertex:'transformed+=normal*.028;',fragment:'if(vRest.y<.9||vRest.y>1.5||abs(vRest.x)>.36)discard;'})
 // Where a face would be there is a sheet, and the word is on it.
 K.put('head',new THREE.SphereGeometry(.118,18,14).scale(.92,1.12,1),K.mat('#100d0a',{gap:.2}),[0,.1,.004]);for(const [y,r,t] of [[.17,.112,.12],[.115,.126,-.1],[.055,.121,.08],[0,.1,-.06]])K.put('head',new THREE.CylinderGeometry(r,r+.004,.047,20,1,true),page({cell:[.018,.03]}),[0,y,-.002],[t,0,t*.6])
 const F=K.strip('head',[0,.215,.132],.2,.36,LIGHT,{rows:9,cols:4,flare:1.02});F.mesh.material=glyphs(new THREE.MeshBasicMaterial({color:LIGHT,side:THREE.DoubleSide}),{cell:[.0115,.019],exact:true,page:.33,uniforms:{...f.fx,sign:{value:sign()}},fragmentHead:'uniform sampler2D sign;',fragment:'{vec2 s_=vec2((vSheet.x-.016)/.17,1.+(vSheet.y+.085)/.18);if(s_.x>0.&&s_.x<1.&&s_.y>0.&&s_.y<1.)outgoingLight=mix(outgoingLight,vec3(1.1,.03,.05),step(.45,texture2D(sign,s_).r));}'})
 // The folded corner that the dead wear on their foreheads.
 const T=new THREE.Shape();T.moveTo(-.075,0);T.lineTo(.075,0);T.lineTo(0,.135);K.put('head',new THREE.ShapeGeometry(T),page({cell:[.015,.025]},LIGHT),[0,.2,.118],[-.18,0,0]);K.put('head',new THREE.TorusGeometry(.121,.006,5,26).rotateX(PI/2),K.glow(SEAL,.8),[0,.205,-.002])
 // A straw rope, so that he stays where he was put.
 for(const [r,y,z] of [[.205,.155,.0],[.19,.18,.0]])K.put('spine003',new THREE.TorusGeometry(r,.026,7,24).rotateX(PI/2).scale(1,1,.82),K.mat('#a88f52',{gap:.3}),[0,y,z],[.12,0,0])
 const zig=new THREE.BufferGeometry(),P=[],U=[],I=[];for(let i=0;i<4;i++){const x=(i%2?.035:-.035),y=-.085*i,o=P.length/3;for(const [a,b] of [[-.045,0],[.045,0],[.045,-.1],[-.045,-.1]]){P.push(x+a,y+b,.004*i);U.push(x+a+.1,y+b)}I.push(o,o+2,o+1,o,o+3,o+2)}zig.setAttribute('position',new THREE.Float32BufferAttribute(P,3));zig.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));zig.setIndex(I);zig.computeVertexNormals()
 for(const a of [.42,-.42,1.9,-1.9,2.8])K.put('spine003',zig.clone(),page({cell:[.018,.03]},LIGHT),[Math.sin(a)*.232,.135,Math.cos(a)*.2],[0,a,0])
 // Now and then he loses one.
 let t=0;f.haunt=(dt,fx)=>{t+=dt;if(t>.35&&!f.hid&&f.fx.gone.value<.6){t=0;fx.burst(f.pos.clone().add(new V(rnd(-.35,.35),rnd(.5,1.5),rnd(-.3,.3))),{count:1,color:PAPER,speed:.4,up:.1,fall:.5,life:1.4,size:.12})}}
}
// ---------------- how he stands ----------------
// Like something on a string: whoever holds the string is not very interested.
Object.assign(POSE,{
 paperside:S([-.42,-.72,.14],[-.2,-.62,.76],{drop:.07,turn:-.2,lean:.15,left:[.38,-.8,.06],len:.3,wide:.16,roll:.12}),
 papertail:S([-.52,-.38,-.24],[-.6,.1,-.8],{drop:.14,turn:-.68,lean:.16,lead:'L',len:.42,left:[.32,-.6,.4]}),
 paperhigh:S([-.22,.4,-.02],[-.2,.9,-.4],{drop:.05,turn:-.2,lean:-.1,left:[.5,.08,.16],len:.3}),
 paperpoint:S([-.46,-.22,-.2],[.1,.1,1],{drop:.16,turn:-.82,lean:.06,lead:'L',len:.46,left:[.3,-.3,.48]}),
 paperclash:S([-.24,-.32,.36],[-.12,.52,.85],{drop:.08,turn:-.25,lean:.06,len:.4,left:[.34,-.78,.08]}),
 papertalk:S([-.3,-.86,.05],[-.06,-.96,.2],{drop:.0,turn:0,lean:.2,len:.07,wide:.09,left:[.3,-.86,.05],roll:.2}),
 paperwide:S([-.64,.06,.08],[-.9,.35,.05],{drop:.04,turn:0,lean:-.16,left:[.64,.06,.08],len:.12,wide:.14})})
const O=(k,o)=>()=>CUT[k]({left:[.42,-.6,-.1],wide:.18,...o})
SCHOOLS.Paper={clash:'paperclash',high:'paperhigh',side:'paperside',tail:'papertail',point:'paperpoint',one:true,away:'slide',
 a:[O('whirl',{left:[.56,-.14,.1]}),O('flat'),O('kesa')],b:[O('liftL'),O('back'),O('flatL')],over:[()=>CUT.men()],thrust:[O('reach')],charge:[O('flat')],
 // He does not walk so much as that he is blown about.
 walk:(e,dt,k)=>({dir:k.round(e.side*Math.sign(Math.sin(k.t*.9))).addScaledVector(k.to,(k.far-4.1)*.7),speed:1.3+1.1*Math.abs(Math.sin(k.t*1.7))}),sway:[.07,1.1]}
// ---------------- the slips ----------------
// Every one has its place on him: over the shoulders like feathers, down the sleeves, down the robe. Let go, they are a swarm.
class Slips{
 constructor(e,fight,land,n=240){
  Object.assign(this,{e,fight,P:fight.player,land,n,t:0,body:0,loose:false,heap:!e.aware,over:0})
  const g=new THREE.PlaneGeometry(.085,.25,1,4),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++){uv.setXY(i,p.getX(i)+.0425,p.getY(i)+.125);p.setZ(i,.032*Math.sin((p.getY(i)/.25+.5)*PI)-.016)}g.computeVertexNormals()
  this.m=new THREE.InstancedMesh(g,glyphs(std(LIGHT,{emissiveIntensity:.1}),{cell:[.02125,.0357],exact:true,page:.5,vertex:'vSheet+=vec2(float(gl_InstanceID)*.3620,float(gl_InstanceID)*.6120);'}),n);this.m.frustumCulled=false;land.scene.add(this.m)
  this.l=Array.from({length:n},(_,i)=>{const r=Math.random,k=i/n,home=k<.4?{b:'spine003',a:i*2.399,r:.2+.06*r(),y:.19-.2*r()}:k<.6?{c:1+i%2,j:2+Math.floor(r()*6),i:Math.floor(r()*14)}:{c:0,j:1+Math.floor(r()*12),i:Math.floor(r()*34)};return {home,p:e.pos.clone().add(new V(rnd(-.7,.7),.05+.3*r(),rnd(-.7,.7))),w:new V(),l:new V(),v:new V(),q:new Q(),m:this.heap?'heap':'flock',k:4,t:0,s:r()*TAU,h:r(),o:new V(rnd(-1,1),rnd(-1,1),rnd(-1,1)).normalize().multiplyScalar(.2+.8*Math.sqrt(r()))}})}
 floor(x,z){return this.land.world.height(x,z)+.025}
 // Near enough: the heap gets up.
 rise(){if(!this.heap)return;this.heap=false;this.up=.75;for(const s of this.l){s.m='flock';s.k=3}rustle(this.e,5);sfx.play('appear',{at:this.e,volume:.5,rate:.7})}
 fall(s,v,back){s.m='fall';s.v.copy(v);s.t=0;s.back=back;s.k=4}
 // What comes off when he is cut. What he has lost for good stays on the ground.
 cut(d,n=12){const lost=1-Math.max(0,this.e.hp)/this.e.max,gone=this.l.filter(s=>s.back===Infinity).length,on=this.l.filter(s=>s.m==='on');for(let i=0;i<n&&on.length;i++){const s=on.splice(Math.floor(Math.random()*on.length),1)[0];this.fall(s,d.clone().multiplyScalar(rnd(1.5,5)).add(new V(rnd(-1.5,1.5),rnd(.8,3.4),rnd(-1.5,1.5))),gone+i<this.n*.5*lost?Infinity:rnd(1.4,3))}}
 // A sleeve full of them, at you.
 shoot(side,T,n=46){const on=this.l.filter(s=>s.m==='on').sort((a,b)=>(a.home.c===(side>0?1:2)?-1:0)-(b.home.c===(side>0?1:2)?-1:0)).slice(0,n);for(const s of on){s.m='shot';s.t=-s.h*.16;s.T=T;s.from=null;s.side=side;s.spread=new V(rnd(-.35,.35),rnd(-.5,.5),rnd(-.35,.35))}rustle(this.e,4,.6)}
 update(dt){
  if(!dt)return;const {e,P,l}=this,T=Slips.T||=new V(),D=Slips.D||=new V(),N=Slips.N||=new V(),X=Slips.X||=new V(),M=Slips.M||=new THREE.Matrix4(),W=Slips.W||=new Q(),one=Slips.one||=new V(1,1,1),B={},F={};this.t+=dt
  const dead=e.dead!==undefined;if(this.up>0)this.up-=dt;const loose=this.heap||this.loose||this.up>0
  this.body+=((loose?0:1)-this.body)*(1-Math.exp(-dt*(loose?17:8)));if(dead)this.over+=dt
  const lost=1-Math.max(0,e.hp)/e.max;e.fx.gone.value=dead?Math.min(1.1,.3+this.over*.9):this.body<.97?Math.max(.3*lost,1.1*(1-this.body)):.3*lost
  if(dead&&!this.end){this.end=true;for(const s of l)if(s.m!=='fall')this.fall(s,new V(rnd(-1.6,1.6),rnd(1.2,4.6),rnd(-1.6,1.6)),Infinity);else s.back=Infinity;rustle(e,6,.6)}
  const c=e.pos.clone().setY(e.pos.y+1.02),calm=!loose
  for(const s of l){
   if(s.m==='flock'&&calm){s.m='on';s.k=5;s.l.copy(s.p)}else if(s.m==='on'&&loose&&!dead){s.m='flock';s.k=9+20*s.h}
   if(s.m==='on'){
    const h=s.home;if(h.b){B[h.b]||=e.bone[h.b].getWorldPosition(new V());F[h.b]||=e.frame(h.b,new Q());N.set(Math.sin(h.a),0,Math.cos(h.a)).applyQuaternion(F[h.b]);T.set(Math.sin(h.a)*h.r,h.y,Math.cos(h.a)*h.r*.82).applyQuaternion(F[h.b]).add(B[h.b]);D.set(N.x*.28,-1,N.z*.28)}
    else{const q=h.c?e.sleeves[h.c-1]:e.robe,i=(h.j*q.cols+h.i%q.cols)*3,u=i-q.cols*3;T.fromArray(q.p,i);D.set(q.p[i]-q.p[u],q.p[i+1]-q.p[u+1],q.p[i+2]-q.p[u+2]).normalize();if(h.c){const b=e.bone[h.c===1?'forearmL':'forearmR'],a=B[h.c]||=b.getWorldPosition(new V());N.copy(T).sub(a);N.addScaledVector(D,-N.dot(D))}else N.set(T.x-e.pos.x,0,T.z-e.pos.z);N.normalize()}
    s.l.lerp(T,1-Math.exp(-dt*9));X.copy(s.l).sub(T);const f=.05+.05*lost;D.addScaledVector(X,3.4);D.x+=f*Math.sin(this.t*5+s.s*3);D.z+=f*Math.cos(this.t*4.3+s.s*5);D.normalize()
    s.k=Math.min(60,s.k+dt*70);T.addScaledVector(D,.105).addScaledVector(N,.014+.05*Math.min(1,X.length()));s.p.lerp(T,1-Math.exp(-dt*s.k));X.copy(D).negate();N.addScaledVector(X,-N.dot(X)).normalize()}
   else{
    s.w.copy(s.p)
    if(s.m==='heap'){T.set(e.pos.x+s.o.x*.95,0,e.pos.z+s.o.z*.95);T.y=this.floor(T.x,T.z)+.34*Math.max(0,1-Math.hypot(s.o.x,s.o.z)*1.25)*s.h;s.p.lerp(T,1-Math.exp(-dt*6));N.set(.2*Math.sin(s.s),1,.2*Math.cos(s.s)).normalize();X.set(Math.sin(s.s*3),0,Math.cos(s.s*3));X.addScaledVector(N,-X.dot(N)).normalize()}
    else if(s.m==='flock'&&this.wide){const a=this.t*(1.1+.8*s.h)+s.s,r=5+4.6*s.h;T.set(Math.sin(a)*r,.4+3.4*Math.abs(s.o.y)+.4*Math.sin(a*3),Math.cos(a)*r).add(P.pos);s.p.lerp(T,1-Math.exp(-dt*(s.k=Math.min(5,s.k+dt*6))));this.along(s,X,N,dt)}
    else if(s.m==='flock'){const a=this.t*(3.2+2.4*s.h)+s.s,r=.95;T.set(s.o.x*Math.cos(a)-s.o.z*Math.sin(a),s.o.y*1.05+.12*Math.sin(a*2),s.o.x*Math.sin(a)+s.o.z*Math.cos(a)).multiplyScalar(r).add(c);s.p.lerp(T,1-Math.exp(-dt*(s.k=Math.min(9+24*s.h,s.k+dt*40))));this.along(s,X,N,dt)}
    else if(s.m==='shot'){s.t+=dt;if(s.t>=0){if(!s.from)s.from=s.p.clone();const u=Math.min(1,s.t/s.T);T.copy(P.pos).add(s.spread).setY(P.pos.y+1.15+s.spread.y);N.set(T.z-s.from.z,0,s.from.x-T.x).normalize();s.p.lerpVectors(s.from,T,u*u*(1.6-.6*u)).addScaledVector(N,s.side*Math.sin(PI*u)*(.75+.5*s.h));s.p.y+=.35*Math.sin(PI*u)*s.h
      if(u>=1){D.set(T.x-s.from.x,0,T.z-s.from.z).normalize();const met=this.met>0;this.fall(s,D.multiplyScalar(met?-rnd(1,4):rnd(1,5)).add(new V(rnd(-2.4,2.4),rnd(.6,3.6),rnd(-2.4,2.4))),rnd(.9,2))}}this.along(s,X,N,dt)}
    else{s.t+=dt;const y=this.floor(s.p.x,s.p.z),low=s.p.y<=y+.004;if(!low){s.v.x*=Math.exp(-dt*2.2);s.v.z*=Math.exp(-dt*2.2);s.v.y+=(-(1.05+.5*s.h)-s.v.y)*(1-Math.exp(-dt*3.2));const a=this.t*3.4+s.s;s.p.addScaledVector(s.v,dt);s.p.x+=Math.sin(a)*.55*dt;s.p.z+=Math.cos(a*.8)*.55*dt;if(s.p.y<y)s.p.y=y;N.set(.6*Math.cos(a),1,.6*Math.sin(a*.9)).normalize();X.set(Math.sin(s.s+a*.3),0,Math.cos(s.s+a*.3))}else{N.set(.06*Math.sin(s.s),1,.06*Math.cos(s.s)).normalize();X.set(Math.sin(s.s*3),0,Math.cos(s.s*3))}X.addScaledVector(N,-X.dot(N)).normalize()
     if(s.t>s.back&&!dead){s.m=loose?'flock':'on';s.k=2.5;s.l.copy(s.p)}}}
   // X: which way its top points. N: which way it looks.
   D.crossVectors(X,N);M.makeBasis(D,X,N);W.setFromRotationMatrix(M);s.q.slerp(W,1-Math.exp(-dt*(s.m==='on'?30:14)));this.m.setMatrixAt(l.indexOf===undefined?0:s.i??=l.indexOf(s),M.compose(s.p,s.q,one))}
  if(this.met>0)this.met-=dt;this.m.instanceMatrix.needsUpdate=true}
 // Along the way it flies, turning over as it goes.
 along(s,X,N,dt){X.copy(s.p).sub(s.w);if(X.lengthSq()<1e-7)X.set(0,1,0);X.normalize();const a=this.t*9+s.s*4;N.set(Math.cos(a),Math.sin(a*.7),Math.sin(a));N.addScaledVector(X,-N.dot(X));if(N.lengthSq()<1e-4)N.set(X.y,-X.x,0);N.normalize()}
 dispose(){this.m.parent?.remove(this.m);this.m.geometry.dispose();this.m.material.dispose();this.m.dispose()}
}
// ---------------- the sheets that look like men ----------------
// The cut paper people whisper their sins into, only as tall as you. From the side there is nothing to see of them.
const MAN=1.8,span=y=>y>1.475?Math.sqrt(Math.max(0,.158**2-(y-1.632)**2)):y>1.41?.055:y>1.13?.64:y>1.09?.24:y>.9?.17:.17+.19*(1-y/.9)
const cutout=()=>{const p=[],uv=[],ix=[],R=54,C=3;for(const s of [-1,1])for(let j=0;j<=R;j++){const y=MAN*(j/R)*.9945,a=y<.62?.055*(1-y/.62):0,b=Math.max(a+.002,span(y));for(let i=0;i<=C;i++){const x=s*(a+(b-a)*i/C);p.push(x,y,0);uv.push(x,y)}if(j<R)for(let i=0;i<C;i++){const o=(s>0?(R+1)*(C+1):0)+j*(C+1)+i;ix.push(o,o+1,o+C+1,o+1,o+C+2,o+C+1)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g}
class Sheets{
 constructor(land,fight,n=8){this.land=land;this.fight=fight;this.P=fight.player;const g=this.g=cutout();this.l=Array.from({length:n},()=>{const u={bend:{value:2.6},wrote:{value:0},hue:{value:new THREE.Color(RED)},sign:{value:sign()},ink:{value:0},torn:{value:0}}
  const m=new THREE.Mesh(g,glyphs(new THREE.MeshBasicMaterial({color:LIGHT,side:THREE.DoubleSide}),{cell:[.0385,.064],exact:true,page:.3,uniforms:u,vertexHead:'uniform float bend;',vertex:'{float c_=abs(bend)<.012?.012:bend,y_=transformed.y;transformed.y=sin(c_*y_)/c_;transformed.z+=(1.-cos(c_*y_))/c_;}',fragmentHead:'uniform float wrote,ink,torn;uniform vec3 hue;uniform sampler2D sign;',
   // Every letter of the word is a whole cell of the sheet. It is written from the top down.
   fragment:'{vec2 m_=(floor(vSheet/cell)+.5)*cell,s_=vec2((m_.x+.33)/.66,(m_.y-.44)/.7);if(abs(vSheet.y-(.95+.5*vSheet.x))<torn*.09)discard;outgoingLight*=.8+.26*hash(floor(vSheet/vec2(.13,.4)));if(wrote>0.&&s_.x>0.&&s_.x<1.&&s_.y>0.&&s_.y<1.){float k_=step(.42,texture2D(sign,s_).r)*step(1.-s_.y+.1*s_.x,wrote*1.12);outgoingLight=mix(outgoingLight,mix(hue,vec3(.0),ink),k_);page_=mix(page_,mix(1.25,.02,ink),k_);}}'}))
  m.visible=false;m.frustumCulled=false;m.rotation.order='YXZ';land.scene.add(m);return {m,u,is:'gone',t:0,p:new V(),yaw:0,spin:0,face:0}})}
 free(){return this.l.find(q=>q.is==='gone')||this.l[0]}
 // A sheet unrolls from the ground up and stands.
 stand(q,p,yaw,T=.4){Object.assign(q,{is:'up',t:0,T,yaw,spin:0,face:1,lean:0});q.p.copy(p);q.u.wrote.value=q.u.ink.value=q.u.torn.value=0;q.u.bend.value=2.6;q.m.visible=true;rustle({pos:p},2,.35);return q}
 write(q,color,T,ink=0){q.u.hue.value.set(color);q.u.ink.value=ink;q.wT=T;q.u.wrote.value=.001;q.face=1}
 drop(q,back=1){if(q.is==='gone'||q.is==='down')return;q.is='down';q.t=0;q.back=back;q.b0=q.u.bend.value}
 tear(q){q.is='down';q.t=0;q.back=-1;q.b0=q.u.bend.value;q.torn=true}
 // This one cuts: T seconds from now, from where it stands through you.
 cut(q,T){q.is='cut';q.t=0;q.T=T;q.from=q.p.clone()}
 update(dt){for(const q of this.l){if(q.is==='gone')continue;q.t+=dt;const {P}=this,c=q.is==='up'&&q.u.wrote.value>0?this.fight.cam?.yaw??0:null,to=Math.atan2(P.pos.x+(c===null?0:Math.sin(c)*5.5)-q.p.x,P.pos.z+(c===null?0:Math.cos(c)*5.5)-q.p.z);let b=q.u.bend.value
   if(q.wT&&q.u.wrote.value>0)q.u.wrote.value=Math.min(1,q.u.wrote.value+dt/q.wT)
   if(q.is==='up'){const k=Math.min(1,q.t/q.T);b=2.6*(1-ease(k))+.05*Math.sin(q.t*2.3+q.yaw*3);q.yaw+=q.face?Math.atan2(Math.sin(to-q.yaw),Math.cos(to-q.yaw))*Math.min(1,dt*7):q.spin*dt}
   else if(q.is==='cut'){const l=q.T-q.t;if(l>.16){q.yaw+=Math.atan2(Math.sin(to-q.yaw),Math.cos(to-q.yaw))*Math.min(1,dt*12);q.d=new V(Math.sin(q.yaw),0,Math.cos(q.yaw));q.from.copy(q.p);b+=(-.42-b)*Math.min(1,dt*9)}else if(l>-.14){const u=1-(l+.14)/.3;q.p.copy(q.from).addScaledVector(q.d,u*(flat(q.from,P.pos)+1.5)*1);q.p.y=this.land.world.height(q.p.x,q.p.z);b=-.42+1.5*u;if(!q.hit&&l<.03){q.hit=true;sfx.play('swing_light',{at:{pos:q.p},volume:.6,rate:1.7})}}else{q.hit=false;this.drop(q)}}
   else if(q.is==='down'){const u=Math.min(1,q.t/.55);b=q.b0+(q.back*1.05*1-q.b0)*ease(u);q.lean=q.back*.95*ease(u);if(q.torn)q.u.torn.value=Math.min(1,u*2);if(q.t>.62){q.is='gone';q.torn=false;q.m.visible=false;this.fight.effects.burst(q.p.clone().setY(q.p.y+.3).addScaledVector(new V(Math.sin(q.yaw),0,Math.cos(q.yaw)),q.back*.8),{count:26,color:PAPER,speed:2,up:.8,fall:1.6,life:.9,size:.14});continue}}
   q.u.bend.value=b;q.m.position.copy(q.p);q.m.position.y=this.land.world.height(q.p.x,q.p.z)+.02;q.m.rotation.set(q.lean||0,q.yaw,0)}}
 clear(){for(const q of this.l){q.is='gone';q.m.visible=false;q.torn=false}}
 dispose(){for(const q of this.l){q.m.parent?.remove(q.m);q.m.material.dispose()}this.g.dispose()}
}
// ---------------- the storm of the great attack: worked out by the graphics chip alone ----------------
class Storm{
 constructor(land,n=440){const g=new THREE.PlaneGeometry(.13,.36,1,3),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)+.065,p.getY(i)+.18);const u=this.u={now:{value:0},k:{value:0}};this.k=0
  this.m=new THREE.InstancedMesh(g,glyphs(new THREE.MeshStandardMaterial({color:'#cfc5ab',side:THREE.DoubleSide,emissive:'#cfc5ab',emissiveIntensity:.05}),{cell:[.0325,.054],exact:true,page:.36,clear:true,uniforms:u,vertexHead:'uniform float now,k;',
   vertex:'vSheet+=vec2(float(gl_InstanceID)*.31,float(gl_InstanceID)*.53);{float i_=float(gl_InstanceID),a_=fract(sin(i_*12.9898)*43758.5453),b_=fract(sin(i_*78.233)*24634.6345),c_=fract(sin(i_*39.425)*35741.234);float t_=now*(1.1+.8*b_)+a_*6.2832,r_=mix(5.6,10.5,b_),y_=mix(.05,4.8,fract(c_+now*.06*(1.+a_))),s_=now*(4.+5.*c_)+a_*9.;vec3 q_=transformed*k*step(a_,k);q_.yz=mat2(cos(s_),sin(s_),-sin(s_),cos(s_))*q_.yz;q_.xz=mat2(cos(t_),-sin(t_),sin(t_),cos(t_))*q_.xz;transformed=q_+vec3(sin(t_)*r_,y_,cos(t_)*r_);}'}),n)
  const I=new THREE.Matrix4();for(let i=0;i<n;i++)this.m.setMatrixAt(i,I);this.m.frustumCulled=false;this.m.visible=false;land.scene.add(this.m)}
 update(dt,at,on){this.k+=((on?1:0)-this.k)*(1-Math.exp(-dt*(on?3:2.4)));this.m.visible=this.k>.01;if(!this.m.visible)return;if(!this.was){this.was=true;this.m.position.copy(at)}this.m.position.lerp(at,1-Math.exp(-dt*2.5));this.u.now.value+=dt;this.u.k.value=this.k;if(this.k<.02)this.was=false}
 dispose(){this.m.parent?.remove(this.m);this.m.geometry.dispose();this.m.material.dispose();this.m.dispose()}
}
// ---------------- his blows ----------------
const give=(w,s)=>{const m=q=>s>0?q:{...q},a=S([-.3,-.5,-.1],[-.3,-.8,.3],{drop:.1,turn:.55,lean:.08,left:[.5,-.1,-.34],len:.4,wide:.16}),b=S([-.42,-.66,.04],[-.3,-.7,.5],{drop:.14,turn:-.5,lean:.18,left:[.14,-.1,.66],len:.46,wide:.16,lead:'L'}),c=S([-.58,-.02,-.26],[-.7,.5,-.4],{drop:.1,turn:-.8,lean:.04,left:[.3,-.6,.3],len:.4,wide:.16}),d=S([-.06,-.14,.64],[.2,.1,1],{drop:.14,turn:.4,lean:.16,left:[.42,-.6,-.1],len:.46,wide:.16});return s>0?[[0,POSE.paperside],[w*.55,a,'io'],[w-.24,a],[w-.1,b,'in'],[w+.45,b]]:[[0,b],[w*.5,c,'io'],[w-.22,c],[w-.08,m(d),'in'],[w+.45,d]]},
 fold=w=>{const a=S([-.42,-.66,.04],[-.3,-.7,.5],{drop:.04,turn:.2,lean:-.04,left:[.2,.34,.3],len:.26,wide:.14}),b=S([-.42,-.66,.04],[-.3,-.7,.5],{drop:.1,turn:.4,lean:.12,left:[.6,-.24,.3],len:.34,wide:.16});return [[0,POSE.paperside],[w*.42,a,'io'],[w*.58,a],[w*.72,b,'in'],[w+.4,b]]}
const stream=(w=.95,s=1,o)=>byHand((s>0?cutA:cutB)(w,{reach:13,still:true,weak:.7,paper:'stream',s,...o}),give(w,s)),
 man=(w=.95,o)=>byHand(cutB(w,{reach:14,still:true,parry:true,paper:'man',...o}),fold(w)),
 swarm=(w=1.1,red=true,o)=>{const l=red?special.charge(w,{run:10,big:true,stick:0,...o}):special.pass(w,{run:10,stick:0,big:false,...o});for(const b of l)b.paper='swarm';return l}
// ---------------- his great attack ----------------
const pages=h=>k=>{const {e,P,fx,fight}=k,D=h.sheets,my=h.page={writing:false,found:false};let up=[]
 my.open=()=>{my.found=true;if(k.w)k.w.gone=false}
 const place=p=>{e.pos.set(p.x,k.H(p.x,p.z),p.z);e.sure=null;for(const c of e.cloths)c.first=true;const d=k.to();e.yaw=e.headYaw=e.goal=Math.atan2(d.x,d.z)}
 const end=()=>{h.storming=false;if(h.slips)h.slips.wide=h.slips.loose=false;for(const q of up)D.drop(q,Math.random()<.5?1:-1);up=[]}
 return {*run(n){
   my.found=false;yield*k.come(7);yield*k.room(4.6);k.light(.5,.5);h.land.trial('Cut the sheet that is being written on','He is inside it.')
   k.act([[0,POSE.paperside],[.3,POSE.papertalk,'io'],[.42,POSE.papertalk],[.62,POSE.paperwide,'in'],[3,POSE.paperwide]],{grip:0});yield*k.wait(.56);h.storming=h.slips.wide=true;h.slips.loose=true;for(const s of h.slips.l)s.k=1.5;rustle(e,6,.7);sfx.play('boss_wave',{at:e,volume:.6,rate:1.4});yield*k.wait(.2);k.w.gone=true
   const N=[5,6,7][n-1];up=[];for(const {a,p} of k.round(N,4.5,3.1)){up.push(D.stand(D.free(),p,a+PI,.5));yield*k.wait(.07)}yield*k.wait(.42)
   const T=[1.2,1.05,.92][n-1],C=[.92,.84,.78][n-1];let was=null
   for(const red of [[0,1],[0,1,1],[0,1,0,1]][n-1]){
    const free=up.filter(q=>q.is==='up'&&q!==was),eye=fight.cam?.yaw??0,seen=free.filter(q=>Math.cos(Math.atan2(q.p.x-P.pos.x,q.p.z-P.pos.z)-eye)<.35),from=seen.length?seen:free,q=from[Math.floor(Math.random()*from.length)];if(!q)break;was=q
    // The others go on turning. Now and then there is ink on one of them too, but it is only ink.
    for(const o of up)if(o!==q&&o.is==='up'){o.face=0;o.spin=rnd(1.4,2.6)*(Math.random()<.5?-1:1)}const lie=n>1?free.filter(o=>o!==q)[Math.floor(Math.random()*(free.length-1))]:null;if(lie)D.write(lie,RED,T,1)
    place(q.p);D.write(q,red?RED:'#3f9fe0',T);my.writing=true;for(let i=0;i<4;i++)sfx.play('step_grass',{at:{pos:q.p},volume:.75,rate:2.3+.2*i,delay:.05+T*.2*i})
    let t=0;while(t<T&&!my.found){t+=yield;if(Math.random()<.22)fx.burst(q.p.clone().add(new V(rnd(-.3,.3),1.2-.7*t/T,0)),{count:1,color:red?RED:'#3f9fe0',speed:1.6,up:.2,fall:3,life:.4,size:.09})}
    my.writing=false
    if(my.found){D.tear(q);end();k.w.gone=false;sfx.play('crack',{at:e,volume:.7,rate:1.5});rustle(e,6,.8);fx.burst(k.chest(e),{count:90,color:LIGHT,speed:6,up:1.4,fall:2.4,life:.9,size:.15});fight.freeze=Math.max(fight.freeze,.1);h.land.trial(null);yield*k.wait(.1);return}
    // Out of the sheet and through you.
    k.tint(red?RED:BLUE);k.w.gone=false;yield*k.blows(red?special.charge(C,{run:8,big:true,stick:0}):special.pass(C,{run:8,stick:0,big:false}),{tail:.14,each:()=>{const l=e.blow?e.blow.contact-e.t:9;if(l<.34)h.slips.loose=l<-.05;if(l<.3&&q.is==='up')D.tear(q)}});h.slips.loose=true;k.w.gone=true;k.tint(k.ink);if(lie){lie.u.wrote.value=0}yield*k.wait(.12)}
   place(k.near(k.angle()+rnd(-.6,.6),4,3));k.act([[0,POSE.paperwide],[.6,POSE.paperside,'io'],[.9,POSE.paperside]],{grip:0});end();k.w.gone=false;h.land.trial(null);yield*k.wait(.35)},
  draw(){if(!k.w&&(h.storming||up.length))end()},
  clear(){my.writing=false;end();h.land.trial(null)},gone(){h.page=null}}}
// ---------------- where he was written ----------------
function ground(c,h){
 const {land,P}=h,b=c.b,R=h.d.r-.6,W='#57452f',r=k=>{const n=Math.sin(k*53.7+c.X*.9)*43758.5453;return n-Math.floor(n)},live=[]
 // Poles all round, straw rope between them, and on the ropes everything that was no good.
 const pole=[];for(let i=0;i<11;i++){const a=i/11*TAU+.29,q=R+.7*r(i),x=Math.sin(a)*q,z=Math.cos(a)*q,H=2.5+.5*r(i+3);c.at(x,z,a).post(0,0,H,.055,W);pole.push([x,z,H,a]);b.round?.(0,0,.2)}
 c.at(0,0,0);for(let i=0;i<11;i++){if(i===10||i===0)continue;const p=pole[i],q=pole[(i+1)%11],hp=land.world.height(c.X+p[0],c.Z+p[1])-land.world.height(c.X,c.Z),hq=land.world.height(c.X+q[0],c.Z+q[1])-land.world.height(c.X,c.Z),A=[p[0],hp+p[2]-.12,p[1]],B=[q[0],hq+q[2]-.12,q[1]],dip=.4+.3*r(i+7);sag(b,A,B,dip,9,.045,'#a88f52');const n=7,yaw=Math.atan2(q[0]-p[0],q[1]-p[1])+PI/2
  for(let j=1;j<n;j++){if(r(i*9+j)<.12)continue;const t=j/n;slip(b,A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t-dip*4*t*(1-t),A[2]+(B[2]-A[2])*t,{w:.13+.05*r(j+i),h:.36+.3*r(j*3+i),ry:yaw+.5*(r(i+j)-.5),rz:.14*(r(i*j)-.5),paper:r(i*5+j)<.16?'#8e2027':'#b9af97'})}}
 // Whoever wrote him is still at the table. He did not get up again.
 c.at(0,-6.6,0);b.box(0,.34,0,1.9,.07,.78,'#6d5335');for(const x of [-.82,.82])b.box(x,.17,0,.1,.34,.6,'#4b3823');b.box(.52,.41,.06,.36,.09,.5,'#cfc5ab',[0,.12,0]);b.box(.55,.47,.05,.33,.04,.46,'#ddd3b8',[0,-.1,0]);b.box(-.2,.385,.1,.3,.012,.46,'#ddd3b8',[0,.05,0]);b.box(-.66,.4,.12,.2,.05,.28,'#17181b',[0,.1,0]);b.add(new THREE.CylinderGeometry(.012,.008,.3,6),'#8d6f43',-.34,.41,.22,[PI/2,0,.5])
 b.add(new THREE.CylinderGeometry(.24,.46,.62,12),'#3f3b45',0,.3,-.72,[.5,0,0],.7).add(new THREE.SphereGeometry(.23,12,9).scale(1.15,.8,1),'#45414b',0,.62,-.42,[0,0,0],.7).add(new THREE.SphereGeometry(.115,12,9),'#c9bfa6',.08,.5,-.1,[0,0,0],.6).add(new THREE.CylinderGeometry(.05,.065,.62,7),'#45414b',-.34,.45,-.08,[PI/2-.1,0,.2],.6).add(new THREE.CylinderGeometry(.05,.065,.5,7),'#45414b',.4,.45,-.14,[PI/2-.1,0,-.35],.6);b.round?.(0,0,1)
 for(const s of [-1,1]){b.post?.(s*1.35,.1,1.25,.035,W);b.lamp?.(s*1.35,1.3,.1,'#ffb45e')}
 // Somebody tried it with fire.
 for(const [x,z] of [[4.4,3.2],[-5.2,-1.4],[2.2,-3.9],[3.1,-4.4]]){c.at(x,z,x).add(new THREE.CylinderGeometry(.03,.04,.9,6),'#241b13',0,.05,0,[PI/2,0,.6],.6)}
 // All the ones he tried it with first. They fit into a hand.
 const n=230,g=cutout();g.scale(.13,.13,.13).rotateX(-PI/2);{const q=g.attributes.uv;for(let i=0;i<q.count;i++)q.setXY(i,q.getX(i)*.13,q.getY(i)*.13)}
 const m=new THREE.InstancedMesh(g,glyphs(std('#cbc1a7',{emissiveIntensity:.05}),{cell:[.02,.033],exact:true,page:.42,vertex:'vSheet+=float(gl_InstanceID)*.37;'}),n),M=new THREE.Matrix4(),q=new Q(),E=new THREE.Euler();for(let i=0;i<n;i++){const a=r(i)*TAU,d=(R+1.4)*Math.sqrt(r(i+400)),x=c.X+Math.sin(a)*d,z=c.Z+Math.cos(a)*d;M.compose(new V(x,land.world.height(x,z)+.05,z),q.setFromEuler(E.set(.16*(r(i+90)-.5),r(i+200)*TAU,.16*(r(i+300)-.5))),new V(1,1,1).multiplyScalar(.85+.6*r(i+500)));m.setMatrixAt(i,M)}m.frustumCulled=false;land.scene.add(m);live.push(m)
 h.gone=()=>{for(const k of ['slips','sheets','storm']){h[k]?.dispose();h[k]=null}h.storming=false;for(const o of live){land.scene.remove(o);o.geometry.dispose();o.material.dispose();o.dispose?.()}live.length=0;land.trial(null)}
 h.tick=dt=>{const e=h.e,on=e&&h.fight.enemies.includes(e);if(on){if(!h.slips||h.slips.e!==e){h.slips?.dispose();h.slips=new Slips(e,h.fight,land)}h.sheets||=new Sheets(land,h.fight);h.storm||=new Storm(land)
   if(h.slips.heap&&(e.aware||flat(e.pos,P.pos)<15.5))h.slips.rise();h.slips.update(dt);h.sheets.update(dt);h.storm.update(dt,P.pos,!!h.storming)}
  else if(h.slips&&!h.fight.enemies.includes(h.slips.e)){h.slips.dispose();h.slips=null;h.sheets?.clear();h.storming=false}}
}
const LOOK={robe:PAPER,body:'#0e0c0a',accent:'#cfc5ab',hat:PAPER,rim:PAPER,steel:'#fbf3dc',trail:'#e9dfc4',sleeve:1.15,set:'Paper',weapon:'katana',size:1}
export const paper={id:'paper',name:'The Paper Man',sign:'紙',land:'blossom',r:13,points:5,from:4,task:'Find the paper man',why:'In the Red Orchard, where the paper hangs.',keep:'paper',
 letter:{title:'A sheet with writing on both sides',to:'To whoever can read',text:'My master wrote one word on ten thousand slips, and on the last night they got up.\n\nWe tried it with fire. Fire does nothing. We cut him, and he was only paper, and then he stood behind us.\n\nHe is always where the word is. Cut the word.'},
 guard:'paperclash',pose:'papertalk',way:'kesa',build:ground,
 make:h=>{const n=h.level(),e=h.fight.spawn({name:'The Paper Man',hp:62+5.4*n,rest:[.35,.75],pace:3,boss:true,skilled:true,armored:true,elite:true,look:LOOK,patterns:[[cutA(.5)]]},h.c.X,h.c.Z,{aware:false,danger:0,yaw:0});e.home=new V(h.c.X,e.pos.y,h.c.Z);teach(e,'Paper');e.kuso_=true;return e},
 begin:(e,h)=>{const n=h.level(),{fight,P,land}=h,fx=fight.effects,k=1-.012*n;let last=-1,cuts=0,since=0,fly=null,turn=1
  const L=[()=>[stream(1.0*k,1,{next:.1}),stream(.46*k,-1)],()=>[...swarm(1.12*k,true,{next:.42}),cutB(.5*k)],()=>[cutA(.54*k,{next:.1}),man(.62*k)],()=>[cutA(.52*k,{next:.22}),cutB(.46*k,{next:.22}),cutA(.46*k)],()=>[man(.95*k,{next:.08}),man(.5*k,{next:.1}),...swarm(.95*k,true)],()=>[stream(.95*k,1,{next:.06}),stream(.42*k,-1,{next:.06}),stream(.42*k,1,{next:.2}),cutB(.5*k)],()=>[...swarm(1.0*k,false,{next:.2}),...swarm(.92*k,true)]]
  e.arts_=L
  lone(e,fight,{school:'Paper',n,hard:.46+.05*n,haste:1.12+.015*n,strings:[2,4],tired:.72,hold:[.4,.85],great:pages(h),first:[10,12],gap:[22,28],hurt:[1,1.4],bite:.55,
   choose:()=>{const far=flat(e.pos,P.pos)>4.4;let i;do i=Math.floor(Math.random()*(e.phase_>1?7:5));while(i===last||far&&(i===3||i===2));last=i;e.begin(L[i]());return true}})
  // ---- one sheet per blow ----
  let was=null,sheet=null
  const tick=h.tick;h.tick=(dt,time)=>{
   if(dt>0&&fight.enemies.includes(e)&&h.slips){const b=e.blow?.paper?e.blow:e.move?.paper?e.move:null,left=b?b.contact-e.t:9
    if(b&&b!==was){was=b;sheet=null;h.shot=false}
    if(b?.paper==='stream'&&left<.3&&!h.shot){h.shot=true;h.slips.shoot(b.s,Math.max(.12,left))}
    if(b?.paper==='man'&&!sheet){const a=Math.atan2(e.pos.x-P.pos.x,e.pos.z-P.pos.z)+rnd(1.5,2.5)*(turn=-turn),d=2.9,x=P.pos.x+Math.sin(a)*d,z=P.pos.z+Math.cos(a)*d;sheet=h.sheets.stand(h.sheets.free(),new V(x,land.world.height(x,z),z),a+PI,Math.min(.34,left*.5));h.sheets.write(sheet,BLUE,.3)}
    if(b?.paper==='man'&&sheet?.is==='up'&&left<=.42)h.sheets.cut(sheet,left)
    if(!e.sig_)h.slips.loose=!!fly||b?.paper==='swarm'&&left<.42&&left>-.16}
   tick(dt,time)}
  // ---- paper again ----
  Object.defineProperty(e,'away_',{configurable:true,get:()=>!!fly})
  const leave=()=>{const a0=Math.atan2(e.pos.x-P.pos.x,e.pos.z-P.pos.z),W=land.world;let to=null;for(const o of [2.2,-2.2,1.6,-1.6,2.9,1,-1])if(!to){const s=cuts%2?o:-o,x=P.pos.x+Math.sin(a0+s)*APART.near,z=P.pos.z+Math.cos(a0+s)*APART.near;if(W.open(x,z)&&(!e.arena||Math.hypot(x-e.arena.x,z-e.arena.z)<e.arena.r-.3))to=new V(x,W.height(x,z),z)}
   if(!to)return;e.pattern=null;e.stop(.1);e.mode='';fly={t:0,from:e.pos.clone(),to,by:P.pos.clone().add(new V(rnd(-1.6,1.6),0,rnd(-1.6,1.6)))};rustle(e,5,.7);sfx.play('vanish',{at:e,volume:.4,rate:1.5});fx.burst(fight.chest(e),{count:60,color:LIGHT,speed:4,up:1,fall:1.4,life:.8,size:.14})}
  const update=e.update.bind(e);e.update=(dt,p,time,wind,...a)=>{
   since+=dt;if(since>2.6)cuts=0;if(fly&&(e.dying_||e.kneels||e.dead!==undefined||P.dead))fly=null
   if(!fly)return update(dt,p,time,wind,...a)
   fly.t+=dt;e.wait=.3;const u=Math.min(1,fly.t/APART.fly),v=ease(u),w=1-v;e.pos.set(w*w*fly.from.x+2*w*v*fly.by.x+v*v*fly.to.x,0,w*w*fly.from.z+2*w*v*fly.by.z+v*v*fly.to.z);e.pos.y=land.world.height(e.pos.x,e.pos.z);e.sure=null;for(const c of e.cloths)c.first=true;e.yaw=e.headYaw=e.goal=Math.atan2(P.pos.x-e.pos.x,P.pos.z-e.pos.z);e.speed=0;e.animate(dt,wind,time)
   if(u>=1){fly=null;e.wait=.22;rustle(e,3,.5)}}
  const struck=e.struck;e.struck=function(d,from,o={}){
   const q=h.page;if(q?.writing&&!o.lethal&&this.dead===undefined){q.open();return struck.call(this,d*1.6,from,{...o,pierce:true})}
   if(fly&&!o.lethal)return 'passed'
   const r=struck.call(this,d,from,o);if(r==='hit'||r==='killed'){const v=new V(this.pos.x-P.pos.x,0,this.pos.z-P.pos.z).normalize();h.slips?.cut(v,r==='killed'?40:12);since=0;if(r==='hit'&&!this.sig_&&!o.lethal&&++cuts>=(this.opened?APART.open:APART.cuts)){cuts=0;fight.later(.07,()=>{if(this.dead===undefined&&!this.kneels&&!this.dying_&&!this.sig_&&!fly&&!P.dead)leave()})}}return r}
  const deflected=e.deflected;e.deflected=function(from){if((this.blow||this.move)?.paper==='stream'&&h.slips)h.slips.met=.3;return deflected.call(this,from)}},
 prize:()=>keep('paper')}
