// The same picture for less work, so the Mac stays cool (Jonathan, 2026-12-23: "so my fan doesnt blow like an airplane? without
// touching the looks or feel of game ofc"). Nothing here may change a single letter on the screen.
//
// choose(scene, camera): a wall, a tree or the ground can have holes near the lens (ascii.js, clear and hill). A surface that can have
//  holes hides nothing from the graphics chip, so everything behind it was worked out too, letter by letter. Whatever is too far from
//  the lens, and from the line between lens and player, to have a hole gets the surface without them (material.twin()).
// order: surfaces without holes first, the ones with holes after them from near to far. Then most of what is hidden is never worked out.
// poses: how everybody stands goes to the graphics chip once a picture.
import * as THREE from 'three'
import {hero,cutaway,glade,lensRoom} from './ascii.js'
const V=THREE.Vector3,A=new V(),L=new V(),C=new V(),Q=new V(),lists=new WeakMap(),ready=new Map(),plain=THREE.Material.prototype.onBeforeCompile,SPARE=.6
export const thrift={on:true,whole:0,holed:0}
let making=0
// How far the lens and the line lens-player reach (material.reach). The line is followed a little past the player, as the shader does.
function near(o,m){
 const g=o.isInstancedMesh?o:o.geometry;if(!g.boundingSphere)g.computeBoundingSphere()
 C.copy(g.boundingSphere.center).applyMatrix4(o.matrixWorld);const r=g.boundingSphere.radius*o.matrixWorld.getMaxScaleOnAxis(),[lens,line]=m.reach
 if(lens&&C.distanceTo(A)<r+(glade.value.w>0?12:lens)+SPARE)return true
 const t=Math.max(0,Math.min(1.08,Q.copy(C).sub(A).dot(L)/Math.max(.01,L.lengthSq())));if(Q.copy(A).addScaledVector(L,t).distanceTo(C)<r+line+SPARE)return lens?true:rises(o,line)
 if(!lens)return false
 const c=cutaway.value,h=lensRoom.value
 return c.w>0&&Math.hypot(C.x-c.x,C.z-c.z)<r+c.w+SPARE||h.z>0&&Math.hypot(C.x-h.x,C.z-h.y)<r+Math.hypot(h.z,h.w)+SPARE
}
// The ground only opens where it rises above the player's feet close to that line. On flat land it never does.
function rises(o,line){
 const p=o.geometry.attributes.position.array,y=hero.value.y+.25,l=Math.max(.01,L.lengthSq()),r2=(line+1.6)**2
 for(let i=0;i<p.length;i+=3){if(p[i+1]<y)continue;const x=p[i]-A.x,h=p[i+1]-A.y,z=p[i+2]-A.z,t=Math.max(0,Math.min(1,(x*L.x+h*L.y+z*L.z)/l)),a=x-L.x*t,b=h-L.y*t,c=z-L.z*t;if(a*a+b*b+c*c<r2)return true}
 return false
}
// renderer, target: a twin that was never drawn is made beside the game first (as fight.warm does), and until it is there the old surface stays.
export function choose(scene,camera,renderer,target){
 let q=lists.get(scene);const now=performance.now()
 if(!q||now-q.at>250){q={at:now,l:[]};lists.set(scene,q);scene.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||!o.frustumCulled||Array.isArray(o.material))return;const m=o.material.holed||o.material;if(m.twin){o.updateWorldMatrix(true,false);q.l.push(o)}})}
 A.setFromMatrixPosition(camera.matrixWorld);L.copy(hero.value);L.y+=1;L.sub(A);thrift.whole=thrift.holed=0
 for(const o of q.l){
  const m=o.material.holed||o.material;if(!m.twin)continue
  if(!thrift.on||near(o,m)){if(o.material!==m)o.material=m;thrift.holed++;continue}
  const w=m.twin();if(o.material===w){thrift.whole++;continue}
  const k=w.id+(o.isInstancedMesh?'i':'')+(o.instanceColor?'c':''),s=ready.get(k)
  if(s===true){o.material=w;thrift.whole++;continue}
  thrift.holed++;if(s||making>1||!renderer)continue
  ready.set(k,'soon');making++;const was=renderer.getRenderTarget();let p
  try{renderer.setRenderTarget(target||null);o.material=w;p=renderer.compileAsync(o,camera,scene)}catch(e){console.warn('thrift',e)}finally{o.material=m;renderer.setRenderTarget(was)}
  Promise.resolve(p).then(()=>{ready.set(k,true);making--},()=>{making--})
 }
}
// A picture looks at the land more than once (the moon's shadow, the water mirror, the view), and nobody moves in between. three.js sent every man's
// pose again for each look, and when the chip was still reading it for the mirror, everything stood still until it was done: on the black ship, with
// thirty people over the water, one picture in ten took three times as long (Jonathan, 2026-12-24: "check for frame drops ingame too. i felt some").
// Between next() and end() a pose is sent once.
export const poses={n:0,on:false,next(){this.n++;this.on=true},end(){this.on=false}}
const bones=THREE.Skeleton.prototype,send=bones.update
bones.update=function(){if(poses.on&&this.sent_===poses.n)return;this.sent_=poses.n;send.call(this)}
const late=m=>m.late_??=(!m.depthWrite||!m.depthTest?2:m.isShaderMaterial?(/\bdiscard\b/.test(m.fragmentShader)?1:0):m.holes!==undefined?+m.holes:m.alphaTest>0||m.onBeforeCompile!==plain?1:0)
export const order=(a,b)=>a.groupOrder-b.groupOrder||a.renderOrder-b.renderOrder||late(a.material)-late(b.material)||a.z-b.z||a.id-b.id
