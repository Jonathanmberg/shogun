// Builds a laid-out village (villages.js) into a place's Builder: retaining walls of rough stone, stone stairs, plank and
// arched bridges, ponds and streams, paddies and orchards, the houses (houses.js), lean-tos, fences and every layout prop.
// Builder B owns this file. Colliders and decks come from village() (villages.js), so the walk check sees the same ones.
import * as THREE from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {glyphs} from './ascii.js'
import {paint} from './nature.js'
import {house,leanTo} from './houses.js'
import {village,inPoly} from './villages.js'
const V3=THREE.Vector3,PI=Math.PI
const WOOD='#6a503a',DARK='#3d3129',STONE='#7b7a74',STONE2='#6c6a64',STRAW='#93804f',PLANK='#7a6248',PAPER='#e7a457',RED='#93392e'
// Rough dry stone: irregular courses of blocks, dark joints, each stone its own tone. Walls, stair treads and parapets.
const stoneMat=glyphs(new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide}),{cell:[.055,.095],space:'rest',gap:.36,clear:true,land:true,grey:.78,
 fragment:`{vec2 w=sheet;float rh=.3+.16*hash(vec2(floor(w.y/.4),4.));float row=floor(w.y/rh);float sw=.45+.5*hash(vec2(row,8.));
  vec2 b=vec2(w.x/sw+hash(vec2(row,5.)),w.y/rh),bf=fract(b),e=min(bf,1.-bf)*vec2(sw,rh);float tone=hash(floor(b)+3.);
  float j=smoothstep(.018,.05,min(e.x,e.y)+.03*(hash(floor(w*9.))-.5));outgoingLight*=mix(.12,.62+.6*tone,j);}`})
const waterMat=glyphs(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.35,metalness:.1,side:THREE.DoubleSide}),{cell:[.06,.1],space:'rest',gap:.3,clear:true,land:true,
 fragment:`{vec2 w=sheet;float r=sin(w.x*3.1+sin(w.y*1.7)*2.)*sin(w.y*2.3+w.x*.4);outgoingLight*=.55+.45*smoothstep(.2,.9,r);}`})
// Every merged piece carries position, normal, color and uv, nothing else.
const fin=g=>{if(g.index)g=g.toNonIndexed();if(!g.attributes.normal)g.computeVertexNormals();if(!g.attributes.uv)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));for(const a of Object.keys(g.attributes))if(!['position','normal','color','uv'].includes(a))g.deleteAttribute(a);return g}
const add=(list,g,color,shade=.25)=>{g=fin(g);list.push(fin(paint(g,color,shade)))}
// A quad strip as geometry: rows of world points [x,y,z], all rows the same length.
function sheetGeo(rows){const P=[],I=[],m=rows[0].length;for(const r of rows)for(const p of r)P.push(...p);for(let i=0;i<rows.length-1;i++)for(let j=0;j<m-1;j++){const a=i*m+j,b=a+1,c=a+m,d=c+1;I.push(a,c,b,b,c,d)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g.toNonIndexed()}
const jit=(x,z,k)=>{const n=Math.sin(x*12.9898+z*78.233+k*37.7)*43758.5453;return n-Math.floor(n)-.5}
// ---------------- terrain kit ----------------
export const kit={
 // A retaining wall: battered rough-stone face from the top line down past the foot, a low parapet on face walls.
 wall(b,W,list){
  const L=list||(b._stone||=[])
  for(let i=0;i<W.pts.length-1;i++){if(W.open[i]&&W.open[i+1])continue;if(W.open[i]||W.open[i+1])continue
   const A=W.pts[i],B=W.pts[i+1],na=W.n[i],nb=W.n[i+1],bt=W.batter
   if(Math.hypot(B[0]-A[0],B[1]-A[1])<.01)continue
   const top=(p,n,k)=>[p[0]+jit(p[0],p[1],k)*.04,p[2]+.02+jit(p[1],p[0],k)*.04,p[1]],foot=(p,n)=>[p[0]+n[0]*bt,p[3]-.35,p[1]+n[1]*bt],mid=(p,n)=>[p[0]+n[0]*bt*.5+jit(p[0],p[1],2)*.05,(p[2]+p[3])/2-.15,p[1]+n[1]*bt*.5+jit(p[1],p[0],3)*.05]
   const rows=[[top(A,na,0),top(B,nb,0)],[mid(A,na),mid(B,nb)],[foot(A,na),foot(B,nb)]]
   if(W.parapet){const h=.55,k=.32,pa=[A[0]-na[0]*k,A[1]-na[1]*k],pb=[B[0]-nb[0]*k,B[1]-nb[1]*k]
    rows.unshift([[A[0],A[2]+h,A[1]],[B[0],B[2]+h,B[1]]]);rows.unshift([[pa[0],A[2]+h,pa[1]],[pb[0],B[2]+h,pb[1]]]);rows.unshift([[pa[0],A[2]-.05,pa[1]],[pb[0],B[2]-.05,pb[1]]])}
   else rows.unshift([[A[0]-na[0]*.25,A[2]+.05,A[1]-na[1]*.25],[B[0]-nb[0]*.25,B[2]+.05,B[1]-nb[1]*.25]])
   add(L,sheetGeo(rows),i%3?STONE:STONE2,.35)}
  return b},
 // A stone flight: one solid block per step down to below the foot, and stone cheeks where it stands clear of the ground.
 stairs(b,S,R,list){
  const L=list||(b._stone||=[]),n=S.steps,r=(S.h1-S.h0)/n,t=S.run/n,ux=Math.sin(S.dir),uz=Math.cos(S.dir),vx=uz,vz=-ux,ry=S.dir
  const cheek=(u,side)=>R.colliders.some(c=>c.cheek&&Math.hypot(c.x-(S.foot[0]+ux*u+vx*side*(S.w/2+.12)),c.z-(S.foot[1]+uz*u+vz*side*(S.w/2+.12)))<=c.hx+.05)
  for(let i=0;i<n;i++){const u=(i+.5)*t,cx=S.foot[0]+ux*u,cz=S.foot[1]+uz*u,top=S.h0+(i+1)*r,bot=S.h0-.45
   const g=new THREE.BoxGeometry(S.w,top-bot,t+.03);g.rotateY(ry);g.translate(cx,(top+bot)/2,cz);add(L,g,i%2?STONE:STONE2,.3)
   for(const side of [-1,1])if(cheek(u,side)){const x=cx+vx*side*(S.w/2+.13),z=cz+vz*side*(S.w/2+.13),g2=new THREE.BoxGeometry(.26,top+.28-bot,t+.03);g2.rotateY(ry);g2.translate(x,(top+.28+bot)/2,z);add(L,g2,STONE2,.3)}}
  return b},
 // Planks on beams, posts down to the ground or the stream bed, a rail each side. Arched bridges rise to the crown.
 bridge(b,decks){
  const D=decks[0],span=D.span||D,c=Math.cos(span.a),s=Math.sin(span.a),pt=(u,v)=>[span.x+u*c+v*s,span.z-u*s+v*c],arch=!!D.span,y0=D.arch?decks[0].y-.6*Math.sin(PI*.5/decks.length):D.y
  const yAt=u=>arch?y0+.6*Math.sin(PI*Math.min(1,Math.max(0,(u+span.hx)/(2*span.hx)))):D.y,ground=(x,z)=>b.world.map.height(x,z)
  const n=Math.ceil(span.hx*2/.42)
  for(let i=0;i<n;i++){const u=-span.hx+(i+.5)*2*span.hx/n,[x,z]=pt(u,0),y=yAt(u);b.frame(x,z,span.a+PI/2,y);b.box(0,-.1,0,span.hz*2,.1,2*span.hx/n-.04,i%3?PLANK:'#5d4632')}
  for(const v of [-1,1]){for(let u=-span.hx;u<=span.hx+1e-6;u+=Math.min(1.8,span.hx)){const [x,z]=pt(u,v*(span.hz+.08)),y=yAt(u),g=ground(x,z);b.frame(x,z,0,y);b.box(0,Math.min(g-y,-.2)-.2,0,.12,(.95)-(Math.min(g-y,-.2)-.2),.12,DARK)}
   for(let k=0;k<Math.ceil(span.hx*2/1.2);k++){const u0=-span.hx+k*1.2,u1=Math.min(span.hx,u0+1.2),um=(u0+u1)/2,[x,z]=pt(um,v*(span.hz+.08)),dy=yAt(u1)-yAt(u0);b.frame(x,z,span.a,yAt(um));b.box(0,.85,0,u1-u0+.05,.07,.07,arch?RED:WOOD,[0,0,Math.atan2(dy,u1-u0)])}}
  // piles under the deck
  for(let u=-span.hx+.4;u<span.hx;u+=2.2)for(const v of [-.7,.7]){const [x,z]=pt(u,v*span.hz),y=yAt(u),g=ground(x,z);if(y-g>.35){b.frame(x,z,0,g-.3);b.post(0,0,y-g+.2,.1,DARK,0)}}
  return b},
 // A pond or stream: a flat sheet just over its own basin.
 water(b,w){const sh=new THREE.Shape(w.poly.map(([x,z])=>new THREE.Vector2(x,z))),g=new THREE.ShapeGeometry(sh);g.rotateX(PI/2);g.translate(0,w.level+.04,0);add(b._water||=[],g,'#2e4652',.2);return b},
 // Paddies (flooded, rows of rice, a low bund), orchards (rows of small trees), the dry stream bed (white stones, boulders).
 field(b,f){
  const map=b.world.map,P=f.poly,bx=[Math.min(...P.map(p=>p[0])),Math.min(...P.map(p=>p[1])),Math.max(...P.map(p=>p[0])),Math.max(...P.map(p=>p[1]))]
  const inside=(x,z)=>inPoly(x,z,P)&&!(map.road(x,z)>.3)
  if(f.kind==='paddy'){const tri=[];for(let x=bx[0];x<bx[2];x+=1)for(let z=bx[1];z<bx[3];z+=1){if(!inside(x+.5,z+.5))continue;const q=[[x,z],[x+1,z],[x,z+1],[x+1,z+1]].map(([a,c])=>[a,map.height(a,c)+.06,c]);tri.push(q[0],q[2],q[1],q[1],q[2],q[3])}
    if(tri.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(tri.flat(),3));g.computeVertexNormals();add(b._water||=[],g,'#3a5246',.25)}
    // rice: short tufts in rows
    for(let x=bx[0]+.4;x<bx[2];x+=.9)for(let z=bx[1]+.4;z<bx[3];z+=.75)if(inside(x,z)){b.frame(x,z,jit(x,z,1)*2);b.add(new THREE.ConeGeometry(.12,.42,4),'#6f7d4a',0,.27,0,[0,0,0],.3)}
    for(let i=0;i<P.length;i++){const a=P[i],c=P[(i+1)%P.length],L=Math.hypot(c[0]-a[0],c[1]-a[1]),an=Math.atan2(c[1]-a[1],c[0]-a[0]);for(let s=0;s<L;s+=1.5){const l=Math.min(1.5,L-s),x=a[0]+(c[0]-a[0])*(s+l/2)/L,z=a[1]+(c[1]-a[1])*(s+l/2)/L;if(map.road(x,z)>.3)continue;b.frame(x,z,-an);b.box(0,0,0,l+.05,.22,.4,'#5a5444')}}
  }else if(/orchard/.test(f.kind)){const fruit=/persimmon/.test(f.kind)?'#c8743a':/plum/.test(f.kind)?'#b98aa0':'#d9a9b6'
    for(let x=bx[0]+1.5;x<bx[2]-.8;x+=3.2)for(let z=bx[1]+1.5;z<bx[3]-.8;z+=3.2){const px=x+jit(x,z,1)*.6,pz=z+jit(x,z,2)*.6;if(!inside(px,pz))continue;b.frame(px,pz,jit(x,z,3)*6);b.post(0,0,1.3,.1,'#4a3a2e');b.add(new THREE.DodecahedronGeometry(1.05),'#55604a',0,1.9,0,[jit(x,z,4),1,0],.45);b.add(new THREE.DodecahedronGeometry(.75),fruit,.25,2.25,.1,[1,jit(x,z,5),0],.35)}
  }else{// dry stream bed
    for(let x=bx[0]+.3;x<bx[2];x+=.7)for(let z=bx[1]+.3;z<bx[3];z+=.7){const px=x+jit(x,z,1)*.5,pz=z+jit(x,z,2)*.5;if(!inside(px,pz))continue;const big=jit(x,z,3)>.38,s=big?.45+.3*jit(x,z,4):.16+.08*jit(x,z,5);b.frame(px,pz);b.add(new THREE.DodecahedronGeometry(s),big?STONE2:'#b9b5aa',0,s*.45,0,[x,z,0],.5)}}
  return b}
}
// ---------------- props ----------------
const lanternBox=(b,x,y,z)=>{b.add(new THREE.CylinderGeometry(.19,.2,.42,8),PAPER,x,y,z,[0,0,0],.15,b.lit);b.box(x,y+.21,z,.27,.05,.27,DARK);b.box(x,y-.26,z,.25,.05,.25,DARK);b.lamps.push({p:new V3(x,y,z).applyMatrix4(b.at),color:'#ffb066'})}
const tree=(b,crown,h=3.2,r=1.3)=>{b.post(0,0,h*.55,.14,'#4a3a2e');for(let i=0;i<3;i++)b.add(new THREE.DodecahedronGeometry(r*(1-i*.2)),crown,Math.sin(i*2.1)*.3,h*.55+r*.5+i*r*.55,Math.cos(i*2.1)*.3,[i,i*2,0],.45);return b.round(0,0,.3)}
const P={
 lantern:(b,p,o)=>{b.post(0,0,1.7,.05,DARK);b.box(0,1.68,0,.08,.06,.5,DARK);if(o.dark)b.add(new THREE.CylinderGeometry(.19,.2,.42,8),'#6a5a48',0,1.35,.22);else lanternBox(b,0,1.35,.22);b.round(0,0,.15)},
 lamppost:(b,p,o)=>{if(o.dark){b.post(0,0,2.6,.07);b.box(.3,2.5,0,.7,.07,.07);b.round(0,0,.12)}else b.poleLamp()},
 stonelamp:(b,p,o)=>b.stoneLamp(!o.dark),
 bench:b=>{b.box(0,.42,0,1.8,.07,.45,WOOD);for(const x of [-.75,.75])b.box(x,0,0,.08,.42,.4,DARK);b.wall(0,0,.9,.25)},
 barrels:b=>{for(const [x,z,y] of [[-.4,-.25,0],[.35,-.25,0],[0,.3,0],[0,-.05,.8]])b.add(new THREE.CylinderGeometry(.33,.3,.78,10),'#6b5440',x,y+.39,z);b.wall(0,0,.75,.7)},
 barrel:b=>{b.settle(.35,.35);b.add(new THREE.CylinderGeometry(.33,.3,.8,10),'#6b5440',0,.4,0);b.box(0,.6,0,.68,.04,.68,DARK);b.round(0,0,.38)},
 sake:b=>{for(let i=0;i<5;i++)b.add(new THREE.CylinderGeometry(.3,.3,.6,10).rotateZ(PI/2),'#b7a888',(i%3-1)*.62+(i>2?.31:0),.3+(i>2?.5:0),0);b.round(0,0,.7)},
 woodpile:b=>{for(let r=0;r<4;r++)for(let i=0;i<7;i++)b.add(new THREE.CylinderGeometry(.09,.09,.6,5).rotateX(PI/2),i%3?'#7a6248':'#5d4836',-.8+i*.26+(r%2)*.12,.1+r*.17,0);b.box(0,.68,0,1.9,.05,.66,DARK);b.wall(0,0,.95,.35)},
 straw:b=>{for(let i=0;i<4;i++)b.add(new THREE.CylinderGeometry(.32,.38,.85,8),STRAW,-.75+i*.5,.42,0,[0,0,0],.4);b.add(new THREE.ConeGeometry(.38,.4,8),STRAW,-.25,1.05,0);b.wall(0,0,1.05,.45)},
 pots:b=>{b.jars(3,'#5d4a3d')},
 plant:b=>{b.add(new THREE.CylinderGeometry(.22,.16,.35,8),'#6a5a4c',0,.17,0);b.add(new THREE.DodecahedronGeometry(.3),'#4e6048',0,.55,0,[0,0,0],.45);b.round(0,0,.25)},
 bucket:b=>{b.add(new THREE.CylinderGeometry(.2,.17,.32,9),WOOD,0,.16,0);b.round(0,0,.22)},
 crates:b=>b.crates(3),
 produce:b=>{b.box(0,0,0,1.5,.5,.9,WOOD);for(let i=0;i<6;i++)b.box(-.55+(i%3)*.55,.5,-.2+Math.floor(i/3)*.42,.45,.16,.36,['#a7874d','#7d4a3a','#5f7a56','#b9b2a0','#c8743a','#6d5a80'][i]);b.wall(0,0,.8,.5)},
 stall:b=>b.stall(),
 cart:b=>b.cart(),
 rack:b=>{b.box(0,0,0,3.3,.08,.4,DARK);for(const x of [-1.55,0,1.55])b.post(x,0,1.6,.05);b.box(0,1.55,0,3.3,.06,.06,DARK);for(let i=0;i<6;i++)b.box(-1.3+i*.52,.7,.02,.42,1,.03,['#34508a','#7d6a4c','#b7a888','#8b3a42','#5d6a6c','#34508a'][i]);b.wall(0,0,1.7,.25)},
 netrack:b=>{for(const x of [-1.9,0,1.9])b.post(x,0,1.9,.06);b.box(0,1.85,0,3.9,.06,.06,DARK);const g=new THREE.PlaneGeometry(3.7,1.5,6,3);b.add(g,'#6f6a5a',0,1.1,0,[0,0,0],.35);b.wall(0,0,2,.3)},
 fishrack:b=>{for(const x of [-1.6,1.6])b.post(x,0,1.7,.06);for(const y of [1.15,1.6])b.box(0,y,0,3.3,.05,.05,DARK);for(let i=0;i<9;i++)b.box(-1.4+i*.35,1.0+(i%2)*.45,0,.08,.32,.03,'#9a9080');b.wall(0,0,1.7,.35)},
 drycrops:b=>{for(const x of [-.5,.5])b.post(x,0,2.2,.04);b.box(0,2.15,0,1.2,.05,.05,DARK);for(let i=0;i<5;i++)for(let k=0;k<5;k++)b.add(new THREE.SphereGeometry(.07,5,4),i%2?'#c8743a':'#d8cfa8',-.4+i*.2,1.95-k*.17,0)},
 laundry:b=>{for(const x of [-1.6,1.6])b.post(x,0,2.1,.04);b.box(0,2.05,0,3.2,.02,.02,DARK);for(let i=0;i<4;i++)b.box(-1.1+i*.72,1.65,0,.55,.7,.02,['#d8cfbf','#34508a','#b7a888','#8b3a42'][i]);b.round(-1.6,0,.1);b.round(1.6,0,.1)},
 cloth:b=>b.cloth(['#34508a','#2b4a7a','#3d5f9a','#4a6aa0'],4.6,3),
 vats:b=>{for(const x of [-.75,.75]){b.add(new THREE.CylinderGeometry(.6,.55,.85,12),'#4f3e30',x,.42,0);b.add(new THREE.CircleGeometry(.55,12).rotateX(-PI/2),'#1e2e4e',x,.8,0)}b.wall(0,0,1.3,.7)},
 drain:b=>{b.box(0,-.05,0,.55,.12,1.1,STONE2);b.add(new THREE.PlaneGeometry(.3,1.05).rotateX(-PI/2),'#2b4a72',0,.06,0)},
 maple:b=>tree(b,'#a8402a',3.4,1.35),
 tree:b=>tree(b,'#3e5046',4.2,1.4),
 noticeboard:b=>{for(const x of [-.9,.9])b.post(x,0,1.9,.06);b.box(0,.9,0,1.9,.9,.06,'#7d6a4c');b.box(0,1.85,0,2.2,.08,.35,DARK);for(let i=0;i<3;i++)b.box(-.55+i*.55,1.2,.04,.38,.5,.01,'#d8cfbf');b.wall(0,0,1,.3)},
 hokora:b=>{b.box(0,0,0,1.1,.5,.9,STONE);b.box(0,.5,0,.7,.6,.6,WOOD);b.roof(1.2,1,.35,1.1,'#4c565a');b.round(0,0,.6)},
 trough:b=>{b.box(0,0,0,1.6,.45,.55,STONE2);b.add(new THREE.PlaneGeometry(1.4,.4).rotateX(-PI/2),'#2e4652',0,.42,0);b.wall(0,0,.8,.3)},
 pole:b=>{b.post(0,0,3,.08,DARK);b.round(0,0,.12)},
 gate:(b,p)=>{const w=p.w||7.6;for(const x of [-w/2,w/2]){b.post(x,0,3.4,.16,DARK);b.round(x,0,.22)}b.box(0,3.1,0,w+.4,.22,.3,DARK);b.roof(w+1.4,1.4,.55,3.35,'#4c565a');b.box(0,2.6,0,w,.14,.18,WOOD)},
 bannerpole:b=>{b.post(0,0,5.2,.07,DARK);b.box(.4,1.6,0,.04,3.3,.04,DARK);b.box(.4,5.1,0,.8,.04,.04,DARK);b.box(.4,3.3,.02,.7,3.2,.02,'#7d2b27');b.round(0,0,.15)},
 banner:b=>b.banner(),
 wheel:(b,p)=>{if((p.d||0)>2.5){// a water wheel turning in the mill stream
   const g=new THREE.TorusGeometry(1.6,.08,5,18).rotateY(PI/2);b.add(g,DARK,0,1.1,0);for(let i=0;i<12;i++){const q=i/12*2*PI;b.box(0,1.1+Math.sin(q)*1.45,Math.cos(q)*1.45,.7,.12,.5,WOOD,[q,0,0])}b.post(0,0,1.3,.12,DARK,-.2);b.wall(0,0,.5,1.8)}
  else{b.settle(.3,.3);b.add(new THREE.TorusGeometry(.5,.06,5,14),DARK,0,.5,.1,[-.25,0,0]);for(let i=0;i<4;i++)b.box(0,.5,.1,.9,.05,.05,WOOD,[-.25,0,i*PI/4]);b.round(0,0,.35)}},
 boat:b=>b.boat(),
 tower:b=>{b.tower(6);b.round(0,0,1.6)},
 torii:(b,p)=>b.torii(p.w||3.4,3.6),
 jizo:b=>{for(let i=0;i<3;i++){const x=-.8+i*.8;b.box(x,0,0,.5,.25,.45,STONE);b.add(new THREE.CapsuleGeometry(.17,.35,3,7),STONE,x,.6,0);b.add(new THREE.SphereGeometry(.15,8,6),STONE,x,.98,0);b.box(x,.72,.12,.36,.2,.05,RED)}b.wall(0,0,1.2,.35)},
 dummy:b=>{b.post(0,0,1.7,.06,DARK);b.add(new THREE.CylinderGeometry(.24,.2,.8,8),STRAW,0,1.15,0);b.box(0,1.4,0,.9,.08,.08,STRAW);b.round(0,0,.3)},
 anvil:b=>b.anvil(),
 well:b=>{b.well();b.round(0,0,1.1)},
 bell:b=>b.bell(3),
 firepit:b=>{b.settle(.85,.85,.4);for(let i=0;i<9;i++){const q=i/9*2*PI;b.add(new THREE.DodecahedronGeometry(.17),STONE,Math.cos(q)*.62,.1,Math.sin(q)*.62,[i,i*2,0],.5)}b.round(0,0,.8)},
 fence:()=>{},hedge:()=>{}
}
export const PROP_KINDS=Object.keys(P)
// ---------------- the whole village ----------------
const ctxOf=c=>{const name=c.def?.id??c.name,map=c.land?.map??c.map??c.b.world.map;return {b:c.b,world:c.b.world,map,name}}
export function villageStages(c,o={}){
 const {b,world,map,name}=ctxOf(c),R=village(name,map);if(!R)throw new Error('no layout for '+name)
 const skip=new Set(o.skip??['bell','firepit']),ruin=new Set(o.ruin||[]),held=!!o.held,cursed=!!o.cursed,owner=b.owner
 const built={houses:new Map(),lamps:0};R.built=built
 const steps=[]
 if(o.terrain!==false)steps.push(()=>{
  for(const box of R.colliders)world.solid({...box},owner)
  for(const d of R.decks)world.deck({x:d.x,z:d.z,hx:d.hx,hz:d.hz,a:d.a,y:d.y,owner})
 },()=>{
  for(const W of R.walls)kit.wall(b,W)
  for(const S of R.stairs)kit.stairs(b,S,R)
  const byId={};for(const d of R.decks)(byId[d.id]||=[]).push(d);for(const id in byId)kit.bridge(b,byId[id])
  for(const w of R.water)kit.water(b,w)
 },...R.fields.map(f=>()=>kit.field(b,f)),()=>{
  // fences and hedges
  for(const f of R.fences)for(let i=1;i<f.pts.length;i++){const [ax,az]=f.pts[i-1],[bx,bz]=f.pts[i]
   if(f.kind==='hedge'){const L=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.round(L/1.2));for(let k=0;k<n;k++){const x=ax+(bx-ax)*(k+.5)/n,z=az+(bz-az)*(k+.5)/n;b.frame(x,z,-Math.atan2(bz-az,bx-ax));b.box(0,0,0,L/n+.1,1.25+.15*jit(x,z,1),.8,'#3f5040')}b.frame(0,0);b.wall((ax+bx)/2,(az+bz)/2,L/2,.4,-Math.atan2(bz-az,bx-ax))}
   else{b.frame(0,0);b.fence(ax,az,bx,bz)}}
 })
 if(o.houses!==false){const H=R.houses;for(let i=0;i<H.length;i+=2)steps.push(()=>{for(const h of H.slice(i,i+2)){
   const L=h.local
   if(ruin.has(h.id)){b.frame(h.x,h.z,h.a);b.house({w:h.w,d:h.d,ruin:1});built.houses.set(h.id,{id:h.id,ruin:true,floorY:h.floorY,eaveY:h.eaveY,ridgeY:h.ridgeY,door:h.door});continue}
   const lit=cursed?false:o.lit?o.lit(h):!held||h.id===H[0].id
   const info=house(b,{id:h.id,type:h.type,x:h.x,z:h.z,face:h.face,w:h.w,d:h.d,floors:h.floors,roof:h.roof,smoke:h.smoke&&!cursed,lit,lantern:cursed||held?false:undefined,
    ...(L.porch!=null?{porch:L.porch}:{}),...(L.steps!=null?{steps:L.steps}:{}),...(L.base!=null?{base:L.base}:{}),...(L.door!=null?{door:L.door}:{}),...(L.doorX!=null?{doorX:L.doorX}:{}),...(L.awning!=null?{awning:L.awning}:{})})
   built.houses.set(h.id,info);if(info){h.floorY=info.floorY;h.eaveY=info.eaveY;h.ridgeY=info.ridgeY;if(info.door)h.door=info.door}}
  if(i+2>=H.length)for(const s of R.solids)if(/lean-to|fence/.test(s.what||''))leanTo(b,s.poly)})}
 if(o.props!==false)steps.push(()=>{
  let lamps=0
  for(const p of R.props){if(skip.has(p.kind))continue;const f=P[p.kind];if(!f){console.warn('village prop kind?',p.kind);continue}
   const light=p.kind==='lantern'||p.kind==='lamppost'||p.kind==='stonelamp',dark=cursed||held&&light&&lamps>=2
   b.frame(p.x,p.z,p.a);try{f(b,p,{dark})}catch(e){console.error('prop',p.kind,e)}if(light&&!dark)lamps++}
  built.lamps=lamps})
 // the stone and water meshes (their own glyph materials), merged once
 steps.push(()=>{for(const [k,m] of [['_stone',stoneMat],['_water',waterMat]]){const L=b[k];if(!L||!L.length)continue;const mesh=new THREE.Mesh(mergeGeometries(L.map(fin)),m);mesh.receiveShadow=true;mesh.castShadow=k==='_stone';b.group.add(mesh);b[k]=null}})
 return steps
}
export function buildVillage(c,o={}){const steps=villageStages(c,o);for(const s of steps)s();const {map,name}=ctxOf(c);return village(name,map)}
