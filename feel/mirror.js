// The water is a black mirror: whoever stands at the bank stands in it too, upside down, written in the water's own letters.
// The scene is drawn once more from under the surface, small, and the water shader reads one colour from it for every letter.
// Only one water level is mirrored at a time (the nearest), and nothing is drawn when no water is close.
import * as THREE from 'three'
import {choose,thrift} from './thrift.js'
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
 // Where water lies around here, in squares of 8 m: land that is not there yet counts as water. Looked up as often as find().
 pools(p){
  const w=this.world,D=w.data,T=256,y=w.u.tide.value+.2,out=this.wet=[],bx=Math.floor(p.x/8),bz=Math.floor(p.z/8),known={}
  for(let j=bz-13;j<=bz+13;j++)for(let i=bx-13;i<=bx+13;i++){
   const k=(i>>2)+','+(j>>2);let wet=!(known[k]??=!!w.chunks.get(k)?.group)
   for(let z=j*8-1;!wet&&z<=j*8+9;z+=2)for(let x=i*8-1;x<=i*8+9;x+=2)if(D[((z&T-1)*T+(x&T-1))*4]<y){wet=true;break}
   if(wet)out.push(i*8+4,y,j*8+4,5.5)
  }
  for(const c of w.map.creeks||[])for(const q of c.points)if(Math.abs(q[0]-p.x)<110&&Math.abs(q[1]-p.z)<110)out.push(q[0],q[2]??c.level,q[1],c.half+4)
 }
 // Can this camera see any of it, before the mist closes (far)? With the back to the water its picture is not drawn (2026-12-23, a cooler Mac).
 seen(camera,far){
  const pl=(this.view||=new THREE.Frustum()).setFromProjectionMatrix((this.m||=new THREE.Matrix4()).multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem).planes,W=this.wet,e=camera.matrixWorld.elements
  for(let i=0;i<W.length;i+=4){const r=W[i+3];let hid=-(e[8]*(W[i]-e[12])+e[9]*(W[i+1]-e[13])+e[10]*(W[i+2]-e[14]))>far+r*1.5;if(!hid)for(const {normal:n,constant:d} of pl)if(n.x*W[i]+n.y*W[i+1]+n.z*W[i+2]+d<-r*(Math.abs(n.x)+Math.abs(n.z))-.6*Math.abs(n.y)){hid=true;break}if(!hid)return true}
  return false
 }
 draw(scene,camera,focus,dt=1/60){
  if((this.since-=dt)<0){this.since=.25;this.near=this.find(focus);if(this.near!==null)this.pools(focus)}
  const on=mirror.on,want=this.near===null?0:1;on.value+=(want-on.value)*Math.min(1,dt*3)
  if(on.value<.02){on.value=0;return}
  if(this.near!==null)mirror.level.value=this.near
  const y=mirror.level.value;if(camera.position.y<y+.2){on.value=0;return}
  const c=this.cam,f=new V();camera.updateMatrixWorld();camera.getWorldDirection(f);const at=camera.position
  if(thrift.on&&this.wet&&!this.seen(camera,scene.fog?.far??camera.far)){this.drew=false;return}this.drew=true
  c.position.set(at.x,2*y-at.y,at.z);c.up.set(0,1,0).applyQuaternion(camera.quaternion);c.up.y*=-1
  c.lookAt(at.x+f.x,2*y-(at.y+f.y),at.z+f.z);c.projectionMatrix.copy(camera.projectionMatrix);c.near=camera.near;c.far=camera.far;c.updateMatrixWorld()
  mirror.mat.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse)
  // Nothing under the surface may show: the near plane is laid on the water (oblique near plane, E. Lengyel).
  {const p=new THREE.Plane(new V(0,1,0),-(y+.01)).applyMatrix4(c.matrixWorldInverse),k=new THREE.Vector4(p.normal.x,p.normal.y,p.normal.z,p.constant),P=c.projectionMatrix.elements
   const q=new THREE.Vector4((Math.sign(k.x)+P[8])/P[0],(Math.sign(k.y)+P[9])/P[5],-1,(1+P[10])/P[14]);k.multiplyScalar(2/k.dot(q));P[2]=k.x;P[6]=k.y;P[10]=k.z+1;P[14]=k.w}
  const w=this.world,hide=[w.water,w.grass,w.flakes,...(w.creekMeshes||[])].filter(o=>o&&o.visible),r=this.r,a=r.shadowMap.autoUpdate,t=r.getRenderTarget()
  for(const o of hide)o.visible=false
  r.shadowMap.autoUpdate=false;choose(scene,c,r,this.rt);r.setRenderTarget(this.rt);r.render(scene,c);r.setRenderTarget(t);r.shadowMap.autoUpdate=a
  for(const o of hide)o.visible=true
 }
}
