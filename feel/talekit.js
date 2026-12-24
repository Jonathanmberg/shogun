// Small things the eight missions share (tales.js): doors that swing, a cart that rolls, chains, salt, people who sit, lie and are tied, and friends who fight.
import * as THREE from 'three'
import {glyphs} from './ascii.js'
import {move} from './fighter.js'
import {dress} from './people.js'
import {Enemy,kind as KIND} from './enemy.js'
import * as sfx from './sfx.js'
const V=THREE.Vector3
export const rnd=(a,b)=>a+(b-a)*Math.random(),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),smooth=t=>{t=clamp(t);return t*t*(3-2*t)}
export const pick=l=>l[Math.floor(Math.random()*l.length)]
export const sitting=move([[900,'Sitting_Idle_Loop',0,900]],{loop:true,grip:0,stay:true,fade:.4})
export const eating=move([[900,'Consume',0,900]],{loop:true,grip:0,stay:true,fade:.4})
export const lying=move([[900,'Death01',2.38,2.39]],{stay:true,grip:0,fade:0,loop:false})
export const crouched=move([[900,'Crouch_Idle_Loop',0,900]],{loop:true,grip:0,stay:true,fade:.3})
// Turn a built thing about an upright line through x, z.
export const swing=(g,x,z,a)=>{const c=Math.cos(a),s=Math.sin(a);g.rotation.y=a;g.position.x=x-(x*c+z*s);g.position.z=z-(-x*s+z*c)}
// A built thing that goes places: put(x,y,z,yaw). What it was built with (its solids) stays behind, so let go of those first.
export const mover=b=>{const o=b.origin.clone();return (x,y,z,yaw=0)=>{const c=Math.cos(yaw),s=Math.sin(yaw);b.group.rotation.y=yaw;b.group.position.set(x-(o.x*c+o.z*s),y-o.y,z-(-o.x*s+o.z*c))}}
// A man lying under it, seen through it: the letters go dark where he is. lane: how far to the side, there: 0..1.
const MAN=`uniform float lane,there,breath;float seg_(vec2 p,vec2 a,vec2 b,float r){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.))-r;}
float man_(vec2 p){p.x=abs(p.x);float s=length(p-vec2(0.,-.72))-.12;s=min(s,seg_(p,vec2(0.,-.5),vec2(0.,.04),.17+.012*breath));s=min(s,seg_(p,vec2(.07,.08),vec2(.1,.9),.07));return min(s,seg_(p,vec2(.2,-.48),vec2(.25,.08),.05));}`
export const under=()=>{const u={lane:{value:0},there:{value:0},breath:{value:0}};return {u,mat:saltMat({gap:.06,uniforms:u,fragmentHead:MAN,fragment:'{float d_=man_(vRest.xz-vec2(lane,0.)),k_=smoothstep(.035,-.03,d_)*there,e_=(1.-smoothstep(.0,.045,abs(d_)))*there;outgoingLight*=1.-.93*k_;outgoingLight+=vec3(.5,.13,.06)*e_*(.6+.4*breath);}'})}}
export const saltMat=(o={})=>glyphs(new THREE.MeshStandardMaterial({color:o.color||'#f2f5f6',roughness:1}),{cell:[.03,.05],space:'rest',gap:.2,...o})
// Iron links from a to c (both in the builder's own frame), hanging through by sag.
const RING=new THREE.TorusGeometry(.062,.018,5,9).scale(1,.72,1)
export function chain(b,a,c,sag=.35,color='#6f7274'){
 const A=new V(...a),C=new V(...c),L=A.distanceTo(C)*(1+sag*.3),n=Math.max(3,Math.round(L/.1)),at=t=>A.clone().lerp(C,t).add(new V(0,-sag*4*t*(1-t),0)),q=new THREE.Quaternion(),e=new THREE.Euler()
 for(let i=0;i<n;i++){const t=(i+.5)/n,p=at(t),d=at(Math.min(1,t+.02)).sub(at(Math.max(0,t-.02))).normalize();q.setFromUnitVectors(new V(1,0,0),d);q.multiply(new THREE.Quaternion().setFromAxisAngle(new V(1,0,0),i%2?Math.PI/2:0));e.setFromQuaternion(q);b.add(RING.clone(),color,p.x,p.y,p.z,[e.x,e.y,e.z],.2)}
 return b}
// People who have been somewhere too long.
export const ragged=(i,o={})=>({...dress(i%5===4?'old':'man',i),robe:['#8f8a7c','#7b7d74','#96876f','#80796a'][i%4],body:'#5a5348',accent:'#6a6256',bare:true,...o})
const flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
// Somebody who fights beside you. The soldiers go for him too (e.foe), and what he hits takes less than from you.
export function friend(s,x,z,{look=ragged(0,{unarmed:false,weapon:'spear'}),hp=8,name='',yaw=0,hold,...o}={}){
 const {land,fight,fx}=s,e=new Enemy(land.scene,land.kit,{kind:KIND.Duelist,over:{name,hp,skilled:false,armored:false,captain:false,calls:false,look}});e.look_=look
 e.at(x,z,yaw);e.home=e.pos.clone();e.ally=true;e.aware=true;e.awareSeen_=true;e.keep=40;e.side_='friend';e.wait=rnd(.4,1.6);Object.assign(e,o)
 e.onContact=b=>{const t=e.foe;if(!t||t.dead!==undefined||flat(e.pos,t.pos)>b.reach*e.span+.5)return;const r=t.struck(o.force||.8,e.pos,{pierce:true});fx.burst(fight.chest(t),{count:12,color:'#ff6a50',speed:4});if(r!=='killed'&&!t.foe&&!t.rank.boss&&Math.random()<.5)t.foe=e}
 e.onDeath=()=>{setTimeout(()=>{if(e.dead!==undefined)fx.pool(e.pos.x,e.pos.y,e.pos.z,.8)},450)}
 fight.allies.push(e);(s.friends||=[]).push(e);s.off(()=>{const i=fight.allies.indexOf(e);if(i>=0){fight.allies.splice(i,1);e.remove()}});return e}
// Soldiers who have somebody else to fight: each takes the nearest friend, and lets go of him when you cut him.
export function brawl(s,men,friends,{share=.7}={}){
 for(const e of men){e.aware=e.awareSeen_=e.engaged_=true;e.lastHp_=e.hp;if(Math.random()<share)e.foe=friends[Math.floor(Math.random()*friends.length)]||null}
 return s.tick(()=>{const live=friends.filter(e=>e.dead===undefined),{P}=s
  for(const e of men){if(e.dead!==undefined)continue
   if(e.hp<e.lastHp_-.01&&flat(e.pos,P.pos)<4&&e.foe&&Math.random()<.6)e.foe=null;e.lastHp_=e.hp
   if(e.foe&&e.foe.dead!==undefined)e.foe=live.sort((a,b)=>flat(a.pos,e.pos)-flat(b.pos,e.pos))[0]||null
   const t=e.foe;if(!t)continue
   if(!e.move&&e.wait<=0&&!e.spot_&&flat(e.pos,t.pos)<3.4){e.begin();const [lo,hi]=e.rank.rest;e.wait=lo+Math.random()*(hi-lo)+.7}}})}
// ---- arrows, many at once ----
const SHAFT=new THREE.BoxGeometry(.024,.024,1).translate(0,0,-.5),TIP=new THREE.IcosahedronGeometry(.07,0),ONE=new V(1,1,1),FWD=new V(0,0,1)
// A flight of burning arrows: you see it rise, and you have until it comes down. onFall(x,z,r,from) once for the whole flight, onHit(x,z) for some of them.
export class Volley{
 constructor(s,n=60,{color='#ffb25e',onFall,onHit}={}){
  const mesh=(g,m)=>{const q=s.add(new THREE.InstancedMesh(g,m,n));q.frustumCulled=false;q.count=0;return q}
  Object.assign(this,{s,n,onFall,onHit,list:[],next:0,shaft:mesh(SHAFT,glyphs(new THREE.MeshBasicMaterial({color:'#c4b393'}),{cell:[.03,.05],space:'rest',gap:.55})),tip:mesh(TIP,new THREE.MeshBasicMaterial({color}))});s.tick(dt=>this.update(dt))}
 loose(from,x,z,{n=30,r=7,T=2.2,h=17,wide=7}={}){
  const {s}=this,F={x,z,r,from:from.clone(),left:n};for(let i=0;i<n;i++){const a=Math.random()*6.283,d=r*Math.sqrt(Math.random()),bx=x+Math.sin(a)*d,bz=z+Math.cos(a)*d,late=Math.random()*.4
   const o=this.list[this.next]||(this.list[this.next]={m:new THREE.Matrix4(),p:new V(),q:new THREE.Quaternion()});this.next=(this.next+1)%this.n
   Object.assign(o,{a:new V(from.x+rnd(-wide,wide),from.y+rnd(0,1.5),from.z+rnd(-wide,wide)),b:new V(bx,s.height(bx,bz)+.12,bz),t:-late,T,h:h*rnd(.9,1.1),F,stuck:0,on:true})}
  for(let i=0;i<4;i++)sfx.play('swish',{at:from,volume:.9,near:26,range:130,rate:rnd(1.1,1.5),delay:i*.07});return F}
 update(dt){
  let n=0;const v=new V()
  for(const o of this.list){if(!o.on)continue;o.t+=dt
   if(o.t<0){continue}
   if(o.t<o.T){const k=o.t/o.T;o.p.lerpVectors(o.a,o.b,k);o.p.y+=o.h*4*k*(1-k);v.subVectors(o.b,o.a);v.y+=o.h*4*(1-2*k);o.q.setFromUnitVectors(FWD,v.normalize());o.s=1}
   else if(!o.stuck){o.stuck=1e-3;o.p.copy(o.b);const F=o.F;F.left--;if(!F.down){F.down=true;this.onFall?.(F.x,F.z,F.r,F.from);for(let i=0;i<5;i++)sfx.play(i%2?'wood':'thump',{at:{pos:new V(F.x+rnd(-4,4),0,F.z+rnd(-4,4))},volume:rnd(.3,.6),rate:rnd(1.2,1.7),delay:i*.06})}if(Math.random()<.4){this.s.fx.burst(o.b,{count:4,color:'#8d7a5c',speed:1.8,up:1.4,life:.35});this.onHit?.(o.b.x,o.b.z)}}
   else{o.stuck+=dt;o.s=o.stuck>4.5?Math.max(0,1-(o.stuck-4.5)/.6):1;if(o.stuck>5.1)o.on=false}
   o.m.compose(o.p,o.q,ONE.clone().multiplyScalar(o.s));this.shaft.setMatrixAt(n,o.m);this.tip.setMatrixAt(n,o.m);n++}
  for(const q of [this.shaft,this.tip]){q.count=n;q.instanceMatrix.needsUpdate=true}}}
// A paper lamp in somebody's hand (Idle_Lantern_Loop holds it up).
const LAMP=new THREE.IcosahedronGeometry(.095,1).scale(1,1.3,1),LIT=new THREE.MeshBasicMaterial({color:'#ffb45e',fog:false})
export const lantern=(s,q)=>{const m=new THREE.Mesh(LAMP,LIT),w=new V();s.scene.add(m);const off=s.tick(()=>{if(q.gone_||!q.bone||!s.folk.includes(q)){m.removeFromParent();off();return}q.bone.handL.getWorldPosition(w);m.position.set(w.x,w.y-.14,w.z);m.visible=q.shown!==false});s.off(()=>m.removeFromParent());return m}
// What is left of a house: black boards, the frame of a roof that came down on one side, and fire still sitting in the wood. i: which one, lit: it still glows.
export function charred(b,w,d,i,lit=true){
 const r=k=>{const v=Math.sin(i*37.7+k*12.9898)*43758.5;return v-Math.floor(v)},C=['#3b332d','#463b33','#302a27','#51463c'],c=k=>C[Math.floor(r(k)*4)];let k=1
 b.box(0,-.6,0,w+.5,.64,d+.5,'#6f6b63');b.box(0,.05,0,w,.03,d,'#45403b')
 const side=(x,z,dx,dz,n,gap)=>{for(let j=0;j<n;j++){const t=(j+.5)/n-.5,h=.35+2*Math.pow(r(k++),1.4)*(.45+.55*Math.sin((j/n)*3.1+i));if(Math.abs(t-gap)*n<1.7)continue;const px=x+dx*t,pz=z+dz*t;b.box(px,.06,pz,dx?.22:.07,h,dx?.07:.22,c(k),[.05*(r(k+3)-.5),0,.09*(r(k+5)-.5)]);if(lit&&r(k+7)>.72)b.box(px,h*.86,pz,dx?.2:.09,.1,dx?.09:.2,'#ff7a32',undefined,b.lit)}}
 const n=Math.round(w/.27),m=Math.round(d/.27);side(0,-d/2,w,0,n,9);side(0,d/2,w,0,n,.05);side(-w/2,0,0,d,m,9);side(w/2,0,0,d,m,r(2)-.5)
 for(const x of [-.5,.5])for(const z of [-.5,.5]){const h=1.5+1.4*r(k++);b.post(x*w,z*d,h,.12,c(k))}
 // The ridge: one end still up, the other on the floor, and the rafters hanging on it.
 const up=i%2?1:-1,tilt=.36,L=w*1.08;b.post(up*w*.5,0,2.9,.13,C[1]);b.box(0,1.62,0,L,.17,.17,C[0],[0,0,up*tilt])
 for(let j=0;j<8;j++){const t=(j+.5)/8-.5,y=1.62+up*t*L*Math.sin(tilt),s=r(k++);for(const q of [-1,1]){if(r(k++)<.2)continue;const len=d*.62*(.6+.5*r(k++));b.box(t*L*.95,y*.5+.08,q*len*.36,.09,.09,len,c(k),[q*Math.min(1.1,Math.atan2(y,len*.8)),.2*(s-.5),0]);if(lit&&r(k+2)>.75)b.box(t*L*.95,y*.55+.1,q*len*.3,.1,.05,.3,'#ff6a2c',[q*.7,0,0],b.lit)}}
 for(let j=0;j<9;j++)b.box((r(k++)-.5)*w*.8,.08,(r(k++)-.5)*d*.7,.12+.2*r(k),.1,1+1.3*r(k++),c(k),[.1*(r(k)-.5),r(k+1)*3.1,.12])
 for(let j=0;j<7;j++)b.add(new THREE.BoxGeometry(.9,.05,.8),'#5b5045',(r(k++)-.5)*w*.9,.16+.5*r(k),(r(k++)-.5)*d*.8,[.5*(r(k)-.5),r(k+1)*3,.5*(r(k+2)-.5)],.35)
 b.wall(0,-d/2,w/2,.12);b.wall(-w/2,0,.12,d/2);b.wall(w/2,0,.12,d/2);b.wall(-w*.32,d/2,w*.18,.12);b.wall(w*.32,d/2,w*.18,.12);return b}
// Somebody who only does what the script tells him: he stands where he was put, turned to turn_, and takes his pose from kneel.js (kit.act).
export const puppet=(q,yaw=q.yaw)=>{q.turn_=yaw;q.bound=true;q.update=function(dt,p,time,wind){this.yaw=this.goal=this.headYaw=q.turn_;this.tick(dt);this.animate(dt,wind,time)};return q}
// Somebody walks this way, point by point ([x,z]…), and then(q) when he is there.
export const strolls=(q,path,{speed=1.2,run=0,then}={})=>{let i=0;q.bound=true;q.update=function(dt,p,time,wind){const g=path[i];if(g){const x=g[0]-this.pos.x,z=g[1]-this.pos.z,d=Math.hypot(x,z);if(d<.4||this.blockedFor>1.5){this.blockedFor=0;if(++i>=path.length)then?.(this)}else this.locomote(dt,{dir:new V(x/d,0,z/d),speed,run,sneak:0},undefined,.2)}else this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},this.yaw,.3);this.animate(dt,wind,time)};return q}
// Two skins of boards from the stern (s 0, at +x) to the bow (s 1). w(s): half the width at the rail, top(s) and low(s): rail and keel, all in meters.
export function shell({L,w,top,low,flare=.5,A=26,B=8}){
 const p=[],uv=[],ix=[],at=(s,q,g)=>{const y=low(s)+(top(s)-low(s))*q;return [L/2-s*L,y,g*w(s)*(1-flare*Math.pow(1-q,1.8))]}
 for(const g of [1,-1]){const o=p.length/3;for(let i=0;i<=A;i++)for(let j=0;j<=B;j++){const s=i/A,v=at(s,j/B,g);p.push(...v);uv.push(-g*s*L,v[1])}
  for(let i=0;i<A;i++)for(let j=0;j<B;j++){const a=o+i*(B+1)+j,b=a+B+1;ix.push(a,b,a+1,a+1,b,b+1)}}
 {const o=p.length/3;for(let j=0;j<=B;j++)for(const g of [-1,1]){const v=at(0,j/B,g);p.push(...v);uv.push(v[2],v[1])}for(let j=0;j<B;j++){const a=o+j*2;ix.push(a,a+1,a+2,a+2,a+1,a+3)}}
 const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));G.setIndex(ix);G.computeVertexNormals();return G}
// One cut from above at a rope or a chain.
export const chop=move([[.2,'Sword_Regular_C',.2,.46],[.14,'Sword_Regular_C',.46,.72],[.4,'Sword_Regular_C',.72,1.05]],{fade:.08})
