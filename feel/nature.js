// Trees and stones. One model each, repeated with different size and tint.
import * as THREE from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {glyphs,hero} from './ascii.js'
let seed=5;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647}
export function paint(g,color,shade=0){
 const c=new THREE.Color(color),n=g.attributes.position.count,a=new Float32Array(n*3),N=g.attributes.normal
 for(let i=0;i<n;i++){const k=1+shade*(N.getY(i)*.5);a.set([c.r*k,c.g*k,c.b*k],i*3)}
 g.setAttribute('color',new THREE.BufferAttribute(a,3));return g.index?g.toNonIndexed():g
}
const limb=(a,b,r0,r1,color)=>{
 const d=new THREE.Vector3().subVectors(b,a),g=new THREE.CylinderGeometry(r1,r0,d.length(),7,1,true)
 g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize())).translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2)
 return paint(g,color)
}
const v=(x,y,z)=>new THREE.Vector3(x,y,z)
function blob(x,y,z,r,color,flat=.75,rough=.22){
 const g=new THREE.IcosahedronGeometry(r,2),p=g.attributes.position,q=v()
 for(let i=0;i<p.count;i++){q.fromBufferAttribute(p,i);const k=1+rough*(Math.sin(q.x*5/r+x*3)*Math.sin(q.y*4/r+z)*Math.sin(q.z*5/r+y));q.multiplyScalar(k);p.setXYZ(i,q.x+x,q.y*flat+y,q.z+z)}
 g.computeVertexNormals();return paint(g,color,.7)
}
// Leaves stand out from each branch tip, over a dark core that fills the gaps.
function leaves(x,y,z,r,color,count=150,size=.2){
 const P=[],N=[],C=[],c=new THREE.Color(color),n=v(),a=v(),b=v(),p=v()
 for(let i=0;i<count;i++){
  const u=1-2*(i+.5)/count,t=i*2.39996+rnd();n.set(Math.sqrt(1-u*u)*Math.cos(t),u,Math.sqrt(1-u*u)*Math.sin(t))
  p.copy(n).multiplyScalar(r*(.78+.35*rnd()));p.y*=.72;p.add(v(x,y,z))
  a.set(rnd()-.5,rnd()-.5,rnd()-.5).cross(n).normalize();b.crossVectors(n,a).addScaledVector(n,.5+.6*rnd());b.y-=.35;b.normalize()
  const s=size*(.7+.6*rnd()),k=.55+.55*rnd()+.25*u
  for(const [i1,j1] of [[-.55,-.7],[.55,-.5],[0,1.1]]){P.push(p.x+(a.x*i1+b.x*j1)*s,p.y+(a.y*i1+b.y*j1)*s,p.z+(a.z*i1+b.z*j1)*s);N.push(n.x,n.y*.6+.5,n.z);C.push(c.r*k,c.g*k,c.b*k)}
 }
 const g=new THREE.BufferGeometry();for(const [k,d] of [['position',P],['normal',N],['color',C]])g.setAttribute(k,new THREE.Float32BufferAttribute(d,3))
 g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(P.length/3*2),2));return g
}
const tuft=(x,y,z,r,color)=>[blob(x,y,z,r*.72,new THREE.Color(color).multiplyScalar(.3),.7,.1),leaves(x,y,z,r,color)]
function crown(color,bark,height,spread,count,size){
 const parts=[],top=v(.25,height*.5,.1);parts.push(limb(v(0,-.4,0),top,.2,.13,bark))
 for(let i=0;i<count;i++){
  const a=i/count*6.28+rnd(),r=spread*(i?1:.1)*(.7+.4*rnd()),p=v(top.x+Math.cos(a)*r,height*(.72+.28*rnd()),top.z+Math.sin(a)*r)
  parts.push(limb(top,p,.1,.04,bark),...tuft(p.x,p.y+.2,p.z,size*(.75+.5*rnd()),color))
 }
 return mergeGeometries(parts)
}
function pine(color,bark,height){
 const parts=[limb(v(0,-.4,0),v(0,height*.9,0),.17,.05,bark)]
 for(let i=0;i<5;i++){const t=i/5,r=(1-t)*1.65+.25,g=new THREE.ConeGeometry(r,height*.27,9,2,true),p=g.attributes.position
  for(let k=0;k<p.count;k++){const d=Math.hypot(p.getX(k),p.getZ(k));p.setY(k,p.getY(k)-.16*d*d+.14*Math.sin(k*2.4+i)*d)}
  g.rotateY(i*1.1).translate(Math.sin(i*2)*.08,height*(.3+.62*t),Math.cos(i*2)*.08);g.computeVertexNormals();parts.push(paint(g,new THREE.Color(color).multiplyScalar(.45),.6))
  const ring=leaves(0,height*(.24+.62*t),0,r*.86,color,120-i*16,.2),q=ring.attributes.position;for(let k=0;k<q.count;k++){const d=Math.hypot(q.getX(k),q.getZ(k));q.setY(k,height*(.3+.62*t)+(q.getY(k)-height*(.24+.62*t))*.35-.25*d)}parts.push(ring)}
 return mergeGeometries(parts)
}
function bamboo(){
 const parts=[]
 for(let i=0;i<5;i++){const a=i*1.26+rnd(),r=.25+.5*rnd(),x=Math.cos(a)*r,z=Math.sin(a)*r,h=5+2.4*rnd(),t=v(x*1.7+.3,h,z*1.7)
  parts.push(limb(v(x,-.3,z),t,.055,.035,'#7f9a5a'))
  for(let k=0;k<5;k++){const f=.5+k*.12;parts.push(leaves(x+(t.x-x)*f,h*f,z+(t.z-z)*f,.5,'#7c9d5c',22,.26))}}
 return mergeGeometries(parts)
}
function bare(){
 const b='#4a4340',parts=[limb(v(0,-.4,0),v(.2,1.7,.1),.2,.13,b)]
 const grow=(a,d,l,r,n)=>{const e=a.clone().addScaledVector(d,l);parts.push(limb(a,e,r,r*.55,b));if(n)for(let i=0;i<2;i++)grow(e,d.clone().add(v(rnd()-.5,.1*rnd(),rnd()-.5).multiplyScalar(1.5)).normalize(),l*.72,r*.6,n-1)}
 grow(v(.2,1.6,.1),v(.5,.8,.2).normalize(),1.3,.12,3);grow(v(.2,1.6,.1),v(-.6,.7,-.3).normalize(),1.2,.11,3)
 return mergeGeometries(parts)
}
function stone(){
 const g=new THREE.IcosahedronGeometry(1,2),p=g.attributes.position,q=v()
 for(let i=0;i<p.count;i++){q.fromBufferAttribute(p,i);q.multiplyScalar(.82+.3*Math.abs(Math.sin(q.x*3+1)*Math.cos(q.z*2.6)*Math.sin(q.y*2.2+2)));p.setXYZ(i,q.x,q.y*.72,q.z)}
 g.computeVertexNormals();return paint(g,'#75736d',.6)
}
export const material=glyphs(new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide}),{cell:[.055,.095],space:'rest',gap:.42,clear:true,land:true,line:0})
export const models={
 blossom:{geometry:crown('#c78aa2','#4b3a38',4.2,1.35,7,1.05),solid:.3},
 oak:{geometry:crown('#5b7350','#443a30',4.6,1.4,6,1.15),solid:.32},
 pine:{geometry:pine('#4a6a55','#4a3a2d',7),solid:.3},
 bamboo:{geometry:bamboo(),solid:.55},bare:{geometry:bare(),solid:.3},stone:{geometry:stone(),solid:.8}
}
