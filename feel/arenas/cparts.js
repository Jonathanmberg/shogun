// Set pieces for The Twin Shrine (envy.js), The Drowned Gate (sloth.js) and the Court of Seven Lights (court.js).
// Plain functions that take a Builder and draw in its current frame (b.frame / k.at), so they never touch Builder.prototype.
// Everything goes through the game's glyph materials: solid parts into b.parts, light into b.lit, and a few extra meshes
// (leaves, still water, light pools, raked lines) that each arena merges once with extras(b).finish().
//
//  extras(b)                       collector for the extra meshes: .leaf .water .pool .line arrays, .finish() adds them to b.group
//  put(b,g,list)                   geometry with its own vertex colours, placed in the frame without repainting
//  drape(b,w,d,n,tone,lift,list)   a ground-hugging sheet w x d (moss, wet sand, gravel), coloured per vertex by tone(x,z)
//  flight(b,n,rise,tread,w,o)      a stone stair climbing toward local -z: one block, one deck and side curbs per step
//  kerb(b,x1,z1,x2,z2,h,o)         low stone edging with a solid along it
//  cedar(b,X,h,seed,o)             a great sugi: fluted trunk, root flare, sparse crown high up (X = extras)
//  twinCedar(b,X)                  two trunks from one root, the shimenawa round both
//  shimenawa(b,r,y,o)              thick twisted rope round a trunk or a rock, with zigzag paper shide
//  komainu(b,finished,flip)        a guardian lion-dog on its plinth, or the rough block of an unfinished copy
//  toro(b,lit,o)                   a kasuga stone lantern, lit (b.lamp) or cold
//  shrine(b,w,d,o)                 a small honden on a stone base: raised floor, veranda, lattice doors, nagare roof, chigi
//  seaTorii(b,w,h,o)               a ryobu torii: two pillars, each braced by two posts, standing in the sea
//  crag(r,k)                       a weathered rock geometry (the Moonwell one)
//  rocks(b,list,colors)            a cluster of crags [x,y,z,r,k]
//  stump(b,r,h)                    a sawn stump with its rings showing
//  lightPool(X,b,r,color,k)        an additive circle of letters on the ground under a lamp
//  stillWater(X,b,r,seed)          a tide pool: dark bed, still letters, a rim of wet stones
import * as THREE from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {glyphs} from '../ascii.js'
import {paint,material as leafMaterial} from '../nature.js'
import {glowMat} from './props.js'
const V=THREE.Vector3,PI=Math.PI,M=THREE.Matrix4,Q=THREE.Quaternion,E=THREE.Euler
export const STONE='#7b7a74',MOSSY='#6c7062',DARK='#3d3129',WOOD='#6a503a'
export const rng=seed=>{let s=Math.abs(Math.floor(seed*9973))%2147483646+1;return()=>(s=s*16807%2147483647,(s-1)/2147483646)}

// ---------- geometry plumbing ----------
const uv=g=>{if(!g.attributes.uv)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));return g}
export function put(b,g,list=b.parts){if(g.index)g=g.toNonIndexed();uv(g);if(!g.attributes.normal)g.computeVertexNormals();g.applyMatrix4(b.at);b.fresh=false;list.push(g);return g}
const at=(g,x=0,y=0,z=0,r=[0,0,0],s=[1,1,1])=>g.applyMatrix4(new M().compose(new V(x,y,z),new Q().setFromEuler(new E(...r)),new V(...s)))
// A part for the leaf mesh: painted like the rest, with an empty face direction (the leaf shader then lays letters by the normal).
const leafPart=(g,color,shade=.6)=>{g=paint(g,color,shade);uv(g);g.setAttribute('face',new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count*3),3));return g}

const additive=(cell,o={})=>glyphs(new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,...o}),{cell,space:'rest',gap:.3,clear:true})
const waterMat=()=>glyphs(new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}),{cell:[.07,.11],gap:.3,vertexHead:'uniform float flow;',vertex:'vSheet=vec2(position.x+sin(position.z*1.7+flow)*.12,position.z);',uniforms:{flow:{value:0}}})
const lineMat=()=>glyphs(new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),{cell:[.05,.085],space:'rest',gap:.34,clear:true,land:true})
export function extras(b){
 const X={leaf:[],water:[],pool:[],line:[],meshes:{},
  finish(){
   const mk=(list,mat,o={})=>{if(!list.length)return null;const m=new THREE.Mesh(mergeGeometries(list),mat);m.receiveShadow=true;Object.assign(m,o);b.group.add(m);return m}
   X.meshes.leaf=mk(X.leaf,leafMaterial,{castShadow:true})
   X.meshes.water=mk(X.water,waterMat(),{renderOrder:2})
   X.meshes.pool=mk(X.pool,glowMat,{renderOrder:3}) // ASCII ground glow (props.js), not a solid disc
   X.meshes.line=mk(X.line,lineMat())
   return X}}
 return X
}

// ---------- ground ----------
// A sheet that follows the ground (or a deck) a few centimetres above it. tone(x,z) returns a THREE.Color or null for a hole.
export function drape(b,w,d,n,tone,lift=.03,list=b.parts){
 const nx=Math.max(2,Math.round(w/n)),nz=Math.max(2,Math.round(d/n)),P=[],C=[]
 const pt=(i,j)=>{const x=-w/2+w*i/nx,z=-d/2+d*j/nz;return [x,b.ground(x,z)+lift,z]}
 const grid=[];for(let j=0;j<=nz;j++){grid.push([]);for(let i=0;i<=nx;i++)grid[j].push(pt(i,j))}
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const cx=-w/2+w*(i+.5)/nx,cz=-d/2+d*(j+.5)/nz,c=tone(cx,cz);if(!c)continue
  for(const p of [grid[j][i],grid[j+1][i],grid[j][i+1],grid[j][i+1],grid[j+1][i],grid[j+1][i+1]]){P.push(...p);C.push(c.r,c.g,c.b)}}
 if(!P.length)return
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeVertexNormals();return put(b,g,list)
}

// ---------- stone ----------
// One block per step, from below the ground up to its top, a deck on each, and curbs on both sides that also stop you
// stepping off the side. Starts at the frame origin and climbs toward local -z. base: the frame height of the ground the
// stair starts from (0). Returns the top height.
export function flight(b,n,rise,tread,w,{color=STONE,curb=.26,from=0,base=0,nose=true}={}){
 const tops=[];for(let i=0;i<n;i++){const z=-(i+.5)*tread-from,top=base+(i+1)*rise,g=Math.min(b.low(0,z,w/2+.35,tread/2),top-.25)-.15;tops.push(top)
  b.box(0,g,z,w,top-g,tread+.01,i%3===1?'#74736d':i%3===2?'#817f78':color,undefined,b.parts)
  // the worn front lip of each step
  if(nose)b.box(0,top-.05,z+tread/2-.04,w-.08,.06,.1,'#8c8a83',undefined,b.parts)
  b.deck(0,z,w/2,tread/2+.02,top)
  if(curb)for(const s of [-1,1]){const cg=Math.min(b.low(s*(w/2+.17),z,.17,tread/2),top-.2)-.15;b.box(s*(w/2+.17),cg,z,.34,top+curb-cg,tread+.02,'#6c6b65',undefined,b.parts)}}
 if(curb){const L=n*tread;for(const s of [-1,1])b.wall(s*(w/2+.17),-from-L/2,.17,L/2)}
 return base+n*rise
}
export function kerb(b,x1,z1,x2,z2,h=.35,{color='#6c6b65',solid=true,top}={}){
 const L=Math.hypot(x2-x1,z2-z1),n=Math.max(1,Math.round(L/1.1)),a=Math.atan2(z2-z1,x2-x1)
 for(let i=0;i<n;i++){const t=(i+.5)/n,x=x1+(x2-x1)*t,z=z1+(z2-z1)*t,base=top===undefined?b.ground(x,z):top,g=Math.min(b.low(x,z,L/n/2,.2,-a),base)-.15,hh=base+h*(.92+.16*Math.sin(i*3.1+x1))-g
  b.box(x,g,z,L/n-.04,hh,.4,i%2?color:'#75746e',[0,-a,0],b.parts)}
 if(solid)b.wall((x1+x2)/2,(z1+z2)/2,L/2,.22,-a)
}
export function crag(r,k){const g=new THREE.DodecahedronGeometry(r,1),q=g.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i),z=q.getZ(i),j=1+.16*Math.sin(x*3.1+k)+.12*Math.sin(y*4.3+k*2)+.1*Math.sin(z*5.7+k*3);q.setXYZ(i,x*j,y*j*1.15,z*j)}g.computeVertexNormals();return g}
// [x,y,z,r,k,sy] : sy squashes it flat.
export function rocks(b,list,colors=['#565a5d','#4d5154','#5f6366'],solid=true){
 list.forEach(([x,y,z,r,k=0,sy=1],i)=>{const g=crag(r,k+i);g.scale(1,sy,1);b.add(g,colors[i%colors.length],x,y,z,[k*.3,k*.7,k*.11],.35)})
 if(solid)for(const [x,,z,r,,sy=1] of list)if(r*Math.max(sy,.5)>.35)b.round(x,z,r*.85)
}
export function stump(b,r=.7,h=.8,color='#5a4232'){
 b.settle(r,r,.5);b.add(new THREE.CylinderGeometry(r*.94,r*1.12,h+.3,12),color,0,(h-.3)/2,0,[0,0,0],.4)
 for(let i=0;i<6;i++){const q=i/6*2*PI+.4;b.add(new THREE.CylinderGeometry(.06,.2,1.2,6).rotateZ(PI/2*.78),color,Math.cos(q)*r*1.15,.05,Math.sin(q)*r*1.15,[0,-q,0],.4)}
 // the sawn face: rings, paler toward the heart
 for(let i=0;i<4;i++)b.add(new THREE.RingGeometry(r*.92*(i/4),r*.92*((i+1)/4)-.02,20).rotateX(-PI/2),['#8f7556','#7d654b','#9a8263','#86705a'][i],0,h+.005,0,[0,0,0],0)
 return b.round(0,0,r)
}

// ---------- trees ----------
// Leaves stand out from each branch tip, over a dark core (the nature.js way, with its own random stream).
function leaves(rnd,x,y,z,r,color,count,size){
 const P=[],N=[],C=[],F=[],c=new THREE.Color(color),n=new V(),a=new V(),bb=new V(),p=new V()
 for(let i=0;i<count;i++){
  const u=1-2*(i+.5)/count,t=i*2.39996+rnd();n.set(Math.sqrt(1-u*u)*Math.cos(t),u,Math.sqrt(1-u*u)*Math.sin(t))
  p.copy(n).multiplyScalar(r*(.78+.35*rnd()));p.y*=.55;p.add(new V(x,y,z))
  a.set(rnd()-.5,rnd()-.5,rnd()-.5).cross(n).normalize();bb.crossVectors(n,a).addScaledVector(n,.5+.6*rnd());bb.y-=.35;bb.normalize()
  const s=size*(.7+.6*rnd()),k=.5+.5*rnd()+.25*u
  for(const [i1,j1] of [[-.55,-.7],[.55,-.5],[0,1.1]]){P.push(p.x+(a.x*i1+bb.x*j1)*s,p.y+(a.y*i1+bb.y*j1)*s,p.z+(a.z*i1+bb.z*j1)*s);N.push(n.x,n.y*.6+.5,n.z);C.push(c.r*k,c.g*k,c.b*k)}
  const o=P.length-9,e1=new V(P[o+3]-P[o],P[o+4]-P[o+1],P[o+5]-P[o+2]),e2=new V(P[o+6]-P[o],P[o+7]-P[o+1],P[o+8]-P[o+2]),f=e1.cross(e2).normalize();for(let q=0;q<3;q++)F.push(f.x,f.y,f.z)
 }
 const g=new THREE.BufferGeometry();for(const [k,d] of [['position',P],['normal',N],['color',C],['face',F]])g.setAttribute(k,new THREE.Float32BufferAttribute(d,3));return uv(g)
}
const blob=(rnd,x,y,z,r,color,flat=.6)=>{const g=new THREE.IcosahedronGeometry(r,1),p=g.attributes.position,q=new V(),s=rnd()*9;for(let i=0;i<p.count;i++){q.fromBufferAttribute(p,i);q.multiplyScalar(1+.2*Math.sin(q.x*5/r+s)*Math.sin(q.z*4/r+s));p.setXYZ(i,q.x+x,q.y*flat+y,q.z+z)}g.computeVertexNormals();return leafPart(g,color,.7)}
// A limb from a to b in frame space, into the leaf mesh (bark reads with the crown) or the solid list.
const limbGeo=(a,c,r0,r1,seg=6)=>{const d=new V().subVectors(c,a),g=new THREE.CylinderGeometry(r1,r0,d.length(),seg,1,true);g.applyQuaternion(new Q().setFromUnitVectors(new V(0,1,0),d.clone().normalize())).translate((a.x+c.x)/2,(a.y+c.y)/2,(a.z+c.z)/2);return g}
const toLeaf=(b,X,g)=>{g.applyMatrix4(b.at);X.leaf.push(g)}
// A cedar is mostly trunk at eye height: the crown starts high, so the camera sees a hall of columns.
export function cedar(b,X,h=14,seed=1,{r0=.75,crown=.55,color='#2c4535',bark='#5e4535',lean=0}={}){
 const rnd=rng(seed),y0=Math.min(0,b.low(0,0,r0,r0))-.2
 // Fluted bark: the radius ripples round the trunk and the ridges twist a little as they climb.
 const g=new THREE.CylinderGeometry(r0*.32,r0,h-y0,14,10,false),p=g.attributes.position
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),t=(y+(h-y0)/2)/(h-y0),q=Math.atan2(z,x),k=1+.09*Math.sin(q*9+t*3+seed)+.04*Math.sin(q*23+seed*2)+(t<.12?(.12-t)*3.2:0);p.setXYZ(i,x*k+lean*t*t*h*.08,y,z*k)}
 g.computeVertexNormals();b.add(g,bark,0,(h+y0)/2,0,[0,rnd()*6,0],.35)
 // Root flare: buttresses that run out and down into the ground.
 const nr=6+Math.floor(rnd()*3);for(let i=0;i<nr;i++){const q=i/nr*2*PI+rnd()*.5,L=1.3+rnd()*1.1,o=new V(Math.cos(q)*r0*.55,.55+rnd()*.3,Math.sin(q)*r0*.55),e=new V(Math.cos(q)*(r0+L),b.ground(Math.cos(q)*(r0+L),Math.sin(q)*(r0+L))-.12,Math.sin(q)*(r0+L))
  b.add(limbGeo(o,e,r0*.42,.07,6).scale(1,1,1),bark,0,0,0,[0,0,0],.35)}
 // The crown: short limbs from crown*h up, each with a flat tuft, thinning to a spire.
 const start=h*crown,levels=Math.round((h-start)/1.05)
 for(let l=0;l<levels;l++){const t=l/levels,y=start+t*(h-start),R=(1-t)*2.5+.6,n=t>.8?1:2+(l%2)
  for(let i=0;i<n;i++){const q=rnd()*2*PI,len=R*(.7+.5*rnd()),tip=new V(Math.cos(q)*len,y+.2+rnd()*.5,Math.sin(q)*len),root=new V(0,y-.3,0)
   b.add(limbGeo(root,tip,.12*(1-t)+.05,.04,5),bark,0,0,0,[0,0,0],.3)
   const s=.75+.6*(1-t);toLeaf(b,X,blob(rnd,tip.x*.92,tip.y+.05,tip.z*.92,s*.62,new THREE.Color(color).multiplyScalar(.32),.5));toLeaf(b,X,leaves(rnd,tip.x,tip.y+.15,tip.z,s,color,46+Math.round(30*(1-t)),.22))}}
 toLeaf(b,X,leaves(rnd,0,h+.2,0,.6,color,24,.2))
 return b.round(0,0,r0+.15)
}
// The sacred one: two trunks from one root, leaning apart, the rope round both.
export function twinCedar(b,X,{h=16,seed=31,rope=true}={}){
 const o=b.origin.clone(),a=b.angle
 for(const s of [-1,1]){b.frame(o.x+s*.62*Math.cos(a),o.z-s*.62*Math.sin(a),a);cedar(b,X,h*(s<0?1:.94),seed+s*7,{r0:.85,crown:.5,lean:s*.6})}
 b.frame(o.x,o.z,a);b.add(new THREE.CylinderGeometry(1.15,1.55,1.6,16),'#5e4535',0,.3,0,[0,0,0],.35);b.round(0,0,1.6)
 if(rope)shimenawa(b,1.75,2.3,{sx:1.25,tassels:5})
 return b
}
// Thick twisted straw rope round something, with paper shide hanging from it. sx: stretch along local x (two trunks).
export function shimenawa(b,r,y,{sx=1,sz=1,tube=.13,tassels=5,color='#b9a26a',ring=true}={}){
 if(ring)for(const k of [0,1]){const g=new THREE.TorusGeometry(r,tube*(k?.7:1),7,40);g.rotateX(PI/2);g.scale(sx,1,sz);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),q=Math.atan2(z,x);p.setY(i,p.getY(i)+(k?.09*Math.sin(q*18):0)-.12*Math.max(0,Math.sin(q))*(sx>1?1:0))}g.computeVertexNormals();b.add(g,k?'#a68f5c':color,0,y+(k?.05:0),0,[0,0,0],.4)}
 for(let i=0;i<tassels;i++){const q=PI*.15+PI*.7*(i+.5)/tassels,x=Math.cos(q)*r*sx,z=Math.sin(q)*r*sz;shide(b,x,y-.08,z,-q+PI/2)}
 // straw tassels (the hanging bunches between the papers)
 for(let i=0;i<tassels-1;i++){const q=PI*.15+PI*.7*(i+1)/tassels,x=Math.cos(q)*r*sx,z=Math.sin(q)*r*sz;b.add(new THREE.ConeGeometry(.07,.42,5),'#a8915e',x,y-.3,z,[PI,0,0],.3)}
 return b
}
// Zigzag paper: four small panes stepping down, turned to face out.
export function shide(b,x,y,z,yaw=0,s=1){for(let i=0;i<4;i++)b.add(new THREE.PlaneGeometry(.13*s,.16*s),'#e9e5d8',x+Math.cos(yaw)*(i%2?.05:-.05)*s,y-.1*s-i*.14*s,z-Math.sin(yaw)*(i%2?.05:-.05)*s,[0,yaw,(i%2?.25:-.25)],0);return b}

// ---------- shrine pieces ----------
// Lion-dog on a two-stone plinth, facing local +z. flip: mouth closed (the 'un' of the pair). Unfinished: a rough-cut block
// in the same outline, chisel marks, no face.
export function komainu(b,finished=true,flip=false){
 b.settle(.5,.4,.6);const S=finished?'#77756e':'#a49e90'
 b.box(0,0,0,1.05,.4,.9,'#6c6b65').box(0,.4,0,.85,.55,.72,'#74736d').box(0,.95,0,.95,.08,.8,'#6c6b65')
 const y=1.03
 if(!finished){
  b.box(0,y,-.08,.62,.62,.62,S,[.02,.04,0]).box(0,y+.55,.12,.48,.5,.42,S,[-.06,.1,.03]).box(0,y,.24,.56,.3,.28,S)
  for(let i=0;i<7;i++)b.box(-.31+.1*i,y+.12+.06*(i%3),.25+.02*(i%2),.02,.22,.02,'#8f897c',[.2,0,.3*(i%2-.5)])
  // the mason's tools, left where he stopped
  b.box(.42,.96,.28,.06,.05,.36,'#4a4744',[0,.4,0]).box(.32,.96,.44,.16,.07,.08,'#5a4a3a',[0,.4,0]);return b.round(0,0,.55)}
 // haunches, chest and forelegs
 b.add(new THREE.SphereGeometry(.34,10,8).scale(1,.85,1.15),S,0,y+.3,-.16,[0,0,0],.5)
 b.add(new THREE.SphereGeometry(.28,10,8).scale(1,1.15,.95),S,0,y+.55,.12,[-.2,0,0],.5)
 for(const s of [-1,1]){b.box(s*.15,y,.24,.13,.52,.15,S,[.06,0,0]);b.box(s*.15,y,.33,.15,.07,.17,S)}
 // the head with its mane of curls, jaw open or shut
 b.add(new THREE.SphereGeometry(.24,10,8),S,0,y+.95,.2,[0,0,0],.5)
 for(let i=0;i<9;i++){const q=i/9*2*PI;b.add(new THREE.SphereGeometry(.075,6,5),'#6e6c66',Math.cos(q)*.24,y+.95+Math.sin(q)*.24,.06,[0,0,0],.6)}
 b.box(0,y+.8,.36,.24,flip?.1:.05,.16,'#6e6c66').box(0,y+(flip?.78:.72),.36,.22,.06,.15,S)
 for(const s of [-1,1])b.box(s*.09,y+1.02,.42,.06,.04,.03,'#2e2c2a')
 // the curled tail flame
 b.add(new THREE.TorusGeometry(.13,.05,5,10,PI*1.4),'#6e6c66',0,y+.55,-.48,[0,PI/2,0],.5)
 return b.round(0,0,.55)
}
// Kasuga lantern: hex base, pole, hex table, the firebox with its windows, a curled roof and the jewel on top.
export function toro(b,lit=true,{h=1,color='#76756f',light='#ffcf8a',moss=true}={}){
 b.settle(.36,.36,.7);const S=color,k=h
 b.add(new THREE.CylinderGeometry(.42*k,.48*k,.16*k,6),S,0,.08*k,0,[0,0,0],.5).add(new THREE.CylinderGeometry(.32*k,.42*k,.12*k,6),S,0,.22*k,0,[0,0,0],.5)
 b.add(new THREE.CylinderGeometry(.11*k,.14*k,.82*k,10),S,0,.69*k,0,[0,0,0],.4)
 for(const y of [.4,.98])b.add(new THREE.CylinderGeometry(.15*k,.15*k,.05*k,10),'#6a6964',0,y*k,0)
 b.add(new THREE.CylinderGeometry(.34*k,.18*k,.18*k,6),S,0,1.18*k,0,[0,0,0],.5)
 // firebox: six corner posts round the light, a floor and a lintel
 b.add(new THREE.CylinderGeometry(.27*k,.27*k,.05*k,6),S,0,1.3*k,0)
 for(let i=0;i<6;i++){const q=i/6*2*PI;b.box(Math.cos(q)*.24*k,1.31*k,Math.sin(q)*.24*k,.07*k,.36*k,.07*k,S,[0,-q,0])}
 b.add(new THREE.CylinderGeometry(.28*k,.28*k,.06*k,6),S,0,1.7*k,0)
 if(lit)b.lamp(0,1.5*k,0,light);else b.add(new THREE.CylinderGeometry(.18*k,.18*k,.3*k,6),'#2c2b29',0,1.5*k,0)
 // roof with the six curled corners, then the jewel
 b.add(new THREE.ConeGeometry(.52*k,.3*k,6),S,0,1.88*k,0,[0,0,0],.6)
 for(let i=0;i<6;i++){const q=i/6*2*PI;b.box(Math.cos(q)*.5*k,1.72*k,Math.sin(q)*.5*k,.09*k,.12*k,.09*k,S,[0,-q,.4])}
 b.add(new THREE.CylinderGeometry(.08*k,.12*k,.08*k,8),S,0,2.06*k,0).add(new THREE.SphereGeometry(.1*k,8,6).scale(1,1.3,1),S,0,2.18*k,0)
 if(moss)b.add(new THREE.ConeGeometry(.44*k,.1*k,6),'#4f5b48',0,1.99*k,0,[0,.3,0],.6)
 return b.round(0,0,.42*k)
}
// A small honden on its own stone base (made here, top at `base`): raised floor on posts, veranda with railing, front
// steps, plank walls, lattice doors, a nagare roof whose front slope runs out over the steps, chigi and katsuogi.
// Faces local +z. paint false: bare unpainted wood, the copy. The roof of the copy sits a little wrong.
export function shrine(b,w=3.2,d=3.4,{paint:painted=true,base=.6,mirror=null,offering=true,bell=true,off=0}={}){
 const P=painted?'#963427':'#7d6c55',WALL=painted?'#c9c1ab':'#8a7a62',DK=painted?'#2f2622':'#5a4c3c',ROOF=painted?'#3e4648':'#5d5a52',S='#77766f'
 // stone base with a front apron for the steps and the offering box, then stone steps down to the ground
 const g=b.low(0,.7,w/2+.5,d/2+1.2)-.2,front=d/2+1.9
 b.box(0,g,.7,w+1,base-g,d+2.4,S).box(0,base-.06,.7,w+1.12,.08,d+2.52,'#86847d');b.wall(0,.7,w/2+.5,d/2+1.2)
 const n=Math.ceil(base/.19);for(let i=0;i<n;i++){const top=base*(n-i)/(n+1),z=front+.2+i*.4,gg=Math.min(b.ground(0,z),top)-.15;b.box(0,gg,z,1.6,top-gg,.42,i%2?S:'#6f6e68');b.box(0,top-.04,z+.17,1.52,.05,.08,'#8c8a83')}
 const F=base+.55 // floor level
 for(const x of [-w/2,0,w/2])for(const z of [-d/2,d/2])b.post(x,z,F-base,.1,DK,base)
 b.box(0,F-.1,0,w+.9,.1,d+.9,'#5c4836')
 // veranda railing on three sides, open at the front steps
 for(const s of [-1,1]){b.box(s*(w/2+.42),F,0,.05,.42,d+.8,P);b.box(s*(w/2+.42),F+.38,0,.07,.05,d+.86,P)}
 for(const s of [-1,1]){b.box(s*(w/4+.6),F,d/2+.42,w/2-.4,.05,.05,P);b.box(s*(w/4+.62),F+.38,d/2+.42,w/2-.36,.05,.07,P)}
 for(let i=0;i<5;i++)for(const s of [-1,1])b.box(s*(w/2+.42),F,-d/2-.2+i*(d+.4)/4,.06,.42,.06,P)
 // walls, corner and middle posts
 const H=1.75
 b.box(0,F,-d/2+.05,w,H,.1,WALL);for(const s of [-1,1])b.box(s*(w/2-.05),F,0,.1,H,d,WALL)
 for(const x of [-w/2,-w/6,w/6,w/2])for(const z of [-d/2,d/2])b.post(x,z,H+.1,.09,P,F)
 b.box(0,F+H-.12,d/2,w+.2,.14,.14,P).box(0,F+.06,d/2,w,.1,.12,P)
 // front: two side panels and the double lattice doors in the middle
 for(const s of [-1,1])b.box(s*(w/3+.04),F,d/2-.02,w/3-.1,H-.15,.08,WALL)
 b.box(0,F+.15,d/2-.06,w/3+.1,H-.32,.06,'#1f1a17')
 for(let i=0;i<=5;i++)b.box(-w/6+i*w/15,F+.15,d/2,.035,H-.32,.05,P)
 for(let j=0;j<=6;j++)b.box(0,F+.15+j*(H-.36)/6,d/2,w/3+.08,.035,.05,P)
 // the wooden steps from the veranda down to the stone base, under the long front eave
 for(let i=0;i<3;i++)b.box(0,base+i*.18,d/2+.62+.28*(2-i),1.3,.06,.3,'#5c4836')
 for(const s of [-1,1])b.box(s*.68,base,d/2+.85,.08,.6,.9,P,[.55,0,0])
 // nagare roof: the front slope longer than the back, then chigi crossed at both gable ends and logs on the ridge
 const r=[];b.roof(w+1.6,d+2.6,1.25,F+H+.08,ROOF,r,.15)
 {const o=b.to(0,0),sh=b.to(0,.35).sub(o),T=new M().makeTranslation(-o.x,0,-o.z).premultiply(new M().makeRotationY(off)).premultiply(new M().makeTranslation(o.x+sh.x,0,o.z+sh.z));for(const q of r){q.applyMatrix4(T);b.parts.push(q)}}
 b.box(0,F+H+.02,.35,w+1.5,.06,d+2.4,'#2a2624',[0,off,0])
 const top=F+H+1.33
 for(const s of [-1,1]){b.box(s*(w/2+.65),top-.3,0,.07,1,.16,P,[0,0,s*.5]);b.box(s*(w/2+.65),top-.3,0,.07,1,.16,P,[0,0,-s*.5])}
 const nk=painted?5:4;for(let i=0;i<nk;i++)b.add(new THREE.CylinderGeometry(.1,.1,.62,8).rotateX(PI/2),painted?'#c9a24a':'#6d6152',-w*.38+i*w*.76/(nk-1)+(painted?0:.12),top+.08,0,[0,off,0],.3)
 // gold fittings on the painted one
 if(painted)for(const x of [-w/2,w/2])b.box(x,F+H-.2,d/2+.08,.16,.2,.04,'#c9a24a')
 // the bell rope and offering box below the eave
 if(bell){b.add(new THREE.SphereGeometry(.13,8,6),painted?'#b08a3e':'#6a5e4c',0,F+H-.2,d/2+.95);for(const s of [-.04,.04])b.box(s,base+.35,d/2+.95,.04,F+H-.55-base,.04,painted?'#d8d0b8':'#a09078',[0,0,s*.6]);b.box(0,base+.25,d/2+.95,.1,.12,.1,painted?'#963427':'#7d6c55')}
 if(offering){b.box(0,base,d/2+1.62,1.1,.5,.55,'#4a3a2c').box(0,base+.5,d/2+1.62,1.14,.05,.6,'#3a2e24');for(let i=0;i<6;i++)b.box(-.45+i*.18,base+.55,d/2+1.62,.04,.02,.5,'#2a221c')}
 // the shimenawa across the front of the original
 if(painted){const L=w+.4;b.add(new THREE.CylinderGeometry(.08,.08,L,7).rotateZ(PI/2),'#b9a26a',0,F+H-.32,d/2+.35,[0,0,0],.4);for(let i=0;i<4;i++)shide(b,-L/2+.6+i*(L-1.2)/3,F+H-.4,d/2+.38,0,1.2)}
 if(mirror){const {lit,color}=mirror;b.box(0,F,d/2+.18,.36,.5,.22,'#3a2e24');b.add(new THREE.CylinderGeometry(.27,.27,.04,20).rotateX(PI/2),'#7a6a46',0,F+.78,d/2+.2,[0,0,0],.3)
  if(lit)b.add(new THREE.CircleGeometry(.23,20),color,0,F+.78,d/2+.225,[0,0,0],0,b.lit);else b.add(new THREE.CircleGeometry(.23,20),painted?'#4b4a40':'#3a3730',0,F+.78,d/2+.225,[0,0,0],0)
  if(!painted)for(let i=0;i<3;i++)b.box(-.05+i*.06,F+.62+.1*i,d/2+.235,.012,.2,.01,'#1a1916',[0,0,.6*(i-1)])}
 return F
}
// Ryobu torii in the sea: two pillars, each braced fore and aft by a shorter post with its own little roof, tied by beams;
// a heavy lintel with upturned ends over a black under-beam, a tie beam through both pillars, the tablet in the middle.
// Faces local +z. foot: the frame height down to which the legs go (the sea bed).
export function seaTorii(b,w=7,h=6.5,{color='#9b4a3a',foot=-3,water=-1,barnacles=true}={}){
 const C=color,BK='#38302c',L=h-foot
 for(const s of [-1,1]){const x=s*w/2
  b.add(new THREE.CylinderGeometry(.34,.4,L,12),C,x,foot+L/2,0,[0,0,s*-.02],.35)
  b.add(new THREE.CylinderGeometry(.48,.52,.5,12),BK,x,water-.15,0)
  for(const z of [-1.2,1.2]){const ph=h*.52-foot;b.add(new THREE.CylinderGeometry(.18,.21,ph,9),C,x,foot+ph/2,z,[0,0,0],.35)
   b.box(x,h*.52,z,.62,.08,.62,BK).add(new THREE.ConeGeometry(.42,.28,4),'#3e4648',x,h*.52+.2,z,[0,PI/4,0],.5)
   for(const y of [h*.22,h*.42])b.box(x,y,z/2,.12,.16,1.2,C)}
  // the base where the sea works at it: a ring of barnacles and weed
  if(barnacles)for(let i=0;i<14;i++){const q=i/14*2*PI;b.add(new THREE.DodecahedronGeometry(.08+.05*(i%3)),i%3?'#9a9b93':'#5a6a5a',x+Math.cos(q)*.42,water+.05-.25*(i%4)/3,Math.sin(q)*.42,[i,i*2,0],.6)}}
 // nuki tie beam through both pillars and out past them
 b.box(0,h-1.55,0,w+1.4,.34,.24,C)
 for(const s of [-1,1])b.box(s*(w/2+.68),h-1.55,0,.08,.34,.26,BK)
 // gakuzuka strut and the tablet
 b.box(0,h-1.21,0,.3,.72,.26,C).box(0,h-1.15,.15,.9,1.05,.08,'#2a2422').box(0,h-1.1,.2,.7,.85,.03,'#5a4a32')
 // shimaki under-beam and the kasagi lintel, its ends sweeping up
 b.box(0,h-.46,0,w+2,.26,.42,C)
 const seg=12,span=w+3.2;for(let i=0;i<seg;i++){const u=-1+2*(i+.5)/seg,x=u*span/2,lift=.42*Math.abs(u)**3,tilt=Math.sign(u)*.42*3*u*u/(span/2)
  b.box(x,h-.2+lift,0,span/seg+.03,.3,.56,BK,[0,0,Math.atan(tilt)]);b.box(x,h+.1+lift,0,span/seg+.03,.08,.62,'#2b2523',[0,0,Math.atan(tilt)])}
 return b
}

// ---------- light and water ----------
// k: brightness. The colour fades to nothing at the rim (additive: dark is clear).
export function lightPool(X,b,r=2.4,color='#ffcf8a',k=.55,lift=.04,flat=false){
 const g=new THREE.CircleGeometry(r,28,0,2*PI).rotateX(-PI/2),p=g.attributes.position,C=[],c=new THREE.Color(color)
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),d=Math.hypot(x,z)/r,f=k*Math.max(0,1-d)**1.6;C.push(c.r*f,c.g*f,c.b*f);p.setY(i,flat?lift:b.ground(x,z)+lift)}
 g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));const q=g.toNonIndexed();q.applyMatrix4(b.at);uv(q);X.pool.push(q);return b
}
// A still tide pool: a dark bed in the solid mesh, the water letters on top, wet stones round the rim.
export function stillWater(X,b,r=1,seed=1,{color='#4e6f7a',rim=true}={}){
 const rnd=rng(seed);let y=b.low(0,0,r,r);for(let i=0;i<16;i++){const q=i/16*2*PI;y=Math.min(y,b.ground(Math.cos(q)*r,Math.sin(q)*r),b.ground(Math.cos(q)*r*.5,Math.sin(q)*r*.5))}y+=.02
 b.add(new THREE.CircleGeometry(r*1.05,20).rotateX(-PI/2),'#10181b',0,y,0,[0,0,0],0)
 const g=new THREE.CircleGeometry(r,20).rotateX(-PI/2),c=new THREE.Color(color),C=[];for(let i=0;i<g.attributes.position.count;i++){const d=Math.hypot(g.attributes.position.getX(i),g.attributes.position.getZ(i))/r,f=.5+.5*(1-d);C.push(c.r*f,c.g*f,c.b*f)}
 g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));at(g,0,y+.02,0);const q=g.toNonIndexed();q.applyMatrix4(b.at);uv(q);X.water.push(q)
 if(rim){const n=7+Math.floor(r*5);for(let i=0;i<n;i++){const a=i/n*2*PI+rnd()*.4,rr=r*(1.02+.1*rnd()),s=.12+.16*rnd();b.add(crag(s,seed+i),i%3?'#4a5053':'#5b5f5f',Math.cos(a)*rr,b.ground(Math.cos(a)*rr,Math.sin(a)*rr)+s*.3,Math.sin(a)*rr,[i,i*.7,0],.4)}}
 return b
}
// The lintel of a torii: a black kasagi with upturned ends over the shimaki. Built from short tilted pieces along a curve.
function kasagi(b,span,y,{color,dark='#2b2523',depth=.5,rise=.38,seg=12}){
 for(let i=0;i<seg;i++){const u=-1+2*(i+.5)/seg,x=u*span/2,lift=rise*Math.abs(u)**3,tilt=Math.atan(Math.sign(u)*rise*3*u*u/(span/2))
  b.box(x,y+lift,0,span/seg+.03,.28,depth,color,[0,0,tilt]);b.box(x,y+.28+lift,0,span/seg+.04,.09,depth+.08,dark,[0,0,tilt])}
}
// Myojin torii on land: stone footings, black collars, pillars leaning in a touch, the tie beam with its wedges,
// the strut and tablet, the shimaki and the curved kasagi. Faces local +z. off: the copy's small wrongness (radians of lean).
export function myojin(b,w=4.6,h=4.2,{color='#9a3328',dark='#2b2523',tablet=true,off=0,solid=true}={}){
 for(const s of [-1,1]){const x=s*w/2,g=Math.min(0,b.ground(x,0))-.15
  b.add(new THREE.CylinderGeometry(.36,.4,.28-g,10),'#77766f',x,(.28+g)/2,0,[0,0,0],.4)
  b.add(new THREE.CylinderGeometry(.25,.28,h-.1,12),color,x,.18+(h-.1)/2,0,[0,0,s*-.025+off*(s>0?1:.3)],.35)
  b.add(new THREE.CylinderGeometry(.3,.3,.42,12),dark,x,.46,0)
  if(solid)b.round(x,0,.38)}
 b.box(0,h-1.05,0,w+.9,.26,.2,color);for(const s of [-1,1])b.box(s*(w/2+.02),h-1.06,.14,.12,.28,.08,'#4a3a2c')
 if(tablet){b.box(0,h-.8,0,.22,.5,.18,color);b.box(0,h-.86,.1,.66,.82,.07,dark);b.box(0,h-.8,.14,.5,.66,.02,off?'#6a5c48':'#c9a24a')}
 b.box(0,h-.32,0,w+1.2,.22,.32,color)
 kasagi(b,w+2.1,h-.1,{color,dark,depth:.42,rise:.3,seg:12})
 return b
}
// A low fern or undergrowth clump on the ground, into the leaf mesh.
export function fern(b,X,s=1,seed=1,color='#3f5a3c'){const rnd=rng(seed),y=b.ground(0,0);const g=leaves(rnd,0,y+.25*s,0,.55*s,color,40,.2*s),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,y+(p.getY(i)-y)*.6);g.applyMatrix4(b.at);X.leaf.push(g);return b}
// A flat cloud-pad of pine needles (wind-trained pines): a dark flattened core and needles fanned over its top.
export function needlePad(b,X,x,y,z,r,seed=1,color='#34483a'){const rnd=rng(seed);toLeaf(b,X,blob(rnd,x,y,z,r*.8,new THREE.Color(color).multiplyScalar(.35),.3));const g=leaves(rnd,x,y+.12,z,r,color,Math.round(60*r),.2),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,y+.1+(p.getY(i)-y-.12)*.35);toLeaf(b,X,g);return b}
