// Trees and stones. One model each, repeated with different size and tint.
import * as THREE from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {glyphs,hero,pale} from './ascii.js'
let seed=5;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647}
export function paint(g,color,shade=0){
 const c=new THREE.Color(color),n=g.attributes.position.count,a=new Float32Array(n*3),N=g.attributes.normal.array
 for(let j=0;j<n*3;j+=3){const k=1+shade*(N[j+1]*.5);a[j]=c.r*k;a[j+1]=c.g*k;a[j+2]=c.b*k}
 g.setAttribute('color',new THREE.BufferAttribute(a,3));return g.index?g.toNonIndexed():g
}
export const limb=(a,b,r0,r1,color)=>{
 const d=new THREE.Vector3().subVectors(b,a),g=new THREE.CylinderGeometry(r1,r0,d.length(),7,1,true)
 g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize())).translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2)
 return paint(g,color)
}
export const v=(x,y,z)=>new THREE.Vector3(x,y,z)
// Parts without leaves get an empty face direction; the shader then lays letters by the normal as before.
const facing=g=>{const P=g.attributes.position.array,F=g.attributes.face.array,a=v(),b=v();for(let o=0;o<P.length;o+=9){a.set(P[o+3]-P[o],P[o+4]-P[o+1],P[o+5]-P[o+2]);b.set(P[o+6]-P[o],P[o+7]-P[o+1],P[o+8]-P[o+2]);a.cross(b).normalize();for(let q=0;q<9;q+=3)F.set([a.x,a.y,a.z],o+q)}}
export const merge=parts=>{for(const g of parts)if(g.attributes.face)facing(g);else g.setAttribute('face',new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count*3),3));return mergeGeometries(parts)}
function blob(x,y,z,r,color,flat=.75,rough=.22){
 const g=new THREE.IcosahedronGeometry(r,2),p=g.attributes.position,q=v()
 for(let i=0;i<p.count;i++){q.fromBufferAttribute(p,i);const k=1+rough*(Math.sin(q.x*5/r+x*3)*Math.sin(q.y*4/r+z)*Math.sin(q.z*5/r+y));q.multiplyScalar(k);p.setXYZ(i,q.x+x,q.y*flat+y,q.z+z)}
 g.computeVertexNormals();return paint(g,color,.7)
}
// Leaves stand out from each branch tip, over a dark core that fills the gaps.
function leaves(x,y,z,r,color,count=150,size=.2){
 const P=[],N=[],C=[],F=[],c=new THREE.Color(color),n=v(),a=v(),b=v(),p=v()
 for(let i=0;i<count;i++){
  const u=1-2*(i+.5)/count,t=i*2.39996+rnd();n.set(Math.sqrt(1-u*u)*Math.cos(t),u,Math.sqrt(1-u*u)*Math.sin(t))
  p.copy(n).multiplyScalar(r*(.78+.35*rnd()));p.y*=.72;p.add(v(x,y,z))
  a.set(rnd()-.5,rnd()-.5,rnd()-.5).cross(n).normalize();b.crossVectors(n,a).addScaledVector(n,.5+.6*rnd());b.y-=.35;b.normalize()
  const s=size*(.7+.6*rnd()),k=.55+.55*rnd()+.25*u
  for(const [i1,j1] of [[-.55,-.7],[.55,-.5],[0,1.1]]){P.push(p.x+(a.x*i1+b.x*j1)*s,p.y+(a.y*i1+b.y*j1)*s,p.z+(a.z*i1+b.z*j1)*s);N.push(n.x,n.y*.6+.5,n.z);C.push(c.r*k,c.g*k,c.b*k)}
  // The letters are laid on the leaf itself. The lighting normal points out of the crown, and a leaf seen edge-on along it smeared its letters huge.
  const o=P.length-9,e1=v(P[o+3]-P[o],P[o+4]-P[o+1],P[o+5]-P[o+2]),e2=v(P[o+6]-P[o],P[o+7]-P[o+1],P[o+8]-P[o+2]),f=e1.cross(e2).normalize();for(let q=0;q<3;q++)F.push(f.x,f.y,f.z)
 }
 const g=new THREE.BufferGeometry();for(const [k,d] of [['position',P],['normal',N],['color',C],['face',F]])g.setAttribute(k,new THREE.Float32BufferAttribute(d,3))
 g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(P.length/3*2),2));return g
}
const tuft=(x,y,z,r,color)=>[blob(x,y,z,r*.72,new THREE.Color(color).multiplyScalar(.5),.7,.1),leaves(x,y,z,r,color)]
function crown(color,bark,height,spread,count,size){
 const parts=[],top=v(.25,height*.5,.1);parts.push(limb(v(0,-.4,0),top,.2,.13,bark))
 for(let i=0;i<count;i++){
  const a=i/count*6.28+rnd(),r=spread*(i?1:.1)*(.7+.4*rnd()),p=v(top.x+Math.cos(a)*r,height*(.72+.28*rnd()),top.z+Math.sin(a)*r)
  parts.push(limb(top,p,.1,.04,bark),...tuft(p.x,p.y+.2,p.z,size*(.75+.5*rnd()),color))
 }
 return merge(parts)
}
function pine(color,bark,height){
 const parts=[limb(v(0,-.4,0),v(0,height*.9,0),.17,.05,bark)]
 for(let i=0;i<5;i++){const t=i/5,r=(1-t)*1.65+.25,g=new THREE.ConeGeometry(r,height*.27,9,2,true),p=g.attributes.position
  for(let k=0;k<p.count;k++){const d=Math.hypot(p.getX(k),p.getZ(k));p.setY(k,p.getY(k)-.16*d*d+.14*Math.sin(k*2.4+i)*d)}
  g.rotateY(i*1.1).translate(Math.sin(i*2)*.08,height*(.3+.62*t),Math.cos(i*2)*.08);g.computeVertexNormals();parts.push(paint(g,new THREE.Color(color).multiplyScalar(.7),.6))
  const ring=leaves(0,height*(.24+.62*t),0,r*.86,color,120-i*16,.2),q=ring.attributes.position;for(let k=0;k<q.count;k++){const d=Math.hypot(q.getX(k),q.getZ(k));q.setY(k,height*(.3+.62*t)+(q.getY(k)-height*(.24+.62*t))*.35-.25*d)}parts.push(ring)}
 return merge(parts)
}
function bamboo(){
 const parts=[]
 for(let i=0;i<5;i++){const a=i*1.26+rnd(),r=.25+.5*rnd(),x=Math.cos(a)*r,z=Math.sin(a)*r,h=5+2.4*rnd(),t=v(x*1.7+.3,h,z*1.7)
  parts.push(limb(v(x,-.3,z),t,.055,.035,'#7f9a5a'))
  for(let k=0;k<5;k++){const f=.5+k*.12;parts.push(leaves(x+(t.x-x)*f,h*f,z+(t.z-z)*f,.5,'#7c9d5c',22,.26))}}
 return merge(parts)
}
function bare(){
 const b='#7a706a',parts=[limb(v(0,-.4,0),v(.2,1.7,.1),.2,.13,b)]
 const grow=(a,d,l,r,n)=>{const e=a.clone().addScaledVector(d,l);parts.push(limb(a,e,r,r*.55,b));if(n)for(let i=0;i<2;i++)grow(e,d.clone().add(v(rnd()-.5,.1*rnd(),rnd()-.5).multiplyScalar(1.5)).normalize(),l*.72,r*.6,n-1)}
 grow(v(.2,1.6,.1),v(.5,.8,.2).normalize(),1.3,.12,3);grow(v(.2,1.6,.1),v(-.6,.7,-.3).normalize(),1.2,.11,3)
 return merge(parts)
}
function stone(){
 const g=new THREE.IcosahedronGeometry(1,2),p=g.attributes.position,q=v()
 for(let i=0;i<p.count;i++){q.fromBufferAttribute(p,i);q.multiplyScalar(.82+.3*Math.abs(Math.sin(q.x*3+1)*Math.cos(q.z*2.6)*Math.sin(q.y*2.2+2)));p.setXYZ(i,q.x,q.y*.72,q.z)}
 g.computeVertexNormals();return paint(g,'#75736d',.6)
}
// Snow lies on whatever looks up. (storm.js)
const SNOW=(a,b,k)=>`if(pale>.01){float up_=normalize(vRestN).y+.5*(hash(id+9.)-.5);outgoingLight=mix(outgoingLight,vec3(.86,.96,1.02)*${k.toFixed(2)}*(.75+.5*hash(id+3.)),pale*smoothstep(${a.toFixed(2)},${b.toFixed(2)},up_));}`
export const material=glyphs(new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide}),{cell:[.055,.095],space:'rest',gap:.42,clear:true,leafy:true,land:true,line:0,
 vertexHead:'attribute vec3 face;',
 // Letters are laid out in metres on the tree as it stands, so a big tree gets more letters, never bigger ones.
 vertex:`#ifdef USE_INSTANCING
 vRest*=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
 #endif
 if(dot(face,face)>.01)vRestN=face;`,
 uniforms:{pale},fragmentHead:'uniform float pale;',fragment:SNOW(.05,.5,.36)})
// Loose stones: the same letters, but grey all through instead of black with a few marks on it.
export const stoneMaterial=glyphs(new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}),{cell:[.055,.095],space:'rest',gap:.36,clear:true,land:true,grey:.8,
 vertex:`#ifdef USE_INSTANCING
 vRest*=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
 #endif`,
 uniforms:{pale},fragmentHead:'uniform float pale;',fragment:SNOW(.1,.6,.42)})
export const models={
 blossom:{geometry:crown('#c78aa2','#6b5450',4.2,1.35,7,1.05),solid:.3},
 oak:{geometry:crown('#7d9a6c','#6a5a4a',4.6,1.4,6,1.15),solid:.32},
 pine:{geometry:pine('#6a927a','#6b5644',7),solid:.3},
 bamboo:{geometry:bamboo(),solid:.55},bare:{geometry:bare(),solid:.3},stone:{geometry:stone(),solid:.8}
}
// Ground that buildings stand on. Trees and stones never grow there, whether their patch of land is built before or after.
const kept=[],keptBy=new Set(),CELL=16,cells=new Map()
export function isKept(x,z,pad=0){for(const s of cells.get(Math.floor(x/CELL)+','+Math.floor(z/CELL))||[]){const dx=x-s.x,dz=z-s.z;if(s.r!==undefined){if(Math.hypot(dx,dz)<s.r+pad)return true;continue}const c=Math.cos(s.a||0),n=Math.sin(s.a||0);if(Math.abs(dx*c-dz*n)<s.hx+pad&&Math.abs(dx*n+dz*c)<s.hz+pad)return true}return false}
// Take every solid a place has put down, keep plants off it, and pull out any already standing there.
export function keepClear(world,owner,rects=[]){
 if(keptBy.has(owner))return;keptBy.add(owner);const mine=new Set(rects)
 // A piece of ground that is being made right now starts over, so nothing grows into the house.
 if(world.job){world.dirty?.add(world.job.key);world.job=null}
 for(const s of [...rects,...[...world.solids.values()].flat().filter(s=>s.owner===owner)])if(!mine.has(s)||rects.includes(s)){mine.add(s);const r=(s.r??Math.hypot(s.hx,s.hz))+2.2,k={...s};kept.push(k)
  for(let i=Math.floor((s.x-r)/CELL);i<=Math.floor((s.x+r)/CELL);i++)for(let j=Math.floor((s.z-r)/CELL);j<=Math.floor((s.z+r)/CELL);j++){const key=i+','+j;if(!cells.has(key))cells.set(key,[]);cells.get(key).push(k)}}
 const M=new THREE.Matrix4(),p=new THREE.Vector3(),q=new THREE.Quaternion(),s=new THREE.Vector3(),zero=new THREE.Matrix4().makeScale(0,0,0)
 for(const [key,c] of world.chunks)for(const m of c.group.children){if(!m.isInstancedMesh)continue;let hit=false;const stone=m.geometry===models.stone.geometry
  for(let i=0;i<m.count;i++){m.getMatrixAt(i,M);M.decompose(p,q,s);if(s.x===0||!isKept(p.x,p.z,stone?.6*s.x:1.4))continue;m.setMatrixAt(i,zero);hit=true
   const cell=world.solids.get(Math.floor(p.x/8)+','+Math.floor(p.z/8));if(cell){const n=cell.filter(o=>!(o.owner===key&&o.r!==undefined&&Math.abs(o.x-p.x)<.01&&Math.abs(o.z-p.z)<.01));world.solids.set(Math.floor(p.x/8)+','+Math.floor(p.z/8),n)}}
  if(hit)m.instanceMatrix.needsUpdate=true}
}
