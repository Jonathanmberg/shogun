// Where the mass graves lie, and the ground dug out for them. No drawing here, so the map tools can load it too.
import {spared} from './lonely.js'
const PI=Math.PI,flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),rand=(x,z,k=0)=>{const s=Math.sin(x*127.1+z*311.7+k*74.7)*43758.5453;return s-Math.floor(s)}
export const FIELDS=[]
// ---------------- the ground ----------------
// Pits are smooth bowls, never steeper than a man can walk, with the dug earth heaped round the lip.
const dug=(p,x,z)=>{const c=Math.cos(p.a),s=Math.sin(p.a),dx=x-p.x,dz=z-p.z,u=(dx*c-dz*s)/p.rx,v=(dx*s+dz*c)/p.rz,r=Math.hypot(u,v);return r>=1.45?0:r<1?-p.d*(.5+.5*Math.cos(PI*r)):.24*Math.sin(PI*(r-1)/.45)}
export function digGraves(map,landAt){
 if(map.graves_)return map;map.graves_=FIELDS;FIELDS.length=0
 const h0=map.height,cand=[]
 for(let x=817;x<1562;x+=7)for(let z=532;z<1121&&z<map.depth-40;z+=7){
  if(landAt(x,z).id!=='war')continue;let lo=1e9,hi=-1e9,ok=true,wood=0
  for(let k=0;k<33&&ok;k++){const r=k?[8,16,23][k%3]:0,a=k*.785+k*.07,px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r,h=h0(px,pz);if(['forest','bamboo'].includes(map.type(px,pz)))wood++;lo=Math.min(lo,h);hi=Math.max(hi,h);if(h<1.2||hi-lo>4.6||map.slope(px,pz)>.22||map.road(px,pz)>.12||map.stop(px,pz)||map.villageAt?.(px,pz)||landAt(px,pz).id!=='war')ok=false}
  if(!ok||!spared(x,z,24)||map.sites.some(s=>Math.hypot(s.x-x,s.y-z)<s.r*1.2+22)||(map.creekAt?.(x,z)?.[0]??99)<12||map.creeks.some(c=>c.points.some(([a,b])=>Math.hypot(a-x,b-z)<34)))continue
  cand.push({x,z,k:wood*.7+hi-lo+rand(x,z,91)*1.2})}
 cand.sort((a,b)=>a.k-b.k)
 for(const c of cand){if(FIELDS.length>2)break;if(FIELDS.some(f=>flat(f,c)<80))continue
  const f={x:c.x,z:c.z,r:30,n:FIELDS.length,pits:[]};for(let i=0;i<70&&f.pits.length<8;i++){const a=rand(c.x,c.z,i)*6.283,r=21.5*Math.sqrt(rand(c.x,c.z,i+100)),x=c.x+Math.cos(a)*r,z=c.z+Math.sin(a)*r;if(f.pits.some(p=>flat(p,{x,z})<10.8))continue
   f.pits.push({x,z,a:rand(c.x,c.z,i+200)*PI,rx:3.9+1.5*rand(c.x,c.z,i+300),rz:3.3+.7*rand(c.x,c.z,i+400),d:1.15+.35*rand(c.x,c.z,i+500)})}
  FIELDS.push(f)}
 map.height=(x,z)=>{let h=h0(x,z);for(const f of FIELDS){if(x<f.x-33||x>f.x+33||z<f.z-33||z>f.z+33)continue;for(const p of f.pits)if(Math.abs(x-p.x)<8&&Math.abs(z-p.z)<8)h+=dug(p,x,z)}return h}
 return map
}
