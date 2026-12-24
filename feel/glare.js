// His eyes. Before a boss lets go of his great attack (signature.js), a slanted band opens across the screen with nothing in it but his eyes (2026-12-23;
// Jonathan: "i couldnt see any special attacks"). Whoever has no great attack and nothing to say shows them when the next part of the fight begins (duel.js).
// The fight goes on under it; he is still gathering himself while it is open.
// The band is a second, small picture of the same world, drawn over the finished one (lens.js, band).
import * as THREE from 'three'
const V=THREE.Vector3,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),smooth=u=>{u=clamp(u,0,1);return u*u*(3-2*u)}
export const GLARE={open:.13,hold:.95,shut:.14,mid:.755,half:.1,slant:-.085,high:.86,fov:24}
export function glares(land){
 const cam=new THREE.PerspectiveCamera(GLARE.fov,1,.12,60),c=new THREE.Color(),B=document.body.classList;let on=null
 // His face: where his eyes are, and which way they look. A head that hangs is looked at from below, under the brim of the hat.
 // (face_: somebody who has no eyes and shows something else. d: which way that lies; the lens is rolled until it lies along the band. hungry.js)
 const Q=new THREE.Quaternion(),face=e=>{if(e.face_)return e.face_();const z=e.size||1,b=e.bone?.head,yaw=e.headYaw??e.yaw,f=new V(Math.sin(yaw),0,Math.cos(yaw)),h=new V();if(!b){h.copy(e.pos).setY(e.pos.y+1.55*z);return {h,f}}
  b.getWorldPosition(h);e.frame('head',Q);const g=new V(0,0,1).applyQuaternion(Q);h.add(new V(0,.105,.09).multiplyScalar(z).applyQuaternion(Q));if(g.dot(f)>.2)f.lerp(g,.86).normalize();return {h,f}}
 // A beak or a snout reaches far out. Everybody else is cut off right before his face: no blade, no hat of yours in front of it.
 const beak=e=>{const l=e.rank?.look||{};return l.set==='Crow'||l.set==='Fox'||l.set==='Master'&&l.no===2}
 const wake=e=>{for(const m of e.asleep||[])m.visible=true}
 const show=(e,o={})=>{if(!e?.pos||!e.root||e.dead!==undefined||land.shot||land.staged||land.lastcut?.on||land.lastcut?.lost||e.fx?.gone?.value>.3)return false;wake(e);on={e,t:0,seed:7+Math.floor(Math.random()*40),side:Math.random()<.5?1:-1,hold:o.hold||GLARE.hold,color:o.color||e.trail?.mesh.material.color.getStyle()||'#ff5f4d'};return true}
 land.systems.push(dt=>{if(!on)return;on.t+=dt;if(on.t>GLARE.open+on.hold+GLARE.shut||on.e.dead!==undefined||land.shot||land.lastcut?.on||land.lastcut?.lost||land.player.dead||B.contains('scene'))on=null})
 // Called for every picture, after the world has been drawn.
 const draw=(lens,scene)=>{if(!on)return
  const q=on,e=q.e,z=e.size||1,now=face(e),own=now.d;if(own){if(q.f&&now.f.dot(q.f)<0)now.f.negate();q.h=now.h;q.f=now.f}else q.h?(q.h.lerp(now.h,.5),q.f.lerp(now.f,.25).normalize()):(q.h=now.h,q.f=now.f);const {h,f}=q,r=own||new V(f.z,0,-f.x).normalize(),k=q.t/(GLARE.open+q.hold+GLARE.shut),far=GLARE.high*(own?.66:1)*z/(2*Math.tan(GLARE.fov*Math.PI/360))*(1.06-.16*k)
  cam.position.copy(h).addScaledVector(f,far).addScaledVector(r,q.side*.1*far);if(!own)cam.position.y-=.04*far;cam.up.set(0,1,0);if(own)cam.up.crossVectors(f,own);cam.aspect=lens.W/lens.H;cam.near=far-(beak(e)?.34:.17)*z;cam.updateProjectionMatrix();cam.lookAt(h)
  // The lens is shifted, not tilted: he looks straight at you although the band lies high in the picture.
  cam.projectionMatrix.elements[9]=-(2*GLARE.mid-1);cam.projectionMatrix.elements[8]=-q.side*.06*(1-k);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
  const a=q.t<GLARE.open?smooth(q.t/GLARE.open):1,b=smooth((q.t-GLARE.open-q.hold)/GLARE.shut)
  // His own cloth flies when he jumps; hair stays.
  const veil=e.cloths.filter(c=>c.bone!=='head'&&c.mesh.visible);for(const c of veil)c.mesh.visible=false
  const was=(e.masked||[]).map(([m,c,k])=>{const o=m.material.color.clone();m.material.color.set(c).multiplyScalar(k);return ()=>m.material.color.copy(o)})
  // A cut that lands turns him white for a moment. Not here: his eyes do not blink.
  const lit=e.fx?.flash,white=lit?.value;if(lit)lit.value=0
  try{lens.band(scene,cam,{mid:GLARE.mid,half:GLARE.half*(.35+.65*a)*(1-b),slant:GLARE.slant*q.side,wipe:a,side:q.side,color:c.set(q.color),behind:far+(own?.12:.62)*z,t:q.t+q.seed,flare:1.6*Math.exp(-q.t/.16)})}finally{if(lit)lit.value=white;for(const c of veil)c.mesh.visible=true;for(const back of was)back()}}
 land.fight.onPart=(e,line)=>{wake(e);if(!line&&!e.planted_)show(e)}
 land.fight.onGreat=e=>{show(e,{hold:e.glared_?.7:.95});e.glared_=true}
 land.glare={show,draw,get on(){return on}}
}
