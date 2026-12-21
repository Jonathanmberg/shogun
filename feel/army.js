// The Shogun's army: one palette for every soldier. Rank shows by how much armor a man wears, not by color.
// recruit: a cloak over plain clothes, bare head. light: one or two pieces, varied man to man.
// heavy: helmet and plates. captain: full armor and a brass crest. elite (Hatamoto): fullest armor and an iron mask.
import * as THREE from 'three'
import {wear} from './regalia.js'
import {view} from './marks.js'
const PI=Math.PI,V=THREE.Vector3
// Dark iron and indigo-black lacquer, oxblood lacing, dull brass. Nothing white.
export const ARMY={robe:'#363b47',body:'#17181d',accent:'#702522',hat:'#2c2f37',rim:'#4e2622',steel:'#a9b0b4',trail:'#ff8c70',plate:'#262a33',lace:'#8a2e26',brass:'#8a7343',crest:'#c39a44',eye:'#9a2a22',hair:'#1b1918'}
// Light soldiers take turns through these, so a group never looks cloned.
const LIGHT=[{head:'kasa',chest:true},{head:'band',shoulders:true},{head:'kasa',sode:true,greaves:true},{head:'band',chest:true,shins:true},{head:'kasa',shoulders:true,skirt:true},{head:'bare',chest:true,sode:true}]
let lightN=0
// Calls make the right number of times a second whatever the frame rate.
const often=()=>{let d=0;return (dt,n,f)=>{d+=dt*n;while(d>1){d--;f()}}}
// Embers off a captain share one budget a frame, and only rise when he is on screen.
const embers={t:-1,n:0},P=new V()
const seen=f=>{const c=view.camera;if(!c)return true;P.copy(f.pos);P.y+=1.4*f.size;P.project(c);return P.z<1&&Math.abs(P.x)<1.1&&Math.abs(P.y)<1.1}
wear['set:Army']=(K,f)=>{
 const L=f.look_,A={...ARMY,...L.palette},tier=L.army||'light',plate=K.mat(A.plate),hair=()=>K.put('head',new THREE.SphereGeometry(.13,14,10),K.mat(L.hair||A.hair),[0,.11,-.015])
 const band=()=>{hair();K.put('head',new THREE.TorusGeometry(.134,.015,5,22),K.mat(A.accent,{gap:.25}),[0,.125,-.012],[PI/2+.08,0,0])}
 const bare=()=>{f.hat.visible=false}
 if(tier==='recruit'){
  // No hat and no plate: a cloak over the shoulders.
  bare();hair();const c='#'+new THREE.Color(L.robe).multiplyScalar(.82).getHexString()
  K.strip('spine003',[0,.21,-.15],.44,.98,c,{flare:1.45,cols:5,rows:11,gap:.2})
  K.put('neck',new THREE.TorusGeometry(.12,.035,6,18),K.mat(c,{gap:.2}),[0,.0,-.01],[PI/2-.2,0,0])
 }else if(tier==='light'){
  const v=LIGHT[lightN++%LIGHT.length]
  if(v.head==='band'){bare();band()}else if(v.head==='bare'){bare();hair()}else f.hat.scale.set(1,.8,1)
  if(v.chest)K.cuirass(A.plate,A.lace,.96,.95)
  if(v.shoulders)K.shoulders(A.plate,A.lace,.22,3)
  if(v.sode)K.sode(A.plate,A.lace,{w:.2,rows:3,only:1})
  if(v.skirt)K.skirt(A.plate,A.lace,6,2)
  if(v.greaves||v.shins)K.greaves(A.plate,A.lace)
  f.variant=LIGHT.indexOf(v)
 }else if(tier==='heavy'){
  K.helmet(A.plate,A.lace,1.1);K.cuirass(A.plate,A.lace,1.06,1.06);K.shoulders(A.plate,A.lace,.27,4);K.skirt(A.plate,A.lace,7,2);K.greaves(A.plate,A.lace)
 }else if(tier==='captain'){
  K.kabuto(A.plate,A.lace,A.brass);K.cuirass(A.plate,A.lace,1.04,1.04);K.sode(A.plate,A.lace,{w:.26,rows:4});K.skirt(A.plate,A.lace,7,2);K.greaves(A.plate,A.lace)
  // The crest: a wide brass crescent, tilted back so it reads from the high camera.
  const s=new THREE.Shape();s.moveTo(0,0);s.quadraticCurveTo(.3,.02,.38,.36);s.quadraticCurveTo(.22,.12,0,.1);s.quadraticCurveTo(-.22,.12,-.38,.36);s.quadraticCurveTo(-.3,.02,0,0)
  const C=K.glow(A.crest,.5);for(const z of [0,-.012])K.put(0,new THREE.ShapeGeometry(s,12),C,[0,.06,.16+z],[-.55,0,0],f.hat)
  K.put(0,new THREE.CylinderGeometry(.04,.04,.016,16).rotateX(PI/2),C,[0,.06,.175],[-.55,0,0],f.hat)
  // A few dull embers and ash rise off his shoulders and crest while he lives.
  const t=often(),cols=['#b03a28','#8e2c1f','#a88a4c','#6e3a2c']
  f.haunt=(dt,fx,time)=>t(dt,7,()=>{
   if(embers.t!==time){embers.t=time;embers.n=0}if(embers.n>=6||!seen(f))return;embers.n++
   const z=f.size,a=Math.random()*6.283,crest=Math.random()<.3,r=crest?.08:.18+.12*Math.random()
   fx.burst(new V(f.pos.x+Math.sin(a)*r,f.pos.y+(crest?1.95:1.45+.15*Math.random())*z,f.pos.z+Math.cos(a)*r),{count:1,color:cols[Math.floor(Math.random()*cols.length)],speed:.12,up:.35,fall:-.45,life:1.2,size:.075})
  })
 }else if(tier==='elite'){
  K.helmet(A.plate,A.lace,1.15);K.cuirass(A.plate,A.lace,1.05,1.05);K.sode(A.plate,A.lace,{w:.25,rows:4});K.skirt(A.plate,A.lace,7,2);K.menpo('#2a2c31',A.eye);K.greaves(A.plate,A.lace)
 }
}
