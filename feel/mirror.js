// The water is a black mirror: whoever stands at the bank stands in it too, upside down, written in the water's own letters.
// The scene is drawn once more from under the surface, small, and the water shader reads one colour from it for every letter.
// Only one water level is mirrored at a time (the nearest), and nothing is drawn when no water is close.
import * as THREE from 'three'
const V=THREE.Vector3
export const mirror={tex:{value:null},mat:{value:new THREE.Matrix4()},on:{value:0},level:{value:0}}
// For the head and the body of a water shader. c: the middle of the letter in the world (x, z). wob: how far the waves throw it.
export const mirrorHead='uniform sampler2D mirrorTex;uniform mat4 mirrorMat;uniform float mirrorOn,mirrorLevel;vec3 mirrored(vec2 c,float y,vec2 wob){if(mirrorOn<.01||abs(y-mirrorLevel)>.6)return vec3(0.);vec4 q=mirrorMat*vec4(c.x+wob.x,mirrorLevel,c.y+wob.y,1.);vec2 u=q.xy/q.w;if(u.x<.0||u.x>1.||u.y<0.||u.y>1.)return vec3(0.);return min(texture2D(mirrorTex,u).rgb,vec3(1.4))*mirrorOn;}'
export const mirrorUniforms={mirrorTex:mirror.tex,mirrorMat:mirror.mat,mirrorOn:mirror.on,mirrorLevel:mirror.level}
export class Mirror{
 constructor(renderer,world){this.r=renderer;this.world=world;this.rt=new THREE.WebGLRenderTarget(2,2,{type:THREE.HalfFloatType});mirror.tex.value=this.rt.texture;this.cam=new THREE.PerspectiveCamera();this.since=0;this.near=null}
 size(w,h){this.rt.setSize(Math.max(2,w/3|0),Math.max(2,h/3|0))}
 // The nearest water to a point: its level, or null. Looked up a few times a second.
 find(p){
  const m=this.world.map;let best=null,bd=27
  for(const r of [0,4,8,13,19,26])for(let k=0;k<10&&r<bd;k++){const a=k*.628+r;if(m.height(p.x+Math.cos(a)*r,p.z+Math.sin(a)*r)<-.05){best=this.world.u.tide.value;bd=r;break}}
  for(const c of m.creeks||[])for(const q of c.points){const d=Math.hypot(q[0]-p.x,q[1]-p.z)-c.half;if(d<bd){bd=d;best=q[2]??c.level}}
  return best
 }
 draw(scene,camera,focus,dt=1/60){
  if((this.since-=dt)<0){this.since=.25;this.near=this.find(focus)}
  const on=mirror.on,want=this.near===null?0:1;on.value+=(want-on.value)*Math.min(1,dt*3)
  if(on.value<.02){on.value=0;return}
  if(this.near!==null)mirror.level.value=this.near
  const y=mirror.level.value;if(camera.position.y<y+.2){on.value=0;return}
  const c=this.cam,f=new V();camera.updateMatrixWorld();camera.getWorldDirection(f);const at=camera.position
  c.position.set(at.x,2*y-at.y,at.z);c.up.set(0,1,0).applyQuaternion(camera.quaternion);c.up.y*=-1
  c.lookAt(at.x+f.x,2*y-(at.y+f.y),at.z+f.z);c.projectionMatrix.copy(camera.projectionMatrix);c.near=camera.near;c.far=camera.far;c.updateMatrixWorld()
  mirror.mat.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse)
  // Nothing under the surface may show: the near plane is laid on the water (oblique near plane, E. Lengyel).
  {const p=new THREE.Plane(new V(0,1,0),-(y+.01)).applyMatrix4(c.matrixWorldInverse),k=new THREE.Vector4(p.normal.x,p.normal.y,p.normal.z,p.constant),P=c.projectionMatrix.elements
   const q=new THREE.Vector4((Math.sign(k.x)+P[8])/P[0],(Math.sign(k.y)+P[9])/P[5],-1,(1+P[10])/P[14]);k.multiplyScalar(2/k.dot(q));P[2]=k.x;P[6]=k.y;P[10]=k.z+1;P[14]=k.w}
  const w=this.world,hide=[w.water,w.grass,w.flakes,...(w.creekMeshes||[])].filter(o=>o&&o.visible),r=this.r,a=r.shadowMap.autoUpdate,t=r.getRenderTarget()
  for(const o of hide)o.visible=false
  r.shadowMap.autoUpdate=false;r.setRenderTarget(this.rt);r.render(scene,c);r.setRenderTarget(t);r.shadowMap.autoUpdate=a
  for(const o of hide)o.visible=true
 }
}
