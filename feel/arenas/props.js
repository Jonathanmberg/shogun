// Shared set-piece props for the boss arenas (plan/arenas.md §12). They extend Builder like detail.js does.
// Every method works in the current frame (Builder.frame / k.at): x east, z south, y up, metres. Returns this.
// Things stand on the ground under the frame (posts and footings reach down to it) unless noted.
//
// stair(w, n, rise=.18, tread=.43, color)          n steps, w wide, climbing toward local -z from z 0. Each step has a deck.
//                                                   After it: this.stairTop = {z:-n*tread, y:n*rise}.
// terrace(w, d, h, {top:'stone'|'snow'|'earth'|'moss', gaps:[[side,center,width]], kerb=true, wall})
//                                                   raised platform centred on the frame, top h above the frame, dressed stone
//                                                   retaining walls down to the ground, a deck on top. Sides 'n','s','e','w'
//                                                   get solids (and a low kerb) wherever the ground outside is >0.2 m off, except in gaps.
// flags(w, d, {grass=true, color})                  weathered stone flags w x d centred on the frame, laid on the ground.
// pond(w, d, {lobes=3, glints:[[x,z,color,len]], kerb})  still black pond (ellipse with an organic edge), stone kerb with solids,
//                                                   glints = additive reflection streaks on the water (lantern positions).
// pool(r)                                           a small still tide pool with a rim of pebbles. No solid.
// toriiGrand(w, h, {color, braced=false, weathered=true})  large torii, kasagi with upturned ends, plaque. braced: ryobu legs.
// nobori(h, color, {furled, fallen, crest=true, lift=.8, cloth})  banner pole with a vertical crest banner flying toward local +x.
//                                                   furled: wrapped and tied. fallen: the pole lies along local +x, top resting lift m up.
// lanternString(ax, az, bx, bz, y, n, colors, lit=true)  a sagging rope of n paper lanterns from (ax,az) to (bx,bz), y up.
// lightPool(r=2.6, color='#ffcf8a', k=.5)           additive glow on the ground under a lamp.
// pillar(h, {broken, w=1, x=0, z=0, color})         square stone pillar of stacked courses with a carved panel; broken top.
// arch(w, h, {broken})                              two pillars w apart along local x with a stone lintel; broken: cracked, sagging.
// blocks(n=1, spread=0, {snow})                     broken square stone blocks with chips.
// maple(s=1, {gnarled, color})                      red maple. s 1 = 7 m tall; gnarled: three twisting limbs, wide crown.
// gnarledPine({lean=.44, snow})                     wind-bent pine leaning toward local -x with flat cloud pads.
// cedar(h=14)                                       great cedar, root flare, sparse high crown.
// shimenawa(r=1.4, {y=2.2, shide=5})                twisted straw rope ring at height y with paper shide.
// komainu(finished=true)                            guardian lion-dog on a pedestal, facing +z. false: a rough block.
// shrine(w=3.2, d=3.4, {paint=true, mirror})        small raised shrine with lattice doors facing +z. mirror: glow colour.
// chest(open=false)                                 red lacquer chest with iron bands; open: lid up and glowing coins.
// crag(r=1, k=0, {color})                           a weathered rock (the Moonwell crag shape).
// leafLitter(r=6, n=120, {colors})                  fallen leaves on the ground in a disc.
// mist(w=20, d=8, {y=0, k=.35})                     slow drifting fog sheets (additive, fog-free).
// yukimi(lit=false, {snow=true})                   low snow-viewing lantern with a wide cap.
// toro(lit=true, {tall=1, snow})                    tall kasuga stone lantern; lit adds a lamp and a light pool.
import * as THREE from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {Builder} from '../structures.js'
import {glyphs} from '../ascii.js'
import {material as leafy} from '../nature.js'
const V=THREE.Vector3,PI=Math.PI,P=Builder.prototype
const STONE='#7b7a74',DARK='#3d3129',WOOD='#6a503a',MOSS='#55683f',BARK='#4a3328'
// Shared clock for the animated materials (sky.js advances it).
export const T={value:0}
const std=o=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide,...o})
const additive=o=>new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,...o})
// Light that adds: pools under lamps, reflections. The letters shimmer a little.
const addMat=glyphs(additive(),{cell:[.05,.085],space:'rest',gap:.62,uniforms:{time:T},fragmentHead:'uniform float time;',fragment:'outgoingLight*=.7+.45*sin(time*2.3+hash(id+11.)*40.);'})
// Still dark water: no flow, a slow sheen.
const waterMat=glyphs(std({roughness:.3}),{cell:[.07,.11],space:'rest',gap:.3,land:true,uniforms:{time:T},fragmentHead:'uniform float time;',fragment:'{float r=sin(vWorld.x*1.3+vWorld.z*.5+time*.31)*sin(vWorld.z*1.9-time*.23+vWorld.x*.4);outgoingLight*=.65+.45*r*r;}'})
// Cloth that flies: uv.x is 0 at the pole and 1 at the free edge.
const flutMat=glyphs(std(),{cell:[.05,.085],space:'rest',gap:.36,clear:true,uniforms:{time:T},vertexHead:'uniform float time;',
 vertex:'{float u=uv.x;float w=sin(time*5.1+position.y*1.3-u*3.5+position.x*.21)*.65+sin(time*8.3-u*6.+position.z*.3)*.35;transformed+=normal*u*w*.2;transformed.y-=u*u*.05*(1.+w);}'})
// Loose letters that thin out toward the edge of each drift, never a sheet with corners.
const mistMat=glyphs(additive(),{cell:[.13,.2],space:'rest',gap:.2,clear:true,leafy:true,uniforms:{time:T},vertexHead:'uniform float time;',vertex:'transformed.x+=sin(time*.06+position.z*.05+position.y)*1.8;transformed.z+=cos(time*.05+position.x*.04)*1.2;',
 fragmentHead:'uniform float time;',fragment:'{float c0=max(vColor.r,max(vColor.g,vColor.b));if(hash(id+3.)>smoothstep(0.,.13,c0)*.5)discard;float n=.5+.5*sin(vWorld.x*.23+time*.13)*sin(vWorld.z*.19-time*.09+vWorld.y*.4);outgoingLight*=n*n*(.6+.4*hash(id+5.));}'})
// Leaves that must carry colour from afar (red maples): lit like people, not greyed like the land.
const leafMat=glyphs(std(),{cell:[.055,.095],space:'rest',gap:.42,clear:true,leafy:true,line:0,vertexHead:'attribute vec3 face;',vertex:'if(dot(face,face)>.01)vRestN=face;'})
// Light on the ground reads as ASCII, never a plate: each letter cell is drawn or not by chance, the chance falling off
// with the vertex colour (centre to rim, smooth to 0), and drawn letters are dim. The set of lit cells drifts slowly, like firelight.
export const glowMat=glyphs(additive({side:THREE.FrontSide}),{cell:[.075,.12],space:'rest',gap:.3,clear:true,uniforms:{time:T},fragmentHead:'uniform float time;',
 fragment:`{float c0=max(vColor.r,max(vColor.g,vColor.b)),fall=smoothstep(0.,.45,c0);
  if(hash(id*1.7+floor(time*.9+hash(id+5.)*9.)*3.1)>fall*.7)discard;outgoingLight=vColor.rgb/max(c0,.0001)*(.04+.22*fall);}`})
const LISTS={glow:glowMat,add:addMat,leaf:leafy,bright:leafMat,flut:flutMat,water:waterMat,mist:mistMat}
// ---------- helpers ----------
P.xl_=function(k){this.xl||={glow:[],add:[],leaf:[],bright:[],flut:[],water:[],mist:[]};return this.xl[k]||(this.xl[k]=[])}
P.rng_=function(salt=0){let s=(Math.floor(Math.abs(this.origin.x*73.13+this.origin.z*19.71+salt*101.3))%2147483646)+1;return ()=>(s=(s*16807)%2147483647)/2147483647}
// A geometry that already has its own colours: placed in the frame and pushed as it is.
P.raw_=function(g,list){if(g.index)g=g.toNonIndexed();if(!g.attributes.uv)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));if(!g.attributes.normal)g.computeVertexNormals();g.applyMatrix4(this.at);list.push(g);this.fresh=false;return this}
const tone=(c,R,a=.82,b=.32)=>new THREE.Color(c).multiplyScalar(a+b*R())
const mix=(a,b,t)=>new THREE.Color(a).lerp(new THREE.Color(b),t)
// A tapered tube from a to b (local), for limbs and poles at any angle.
P.tube_=function(a,b,r0,r1,color,list,seg=7){const d=new V().subVectors(b,a),g=new THREE.CylinderGeometry(r1,r0,d.length(),seg,1,true);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),d.clone().normalize()));return this.add(g,color,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,[0,0,0],.25,list)}
// Leaf cards around a centre (nature.js approach): each leaf a small triangle with its own face direction.
function leafCluster(x,y,z,r,color,count,size,R,flat=.72){
 const Pp=[],N=[],C=[],c=new THREE.Color(color),n=new V(),a=new V(),b=new V(),p=new V()
 for(let i=0;i<count;i++){
  const u=1-2*(i+.5)/count,t=i*2.39996+R();n.set(Math.sqrt(1-u*u)*Math.cos(t),u,Math.sqrt(1-u*u)*Math.sin(t))
  p.copy(n).multiplyScalar(r*(.7+.4*R()));p.y*=flat;p.add(new V(x,y,z))
  a.set(R()-.5,R()-.5,R()-.5).cross(n).normalize();b.crossVectors(n,a).addScaledVector(n,.5+.6*R());b.y-=.35;b.normalize()
  const s=size*(.7+.6*R()),k=.5+.6*R()+.25*u
  for(const [i1,j1] of [[-.55,-.7],[.55,-.5],[0,1.1]]){Pp.push(p.x+(a.x*i1+b.x*j1)*s,p.y+(a.y*i1+b.y*j1)*s,p.z+(a.z*i1+b.z*j1)*s);N.push(n.x,n.y*.6+.5,n.z);C.push(c.r*k,c.g*k,c.b*k)}
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(Pp,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return g
}
function blob(r,R,flat=.7,rough=.25){const g=new THREE.IcosahedronGeometry(r,1),p=g.attributes.position,q=new V(),o=R()*9;for(let i=0;i<p.count;i++){q.fromBufferAttribute(p,i);const k=1+rough*Math.sin(q.x*4/r+o)*Math.sin(q.y*3/r+o*2)*Math.sin(q.z*4/r);q.multiplyScalar(k);p.setXYZ(i,q.x,q.y*flat,q.z)}g.computeVertexNormals();return g}
// Face direction for leaf cards after they are placed (letters lie on the leaf).
function faces(g){const Pp=g.attributes.position.array,F=new Float32Array(Pp.length),a=new V(),b=new V();if(g.userData.leaf){for(let o=0;o<Pp.length;o+=9){a.set(Pp[o+3]-Pp[o],Pp[o+4]-Pp[o+1],Pp[o+5]-Pp[o+2]);b.set(Pp[o+6]-Pp[o],Pp[o+7]-Pp[o+1],Pp[o+8]-Pp[o+2]);a.cross(b).normalize();for(let q=0;q<9;q+=3)F.set([a.x,a.y,a.z],o+q)}}g.setAttribute('face',new THREE.BufferAttribute(F,3))}
P.leaves_=function(x,y,z,r,color,count,size,R,flat,list='leaf'){const g=leafCluster(x,y,z,r,color,count,size,R,flat);g.userData.leaf=true;return this.raw_(g,this.xl_(list))}
// The arena's extra meshes are merged and added when the place finishes, like Builder's own two.
const finish0=P.finish
P.finish=function(){
 const x=this.xl;this.xl=null
 if(x)for(const [k,list] of Object.entries(x))if(list.length){
  if(k==='leaf'||k==='bright')for(const g of list)faces(g)
  for(const g of list)for(const a of Object.keys(g.attributes))if(!['position','normal','color','uv','face'].includes(a))g.deleteAttribute(a)
  const m=new THREE.Mesh(mergeGeometries(list),LISTS[k]);m.receiveShadow=k==='leaf'||k==='bright'||k==='flut'||k==='water';m.castShadow=k==='leaf'||k==='bright'||k==='flut';if(k==='add'||k==='mist'||k==='glow')m.renderOrder=3;if(k==='mist')m.frustumCulled=false;this.group.add(m)}
 return finish0.call(this)
}
// ---------- props ----------
Object.assign(P,{
 stair(w,n,rise=.18,tread=.43,color=STONE){
  const R=this.rng_(1),k=Math.max(1,Math.round(w/1.3)),sw=w/k
  for(let i=0;i<n;i++){
   const top=(i+1)*rise,zc=-(i+.5)*tread,g=Math.min(top-rise,this.low(0,zc,w/2+.3,tread/2))-.15
   // Each tread is a row of worn slabs, the nosing a hair proud of the riser.
   for(let j=0;j<k;j++)this.box(-w/2+sw*(j+.5),g,zc+.01,sw-.025,top-g,tread+.03,tone(color,R),[0,(R()-.5)*.025,0])
   if(R()<.35)this.box(-w/2+sw*(R()*k),top,zc+.05,.3+.3*R(),.012,.08,MOSS)
   for(const s of [-1,1])this.box(s*(w/2+.17),g,zc,.34,top-g+.12,tread+.03,tone('#6c6a64',R))
   this.deck(0,zc,w/2+.34,tread/2+.012,top)
  }
  // Solid cheeks, so nobody steps onto a high tread from the side.
  for(const s of [-1,1])this.wall(s*(w/2+.2),-n*tread/2,.17,n*tread/2)
  this.stairTop={z:-n*tread,y:n*rise};return this
 },
 terrace(w,d,h,{top='stone',gaps=[],kerb=true,wall='#706d66'}={}){
  const R=this.rng_(2),g0=Math.min(0,this.low(0,0,w/2,d/2))-.2
  // Core fill, then dressed blocks in courses on the four faces wherever they show above the ground.
  this.box(0,g0,0,w-.1,h-g0-.12,d-.1,'#5f5d58')
  const side=(s,len,at,nx,nz)=>{for(let u=-len/2;u<len/2-.05;){const L=Math.min(len/2-u,.7+.7*R()),c=u+L/2,x=at(c)[0],z=at(c)[1],gr=this.ground(x+nx*.4,z+nz*.4);u+=L;if(gr>h-.05)continue
    let y=Math.min(gr,0)-.25,row=0;while(y<h-.14){const H=Math.min(h-.12-y,.38+.2*((row+Math.floor(c*1.7))%3)*.5),o=(row%2)*.25*(R()-.5);this.box(x+(nz?o:0),y,z+(nx?o:0),nz?L-.04:.16,H-.03,nx?L-.04:.16,tone(wall,R,.78,.36),[0,(R()-.5)*.02,0]);y+=H;row++}}}
  side('n',w,c=>[c,-d/2],0,-1);side('s',w,c=>[c,d/2],0,1);side('w',d,c=>[-w/2,c],-1,0);side('e',d,c=>[w/2,c],1,0)
  // The top surface.
  if(top==='snow'){this.box(0,h-.13,0,w,.13,d,'#c4c9cb');for(let i=0;i<34;i++){const e=R()<.5,x=e?(R()<.5?-1:1)*(w/2-.3-R()*.9):(R()-.5)*w*.9,z=e?(R()-.5)*d*.9:(R()<.5?-1:1)*(d/2-.3-R()*.9),s=.3+.6*R();this.add(blob(s,R,.18,.3),'#d6dadc',x,h-.02,z,[0,R()*6,0],.4)}}
  else if(top==='stone'||top==='moss'){const fl=this.flagsAt_(w,d,h,R,top==='moss')}
  else this.box(0,h-.12,0,w,.12,d,'#5a4c3c')
  // Coping stones round the rim, and solids where the drop is real.
  const gap=(s,c)=>gaps.some(([gs,gc,gw])=>gs===s&&Math.abs(c-gc)<gw/2)
  for(const [s,len,at,nx,nz] of [['n',w,c=>[c,-d/2],0,-1],['s',w,c=>[c,d/2],0,1],['w',d,c=>[-w/2,c],-1,0],['e',d,c=>[w/2,c],1,0]])
   for(let c=-len/2+.5;c<len/2;c+=1){const [x,z]=at(c),out=this.ground(x+nx*.6,z+nz*.6),drop=Math.abs(out-h)>.2,g=gap(s,c)
    if(!g)this.box(x-nx*.18,h-.06,z-nz*.18,nz?1.02:.36,kerb&&drop?.2:.07,nx?1.02:.36,tone('#8a877f',R))
    if(drop&&!g)this.wall(x-nx*.1,z-nz*.1,nz?.52:.22,nx?.52:.22)}
  this.deck(0,0,w/2,d/2,h);return this
 },
 // Slabs on a level top at height h (terrace) or, through flags(), on the ground.
 flagsAt_(w,d,h,R,moss,onGround){
  let z=-d/2;while(z<d/2-.05){const D=Math.min(d/2-z,.8+.55*R());let x=-w/2;while(x<w/2-.05){const W=Math.min(w/2-x,.85+.6*R()),cx=x+W/2,cz=z+D/2,y=onGround?this.ground(cx,cz)+.005:h-.06
    this.box(cx,y-(onGround?.04:0),cz,W-.05,.07,D-.05,tone(R()<.12?'#6e6c66':'#827f77',R,.72,.4),[(R()-.5)*.012,(R()-.5)*.03,(R()-.5)*.012],this.parts)
    if(R()<(moss?.3:.12))this.add(new THREE.ConeGeometry(.05,.14+.1*R(),3),mix(MOSS,'#7d8a4a',R()),x+(R()<.5?0:W),y+.07,z+D*R(),[0,R()*3,0],.1)
    x+=W}z+=D}
 },
 flags(w,d,{grass=true}={}){const R=this.rng_(3);this.flagsAt_(w,d,0,R,grass,true);if(grass)for(let i=0;i<w*d*.25;i++){const x=(R()-.5)*w,z=(R()-.5)*d,y=this.ground(x,z);for(let j=0;j<3;j++)this.add(new THREE.ConeGeometry(.025,.12+.14*R(),3),mix('#5d6b3f','#8a8a52',R()),x+(R()-.5)*.12,y+.08,z+(R()-.5)*.12,[(R()-.5)*.6,0,(R()-.5)*.6],.1)}return this},
 pond(w,d,{lobes=3,glints=[],kerb=STONE}={}){
  const R=this.rng_(4),o=R()*6,N=56,edge=[]
  for(let i=0;i<N;i++){const q=i/N*PI*2,c=Math.cos(q),s=Math.sin(q),r=Math.pow(Math.abs(c/(w/2))**2.6+Math.abs(s/(d/2))**2.6,-1/2.6)*(1+.05*Math.sin(lobes*q+o));edge.push([c*r,s*r])}
  // Water: a fan of triangles, a little below the kerb top, level.
  const Pp=[],C=[],wc=new THREE.Color('#1a2429')
  for(let i=0;i<N;i++){const a=edge[i],b=edge[(i+1)%N];for(const [x,z] of [[0,0],[b[0]*.99,b[1]*.99],[a[0]*.99,a[1]*.99]]){Pp.push(x,.07,z);const k=.6+.5*Math.hypot(x/(w/2),z/(d/2));C.push(wc.r*k,wc.g*k,wc.b*k)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(Pp,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeVertexNormals();this.raw_(g,this.xl_('water'))
  // The waterline: a thin pale ring of letters just inside the kerb, so the black water has an edge at the game camera.
  for(let i=0;i<N;i++){const a=edge[i],b=edge[(i+1)%N],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(R()<.18)continue;this.add(new THREE.PlaneGeometry(L*.9,.07).rotateX(-PI/2),new THREE.Color('#7f9aa3').multiplyScalar(.45+.2*R()),(a[0]+b[0])/2*.965,.085,(a[1]+b[1])/2*.965,[0,-Math.atan2(b[1]-a[1],b[0]-a[0]),0],0,this.xl_('add'))}
  // A dark bed under it so the ground never shows through at the rim.
  this.add(new THREE.CircleGeometry(1,40).rotateX(-PI/2).scale(w/2*.98,1,d/2*.98),'#0f1416',0,.03,0,[0,0,0],0)
  // Kerb stones, tangent to the edge, each with a solid; moss and reeds here and there.
  for(let i=0;i<N;i++){const a=edge[i],b=edge[(i+1)%N],L=Math.hypot(b[0]-a[0],b[1]-a[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2],n=Math.hypot(...m)||1,ox=m[0]/n*.2,oz=m[1]/n*.2,yaw=-Math.atan2(b[1]-a[1],b[0]-a[0]),gr=Math.min(0,this.ground(m[0]+ox,m[1]+oz))
   this.box(m[0]+ox,gr-.2,m[1]+oz,L+.08,.5-gr+.02,.46+.08*R(),tone(kerb,R,.7,.4),[0,yaw,(R()-.5)*.03])
   if(R()<.22)this.box(m[0]+ox,.3,m[1]+oz,L*.6,.03,.3,mix(MOSS,'#6f7d48',R()),[0,yaw,0])
   if(i%2===0)this.round(m[0]+ox*1.2,m[1]+oz*1.2,.42)}
  for(let i=0;i<5;i++){const e=edge[Math.floor(R()*N)],n=Math.hypot(...e);for(let j=0;j<7;j++)this.add(new THREE.ConeGeometry(.03,.7+.6*R(),3),mix('#4f5a3a','#7a7a4c',R()),e[0]-e[0]/n*.3+(R()-.5)*.35,.4,e[1]-e[1]/n*.3+(R()-.5)*.35,[(R()-.5)*.4,0,(R()-.5)*.4],.1)}
  // Lantern light lying on the water: broken horizontal strokes, longer away from the viewer.
  for(const [x,z,color='#ff8a4a',len=2.4] of glints)this.glint_(x,z,color,len,R)
  this.pondShape={w,d,edge};return this
 },
 glint_(x,z,color,len,R){const c=new THREE.Color(color);for(let i=0;i<12;i++){const t=i/12,wd=.5*(1-t*.5)*(.5+.7*R()),g=new THREE.PlaneGeometry(wd,.09).rotateX(-PI/2);if(R()<.25)continue;this.add(g,c.clone().multiplyScalar(1.2*(1-t*.6)),x+(R()-.5)*.25*t,.09,z+t*len,[0,0,0],0,this.xl_('add'))}return this},
 pool(r=.9){
  const R=this.rng_(5),N=20,Pp=[],C=[],c=new THREE.Color('#2c3c43'),y=Math.max(...[0,1,2,3].map(i=>this.ground(Math.cos(i*1.57)*r*.6,Math.sin(i*1.57)*r*.6)))+.03
  for(let i=0;i<N;i++){const a=i/N*PI*2,b=(i+1)/N*PI*2,ra=r*(1+.15*Math.sin(i*1.7)),rb=r*(1+.15*Math.sin((i+1)*1.7));for(const [px,pz] of [[0,0],[Math.cos(b)*rb,Math.sin(b)*rb],[Math.cos(a)*ra,Math.sin(a)*ra]]){Pp.push(px,y,pz);C.push(c.r,c.g,c.b)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(Pp,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeVertexNormals();this.raw_(g,this.xl_('water'))
  for(let i=0;i<9;i++){const a=i/9*PI*2+R()*.4,rr=r*(1.08+.1*R()),s=.12+.14*R();this.add(new THREE.DodecahedronGeometry(s),tone('#5b5d5c',R),Math.cos(a)*rr,this.ground(Math.cos(a)*rr,Math.sin(a)*rr)+s*.3,Math.sin(a)*rr,[R()*3,R()*3,0],.4)}
  return this
 },
 toriiGrand(w=5.2,h=5.4,{color='#8f1f27',braced=false,weathered=true}={}){
  const R=this.rng_(6),r=Math.max(.2,w*.055),cap='#3a3431',L=w+r*7
  for(const s of [-1,1]){const x=s*w/2
   this.add(new THREE.CylinderGeometry(r*1.5,r*1.6,.3,14),'#77756e',x,.12,0)
   this.add(new THREE.CylinderGeometry(r*1.12,r*1.14,.55,14),cap,x,.55,0)
   // The pillar leans in a little and is built of two lengths, the paint worn at the joint.
   this.add(new THREE.CylinderGeometry(r*.9,r,h*.55,14),color,x,.8+h*.275-.1,0,[0,0,-s*.012])
   this.add(new THREE.CylinderGeometry(r*.84,r*.9,h*.45,14),weathered?mix(color,'#5a3a32',.25):color,x-s*.006*h,.8+h*.55-.1+h*.225-.25,0,[0,0,-s*.012])
   if(weathered)for(let i=0;i<5;i++)this.box(x+(R()-.5)*r,.8+R()*h*.6,r*.95,.08+.1*R(),.3+.6*R(),.02,mix(color,'#3b2a26',.5))
   this.round(x,0,r*1.6)
   if(braced){for(const z of [-1,1]){this.post(x,z*1.1,h*.42,r*.55,color);this.box(x,h*.36,z*.55,.18,.16,1.1,color);this.box(x,h*.42,z*1.1,.42,.12,.42,cap);this.round(x,z*1.1,r*.7)}}}
  // Nuki through both pillars, wedges, the centre strut with its plaque.
  const ny=h*.74;this.box(0,ny,0,w+r*5,.3,.22,color);for(const s of [-1,1])this.box(s*(w/2+r*1.05),ny+.02,0,.1,.26,.3,cap)
  this.box(0,ny+.3,0,.24,h-.2-ny-.55,.2,color);this.box(0,ny+.48,.13,.62,.82,.07,cap);this.box(0,ny+.48,.17,.48,.66,.02,'#a89060')
  // Shimaki, then the kasagi: a long beam whose ends sweep up, capped in dark.
  this.box(0,h-.28,0,L-.4,.24,.34,color)
  const n=14;for(let i=0;i<n;i++){const t0=-1+2*i/n,t1=-1+2*(i+1)/n,y=t=>h+.04+.42*Math.pow(Math.abs(t),2.6),x0=t0*L/2,x1=t1*L/2,len=Math.hypot(x1-x0,y(t1)-y(t0)),ang=Math.atan2(y(t1)-y(t0),x1-x0),xm=(x0+x1)/2,ym=(y(t0)+y(t1))/2
   this.add(new THREE.BoxGeometry(len+.02,.3,.46),color,xm,ym,0,[0,0,ang]);this.add(new THREE.BoxGeometry(len+.02,.16,.56),cap,xm-Math.sin(ang)*.22,ym+Math.cos(ang)*.22,0,[0,0,ang])}
  return this
 },
 nobori(h=6.5,color='#a3202a',{furled=false,fallen=false,crest=true,lift=.8,cloth}={}){
  const R=this.rng_(7),pole='#4a3a2f',L=cloth??Math.min(h*.42,3),cw=.82
  if(fallen){
   // Cut down: the pole lies along +x, its top on whatever is under it; the cloth slumped beside it on the ground.
   const a=Math.asin(Math.min(.9,lift/h)),tip=new V(Math.cos(a)*h,lift+.06,0);this.tube_(new V(0,.07,0),tip,.065,.05,pole,this.parts,8)
   this.box(-.05,0,0,.18,.22,.18,'#5a4a3c',[0,0,.6]);this.tube_(tip,tip.clone().add(new V(-.05,-.06,.95)),.03,.03,pole,this.parts,5)
   const g=new THREE.PlaneGeometry(L,cw,10,4).rotateX(-PI/2),p=g.attributes.position
   for(let i=0;i<p.count;i++){const x=p.getX(i)+h-L*.6,z=p.getZ(i)+cw*.4,up=Math.max(0,(x/Math.cos(a))*Math.sin(a)*(.8-(z-cw*.4+cw/2)/cw*.8));p.setXYZ(i,x,Math.max(this.ground(x,z)+.04,up*.6)+.03*Math.sin(x*5+z*3),z)}
   g.computeVertexNormals();this.add(g,color,0,0,0,[0,0,0],.2)
   if(crest)this.add(new THREE.TorusGeometry(.2,.035,6,24).rotateX(-PI/2),'#d8cdb6',h-L*.3,this.ground(h-L*.3,cw*.4)+.08,cw*.4,[0,0,0],.1)
   return this
  }
  // A stone foot with two cheek stones and an iron band, then the pole and the cross arm at the top.
  this.box(0,0,0,.6,.18,.6,'#6f6d67');for(const s of [-1,1])this.box(s*.13,.1,0,.12,.85,.24,tone('#7d7a72',R));this.box(0,.62,0,.36,.06,.3,'#4a4b4c')
  this.post(0,0,h,.06,pole);this.add(new THREE.SphereGeometry(.07,8,6),'#8a7a50',0,h+.03,0)
  this.box(cw/2+.04,h-.14,0,cw+.12,.05,.05,pole)
  this.round(0,0,.32)
  if(furled){
   // Rolled round the pole and tied: oiled cloth, no colour showing.
   this.add(new THREE.CylinderGeometry(.12,.1,L*.9,10),'#5b524b',.07,h-.25-L*.45,0)
   for(let i=0;i<4;i++)this.add(new THREE.TorusGeometry(.125,.018,5,12).rotateX(PI/2),'#a89468',.07,h-.4-i*L*.25,0)
   return this
  }
  // The banner: tied to the arm and down the pole, free edge flying. uv.x tells the shader how far from the pole.
  const top=h-.16,flat=(g,x0)=>{const p=g.attributes.position,uv=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){uv[i*2]=Math.max(0,Math.min(1,(p.getX(i)-x0)/cw));uv[i*2+1]=0}g.setAttribute('uv',new THREE.BufferAttribute(uv,2));return g}
  this.add(flat(new THREE.PlaneGeometry(cw,L,6,14).translate(.08+cw/2,0,0),.08),color,0,top-L/2,0,[0,0,0],.15,this.xl_('flut'))
  this.add(flat(new THREE.PlaneGeometry(cw,.16,6,1).translate(.08+cw/2,0,0),.08),'#2e2a28',0,top-.08,.006,[0,0,0],.1,this.xl_('flut'))
  if(crest)for(const s of [-1,1]){this.add(flat(new THREE.TorusGeometry(.24,.04,6,28).translate(.08+cw/2,0,0),.08),'#e6dcc4',0,top-L*.3,s*.012,[0,0,0],0,this.xl_('flut'));this.add(flat(new THREE.CircleGeometry(.07,12).translate(.08+cw/2,0,0),.08),'#e6dcc4',0,top-L*.3,s*.012,[0,0,0],0,this.xl_('flut'))}
  for(let i=0;i<Math.floor(L/.32);i++)this.box(.07,top-.2-i*.32,0,.05,.07,.04,'#d8cdb0')
  return this
 },
 lanternString(ax,az,bx,bz,y=4.8,n=8,colors=['#e8a64e','#d8453a','#efe4cc'],lit=true){
  const L=Math.hypot(bx-ax,bz-az),sag=.35+L*.035,yaw=-Math.atan2(bz-az,bx-ax),at=t=>[ax+(bx-ax)*t,y-sag*4*t*(1-t),az+(bz-az)*t],N=Math.max(4,Math.ceil(L/.6))
  for(let i=0;i<N;i++){const a=at(i/N),b=at((i+1)/N),l=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);this.add(new THREE.BoxGeometry(l,.025,.025),'#6b5a44',(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,[0,yaw,Math.atan2(b[1]-a[1],Math.hypot(b[0]-a[0],b[2]-a[2]))])}
  for(let i=0;i<n;i++){const [x,yy,z]=at((i+.5)/n),c=colors[i%colors.length]
   this.box(x,yy-.25,z,.012,.25,.012,'#6b5a44');this.add(new THREE.CylinderGeometry(.13,.13,.05,10),DARK,x,yy-.27,z);this.add(new THREE.CylinderGeometry(.13,.13,.05,10),DARK,x,yy-.65,z)
   const g=new THREE.SphereGeometry(.18,10,7).scale(1,1.15,1);if(lit)this.add(g,c,x,yy-.46,z,[0,0,0],0,this.lit);else this.add(g,mix(c,'#3a3632',.55),x,yy-.46,z)}
  return this
 },
 lightPool(r=2.6,color='#ffcf8a',k=.5){
  const c=new THREE.Color(color),Pp=[],C=[],rings=6,seg=28,h0=(()=>{const w=this.to(0,0);return Math.max(this.ground(0,0),this.world.height(w.x,w.z)-this.origin.y)})(),at=(i,j)=>{const rr=r*i/rings,q=j/seg*PI*2,x=Math.cos(q)*rr,z=Math.sin(q)*rr;const w=this.to(x,z);const y=Math.max(this.ground(x,z),this.world.height(w.x,w.z)-this.origin.y);return [x,y<h0-.25?h0+.045:y+.045,z,y<h0-.25]},f=(i,p)=>{const t=1-i/rings;return p[3]?0:k*t*t}
  for(let i=0;i<rings;i++)for(let j=0;j<seg;j++){const a=at(i,j),b=at(i+1,j),cc=at(i+1,j+1),d=at(i,j+1);for(const [p,ii] of [[a,i],[b,i+1],[cc,i+1],[a,i],[cc,i+1],[d,i]]){Pp.push(p[0],p[1],p[2]);const s=f(ii,p);C.push(c.r*s,c.g*s,c.b*s)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(Pp,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(new Float32Array(Pp.length).map((v,i)=>i%3===1?1:0),3));return this.raw_(g,this.xl_('glow'))
 },
 pillar(h=4.5,{broken=false,w=1,x=0,z=0,color=STONE,panel=true}={}){
  const R=this.rng_(8+x*3+z),gr=Math.min(0,this.low(x,z,w/2+.2,w/2+.2))-.1
  this.box(x,gr,z,w+.34,.32-gr,w+.34,tone('#6c6a63',R));this.box(x,.3,z,w+.16,.14,w+.16,tone(color,R))
  const stop=broken?h*(.55+.25*R()):h;let y=.44,i=0
  while(y<stop-.05){const H=Math.min(stop-y,.48+.14*R()),last=y+H>=stop-.05;if(last&&broken){
    // The break: what is left of the top course, two or three pieces at odd angles.
    for(let j=0;j<3;j++){const s=w*(.35+.25*R());this.box(x+(R()-.5)*w*.5,y,z+(R()-.5)*w*.5,s,H*(.4+.6*R()),s*(.8+.3*R()),tone(color,R),[(R()-.5)*.3,R()*.8,(R()-.5)*.3])}}
   else this.box(x+(R()-.5)*.04,y,z+(R()-.5)*.04,w-.02*(i%2),H-.025,w-.02*((i+1)%2),tone(color,R,.74,.38),[0,(R()-.5)*.03,0])
   y+=H;i++}
  if(!broken){this.box(x,y,z,w+.24,.2,w+.24,tone('#8a877f',R));this.box(x,y+.2,z,w*.7,.3,w*.7,tone(color,R));this.add(new THREE.ConeGeometry(w*.6,.32,4).rotateY(PI/4),tone('#6e6c66',R),x,y+.66,z)}
  // A carved panel with an arched niche on the front, darker where it is cut in.
  if(panel&&stop>2.4){const py=Math.min(stop-.8,2.6);this.box(x,py-.9,z+w/2+.005,w*.62,1.5,.04,'#55534e');this.box(x,py-.9,z+w/2+.02,w*.44,1.2,.02,'#3f3d39');this.add(new THREE.CylinderGeometry(w*.22,w*.22,.03,12,1,false,0,PI).rotateX(PI/2).rotateZ(PI/2),'#3f3d39',x,py+.3,z+w/2+.02)}
  for(let j=0;j<3;j++)if(R()<.7)this.box(x+(R()-.5)*w,.46+R()*Math.min(stop,3),z+w/2+.01,.12+.2*R(),.03,.02,MOSS)
  // Rubble at the foot.
  for(let j=0;j<(broken?6:2);j++){const a=R()*PI*2,d=w*.75+R()*1.2,s=.15+.3*R(),px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d;this.box(px,this.ground(px,pz)-.06,pz,s,s*.7,s*.9,tone(color,R),[R(),R()*3,R()*.5])}
  this.wall(x,z,w/2+.18,w/2+.18);return this
 },
 arch(w=4.5,h=4.5,{broken=false}={}){
  const R=this.rng_(9);this.pillar(h,{x:-w/2,panel:false});this.pillar(broken?h*.82:h,{x:w/2,panel:false});const ly=h+.5
  if(!broken){this.box(0,ly,0,w+1.6,.5,1.1,tone(STONE,R));this.box(0,ly+.5,0,w+2,.22,1.3,tone('#6e6c66',R))}
  else{
   // Cracked through over the shorter pillar: the near half holds, the far half has dropped onto it.
   this.box(-w*.22,ly,0,w*.62+.8,.5,1.1,tone(STONE,R),[0,0,.02]);this.box(-w*.22,ly+.5,0,w*.62+1,.22,1.3,tone('#6e6c66',R))
   this.box(w*.36,h*.82+.42,0,w*.42+.4,.5,1.05,tone(STONE,R),[0,.04,-.16]);this.box(w*.36,h*.82+.9,0,w*.42+.5,.2,1.2,tone('#6e6c66',R),[0,.04,-.16])
   for(let j=0;j<4;j++){const px=w*.15+R()*w*.4,pz=(R()-.5)*1.6,s=.2+.25*R();this.box(px,this.ground(px,pz)-.05,pz,s,s*.6,s,tone(STONE,R),[R(),R()*3,0])}}
  for(let j=0;j<6;j++)this.box((R()-.5)*w,ly+(broken?0:.74),(R()-.5)*.9,.3+.3*R(),.06,.2,MOSS)
  return this
 },
 blocks(n=1,spread=0,{snow=false}={}){
  const R=this.rng_(10)
  for(let i=0;i<n;i++){const x=(R()-.5)*spread*2,z=(R()-.5)*spread*2,s=.8+.4*R(),yaw=R()*PI,g=this.low(x,z,s*.55,s*.55)-.12
   this.box(x,g,z,s,s*.9-g,s*(.85+.2*R()),tone('#6f6d67',R),[(R()-.5)*.08,yaw,(R()-.5)*.08])
   // Chips knocked off it, leaning against its foot.
   for(let j=0;j<2+(R()<.5);j++){const a=yaw+j*2.1+R(),d=s*.7,c=.22+.25*R(),px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d;this.box(px,this.ground(px,pz)-.06,pz,c,c*.8,c*.9,tone('#76736c',R),[R()*.5,R()*3,R()*.4])}
   if(snow){this.add(blob(s*.5,R,.18,.2),'#d7dcde',x,s*.9-.03,z,[0,yaw,0],.4);this.add(blob(s*.45,R,.15,.3),'#cfd4d6',x+Math.cos(yaw)*s*.5,this.ground(x+Math.cos(yaw)*s*.5,z)+.02,z,[0,0,0],.4)}
   this.round(x,z,s*.62)}
  return this
 },
 maple(s=1,{gnarled=false,color='#b8322c'}={}){
  const R=this.rng_(11),cols=[color,'#c8402f','#9a2a24','#c4552c','#a82e2a'],v=(x,y,z)=>new V(x,y,z)
  // Root flare, then a trunk that bends.
  const r0=(gnarled?.42:.2)*s,base=v(0,-.2,0),mid=v(.15*s,1.4*s,.05*s),fork=v(.35*s,(gnarled?2.5:2.2)*s,-.1*s)
  for(let i=0;i<5;i++){const a=i*1.26+R();this.tube_(v(Math.cos(a)*r0*2.2,-.1,Math.sin(a)*r0*2.2),v(Math.cos(a)*r0*.3,.8*s,Math.sin(a)*r0*.3),r0*.35,r0*.6,BARK,this.parts,6)}
  this.tube_(base,mid,r0,r0*.85,BARK,this.parts,10);this.tube_(mid,fork,r0*.85,r0*.7,mix(BARK,'#5c4636',.4),this.parts,10)
  const tips=[]
  const grow=(a,d,l,r,n)=>{const e=a.clone().addScaledVector(d,l);this.tube_(a,e,r,r*.68,n>1?BARK:'#5a4434',this.parts,n>1?8:5);if(n<=0||l<.5*s){tips.push(e);return}
   for(let i=0;i<(n>2?2:2+(R()<.4));i++){const nd=d.clone().add(v((R()-.5)*1.1,(R()-.35)*.6,(R()-.5)*1.1)).normalize();if(nd.y<-.1)nd.y=-.1;grow(e,nd.normalize(),l*.7,r*.68,n-1)}
   if(n<3)tips.push(e)}
  const limbs=gnarled?3:4
  for(let i=0;i<limbs;i++){const a=i/limbs*PI*2+R()*.6,d=gnarled?v(Math.cos(a)*1.4,.55+.25*R(),Math.sin(a)*1.4).normalize():v(Math.cos(a)*.7,1,Math.sin(a)*.7).normalize()
   // Gnarled limbs go out in kinks before they climb.
   if(gnarled){let p=fork.clone(),dir=d.clone(),r=r0*.62;for(let k=0;k<2;k++){const q=p.clone().addScaledVector(dir,1.5*s);q.y-=.2*s*k;this.tube_(p,q,r,r*.8,BARK,this.parts,8);p=q;r*=.8;dir.add(v((R()-.5)*.6,.25,(R()-.5)*.6)).normalize()}grow(p,dir,1.5*s,r,3)}
   else grow(fork,d,1.4*s,r0*.6,3)}
  // The crown: leaf clusters on every tip, over dark cores, kept up out of the fight (the lowest leaves stay above ~5.5 m on a great maple).
  for(const t of tips){const rr=(.75+.4*R())*s*(gnarled?.95:.8),c=cols[Math.floor(R()*cols.length)];this.add(blob(rr*.62,R,.6,.2),mix(c,'#2a1412',.6),t.x,t.y+.1,t.z,[0,R()*3,0],.5,this.xl_('bright'));this.leaves_(t.x,t.y+.15,t.z,rr,c,Math.round(80*s),.16*Math.sqrt(s)+.06,R,.62,'bright')}
  this.round(0,0,r0*1.25);this.crownTips=tips;return this
 },
 gnarledPine({lean=.44,snow=false}={}){
  const R=this.rng_(12),v=(x,y,z)=>new V(x,y,z),pts=[v(0,-.2,0),v(-.4,1.6,.1),v(-1.1,3.2,-.1),v(-2.3,4.5,.15),v(-3.2,5.5,0)]
  for(let i=0;i<pts.length-1;i++)this.tube_(pts[i],pts[i+1],.38-.06*i,.32-.06*i,i?'#4d4038':'#45382f',this.parts,9)
  for(let i=0;i<4;i++){const a=i*1.6+R();this.tube_(v(Math.cos(a)*.6,-.1,Math.sin(a)*.6),v(0,.7,0),.08,.18,'#45382f',this.parts,6)}
  // Branches out to three flat pads, the highest at the tip, the lowest reaching back east.
  const pads=[[pts[4],v(-4.4,5.9,.4),1.9],[pts[3],v(-1.6,6.2,-1.3),1.6],[pts[2],v(.9,5.6,.9),1.5],[pts[3],v(-3,5.4,1.6),1.2]]
  for(const [a,b,r] of pads){this.tube_(a,b,.13,.07,'#4d4038',this.parts,6);this.add(blob(r,R,.28,.22),'#3a4a3e',b.x,b.y,b.z,[0,R()*3,0],.6,this.xl_('leaf'));this.leaves_(b.x,b.y+.12,b.z,r*1.05,'#6a8470',Math.round(r*110),.2,R,.3)
   if(snow)this.add(blob(r*.85,R,.2,.35),'#e6eaeb',b.x,b.y+r*.3,b.z,[0,R()*3,0],.5)}
  this.round(0,0,.45);return this
 },
 cedar(h=14){
  const R=this.rng_(13),v=(x,y,z)=>new V(x,y,z)
  for(let i=0;i<6;i++){const a=i*1.05+R()*.3;this.tube_(v(Math.cos(a)*1.6,-.15,Math.sin(a)*1.6),v(Math.cos(a)*.3,1.4,Math.sin(a)*.3),.18,.5,'#4e3a2e',this.parts,6)}
  const g=new THREE.CylinderGeometry(.55,.78,h,14,6),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),k=1+.06*Math.sin(a*9+p.getY(i)*.4);p.setX(i,p.getX(i)*k+Math.sin(p.getY(i)*.25)*.12);p.setZ(i,p.getZ(i)*k)}g.computeVertexNormals();this.add(g,'#5a4032',0,h/2-.2,0,[0,0,0],.3)
  for(let i=0;i<9;i++){const y=6+i*(h-6.5)/9+R()*.5,a=i*2.2+R(),l=1+2.2*(1-i/9)*R()+.6,e=v(Math.cos(a)*l,y+.6,Math.sin(a)*l);this.tube_(v(0,y,0),e,.12,.05,'#4e3a2e',this.parts,5);const r=.9+.9*(1-i/9);this.add(blob(r,R,.45,.2),'#26332b',e.x,e.y,e.z,[0,0,0],.5,this.xl_('leaf'));this.leaves_(e.x,e.y+.1,e.z,r*1.1,'#3f5a48',Math.round(60+50*r),.22,R,.5)}
  this.round(0,0,.85);return this
 },
 shimenawa(r=1.4,{y=2.2,shide=5}={}){
  const strand=ph=>{const c=new THREE.Curve();c.getPoint=(t,o=new V())=>{const q=t*PI*2,tw=q*14+ph;return o.set(Math.cos(q)*(r+.06*Math.cos(tw)),.06*Math.sin(tw),Math.sin(q)*(r+.06*Math.cos(tw)))};return new THREE.TubeGeometry(c,140,.085,6,true)}
  this.add(strand(0),'#c4ad74',0,y,0,[0,0,0],.3);this.add(strand(PI),'#b09a62',0,y,0,[0,0,0],.3)
  for(let i=0;i<shide;i++){const q=(i+.5)/shide*PI*2-PI/2,x=Math.cos(q)*(r+.1),z=Math.sin(q)*(r+.1),yaw=-q+PI/2
   for(let k=0;k<4;k++)this.add(new THREE.PlaneGeometry(.13,.16),'#ecebe3',x+Math.cos(q)*.01*k+(k%2?.05:-.05)*Math.cos(yaw),y-.2-k*.15,z+(k%2?.05:-.05)*-Math.sin(yaw),[0,yaw,0],0)
   for(let k=0;k<3;k++)this.add(new THREE.ConeGeometry(.03,.35,3).rotateX(PI),'#b8a46c',x+(k-1)*.05,y-.25,z)}
  return this
 },
 komainu(finished=true){
  const R=this.rng_(14),S='#86847c'
  this.box(0,0,0,1.05,.35,.7,tone('#6f6d67',R));this.box(0,.35,0,.9,.4,.58,tone(S,R));this.box(0,.75,0,.98,.06,.64,tone('#77756e',R))
  if(!finished){this.box(0,.81,-.05,.62,.9,.46,tone(S,R),[0,.1,0]);this.box(.05,1.62,.05,.4,.36,.36,tone(S,R),[.1,.3,.05]);for(let i=0;i<6;i++)this.box((R()-.5)*.5,.85+R()*.8,.24,.06,.04,.03,'#5e5c56');this.box(.4,.81,.3,.04,.04,.22,'#7f929c',[0,.4,0]);this.round(0,0,.6);return this}
  const y=.81;this.add(blob(.28,R,.85,.12),S,0,y+.3,-.12);this.add(new THREE.BoxGeometry(.38,.5,.3),S,0,y+.45,.06,[-.25,0,0])
  for(const s of [-1,1]){this.box(s*.11,y,.2,.1,.48,.1,S);this.add(new THREE.SphereGeometry(.07,6,4),S,s*.11,y+.02,.25);this.add(blob(.14,R,.7,.1),S,s*.18,y+.15,-.1)}
  this.add(blob(.24,R,.9,.25),'#7d7b73',0,y+.82,.08);this.box(0,y+.76,.24,.18,.12,.14,S);this.box(0,y+.69,.25,.16,.04,.12,'#5e5c56')
  for(let i=0;i<9;i++){const a=i/9*PI*2;this.add(new THREE.SphereGeometry(.07,6,4),'#7a786f',Math.cos(a)*.2,y+.72+Math.sin(a)*.16,.04-.05*Math.abs(Math.sin(a)))}
  this.add(new THREE.TorusGeometry(.12,.04,5,10,PI*1.3),S,0,y+.56,-.36,[0,PI/2,0])
  this.round(0,0,.6);return this
 },
 shrine(w=3.2,d=3.4,{paint=true,mirror=null}={}){
  const R=this.rng_(15),post=paint?'#9b2f27':'#8a7356',panel=paint?'#a59e8c':'#7d6a50',fh=.7,H=2.3,gr=Math.min(0,this.low(0,0,w/2+.5,d/2+.5))-.1
  this.box(0,gr,0,w+.9,.38-gr,d+.9,tone('#6c6a63',R));this.box(0,.38,0,w+.6,.06,d+.6,'#7d7a72')
  for(const x of [-w/2,0,w/2])for(const z of [-d/2,d/2])this.post(x,z,fh+H,.11,post,.38)
  for(const z of [0])for(const x of [-w/2,w/2])this.post(x,z,fh+H,.11,post,.38)
  this.box(0,fh,0,w+.5,.08,d+.7,'#7a6248');for(let i=0;i<8;i++)this.box(-w/2-.2+i*(w+.4)/7,fh+.08,d/2+.3,.04,.42,.04,post);this.box(0,fh+.5,d/2+.3,w+.4,.05,.06,post)
  for(const [x,z,sx,sz] of [[-w/2,0,.08,d],[w/2,0,.08,d],[0,-d/2,w,.08]])this.box(x,fh+.08,z,sx,H-.1,sz,panel)
  for(const [x,z,sx,sz] of [[-w/2,0,.1,d],[w/2,0,.1,d],[0,-d/2,w,.1],[0,d/2,w,.1]]){this.box(x,fh+.45,z,sx+.02,.07,sz+.02,post);this.box(x,fh+H-.25,z,sx+.02,.12,sz+.02,post)}
  // Lattice doors: a frame, a grid of thin bars, pale paper behind.
  const dw=w*.7;this.box(0,fh+.12,d/2-.02,dw,H-.5,.03,'#c8bfa6');for(let i=0;i<=8;i++)this.box(-dw/2+i*dw/8,fh+.12,d/2+.01,.035,H-.5,.03,DARK);for(let j=0;j<=6;j++)this.box(0,fh+.12+j*(H-.5)/6,d/2+.01,dw,.035,.03,DARK)
  if(mirror){this.add(new THREE.CircleGeometry(.32,20),mirror,0,fh+1.2,d/2+.04,[0,0,0],0,this.lit);this.add(new THREE.TorusGeometry(.34,.04,6,20),'#8a7a50',0,fh+1.2,d/2+.045)}
  for(let i=0;i<4;i++)this.box(0,i*.17-.05+.38-.17*4,d/2+.55+i*.25,1.2,.18,.27,tone('#77746c',R))
  this.roof(w+1.8,d+2.2,1.2,fh+H,'#4c565a')
  for(const s of [-1,1]){this.box(0,fh+H+1.25,s*(d/2+1.05),.07,.9,.07,DARK,[0,0,.6]);this.box(0,fh+H+1.25,s*(d/2+1.05),.07,.9,.07,DARK,[0,0,-.6])}
  for(let i=-2;i<=2;i++)this.add(new THREE.CylinderGeometry(.08,.08,.7,7).rotateX(PI/2),paint?'#b08a30':DARK,i*w*.18,fh+H+1.24,0,[0,PI/2,0])
  this.add(new THREE.TorusGeometry(dw/2,.05,5,16,PI),'#c4ad74',0,fh+H-.35,d/2+.12,[0,0,PI]);for(const x of [-dw/4,dw/4])this.add(new THREE.PlaneGeometry(.12,.3),'#ecebe3',x,fh+H-.75,d/2+.13)
  this.wall(0,0,w/2+.45,d/2+.45);return this
 },
 chest(open=false){
  const R=this.rng_(16),L='#7d2420',I='#4d4b48';this.settle(.45,.3)
  this.box(0,0,0,.9,.5,.55,L);for(const x of [-.32,0,.32])this.box(x,0,0,.06,.52,.57,I);for(const [x,z] of [[-.45,-.28],[.45,-.28],[-.45,.28],[.45,.28]])this.box(x,.02,z,.08,.46,.08,I)
  this.box(0,.18,.285,.14,.14,.02,'#b08a30')
  if(open){this.box(0,.5,-.5,.92,.06,.57,L,[-1.9,0,0]);for(let i=0;i<14;i++)this.add(new THREE.CylinderGeometry(.05,.05,.015,8),'#ffcf6a',(R()-.5)*.7,.44+R()*.08,(R()-.5)*.4,[R(),0,R()],0,this.lit);this.add(new THREE.ConeGeometry(.35,.2,10),'#e0b050',0,.47,0,[0,0,0],0,this.lit)
   for(let i=0;i<10;i++){const a=R()*1.4-.2,d=.4+R()*.5;this.add(new THREE.CylinderGeometry(.045,.045,.012,8),'#ffcf6a',Math.sin(a)*d,this.ground(Math.sin(a)*d,.3+Math.cos(a)*d)+.01,.3+Math.cos(a)*d*.6,[(R()-.5)*.3,0,0],0,this.lit)}}
  else{this.box(0,.5,0,.94,.1,.59,L);this.box(0,.52,0,.96,.04,.04,I)}
  return this.round(0,0,.48)
 },
 crag(r=1,k=0,{color='#565a5d'}={}){
  const g=new THREE.DodecahedronGeometry(r,1),q=g.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i),z=q.getZ(i),j=1+.16*Math.sin(x*3.1+k)+.12*Math.sin(y*4.3+k*2)+.1*Math.sin(z*5.7+k*3);q.setXYZ(i,x*j,y*j*1.15,z*j)}g.computeVertexNormals()
  this.settle(r*.8,r*.8,r*.6);this.add(g,color,0,r*.55,0,[k*.3,k*.7,0],.35);return this.round(0,0,r*.9)
 },
 leafLitter(r=6,n=120,{colors=['#b8322c','#9a2a24','#c8582f','#7d2a22']}={}){
  const R=this.rng_(17)
  for(let i=0;i<n;i++){const a=R()*PI*2,d=Math.sqrt(R())*r,x=Math.cos(a)*d,z=Math.sin(a)*d;this.add(new THREE.PlaneGeometry(.16,.11).rotateX(-PI/2),colors[i%colors.length],x,this.ground(x,z)+.03+.01*R(),z,[(R()-.5)*.3,R()*6,(R()-.5)*.3],0)}
  return this
 },
 mist(w=20,d=8,{y=0,k=.35}={}){
  const R=this.rng_(18),n=Math.ceil(w*d/14)
  for(let i=0;i<n;i++){const x=(R()-.5)*w,z=(R()-.5)*d,s=3+4*R(),c=new THREE.Color('#a6b0b4').multiplyScalar(k*(.5+.6*R()))
   const rings=4,seg=18,p=[],C=[],a=R()*3,tip=(R()-.5)*.3,h=y+R()*3,at=(i,j)=>{const r=i/rings*s,q=j/seg*PI*2,u=Math.cos(q)*r*1.2,v=Math.sin(q)*r*.6;return [x+u*Math.cos(a)-v*Math.sin(a),h+v*tip,z+u*Math.sin(a)+v*Math.cos(a)]}
   for(let i=0;i<rings;i++)for(let j=0;j<seg;j++)for(const [ii,jj] of [[i,j],[i+1,j+1],[i+1,j],[i,j],[i,j+1],[i+1,j+1]]){p.push(...at(ii,jj));const f=(1-ii/rings)**1.5;C.push(c.r*f,c.g*f,c.b*f)}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(p.map((_,i)=>i%3===1?1:0),3));this.raw_(g,this.xl_('mist'))}
  return this
 },
 // Yukimi: three splayed legs and a wide cap that gathers snow.
 yukimi(lit=false,{snow=true}={}){const R=this.rng_(20),S='#7d7b73';this.settle(.4,.4,.3);for(let i=0;i<3;i++){const q=i*2.094;this.box(Math.cos(q)*.34,0,Math.sin(q)*.34,.11,.55,.11,S,[Math.sin(q)*.22,0,-Math.cos(q)*.22])}
  this.add(new THREE.CylinderGeometry(.32,.32,.08,6),S,0,.56,0);this.box(0,.6,0,.36,.32,.36,S);if(lit)this.lamp(0,.76,0);else this.box(0,.66,0,.24,.2,.37,'#3b3936')
  this.add(new THREE.ConeGeometry(.68,.28,6),'#86847c',0,1.07,0);this.add(new THREE.SphereGeometry(.1,6,4),S,0,1.27,0);if(snow){this.add(blob(.58,R,.22,.25),'#dfe4e6',0,1.2,0,[0,R()*3,0],.5);this.add(new THREE.SphereGeometry(.13,6,4),'#e3e7e8',0,1.36,0)}
  return this.round(0,0,.5)},
 toro(lit=true,{tall=1,snow=false,pool=true}={}){
  const R=this.rng_(19),S='#7d7b73',t=tall;this.settle(.35,.35,.4)
  this.add(new THREE.CylinderGeometry(.46,.5,.22,6),tone('#6c6a63',R),0,.11,0);this.add(new THREE.CylinderGeometry(.34,.42,.14,6),S,0,.29,0)
  this.add(new THREE.CylinderGeometry(.12,.15,1.25*t,8),S,0,.36+.625*t,0);for(let i=0;i<3;i++)this.add(new THREE.TorusGeometry(.14,.025,4,8).rotateX(PI/2),'#6c6a63',0,.5+i*.5*t,0)
  const fy=.36+1.25*t;this.add(new THREE.CylinderGeometry(.36,.26,.18,6),S,0,fy+.09,0)
  // The fire box: four corner posts, open windows that glow, a cap with curled corners and a jewel on top.
  for(let i=0;i<6;i++){const a=i/6*PI*2;this.box(Math.cos(a)*.24,fy+.18,Math.sin(a)*.24,.07,.4,.07,S,[0,-a,0])}
  if(lit){this.lamp(0,fy+.38,0);this.add(new THREE.CylinderGeometry(.2,.2,.34,6),'#ffb35a',0,fy+.36,0,[0,0,0],0,this.lit)}else this.add(new THREE.CylinderGeometry(.19,.19,.32,6),'#3b3936',0,fy+.36,0)
  this.add(new THREE.ConeGeometry(.6,.34,6),'#6e6c66',0,fy+.75,0);for(let i=0;i<6;i++){const a=i/6*PI*2;this.add(new THREE.ConeGeometry(.05,.16,4),'#6e6c66',Math.cos(a)*.56,fy+.62,Math.sin(a)*.56,[Math.sin(a)*.9,0,-Math.cos(a)*.9])}
  this.add(new THREE.SphereGeometry(.1,8,6),S,0,fy+1,0);this.add(new THREE.ConeGeometry(.07,.14,8),S,0,fy+1.12,0)
  if(snow)this.add(blob(.5,R,.2,.25),'#dfe4e6',0,fy+.86,0,[0,0,0],.5)
  if(R()<.6)this.box(0,.42,.43,.25,.04,.05,MOSS)
  if(lit&&pool)this.lightPool(2.6,'#ff9a48',.32)
  return this.round(0,0,.48)
 },
})
