// The baked ground. One unit is one meter, x east and z south, exactly as in the atlas.
export const KIND={dirt:0,paved:1,planks:2,trail:3,earth:4} // earth: trodden village ground, no slabs
// The laid-out villages reshape the ground on top of the bake: terraces, retaining-wall blocks, stairs, streets (villages.js).
import {reshape} from './villages.js'
import {shallows} from './shallows.js'
// Ground that is only there while a mission stands on it.
import {offshore} from './stages.js'
export async function loadMap(){
 const [info,buffer]=await Promise.all([fetch('./map.json').then(r=>r.json()),fetch('./map.bin').then(r=>r.arrayBuffer())])
 const {w,h,step,types}=info,n=w*h,H=new Int16Array(buffer,0,n),T=new Uint8Array(buffer,2*n,n),R=new Uint8Array(buffer,3*n,n),K=new Uint8Array(buffer,4*n,n)
 // Optional sixth layer: ground you must not walk into, because nothing leads back out (see tools/bake-map.mjs).
 const X=buffer.byteLength>=6*n?new Uint8Array(buffer,5*n,n):null
 shallows(H,w,h,step)
 const clamp=(v,m)=>v<0?0:v>m?m:v
 const cell=(x,z)=>clamp(Math.round(z/step),h-1)*w+clamp(Math.round(x/step),w-1)
 const blend=(A,x,z)=>{
  x=clamp(x/step,w-1.001);z=clamp(z/step,h-1.001);const i=x|0,j=z|0,u=x-i,v=z-j,k=j*w+i
  return (A[k]*(1-u)+A[k+1]*u)*(1-v)+(A[k+w]*(1-u)+A[k+w+1]*u)*v
 }
 const map={
  ...info,width:w*step,depth:h*step,
  height:(x,z)=>blend(H,x,z)/100,
  road:(x,z)=>blend(R,x,z)/255,
  kind:(x,z)=>K[cell(x,z)],
  stop:(x,z)=>X?X[cell(x,z)]===1:false,
  // A way cut out of a hollow: no trees or rocks on it.
  bare:(x,z)=>X?X[cell(x,z)]===2:false,
  type:(x,z)=>types[T[cell(x,z)]],
  slope(x,z){const a=1.2;return Math.hypot(map.height(x+a,z)-map.height(x-a,z),map.height(x,z+a)-map.height(x,z-a))/(2*a)},
  site:name=>info.sites.find(s=>s.name===name),
  // Streams above sea level, each with its own water surface (bake-map.mjs).
  creeks:info.creeks||[],
  // Distance to the nearest creek's centre line and its water level there: [d, level], or null when no creek is within 12 m.
  creekAt(x,z){let best=null;for(const c of map.creeks){const p=c.points;for(let i=1;i<p.length;i++){const [ax,az,al]=p[i-1],[bx,bz,bl]=p[i];if(Math.min(ax,bx)-12>x||Math.max(ax,bx)+12<x||Math.min(az,bz)-12>z||Math.max(az,bz)+12<z)continue
   const dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1))),d=Math.hypot(ax+dx*t-x,az+dz*t-z);if(d<12&&(!best||d<best[0]))best=[d,al+(bl-al)*t]}}return best},
  // Water level if (x,z) is wet ground on one of a creek's fords (you wade there), else 0.
  ford(x,z){for(const c of map.creeks)for(const [fx,fz,lv] of c.fords||[])if(Math.hypot(fx-x,fz-z)<5.5&&map.height(x,z)<lv-.03)return lv;return 0},
  // Nearest named place, if the point is inside its area.
  where:(x,z)=>info.sites.filter(s=>Math.hypot(s.x-x,s.y-z)<s.r*1.5+6).sort((a,b)=>Math.hypot(a.x-x,a.y-z)-Math.hypot(b.x-x,b.y-z))[0],
  // A drawn map for the menu: ink lines, terrain marks and hill shading.
  picture(){
   const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),im=g.createImageData(w,h),tint=[[9,17,21],[14,30,36],[38,48,42],[26,44,35],[70,62,38],[78,50,62],[120,128,132],[66,36,33],[36,60,38],[20,23,27]]
   for(let k=0;k<n;k++){const z=H[k]/100,t=T[k],a=z<0?tint[0]:tint[t],s=z<0?1:Math.max(.45,Math.min(1.7,1+((H[k+1]-H[k])+((H[k+w]??H[k])-H[k]))/220)),r=R[k]/255,dots=((k%w)%4===0&&(k/w|0)%4===0)?1.35:1;for(let e=0;e<3;e++)im.data[k*4+e]=(a[e]*s*dots)*(1-r)+r*[176,164,134][e];im.data[k*4+3]=255}
   g.putImageData(im,0,0);return c
  },
  // Can someone stand here? Roads and trails cross anything. Steep rock and deep water stop you.
  open:(x,z)=>x>4&&z>4&&x<w*step-4&&z<h*step-4&&(map.road(x,z)>.35||(map.height(x,z)>-.45&&map.slope(x,z)<.66))
 }
 // Every height, road, kind and stop query below this line sees the village overlay (map.baked keeps the bare bake).
 return offshore(reshape(map))
}
