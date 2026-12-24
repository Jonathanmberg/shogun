// A horse that runs: the animal from horse.js, with legs that bend. It gallops, rears before a fire, and goes down on a stake,
// and there is a man in the saddle who can be thrown (lastnight.js).
import * as THREE from 'three'
import {loft,join,mat,shapes,COATS} from './horse.js'
const V=THREE.Vector3,TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),smooth=t=>{t=clamp(t);return t*t*(3-2*t)}
// Where the legs turn: [y, z] of shoulder and knee, hip and hock.
const J={fore:[.96,.43,.54,.47],hind:[1,-.5,.64,-.57]}
let L=null
const legs=()=>{
 if(L)return L
 const at=(rings,y,z)=>loft(rings.map(([a,b,w,h])=>[a-y,b-z,w,h]),0,9),hoof=(y,z,q)=>new THREE.CylinderGeometry(.052,.07,.1,8).translate(0,.05-y,q-z),[fy,fz,ky,kz]=J.fore,[hy,hz,oy,oz]=J.hind
 return L={fore:[join([at([[1.06,.42,.11,.17],[.96,.44,.105,.155],[.8,.45,.09,.115],[.6,.47,.064,.072],[.5,.47,.05,.055]],fy,fz)]),join([at([[.58,.47,.05,.055],[.52,.47,.056,.062],[.24,.455,.036,.04],[.12,.465,.046,.05],[.06,.49,.05,.06]],ky,kz),hoof(ky,kz,.5)])],
  hind:[join([at([[1.1,-.5,.13,.22],[1.02,-.5,.13,.22],[.8,-.47,.115,.17],[.64,-.55,.075,.09],[.57,-.6,.055,.065]],hy,hz)]),join([at([[.69,-.53,.06,.07],[.52,-.65,.052,.066],[.26,-.63,.038,.043],[.12,-.62,.046,.05],[.06,-.59,.05,.06]],oy,oz),hoof(oy,oz,-.58)])]}}
// When each foot comes down in one stride: the hind pair, then the pair in front.
const FEET=[['hind',.15,0],['hind',-.15,.09],['fore',.15,.46],['fore',-.15,.6]]
export function charger(scene,{coat=0,cloth='#1d1c22',size=1.12}={}){
 const S=shapes(),l=legs(),[hide,dark]=COATS[coat%COATS.length],root=new THREE.Group(),tilt=new THREE.Group(),neck=new THREE.Group(),tail=new THREE.Group(),seat=new THREE.Object3D()
 const mesh=(g,c,to)=>{const m=new THREE.Mesh(g,mat(c));m.castShadow=m.receiveShadow=true;to.add(m);return m}
 mesh(S.trunk,hide,tilt);mesh(S.cloth,cloth,tilt);mesh(S.saddle,'#3a2a1e',tilt);mesh(S.head,hide,neck);mesh(S.mane,dark,neck);mesh(S.strap,'#2a1c14',neck);mesh(S.tail,dark,tail)
 neck.position.set(0,S.NY,S.NZ);tail.position.set(0,1.08,-.8);seat.position.set(0,1.41,-.1);tilt.add(neck,tail,seat)
 const feet=FEET.map(([k,x,o])=>{const [y,z,ky,kz]=J[k],up=new THREE.Group(),low=new THREE.Group();up.position.set(x,y,z);low.position.set(0,ky-y,kz-z);mesh(l[k][0],hide,up);mesh(l[k][1],k==='fore'?dark:hide,low);up.add(low);tilt.add(up);return {up,low,o,hind:k==='hind'}})
 root.add(tilt);root.scale.setScalar(size);scene.add(root)
 const h={root,seat,p:Math.random(),speed:0,rear:0,down:0,side:1,pos:root.position,yaw:0,t:Math.random()*9,step:null,
  // The way he looks, and how fast: everything else follows from it.
  tick(dt){
   h.t+=dt;const run=clamp(h.speed/9),was=h.p;if(!h.down)h.p=(h.p+dt*(h.speed>.3?.75+1.45*run:0))%1
   const u=h.down,up=smooth(h.rear),w=TAU*h.p,go=run*(1-up)
   for(const f of feet){const q=(h.p-f.o+1)%1,a=TAU*q;let s=(f.hind?-.02:-.06)-(f.hind?.72:.78)*go*Math.cos(a),b=go*Math.pow(Math.max(0,-Math.sin(a)),.8)*(f.hind?-1.25:1.7)
    if(f.hind){s+=.62*up;b-=.5*up}else{s-=(1.05+.22*Math.sin(h.t*9+f.o*9))*up;b+=(1.35+.35*Math.sin(h.t*11+f.o*7))*up}
    if(u){const k=smooth(u*2.2);s=THREE.MathUtils.lerp(s,f.hind?.3:.95,k);b=THREE.MathUtils.lerp(b,f.hind?-.7:1.7,k)}
    f.up.rotation.x=s;f.low.rotation.x=b
    // Every foot that comes down is heard (h.step).
    if(h.step&&go>.2&&!u&&(was-f.o+1)%1>.8&&q<.2)h.step(f)}
   // The back goes up and down with the stride; the head goes the other way.
   const roll=smooth((u-.28)/.72)
   tilt.rotation.order='ZXY';tilt.rotation.x=.085*go*Math.sin(w+.5)-.92*up+.5*Math.sin(Math.PI*clamp(u*1.35));tilt.rotation.z=h.side*1.42*roll
   tilt.position.set(0,.075*go*Math.sin(w-1.1)+.62*Math.sin(up*.92)*.98-.42*Math.sin(Math.PI*clamp(u*1.2))+.2*roll,-.62*(1-Math.cos(.92*up)))
   neck.rotation.x=.2*go+.14*go*Math.sin(w+2.6)+.34*up+.05*Math.sin(h.t*.9)*(1-run)+.5*smooth(u*2)*(1-roll);neck.rotation.y=u?0:.05*Math.sin(h.t*1.3);tail.rotation.x=.95*go+.12*Math.sin(w*2)*go+.4*up;tail.rotation.z=.2*Math.sin(h.t*1.7)*(1-run)*(1-u)
   root.rotation.y=h.yaw},
  at(x,y,z,yaw=h.yaw){root.position.set(x,y,z);h.yaw=yaw;return h},
  remove(){root.removeFromParent()}}
 h.tick(0);return h}
// How a man sits in the saddle (poses as in kneel.js); his feet are in the stirrups, and he is as high as the saddle says (ride).
export const RIDE={held:1,down:.62,fl:[.35,.1,.2],fr:[-.35,.1,.2],kn:[.75,0,1],lean:.3,bow:-.1,hl:[.12,.92,.46],wl:1,el:[.8,.1,-.4]}
const at=new V()
// Puts him in the saddle for this moment. The horse's own lean goes into his back.
export function ride(h,q,floor){h.seat.getWorldPosition(at);const size=h.root.scale.x;q.pos.set(at.x,at.y-.66,at.z);q.sure=null;q.yaw=q.goal=q.headYaw=q.turn_=h.yaw;q.settle=()=>{for(const c of q.cloths)c.floor=floor+.02};return size}
