// The mass graves of the Killing Fields: three fields of open pits, every pit full. The ground really goes down (pits.js
// changes map.height before anything is built on it), so you can walk in among them.
// Sometimes, when you stand at the edge, something black pulls itself out.
import * as THREE from 'three'
import {rand} from './world.js'
import {glyphs} from './ascii.js'
import {move} from './fighter.js'
import {blows} from './enemy.js'
import {FIELDS} from './pits.js'
import {state} from './state.js'
const V=THREE.Vector3,PI=Math.PI,{cutA,cutB,over,thrust}=blows,flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
// ---------------- the dead ----------------
// One lying man in four poses, as two shapes (cloth and skin), so a field of two hundred is eight draws.
function corpse(k){
 const cloth=[],skin=[],put=(l,g,p,r=[0,0,0])=>{g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...r)).setPosition(...p));l.push(g)}
 const cap=(r,l)=>new THREE.CapsuleGeometry(r,l,3,8),limb=(l,ax,az,bx,bz,r,y=.09)=>{const L=Math.hypot(bx-ax,bz-az);put(l,cap(r,L),[(ax+bx)/2,y,(az+bz)/2],[PI/2,0,-Math.atan2(bx-ax,bz-az)])}
 const J=[// shoulder/elbow/hand left and right, hip/knee/foot left and right
  [[-.2,.45,-.52,.62,-.8,.85],[.2,.45,.5,.25,.72,0],[-.1,-.2,-.24,-.62,-.2,-1.02],[.1,-.2,.34,-.55,.62,-.85]],
  [[-.2,.45,-.42,.2,-.2,-.02],[.2,.45,.4,.72,.2,.98],[-.1,-.2,.2,-.5,-.1,-.82],[.1,-.2,.42,-.42,.2,-.78]],
  [[-.2,.45,-.6,.45,-.98,.5],[.2,.45,.62,.42,1,.36],[-.1,-.2,-.14,-.62,-.18,-1.05],[.1,-.2,.12,-.62,.2,-1.05]],
  [[-.2,.45,-.3,.86,-.12,1.16],[.2,.45,.46,.12,.6,-.2],[-.1,-.2,-.46,-.44,-.5,-.86],[.1,-.2,.16,-.62,.02,-1]]][k]
 const body=new THREE.CapsuleGeometry(.19,.42,4,10).scale(1.12,1,.72);put(cloth,body,[0,.16,.2],[PI/2,0,0]);put(cloth,new THREE.CylinderGeometry(.19,.34,.5,9).scale(1,1,.6),[0,.14,-.32],[PI/2,0,0])
 for(const [i,q] of J.entries()){const arm=i<2;limb(cloth,q[0],q[1],q[2],q[3],arm?.075:.1,arm?.13:.12);limb(skin,q[2],q[3],q[4],q[5],arm?.045:.055,.07)}
 put(skin,new THREE.SphereGeometry(.12,9,7).scale(1,1.12,1),[.03*(k-1),.13,.68]);put(cloth,new THREE.SphereGeometry(.125,8,6,0,6.3,0,1.5),[.03*(k-1),.15,.72],[-.5,0,0])
 const join=l=>{const n=l.reduce((s,g)=>s+g.attributes.position.count,0),P=new Float32Array(n*3),N=new Float32Array(n*3);let o=0;for(const g of l){P.set(g.attributes.position.array,o);N.set(g.attributes.normal.array,o);o+=g.attributes.position.array.length}return new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(P,3)).setAttribute('normal',new THREE.BufferAttribute(N,3))}
 return [join(cloth),join(skin)]}
let kit=null
const parts=()=>kit||(kit={geo:[0,1,2,3].map(corpse),cloth:glyphs(new THREE.MeshStandardMaterial({color:'#ffffff',roughness:1}),{cell:[.036,.06],space:'rest',gap:.3}),skin:glyphs(new THREE.MeshStandardMaterial({color:'#c9bfa6',roughness:1}),{cell:[.03,.048],space:'rest',gap:.35})})
const ROBES=['#96938a','#74767a','#83735f','#667068','#6e4039','#a39a82','#66686c','#7a6a55']
// Dead men anywhere else (hungry.js). l: where each of them lies. Gives back what has to be taken away again.
export const strew=(scene,l)=>{const {geo,cloth,skin}=parts(),up=new V(0,1,0),out=[];for(let k=0;k<4;k++){const mine=l.filter(o=>o.k===k);if(!mine.length)continue;for(const s of [0,1]){const im=new THREE.InstancedMesh(geo[k][s],s?skin:cloth,mine.length);im.frustumCulled=false;mine.forEach((o,i)=>{im.setMatrixAt(i,new THREE.Matrix4().compose(new V(o.x,o.y,o.z),new THREE.Quaternion().setFromAxisAngle(up,o.yaw),new V(1,1,1).multiplyScalar(o.s||1)));if(!s)im.setColorAt(i,new THREE.Color(o.color))});scene.add(im);out.push(im)}}return out}
// ---------------- what comes out ----------------
const SHADE={robe:'#0b0d10',body:'#050607',accent:'#1c2128',hat:'#0a0b0d',rim:'#5f6f80',steel:'#cfe3f2',trail:'#9fc4e0',lite:true,bare:true,hair:'#050506'}
const shade=big=>({name:'Shadow',hp:big?8:3,rest:big?[.7,1.3]:[.9,1.7],pace:big?2.1:2.5,skilled:big,armored:big,spirit:true,shade:true,captain:big,
 patterns:big?[[cutA(.6,{next:.3}),cutB(.5)],[over(.9,{big:true,red:true})],[thrust(.8,{next:.3}),cutB(.5)]]:[[cutA(.62)],[cutB(.6)],[cutA(.6,{next:.3}),cutB(.52)]],
 look:{...SHADE,weapon:'katana',size:big?1.28:1.02,eyes_:true}})
const rise=move([[2,'LayToIdle',0,1.53]],{grip:0,fade:.01})
export function graves(land){
 const {fight,player:P,effects:fx,scene}=land,W=()=>land.world,H=(x,z)=>W().height(x,z)
 // Out of the ground, hands first: he starts below it and stands up through the smoke.
 const climb=(x,z,big,group)=>{const e=fight.spawn(shade(big),x,z,{aware:false,group});e.wait=1.2+Math.random();e.lift=-1.3;e.keep=.15;e.play(rise);e.goal=e.yaw=Math.atan2(P.pos.x-x,P.pos.z-z);e.patrol=function(dt){this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},this.goal,.2)}
  let t=0,puff=0;const at=()=>e.pos.clone().setY(H(e.pos.x,e.pos.z)+.2);fx.burst(at(),{count:40,color:'#2a3038',speed:2.6,up:1.4,fall:3,life:1.1,size:.15,spread:.6})
  const step=e.update.bind(e);e.update=(dt,...a)=>{t+=dt;if(t<1.9){e.lift=-1.3*(1-Math.min(1,t/1.6))**2;e.wait=Math.max(e.wait,.6)}else if(!e.up_){e.up_=true;e.lift=0;delete e.patrol;if(e.dead===undefined){e.aware=true;e.awareSeen_=true;e.alarm=1}}
   if((puff-=dt)<0&&e.dead===undefined){puff=.07;const q=Math.random()*6.28,r=.1+Math.random()*.3;fx.burst(new V(e.pos.x+Math.sin(q)*r,e.pos.y+.1+Math.random()*1.5*e.size,e.pos.z+Math.cos(q)*r),{count:1,color:Math.random()<.25?'#7f97ac':'#20262e',speed:.3,up:.5,fall:-.5,life:1.1,size:.16})}
   step(dt,...a)}
  e.onFall=()=>{fx.burst(fight.chest(e),{count:70,color:'#39434e',speed:3.6,up:.8,fall:-.6,life:1.3,size:.15,spread:.6});fx.burst(fight.chest(e),{count:18,color:'#bcd6ea',speed:5,fall:0,life:.6})}
  return e}
 land.graves={fields:FIELDS,climb}
 for(const f of FIELDS){for(const p of f.pits)W().clearings.push({x:p.x,y:p.z,r:Math.max(p.rx,p.rz)*1.25})
  land.add('mass grave '+f.n,f.x,f.z,f.r,c=>{
   const r=k=>rand(f.x|0,f.z|0,k),{geo,cloth,skin}=parts(),lists=[[],[],[],[]],m=new THREE.Matrix4(),q=new THREE.Quaternion(),n=new V(),up=new V(0,1,0)
   f.pits.forEach((p,j)=>{const N=26+Math.floor(r(j)*12);for(let i=0;i<N;i++){const a=r(j*50+i)*6.283,s=Math.sqrt(i/N)*.8,u=Math.cos(a)*s*p.rx,v=Math.sin(a)*s*p.rz,x=p.x+u*Math.cos(p.a)+v*Math.sin(p.a),z=p.z-u*Math.sin(p.a)+v*Math.cos(p.a)
     // Deeper in, they lie on each other.
     n.set(H(x-.4,z)-H(x+.4,z),.8,H(x,z-.4)-H(x,z+.4)).normalize();q.setFromUnitVectors(up,n).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler((r(j*50+i+7)-.5)*.5,r(j*50+i+9)*6.283,(r(j*50+i+11)-.5)*.6)))
     lists[Math.floor(r(j*50+i+13)*4)].push({m:m.compose(new V(x,H(x,z)+(1-s/.8)*.42*r(j*50+i+15),z),q,new V(1,1,1).multiplyScalar(.9+.18*r(j*50+i+17))).clone(),c:ROBES[Math.floor(r(j*50+i+19)*ROBES.length)]})}})
   const made=[];lists.forEach((l,k)=>{for(const s of [0,1]){const im=new THREE.InstancedMesh(geo[k][s],s?skin:cloth,l.length);im.frustumCulled=false;l.forEach((o,i)=>{im.setMatrixAt(i,o.m);if(!s)im.setColorAt(i,new THREE.Color(o.c))});scene.add(im);made.push(im)}})
   const was=c.onLeave;c.onLeave=()=>{was?.();for(const im of made){scene.remove(im);im.dispose()}}
   // What the burial men left: spades in the heaps, a cart still loaded, torn flags, lamps that somebody keeps lit.
   f.pits.forEach((p,j)=>{const a=r(j+800)*6.283,R=Math.max(p.rx,p.rz)*1.3,x=p.x+Math.cos(a)*R-c.X,z=p.z+Math.sin(a)*R-c.Z;c.at(x,z,a)
    if(j%3===0)c.b.post(0,0,1.25,.03,'#7a6a4a'),c.b.box(0,-.02,0,.24,.3,.04,'#9aa2a8');else if(j%3===1)c.b.banner(['#5a2a27','#3a4660','#5a5648'][j%3],2.9);else c.b.lamp(0,.16,0,'#ff9a50')
    if(j===1)c.at(x+1.6,z+1.2,a+1).cart()
    for(let i=0;i<5;i++){const b=r(j*9+i+820)*6.283,s=.9+.5*r(j*9+i+840);c.at(p.x+Math.cos(b)*p.rx*s-c.X,p.z+Math.sin(b)*p.rz*s-c.Z,b).add(new THREE.CylinderGeometry(.014,.014,i%2?.8:1.9,4),i%2?'#a89468':'#6a553f',0,.35,0,[.5*Math.sin(i*3+j),0,.5*Math.cos(i*2)])}})
   let mist=0,cool=6,last=-1,tried=new Set()
   c.tick((dt)=>{
    // Cold breath lying in the pits.
    if((mist-=dt)<0){mist=.09;const p=f.pits[Math.floor(Math.random()*f.pits.length)];if(flat(p,P.pos)<34){const a=Math.random()*6.28,s=Math.random()*.9;const x=p.x+Math.cos(a)*p.rx*s,z=p.z+Math.sin(a)*p.rz*s;fx.burst(new V(x,H(x,z)+.5,z),{count:1,color:Math.random()<.5?'#5b6b68':'#48545a',speed:.3,up:.15,fall:-.03,life:5,size:.24,spread:.6})}}
    if((cool-=dt)>0||land.quiet||land.apart||land.busy||land.staged||P.dead||land.shot||!state.flags.prologue)return;cool=.5
    const j=f.pits.findIndex(p=>flat(p,P.pos)<Math.max(p.rx,p.rz)+2.6);if(j<0||j===last&&tried.has(j)||fight.near(P.pos,20))return
    last=j;if(tried.has(j)||Math.random()>.45){tried.add(j);return}tried.add(j);cool=45;out(f.pits[j],c,j)})
   const out=(p,c,j)=>{const N=2+Math.floor(Math.random()*3),big=Math.random()<.22,g='shades '+f.n+' '+j;land.glance?.(new V(p.x,H(p.x,p.z),p.z),1.5);fight.shake=.05
    for(let i=0;i<N;i++)land.timers.push({t:.15+i*.55,r:()=>{if(P.dead||!land.live.has(c.def.id))return;const a=i*2.1+Math.random(),x=p.x+Math.cos(a)*p.rx*.45,z=p.z+Math.sin(a)*p.rz*.45;c.shades=[...(c.shades||[]),climb(x,z,big&&!i,g)]}})}
   c.out=j=>out(f.pits[j],c,j)
   const gone=c.onLeave;c.onLeave=()=>{gone?.();for(const e of c.shades||[])if(e.dead===undefined&&fight.enemies.includes(e)){e.remove();fight.enemies.splice(fight.enemies.indexOf(e),1)}}
  })}
}
