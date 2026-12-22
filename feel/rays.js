// Rays against buildings, fast. A merged village is one mesh with tens of thousands of triangles, and three.js tests every one of
// them for every ray; the camera asks for a dozen rays a frame. Here each mesh is sorted once into 2 m squares seen from above,
// and a ray only tests the squares it crosses.
import * as THREE from 'three'
const S=2,known=new WeakMap(),A=new THREE.Vector3(),key=(i,j)=>(i+4096)*8192+j+4096
function sort(mesh){
 const g=mesh.geometry,p=g.attributes.position,ix=g.index,n=(ix?ix.count:p.count)/3|0,T=new Float32Array(n*9),cells=new Map(),M=mesh.matrixWorld
 for(let t=0;t<n;t++){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9
  for(let k=0;k<3;k++){A.fromBufferAttribute(p,ix?ix.getX(t*3+k):t*3+k).applyMatrix4(M);const o=t*9+k*3;T[o]=A.x;T[o+1]=A.y;T[o+2]=A.z;x0=Math.min(x0,A.x);x1=Math.max(x1,A.x);z0=Math.min(z0,A.z);z1=Math.max(z1,A.z)}
  if(!(x1-x0<400&&z1-z0<400))continue
  for(let i=Math.floor(x0/S);i<=Math.floor(x1/S);i++)for(let j=Math.floor(z0/S);j<=Math.floor(z1/S);j++){const c=key(i,j),l=cells.get(c);if(l)l.push(t);else cells.set(c,[t])}}
 return {T,cells,seen:new Uint32Array(n),mark:0,m:M.elements.slice(),box:new THREE.Box3().setFromObject(mesh),side:(Array.isArray(mesh.material)?mesh.material[0]:mesh.material).side}
}
const sorted=mesh=>{let k=known.get(mesh);if(!k||k.m.some((v,i)=>Math.abs(v-mesh.matrixWorld.elements[i])>1e-4)){k=sort(mesh);known.set(mesh,k)}return k}
export const boxOf=mesh=>sorted(mesh).box
// Every hit from near to far along o + d·t. each({t,ny,mesh}): return true to stop.
const B=new THREE.Box3(),P=new THREE.Vector3()
function march(meshes,o,d,near,far,each){
 P.copy(o).addScaledVector(d,far);B.makeEmpty().expandByPoint(o).expandByPoint(P)
 // The squares the ray crosses, once for all meshes.
 const run=[];{let i=Math.floor(o.x/S),j=Math.floor(o.z/S);const ei=Math.floor(P.x/S),ej=Math.floor(P.z/S),si=d.x>0?1:-1,sj=d.z>0?1:-1,dx=Math.abs(d.x)>1e-9?S/Math.abs(d.x):1e9,dz=Math.abs(d.z)>1e-9?S/Math.abs(d.z):1e9
  let tx=Math.abs(d.x)>1e-9?((d.x>0?(i+1)*S:i*S)-o.x)/d.x:1e9,tz=Math.abs(d.z)>1e-9?((d.z>0?(j+1)*S:j*S)-o.z)/d.z:1e9
  for(let n=0;n<200;n++){run.push(key(i,j));if((i===ei&&j===ej)||Math.min(tx,tz)>far)break;if(tx<tz){tx+=dx;i+=si}else{tz+=dz;j+=sj}}}
 for(const mesh of meshes){if(!mesh.visible)continue;const q=sorted(mesh);if(!q.box.intersectsBox(B))continue;const {T,seen,side}=q,mark=++q.mark
  for(const c of run){const l=q.cells.get(c);if(!l)continue
   for(const t of l){if(seen[t]===mark)continue;seen[t]=mark;const a=t*9,ax=T[a],ay=T[a+1],az=T[a+2],e1x=T[a+3]-ax,e1y=T[a+4]-ay,e1z=T[a+5]-az,e2x=T[a+6]-ax,e2y=T[a+7]-ay,e2z=T[a+8]-az
    const px=d.y*e2z-d.z*e2y,py=d.z*e2x-d.x*e2z,pz=d.x*e2y-d.y*e2x,det=e1x*px+e1y*py+e1z*pz
    if(side===THREE.FrontSide?det<1e-10:side===THREE.BackSide?det>-1e-10:Math.abs(det)<1e-10)continue
    const f=1/det,sx=o.x-ax,sy=o.y-ay,sz=o.z-az,u=(sx*px+sy*py+sz*pz)*f;if(u<0||u>1)continue
    const qx=sy*e1z-sz*e1y,qy=sz*e1x-sx*e1z,qz=sx*e1y-sy*e1x,v=(d.x*qx+d.y*qy+d.z*qz)*f;if(v<0||u+v>1)continue
    const h=(e2x*qx+e2y*qy+e2z*qz)*f;if(h<near||h>far)continue
    const nx=e1y*e2z-e1z*e2y,ny=e1z*e2x-e1x*e2z,nz=e1x*e2y-e1y*e2x
    if(each(h,ny/(Math.hypot(nx,ny,nz)||1),mesh))return}}}
}
// The first thing hit: its distance, or null.
export function first(meshes,o,d,near,far){let best=null;march(meshes,o,d,near,far,t=>{if(best===null||t<best)best=t});return best}
// Is anything hit that test(t, up) accepts?
export function any(meshes,o,d,near,far,test){let yes=false;march(meshes,o,d,near,far,(t,ny)=>yes=!test||test(t,ny));return yes}
