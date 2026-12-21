// Prop audit, page side. Loaded by tools/check-props.cjs inside the game.
// Builds every place one at a time, records each object (one Builder.frame = one object) and checks it against the ground:
// floating, buried, in water, on a road, overlapping another object, doors blocked, people and E-points inside things,
// trees and stones from the world chunks inside buildings or hanging off slopes, canoes cut into the bank.
import * as THREE from 'three'
import {Builder} from '../structures.js'
import {models} from '../nature.js'

const SKIP=/structures\.js|check-props|land\.js:2[4-9]|hamlet\.js:4[89]|places\.js:(2[0-9]|30)\b/
const where=()=>{const l=(new Error().stack||'').split('\n').slice(2);for(const s of l){if(SKIP.test(s))continue;const m=s.match(/\/feel\/([\w./-]+):(\d+)/);if(m)return m[1]+':'+m[2]}return '?'}
let rec=null,cur=null
// ---- recording ----
export function hook(){
 if(Builder.prototype.__audited)return;Builder.prototype.__audited=true
 const P=Builder.prototype,F=P.frame,A=P.add
 P.frame=function(x,z,a=0,y){const r=F.call(this,x,z,a,y);if(rec){cur={owner:this.owner,x,z,a,y:this.origin.y,auto:y===undefined,at:where(),method:null,args:null,pieces:[]};rec.push(cur);this.__g=cur}return r}
 P.add=function(g,color,x,y,z,r,shade,list){
  const L=list||this.parts,n=L.length,res=A.apply(this,arguments)
  if(rec&&L.length>n){const geo=L[L.length-1],g0=this.__g||(cur={owner:this.owner,x:this.origin.x,z:this.origin.z,a:this.angle,y:this.origin.y,auto:false,at:where(),method:null,pieces:[]},rec.push(cur),this.__g=cur)
   const pos=geo.attributes.position.array,kind=L===this.parts?'solid':L===this.lit?'lit':'roof'
   let y0=1e9,y1=-1e9,x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<pos.length;i+=3){const X=pos[i],Y=pos[i+1],Z=pos[i+2];if(Y<y0)y0=Y;if(Y>y1)y1=Y;if(X<x0)x0=X;if(X>x1)x1=X;if(Z<z0)z0=Z;if(Z>z1)z1=Z}
   // Local footprint corners in the frame's axes, for overlap tests.
   const c=Math.cos(this.angle),s=Math.sin(this.angle),o=this.origin;let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(let i=0;i<pos.length;i+=3){const dx=pos[i]-o.x,dz=pos[i+2]-o.z,u=dx*c-dz*s,v=dx*s+dz*c;if(u<u0)u0=u;if(u>u1)u1=u;if(v<v0)v0=v;if(v>v1)v1=v}
   const bottom=[];for(let i=0;i<pos.length;i+=3)if(pos[i+1]<y0+.06)bottom.push(pos[i],pos[i+1],pos[i+2])
   g0.pieces.push({kind,y0,y1,x0,x1,z0,z1,u0,u1,v0,v1,ox:o.x,oz:o.z,a:this.angle,bottom:thin(bottom,40),fn:this.__m||'add'})
  }
  return res
 }
 for(const k of Object.getOwnPropertyNames(P)){if(['constructor','frame','add','to','finish','remove','wall','round','deck','lamp','place','ground','low','settle','lean'].includes(k)||typeof P[k]!=='function')continue
  const f=P[k];P[k]=function(...a){const top=!this.__m;if(top){this.__m=k;if(this.__g&&!this.__g.method){this.__g.method=k;this.__g.args=JSON.stringify(a).slice(0,120)}}try{return f.apply(this,a)}finally{if(top)this.__m=null}}}
}
const thin=(a,n)=>{const k=a.length/3;if(k<=n)return a;const out=[];for(let i=0;i<n;i++){const j=Math.floor(i*k/n)*3;out.push(a[j],a[j+1],a[j+2])}return out}
// ---- checks ----
const r2=v=>Math.round(v*100)/100,r1=v=>Math.round(v*10)/10
function obb(p,pad=0){const c=Math.cos(p.a),s=Math.sin(p.a),cu=(p.u0+p.u1)/2,cv=(p.v0+p.v1)/2;return {x:p.ox+cu*c+cv*s,z:p.oz-cu*s+cv*c,hu:(p.u1-p.u0)/2+pad,hv:(p.v1-p.v0)/2+pad,a:p.a}}
// Penetration depth of two oriented rectangles (0 if apart).
function sat(A,B){let best=1e9;for(const ax of [A.a,A.a+Math.PI/2,B.a,B.a+Math.PI/2]){const c=Math.cos(ax),s=Math.sin(ax),proj=R=>{const rc=Math.abs(Math.cos(R.a-ax)),rs=Math.abs(Math.sin(R.a-ax));return [R.x*c-R.z*s,R.hu*rc+R.hv*rs]}
 // u axis of a rect with angle a is (cos a, -sin a) in x,z.
 const [pa,ra]=proj(A),[pb,rb]=proj(B),o=ra+rb-Math.abs(pa-pb);if(o<=0)return 0;best=Math.min(best,o)}return best}
const inRect=(R,x,z)=>{const dx=x-R.x,dz=z-R.z,c=Math.cos(R.a),s=Math.sin(R.a);return Math.abs(dx*c-dz*s)<R.hu&&Math.abs(dx*s+dz*c)<R.hv}
const BOAT=/boat|pier/,FLAT=.12
export function check(feel,def,groups,o={}){
 const {map,world,land}=feel,out=[],H=(x,z)=>world.height(x,z),G=(x,z)=>map.height(x,z)
 const say=(kind,g,extra)=>out.push({kind,place:def.id,at:g?[r1(g.x),r1(g.z)]:undefined,what:g?(g.method||'add')+' @'+g.at:undefined,...extra})
 const live=[]
 for(const g of groups){
  const solid=g.pieces.filter(p=>p.kind!=='roof');if(!solid.length)continue
  const y0=Math.min(...solid.map(p=>p.y0)),y1=Math.max(...solid.map(p=>p.y1)),flat=y1-y0<FLAT
  g.y0=y0;g.y1=y1;g.flat=flat
  const boat=BOAT.test(g.method||'')||!g.auto&&g.y<.2
  // Floating: the lowest points of the object, and of every piece meant to stand on the ground.
  let gap=0,deep=0,wet=0,road=0,nb=0,sx=0,sz=0
  for(const p of solid){
   const cx=(p.x0+p.x1)/2,cz=(p.z0+p.z1)/2,gc=H(cx,cz),grounded=p.y0<gc+.2||p.y0<y0+.06
   if(!grounded)continue
   for(let i=0;i<p.bottom.length;i+=3){const x=p.bottom[i],y=p.bottom[i+1],z=p.bottom[i+2],h=H(x,z),m=G(x,z);if(m<-.15&&!world.deckAt(x,z)){wet++;continue}const d=y-h;if(d>.12&&solid.some(q=>q!==p&&q.y0<y-.02&&q.y1>y-.12&&x>q.x0-.02&&x<q.x1+.02&&z>q.z0-.02&&z<q.z1+.02))continue;if(d>gap){gap=d;g.worst=p.fn+' '+r2(p.y0-g.y)+'..'+r2(p.y1-g.y)}if(-d>deep)deep=-d;if(map.road(x,z)>.55&&map.kind(x,z)!==1)road++;nb++;sx+=x;sz+=z}
  }
  const airborne=solid.every(p=>p.y0>H((p.x0+p.x1)/2,(p.z0+p.z1)/2)+.5)
  if(flat){if(gap>.1)say('decal floats',g,{gap:r2(gap)});else if(y1<H(g.x,g.z)-.01)say('decal hidden under ground',g,{depth:r2(H(g.x,g.z)-y1)})}
  else if(gap>.12&&!boat&&!airborne)say('floats',g,{gap:r2(gap),piece:g.worst})
  // Hung under somebody's eaves is fine.
  const hung=airborne&&groups.some(o=>o!==g&&o.pieces.some(p=>p.kind==='roof'&&inRect(obb(p),g.x,g.z)&&p.y0>y0-.2))
  g.hung=hung
  if(airborne&&!boat&&!hung)say('in the air',g,{low:r2(y0-H(g.x,g.z))})
  if(!boat&&!flat&&deep>.05&&y1-H(g.x,g.z)<.15&&y1-y0>.4)say('buried',g,{top:r2(y1-H(g.x,g.z))})
  if(!boat&&!flat&&deep>1.2&&g.method!=='house')say('sunk deep',g,{depth:r2(deep)})
  if(wet&&!boat&&!flat)say('in water',g,{points:wet})
  if(road>4&&nb&&road/nb>.3&&!/torii|paved|fence|palisade|well/.test(g.method||'')&&!flat&&y1-H(g.x,g.z)>.2)say('on road',g,{share:r2(road/nb)})
  if(!flat)live.push(g)
 }
 // Overlaps between objects: walls, roofs, posts of different objects meeting each other.
 const parts=[];live.forEach((g,i)=>{for(const p of g.pieces){if(p.kind==='lit')continue;const w=Math.max(p.u1-p.u0,p.v1-p.v0);if(w<.05)continue;parts.push({g:i,p,R:obb(p),y0:p.y0,y1:p.y1})}})
 const cell=new Map(),key=(x,z)=>Math.floor(x/6)+','+Math.floor(z/6)
 parts.forEach((q,i)=>{const r=Math.hypot(q.R.hu,q.R.hv);for(let a=Math.floor((q.R.x-r)/6);a<=Math.floor((q.R.x+r)/6);a++)for(let b=Math.floor((q.R.z-r)/6);b<=Math.floor((q.R.z+r)/6);b++){const k=a+','+b;if(!cell.has(k))cell.set(k,[]);cell.get(k).push(i)}})
 const pairs=new Map()
 for(const l of cell.values())for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++){
  const A=parts[l[i]],B=parts[l[j]];if(A.g===B.g)continue
  if(A.y1<B.y0+.05||B.y1<A.y0+.05)continue
  const d=sat(A.R,B.R);if(d<.12)continue
  const k=Math.min(A.g,B.g)+'/'+Math.max(A.g,B.g);if(!pairs.has(k)||pairs.get(k).d<d)pairs.set(k,{d,a:live[A.g],b:live[B.g],pa:A.p.fn,pb:B.p.fn,roof:A.p.kind==='roof'||B.p.kind==='roof'})
 }
 for(const v of pairs.values())if(!(v.a.method===v.b.method&&/palisade|rampart|pier|fence/.test(v.a.method||'')))say(v.roof?'roofs overlap':'overlap',v.a,{with:(v.b.method||'add')+' @'+v.b.at,withAt:[r1(v.b.x),r1(v.b.z)],depth:r2(v.d),pieces:v.pa+'/'+v.pb})
 // Houses: is the door free?
 const rects=parts.filter(q=>q.p.kind==='solid').map(q=>({...q}))
 live.forEach((g,i)=>{if(g.method!=='house')return;let w,d;try{const a=JSON.parse(g.args)[0]||{};w=a.w??6;d=a.d??5}catch(e){return}
  const c=Math.cos(g.a),s=Math.sin(g.a),dx=Math.sin(g.a)*(d/2+1.1),dz=Math.cos(g.a)*(d/2+1.1),x=g.x+dx,z=g.z+dz
  for(const q of rects)if(q.g!==i&&q.y0<H(x,z)+1.6&&q.y1>H(x,z)+.2&&inRect({...q.R,hu:q.R.hu+.3,hv:q.R.hv+.3},x,z)){say('door blocked',g,{by:(live[q.g].method||'add')+' @'+live[q.g].at});break}
  const step=H(g.x+Math.sin(g.a)*(d/2+.2),g.z+Math.cos(g.a)*(d/2+.2)),out_=H(x,z);if(step-out_>.45)say('door high above ground',g,{drop:r2(step-out_)})
  if(!map.open(x,z)&&!world.deckAt(x,z))say('door opens onto steep or water',g)
 })
 // People and things to press E on.
 const c=land.live.get(def.id)
 for(const q of c?.people||[]){const x=q.pos.x,z=q.pos.z,p={x,z};world.push(p,.3);const moved=Math.hypot(p.x-x,p.z-z)
  const g={x,z,method:'person '+(q.name||''),at:def.id}
  if(moved>.05)say('person inside a solid',g,{by:r2(moved)})
  for(const r of rects)if(r.y0<H(x,z)+1.2&&r.y1>H(x,z)+.3&&inRect(r.R,x,z)&&!(live[r.g].method==='house'&&q.indoor)&&!/routines\.js/.test(live[r.g].at||'')){say('person inside an object',g,{obj:(live[r.g].method||'add')+' @'+live[r.g].at});break}
  if(G(x,z)<-.2&&!world.deckAt(x,z))say('person in water',g);else if(!map.open(x,z)&&!world.deckAt(x,z))say('person on steep ground',g)
 }
 for(const u of c?.uses||[]){const p={x:u.x,z:u.z};world.push(p,.3);if(Math.hypot(p.x-u.x,p.z-u.z)>u.r-.3)say('E-point unreachable',{x:u.x,z:u.z,method:'use '+(u.label?.()||''),at:def.id})}
 return out
}
// ---- trees and stones near a place ----
export function nature(feel,def,groups){
 const {world,map}=feel,out=[],geo={};for(const k in models)geo[k]=models[k].geometry
 const stone=geo.stone.attributes.position.array,trunk=[];{const p=geo.pine.attributes.position.array;for(let i=0;i<p.length;i+=3)if(p[i+1]<-.35)trunk.push(p[i],p[i+1],p[i+2])}
 const rects=[];for(const g of groups){if(g.flat)continue;for(const p of g.pieces)if(p.kind==='solid'&&p.y1-p.y0>.4)rects.push({R:obb(p),g})}
 const M=new THREE.Matrix4(),v=new THREE.Vector3(),R=def.r+16
 for(const c of world.chunks.values())for(const m of c.group.children){if(!m.isInstancedMesh)continue;const name=Object.keys(geo).find(k=>geo[k]===m.geometry)
  for(let i=0;i<m.count;i++){m.getMatrixAt(i,M);v.setFromMatrixPosition(M);const x=v.x,z=v.z;if(Math.hypot(x-def.x,z-def.z)>R)continue
   for(const q of rects)if(inRect({...q.R,hu:q.R.hu+.2,hv:q.R.hv+.2},x,z)){out.push({kind:name+' inside an object',place:def.id,at:[r1(x),r1(z)],what:(q.g.method||'add')+' @'+q.g.at});break}
   if(name==='stone'){let gap=0;for(let k=0;k<stone.length;k+=3){if(stone[k+1]>0)continue;v.set(stone[k],stone[k+1],stone[k+2]).applyMatrix4(M);const d=v.y-map.height(v.x,v.z);if(d>gap)gap=d}if(gap>.15)out.push({kind:'stone floats',place:def.id,at:[r1(x),r1(z)],gap:r2(gap)})}
  }}
 return out
}
// ---- canoes ----
export function canoes(feel){
 const {map,land}=feel,out=[]
 for(const m0 of land.way?.moor||[]){const at=land.canoe?.afloat?.(m0)||[m0.x,m0.z],m={...m0,x:at[0],z:at[1]},f=[Math.sin(m.yaw),Math.cos(m.yaw)];let worst=-9;for(let t=-2.7;t<=2.7;t+=.45){const h=map.height(m.x+f[0]*t,m.z+f[1]*t);worst=Math.max(worst,h-(-.13))}if(worst>-.05)out.push({kind:'canoe cuts into the bank',place:'mooring',at:[r1(m.x),r1(m.z)],by:r2(worst)})}
 return out
}
// ---- one place ----
export function audit(feel,id){
 hook();const land=feel.land,def=land.defs.find(d=>d.id===id);if(!def)return {id,err:'no such place'}
 if(land.live.has(id))land.leave(id)
 rec=[];let err=null,t=performance.now()
 try{land.enter(def)}catch(e){err=String(e.stack||e).slice(0,300)}
 const groups=rec;rec=null;cur=null
 feel.world.stream({x:def.x,z:def.z},true)
 let issues=[];try{issues=check(feel,def,groups).concat(nature(feel,def,groups))}catch(e){err=(err||'')+' check: '+e.message}
 const objects=groups.length,houses=groups.filter(g=>g.method==='house').length;try{land.leave(id)}catch(e){}
 return {id,x:def.x,z:def.z,r:def.r,objects,houses,ms:Math.round(performance.now()-t),err,issues}
}
