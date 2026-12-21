// ENVY: Ren, the Second Shadow. "The Twin Shrine" (plan/arenas.md §3, plan/arena-envy.png).
// A hollow ringed by great cedars. A stone stair climbs the west slope to two shrines side by side: the original and
// Ren's copy. Everything comes in near-pairs, and the second of each is a little wrong: the torii (bare wood, askew),
// the lion-dogs (one never finished), the lanterns, the fence, the mirrors, the cedar that grew as two trunks.
// Coordinates are metres from the ring centre (RC); heights are above the ground at RC. face W: the backdrop is west.
import * as THREE from 'three'
import {fern,extras,drape,flight,kerb,cedar,twinCedar,shimenawa,shide,komainu,toro,shrine,myojin,stump,lightPool,rocks,rng,put} from './cparts.js'
import {glyphs} from '../ascii.js'
const PI=Math.PI,V=THREE.Vector3
// The stair runs from FOOT to TOP (32 steps of .197 m), the terrace from TOP back to BACK at height H, |z| < SIDE.
const H=6.4,FOOT=-12,TOP=-24.8,BACK=-29.9,SIDE=6,STEPS=32,RISE=.197,TREAD=.4,GREEN='#74f5b4'
const RED='#9a3328',BARE='#7a6a52'
export const patch={idle:[-8.8,-7.6,PI/2]}
export function build(c,k){
 const b=c.b,X=extras(b),st=k.state,lit=st!=='closed',fx=c.land.effects,P=c.land.player,rnd=rng(17)
 // ---- the floor: moss and cedar needles, no roots inside the ring ----
 k.at(0,0,0,0)
 const moss=[new THREE.Color('#2e3a2c'),new THREE.Color('#3a3b2b'),new THREE.Color('#463d2e'),new THREE.Color('#283126')]
 drape(b,24,24,.75,(x,z)=>{const d=Math.hypot(x,z);if(d>12.2)return null;const n=Math.sin(x*.9+z*.4)+Math.sin(z*1.3-x*.5)*.7+Math.sin((x+z)*2.1)*.4;return moss[(n>.9?2:n>.1?1:n<-.8?3:0)].clone().multiplyScalar(d>10.8?.8:1)})
 // fallen needles and twigs: short dark strokes lying flat, thick under the trees and thin in the middle
 for(let i=0;i<150;i++){const a=rnd()*2*PI,r=4+rnd()*8.6,x=Math.cos(a)*r,z=Math.sin(a)*r;b.box(x,b.ground(x,z)+.012,z,.03,.012,.35+rnd()*.5,rnd()<.5?'#5a4a36':'#4a3f30',[0,rnd()*PI,0],b.parts)}
 // ---- the torii pair, at the foot of the stair (built before the stair so they stand on the ground) ----
 k.at(-13.4,0,PI/2);myojin(b,5.6,4.2,{color:RED})
 if(lit){b.add(new THREE.CylinderGeometry(.06,.06,5.2,7).rotateZ(PI/2),'#b9a26a',0,3.05,.12,[0,0,0],.4);for(let i=0;i<4;i++)shide(b,-1.8+i*1.2,2.98,.15)}
 // the copy: bare wood, 4 degrees askew, its tablet blank
 k.at(-15.6,0,PI/2+.07);myojin(b,5.6,4.2,{color:BARE,dark:'#4e4234',off:.02})
 // ---- the stone stair up the slope ----
 k.at(FOOT,0,PI/2,0);{const base=Math.min(.1,b.low(0,-.2,2.4,.2));flight(b,STEPS,(H-base)/STEPS,TREAD,4,{base})}
 // a flagstone apron at its foot, flat
 k.at(FOOT+.9,0,PI/2,0);for(let i=0;i<6;i++)b.box(-1.6+(i%3)*1.6,b.ground(-1.6+(i%3)*1.6,(i<3?-.4:.45))-.02,i<3?-.4:.45,1.5,.06,.8,i%2?'#77766f':'#6c6b65',[0,.04*(i-2),0],b.parts)
 // ---- the terrace: hewn stone walls, paving, a fence on its sides, a kerb along the front ----
 k.at(0,0,0,0)
 const course=(x1,z1,x2,z2,lo,hi,face)=>{const L=Math.hypot(x2-x1,z2-z1),a=Math.atan2(z2-z1,x2-x1);let s=0,row=0
  for(let s0=0;s0<L-.05;){const len=Math.min(L-s0,.7+rng(s0*7+x1)()*.5),t=(s0+len/2)/L,x=x1+(x2-x1)*t,z=z1+(z2-z1)*t,g=Math.min(lo(x,z),hi)-.15
   for(let y=g,j=0;y<hi-.02;j++){const hh=Math.min(.46+.08*Math.sin(j*2.1+s0),hi-y),o=.03*Math.sin(j*5.3+s0*3.1);b.box(x+face[0]*o,y,z+face[1]*o,len-.04,hh-.03,.62,['#6f6d67','#7c7a73','#66645f','#83817a'][(j+Math.floor(s0*3))%4],[0,-a,0],b.parts);y+=hh}
   s0+=len;s++}
  return row}
 const gr=(x,z)=>b.ground(x,z)
 course(TOP-.31,-SIDE,TOP-.31,SIDE,gr,H,[1,0])
 for(const s of [-1,1])course(TOP,s*(SIDE+.31),BACK,s*(SIDE+.31),gr,H,[0,s])
 // the back wall holds the hill: from the paving up to the slope behind it
 for(let z=-SIDE;z<SIDE-.01;z+=1.2){const hill=Math.max(...[-.2,.5,1.2].map(d=>b.ground(BACK-.6,z+d)))+.3;if(hill>H+.05)course(BACK-.31,z,BACK-.31,Math.min(z+1.2,SIDE),()=>H-.4,hill,[-1,0])}
 b.deck((TOP+BACK)/2,0,(TOP-BACK)/2,SIDE,H)
 for(let i=0;i<6;i++)for(let j=0;j<13;j++){const x=TOP-.45-i*.93,z=-SIDE+.46+j*.93;b.box(x,H-.14,z,.9,.14,.9,['#75736c','#6c6a64','#7f7d76','#706e68'][(i*3+j*5+(i*j)%3)%4],[0,.03*Math.sin(i*3+j),0],b.parts)}
 kerb(b,TOP-.2,-SIDE,TOP-.2,-2.45,.32,{top:H});kerb(b,TOP-.2,2.45,TOP-.2,SIDE,.32,{top:H})
 // tamagaki: the north fence painted, the south one bare (the copy's half)
 for(const s of [-1,1]){const C=s<0?RED:BARE,z=s*(SIDE-.15)
  for(let i=0;i<=11;i++){const x=TOP-.2-i*(TOP-BACK-.2)/11;b.box(x,H,z,.09,.95,.09,C,undefined,b.parts);b.box(x,H+.95,z,.13,.05,.13,'#2b2523',undefined,b.parts)}
  for(const y of [.3,.82])b.box((TOP+BACK)/2-.1,H+y,z,TOP-BACK-.2,.07,.05,C,undefined,b.parts)
  b.wall((TOP+BACK)/2,z,(TOP-BACK)/2,.15)}
 // ---- the two shrines ----
 for(const s of [-1,1]){const orig=s<0;k.at(-29.6,s*3.9,PI/2,H)
  shrine(b,3,2.6,{paint:orig,base:.38,off:orig?0:.035,mirror:{lit:lit&&(orig||st==='present'),color:GREEN},bell:true})}
 // between them, the god-rock with its rope (and the hill bulging up behind it)
 k.at(-30.15,-.4,0,H);rocks(b,[[0,.35,0,.95,3,.85],[.5,.15,.75,.55,7,.7],[.25,.1,-1.25,.62,11,.75]],['#5b5e5c','#52554f','#61635e']);shimenawa(b,.98,.95,{tassels:4,sx:1.05,sz:.95})
 // the back corners, where the hill comes down to the fence
 for(const s of [-1,1]){k.at(-29.55,s*5.95,s,H);rocks(b,[[0,.2,0,.55,s+4,.8],[-.3,.1,-.35*s,.4,s+9,.7],[.8,.12,.05*s,.42,s+13,.75]],['#4d564a','#565c52','#46503f'],false)}
 // ---- lanterns: a pair at the stair foot, a pair on the terrace. The south one of each is a hand shorter. ----
 const lamps=[[-11.2,-5.2,1,true],[-11.2,5.2,.93,st!=='fallen'],[-25.6,-5.2,.95,true,H],[-25.6,5.2,.88,st!=='fallen',H]]
 for(const [x,z,s,on,h] of lamps){const L=lit&&on;k.at(x,z,PI/2+(s<1?.12:0),h);toro(b,L,{h:s,light:'#ffcf8a'});if(L)lightPool(X,b,h?1.25:2.6,'#ffcf8a',.5)}
 for(const s of [-1,1])if(lit&&(s<0||st==='present')){k.at(-29.6+1.3,s*3.9,0,H+.38+.55);lightPool(X,b,1.4,GREEN,.35)}
 // ---- the lion-dogs. The north one finished; the south one a rough block with the mason's tools beside it ----
 k.at(-11.5,-3.2,PI/2);komainu(b,true,false)
 k.at(-11.5,3.2,PI/2);komainu(b,false)
 // ---- the cedar ring. A gap in the east for the road; the twin cedar in the north-west. ----
 const ring=[35,70,105,140,272,305,335]
 ring.forEach((deg,i)=>{const a=deg*PI/180;k.at(Math.cos(a)*13.5,Math.sin(a)*13.5,i*1.3);cedar(b,X,13+(i%3)*1.2,40+i*7,{r0:.72+.08*(i%2)})})
 k.at(-10.3,-8.7,.9);twinCedar(b,X,{h:16})
 // the two cedars of the entrance on the road, the rope with its papers strung between them over the way in
 for(const z of [-4.8,6.2]){k.at(17.5,z,z);cedar(b,X,11,90+z,{r0:.6,crown:.5})}
 k.at(17.5,0,0);{const y0=4.3,n=14,pts=[];for(let i=0;i<=n;i++){const t=i/n,z=-4.8+11*t;pts.push(new V(0,y0-1.15*Math.sin(t*PI)+b.ground(0,z)*0,z))}
  for(let i=0;i<n;i++){const a=pts[i],e=pts[i+1],d=e.clone().sub(a);const g=new THREE.CylinderGeometry(.09,.09,d.length()+.02,7);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),d.normalize()));b.add(g,'#b9a26a',(a.x+e.x)/2,(a.y+e.y)/2,(a.z+e.z)/2,[0,0,0],.4)}
  for(let i=2;i<n-1;i+=2)shide(b,0,pts[i].y-.06,pts[i].z,PI/2,1.3)}
 // ---- the rim between the cedars: mossy rocks and fern, all outside the clear margin ----
 for(const [deg,r,n] of [[22,11.8,2],[52,12.2,3],[88,11.6,2],[122,12,3],[240,11.9,3],[258,12.6,1],[292,11.7,2],[318,12.4,3]]){const a=deg*PI/180;k.at(Math.cos(a)*r,Math.sin(a)*r,deg)
  rocks(b,Array.from({length:n},(_,i)=>[(i-1)*.7,.12,(i%2)*.5-.2,.32+.2*((deg+i)%3)/2,deg+i,.6]),['#4d564a','#565c52','#46503f'])
  for(let i=0;i<3;i++){k.at(Math.cos(a+.06*(i-1))*(r+.9+.5*i),Math.sin(a+.06*(i-1))*(r+.9+.5*i));fern(b,X,.8+.3*(i%2),deg*3+i)}}
 // ---- his stump, moved out of the ring ----
 k.at(-4.2,-12.2,.3);stump(b,.72,.72)
 if(st==='closed'){
  // the sign of him: a straw hat on the stump, the same as yours, and a folded cloth beside it
  b.add(new THREE.ConeGeometry(.42,.17,18,1,true),'#a8935e',.05,.83,.02,[0,0,.04],.4).add(new THREE.CylinderGeometry(.12,.14,.05,10),'#8a7a52',.05,.78,.02)
  b.box(-.3,.72,.28,.32,.05,.22,'#4d4a52',[0,.3,0]);k.sign(-4.2,-12.2,'Look at the hat')
 }else{
  // two cups on the stump, poured the same; after the fight, one lies on its side
  for(const s of [-1,1])b.add(new THREE.CylinderGeometry(.05,.04,.07,10),'#d8d0b8',s*.16,.755,-.05,st==='fallen'&&s>0?[0,0,PI/2]:[0,0,0],.3)
  b.add(new THREE.CylinderGeometry(.06,.07,.18,10),'#5d4a3d',0,.8,.18)}
 // ---- motes between the cedars (lit), and the second set of footprints (closed) ----
 let t0=0;const RC=new V(k.X,k.y,k.Z)
 if(lit)c.tick(dt=>{const d=Math.hypot(P.pos.x-k.X,P.pos.z-k.Z);if(d>40)return;t0-=dt;if(t0>0)return;t0=1/3
  const a=Math.random()*2*PI,r=4+Math.random()*10;fx.burst(new V(k.X+Math.cos(a)*r,k.y+.8+Math.random()*3,k.Z+Math.sin(a)*r),{count:1,color:GREEN,speed:.25,up:.12,fall:-.04,life:3.2,size:.07,spread:.3})})
 else follower(c,k,b)
 X.finish()
}
// Ren walks in step: a second pair of feet lays its prints a few paces behind yours, and nobody is there.
// One small mesh of 20 prints, rewritten only when a print is laid.
function follower(c,k,b){
 const N=20,pos=new Float32Array(N*18),col=new Float32Array(N*18),g=new THREE.BufferGeometry()
 g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(N*12),2))
 const mat=glyphs(new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}),{cell:[.035,.06],space:'rest',gap:.3,clear:true})
 const m=new THREE.Mesh(g,mat);m.frustumCulled=false;m.renderOrder=3;b.group.add(m)
 const P=c.land.player,trail=[],last=new V(1e9,0,0),fade=new Float32Array(N);let at=0,side=1
 const lay=(x,z,yaw,y)=>{const i=at++%N,o=i*18,cs=Math.cos(yaw),sn=Math.sin(yaw),q=[[-.06,-.13],[.06,-.13],[.06,.13],[-.06,-.13],[.06,.13],[-.06,.13]]
  q.forEach(([u,v],j)=>{pos[o+j*3]=x+u*cs+v*sn;pos[o+j*3+1]=y+.035;pos[o+j*3+2]=z-u*sn+v*cs});fade[i]=1;g.attributes.position.needsUpdate=true}
 c.tick(dt=>{
  const d=Math.hypot(P.pos.x-k.X,P.pos.z-k.Z);if(d>34)return
  if(P.pos.distanceTo(last)>.72){last.copy(P.pos);trail.push([P.pos.x,P.pos.z,P.yaw,P.pos.y]);if(trail.length>7){const [x,z,yaw,y]=trail.shift();side=-side;lay(x+Math.cos(yaw)*.13*side,z-Math.sin(yaw)*.13*side,yaw,y)}}
  let any=false;for(let i=0;i<N;i++){if(fade[i]<=0)continue;fade[i]=Math.max(0,fade[i]-dt/9);const f=fade[i]*.55;for(let j=0;j<6;j++){col[i*18+j*3]=f*.62;col[i*18+j*3+1]=f*.72;col[i*18+j*3+2]=f*.68}any=true}
  if(any)g.attributes.color.needsUpdate=true})
}
