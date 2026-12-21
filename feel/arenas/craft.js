// Small building blocks shared by the Greed, Wrath and Gluttony arenas (arena builder B).
// Every helper draws into a Builder `b` in its current frame (local coords), through the same glyph materials as
// every other prop: b.parts (solid) or b.lit (glow). Nothing here touches the world except where it says so.
//
//  hash(i)                         stable 0..1 noise
//  raw(b,g,list)                   push a ready geometry (position/normal/uv/color) through the frame
//  drape(b,x0,z0,x1,z1,color,o)    a sheet that follows the ground: floors, ruts, scorch marks. o={step,lift,tint,seed,list,hole}
//  disc(b,x,z,r,color,o)           a round ground decal (light pools, scorch, spilled rice). o={lift,list,seg,ring}
//  seg(b,a,c,th,color,list)        a square rod from point a to point c ([x,y,z] arrays): ropes, braces, arrows, chains
//  sag(b,a,c,dip,n,th,color,list)  a rope that sags between two points
//  chochin(b,x,y,z,o)              a paper lantern hanging at (x,y,z). o={color,s,lit,cap}
//  lattice(b,x,y,z,w,h,o)          a lattice window facing local +z (o.ry turns it). o={lit,glow,bars,frame}
//  slip(b,x,y,z,o)                 a paper slip with ink strokes, facing +z. o={w,h,ry,rz,ink}
//  coin(b,x,y,z,o)                 one coin lying flat (o.glow puts it in b.lit)
//  steps(b,w,n,rise,tread,o)       stone or wood steps climbing toward local -z from z=0, each a box + deck. o={color,top,edge}
//  pool(b,x,z,r,color)             light pool under a lamp (falls back to a dim glow disc)
//  stud(b,x,y,z,ry)                an iron stud
import * as THREE from 'three'
const PI=Math.PI,V=THREE.Vector3
export const hash=i=>{const s=Math.sin(i*12.9898+78.233)*43758.5453;return s-Math.floor(s)}
export const IRON='#55534f',DARK='#3d3129',WOOD='#6a503a',TILE='#4c565a',STONE='#7b7a74',PLASTER='#c4bdab',ROPE='#a89468',PAPER='#ddd5bf',GOLD='#c9a043'

// Colour every vertex (no normal shading: decals are flat), add uv and normal if missing, and push through the frame.
export function raw(b,g,list=b.parts){
 if(g.index)g=g.toNonIndexed()
 if(!g.attributes.normal)g.computeVertexNormals()
 if(!g.attributes.uv)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2))
 g.applyMatrix4(b.at);b.fresh=false;list.push(g);return b
}
const ground=(b,x,z)=>b.ground(x,z)
// A sheet over the ground. Colour varies a little per vertex so a big floor is not one flat tone.
export function drape(b,x0,z0,x1,z1,color,{step=1,lift=.03,tint=.1,seed=1,list=b.parts,hole}={}){
 const nx=Math.max(1,Math.round((x1-x0)/step)),nz=Math.max(1,Math.round((z1-z0)/step)),P=[],C=[],c=new THREE.Color(color),Y=[]
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=x0+(x1-x0)*i/nx,z=z0+(z1-z0)*j/nz;Y.push(ground(b,x,z)+lift)}
 const col=(i,j)=>{const k=1+tint*(2*hash(seed*977+i*31+j*57)-1);return [c.r*k,c.g*k,c.b*k]}
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
  const xa=x0+(x1-x0)*i/nx,xb=x0+(x1-x0)*(i+1)/nx,za=z0+(z1-z0)*j/nz,zb=z0+(z1-z0)*(j+1)/nz
  if(hole&&hole((xa+xb)/2,(za+zb)/2))continue
  const q=(a,bb)=>Y[bb*(nx+1)+a],v=[[xa,q(i,j),za,i,j],[xa,q(i,j+1),zb,i,j+1],[xb,q(i+1,j),za,i+1,j],[xb,q(i+1,j),za,i+1,j],[xa,q(i,j+1),zb,i,j+1],[xb,q(i+1,j+1),zb,i+1,j+1]]
  for(const [x,y,z,a,bb] of v){P.push(x,y,z);C.push(...col(a,bb))}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeVertexNormals()
 return raw(b,g,list)
}
// A round decal on the ground, as a fan that follows the ground. ring: inner radius (a ring instead of a disc).
export function disc(b,x,z,r,color,{lift=.04,list=b.parts,seg=14,ring=0,tint=.12,seed=3}={}){
 const P=[],C=[],c=new THREE.Color(color),rings=Math.max(1,Math.round(r/.9)),R0=ring
 const pt=(k,q)=>{const rr=R0+(r-R0)*k/rings,a=q/seg*2*PI,px=x+Math.cos(a)*rr,pz=z+Math.sin(a)*rr;return [px,ground(b,px,pz)+lift,pz]}
 for(let k=0;k<rings;k++)for(let q=0;q<seg;q++){const a=pt(k,q),bb=pt(k+1,q),d=pt(k+1,q+1),e=pt(k,q+1),m=1+tint*(2*hash(seed+k*13+q*7)-1)
  for(const p of [a,bb,d,a,d,e]){P.push(...p);C.push(c.r*m,c.g*m,c.b*m)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeVertexNormals()
 return raw(b,g,list)
}
// A square rod between two local points.
export function seg(b,a,c,th,color,list=b.parts){
 const A=new V(...a),C=new V(...c),d=C.clone().sub(A),L=d.length();if(L<1e-4)return b
 const g=new THREE.BoxGeometry(th,th,L);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0,0,1),d.normalize()))
 const m=A.add(C).multiplyScalar(.5);return b.add(g,color,m.x,m.y,m.z,[0,0,0],.2,list)
}
export function sag(b,a,c,dip,n,th,color,list=b.parts){
 const at=t=>[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t-dip*4*t*(1-t),a[2]+(c[2]-a[2])*t]
 for(let i=0;i<n;i++)seg(b,at(i/n),at((i+1)/n),th,color,list);return b
}
// A paper lantern: lit, it is glow; out, it is pale paper with dark caps.
export function chochin(b,x,y,z,{color='#ffb35a',s=1,lit=true,cap=DARK,cord=true}={}){
 const g=new THREE.SphereGeometry(.2*s,10,8).scale(1,1.35,1)
 b.add(g,lit?color:'#8f8470',x,y,z,[0,0,0],lit?0:.3,lit?b.lit:b.parts)
 for(const k of [-1,1])b.add(new THREE.CylinderGeometry(.13*s,.13*s,.06*s,10),cap,x,y+k*.27*s,z)
 if(cord)b.box(x,y+.3*s,z,.02,.25,.02,DARK)
 return b
}
// A lattice window: a panel (warm glow when lit) behind a grid of wooden bars. Faces local +z, turned by ry.
export function lattice(b,x,y,z,w,h,{lit=false,glow='#e7b468',bars=WOOD,frame=DARK,ry=0,nx,ny}={}){
 const c=Math.cos(ry),s=Math.sin(ry),P=(u,v,d)=>[x+u*c+d*s,y+v,z-u*s+d*c]
 {const [px,py,pz]=P(0,0,-.01);b.box(px,py,pz,w,h,.03,lit?glow:'#3b342d',[0,ry,0],lit?b.lit:b.parts)}
 const X=nx??Math.max(2,Math.round(w/.16)),Y=ny??Math.max(2,Math.round(h/.2))
 for(let i=1;i<X;i++){const [px,py,pz]=P(-w/2+w*i/X,0,.02);b.box(px,py,pz,.025,h,.03,bars,[0,ry,0],b.parts)}
 for(let j=1;j<Y;j++){const [px,py,pz]=P(0,h*j/Y,.02);b.box(px,py,pz,w,.025,.03,bars,[0,ry,0],b.parts)}
 for(const v of [0,h]){const [px,py,pz]=P(0,v-.03,.03);b.box(px,py,pz,w+.1,.06,.05,frame,[0,ry,0],b.parts)}
 for(const u of [-w/2,w/2]){const [px,py,pz]=P(u,0,.03);b.box(px,py,pz,.06,h,.05,frame,[0,ry,0],b.parts)}
 return b
}
export function slip(b,x,y,z,{w=.16,h=.34,ry=0,rz=0,ink='#2f2a26',paper=PAPER,list=b.parts}={}){
 b.box(x,y-h/2,z,w,h,.008,paper,[0,ry,rz],list)
 const c=Math.cos(ry),s=Math.sin(ry);for(let i=0;i<3;i++){const u=(i-1)*w*.26;b.box(x+u*c+.006*s,y-h*.12-h*.62*hash(x*13+y*7+i)*.4-h*.18,z-u*s+.006*c,.012,h*(.35+.3*hash(i+x*31)),.006,ink,[0,ry,rz],list)}
 return b
}
export function coin(b,x,y,z,{glow=false,color=GOLD,r=.05,tilt=0}={}){return b.add(new THREE.CylinderGeometry(r,r,.012,8),color,x,y+.006,z,[tilt,0,tilt*.7],glow?0:.2,glow?b.lit:b.parts)}
// Steps that climb toward local -z from z 0 (props.js stair when it is there): step i tops at (i+1)*rise, each a box + deck.
export function stair(b,w,n,rise=.2,tread=.45,color=STONE){
 if(typeof b.stair==='function')return b.stair(w,n,rise,tread,color)
 for(let i=0;i<n;i++){const top=(i+1)*rise,zc=-(i+.5)*tread;b.box(0,0,zc,w,top,tread+.02,i%2?color:'#8d8a82');b.deck(0,zc,w/2,tread/2+.01,top)}
 return b
}
export function stud(b,x,y,z,ry=0,r=.035,color=IRON){return b.add(new THREE.SphereGeometry(r,6,4),color,x,y,z,[0,ry,0],.2)}
// Light on the ground under a lamp: props.js lightPool (additive) when it is there, else a dim glow disc.
export function pool(b,x,z,r=2.4,color='#ffcf8a',k=.5){
 if(typeof b.lightPool==='function'){const o=b.origin.clone(),a=b.angle,au=b.auto,ti=b.tilt,t=b.to(x,z);b.frame(t.x,t.z,0);try{b.lightPool(r,color,k)}catch(e){console.error(e)}b.origin.copy(o);b.angle=a;b.auto=au;b.tilt=ti;b.place();return b}
 return disc(b,x,z,r,new THREE.Color(color).multiplyScalar(.3*k/.5),{lift:.035,list:b.lit,seg:16,ring:0,tint:.25})
}
// Extra grass-free ground for an arena whose yard reaches past its round clearing: [[x,z,r],...] in world space.
// Pushed once; chunks already built there are rebuilt (world.dirty) so the grass goes.
export function clearings(world,list){
 const SIZE=32
 for(const [x,z,r] of list){if(world.clearings.some(s=>Math.abs(s.x-x)<.01&&Math.abs(s.y-z)<.01))continue;world.clearings.push({x,y:z,r})
  for(let i=Math.floor((x-r-4)/SIZE);i<=Math.floor((x+r+4)/SIZE);i++)for(let j=Math.floor((z-r-4)/SIZE);j<=Math.floor((z+r+4)/SIZE);j++)if(world.chunks.has(i+','+j))world.dirty.add(i+','+j)}
}
