// The sky over the boss arenas (plan/arenas.md §9). The game is always night; nothing else lives up there.
// Red moon: The Far West only (and near Pride's shrine), a disc 140 m from the camera, low in the north-north-east.
// Mountains: layered ridge silhouettes 100-150 m out beyond an arena's backdrop, only within 70 m of its ring.
// Both are fog-free glyph meshes, so they read against the black where the land has gone to fog.
import * as THREE from 'three'
import {glyphs} from './ascii.js'
import {T} from './arenas/props.js'
import {landAt} from './territories.js'
const V=THREE.Vector3,PI=Math.PI,D=PI/180
const flat=o=>new THREE.MeshBasicMaterial({vertexColors:true,fog:false,depthWrite:false,transparent:true,side:THREE.DoubleSide,...o})
// Large letters: these are 100+ m away and must still read as writing.
const moonMat=glyphs(flat({vertexColors:false,color:'#e0482f'}),{cell:[.62,1],space:'rest',gap:.6,uniforms:{time:T},fragmentHead:'uniform float time;',
 fragment:`{vec2 q=vRest.xy/6.5;float r=length(q);
  float n=sin(q.x*7.+1.3)*sin(q.y*6.1-2.)+.6*sin(q.x*13.+q.y*9.+.5)*sin(q.y*11.-q.x*3.)+.4*sin((q.x-q.y)*21.);
  outgoingLight*=(1.-.45*r*r)*(.7+.42*smoothstep(-.9,.9,n));}`})
const haloMat=glyphs(flat({blending:THREE.AdditiveBlending}),{cell:[.3,.5],space:'rest',gap:.62})
const cloudMat=glyphs(flat({}),{cell:[.32,.52],space:'rest',gap:.4})
const ridgeMat=glyphs(flat({}),{cell:[.4,.66],space:'rest',gap:.42,land:true})
const streakMat=glyphs(flat({blending:THREE.AdditiveBlending}),{cell:[.05,.085],space:'rest',gap:.62,uniforms:{time:T},fragmentHead:'uniform float time;',fragment:'outgoingLight*=.65+.5*sin(time*1.7+hash(id+3.)*30.);'})
const colored=(g,f)=>{const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const k=f(p.getX(i),p.getY(i),p.getZ(i));c.set([k.r,k.g,k.b],i*3)}g.setAttribute('color',new THREE.BufferAttribute(c,3));return g}
const C=(h,k=1)=>new THREE.Color(h).multiplyScalar(k)
function moon(){
 const g=new THREE.Group()
 g.add(new THREE.Mesh(new THREE.CircleGeometry(6.5,56),moonMat))
 const halo=colored(new THREE.RingGeometry(6.4,10.5,56,3),(x,y)=>C('#b8402c',.3*Math.max(0,1-(Math.hypot(x,y)-6.4)/4.1)**1.6))
 g.add(new THREE.Mesh(halo,haloMat))
 // Two or three thin cloud bands drift across it, a little nearer than the disc.
 const clouds=[];for(let i=0;i<3;i++){const s=new THREE.Shape(),w=11+5*i,h=1.1+.5*(i%2),n=16;s.moveTo(-w/2,0)
  for(let k=0;k<=n;k++){const t=k/n;s.lineTo(-w/2+w*t,h*(.4+.6*Math.sin(t*PI))*(1+.35*Math.sin(t*19+i*3)))}
  for(let k=n;k>=0;k--){const t=k/n;s.lineTo(-w/2+w*t,-h*.35*Math.sin(t*PI)*(1+.3*Math.sin(t*13+i)))}
  const m=new THREE.Mesh(colored(new THREE.ShapeGeometry(s),(x,y)=>C('#4c5054',.55+.35*Math.max(0,y)/h)),cloudMat);m.position.set(0,[-2.4,1.6,-5.6][i],.6+i*.2);m.userData={w,speed:.25+.12*i,o:i*9};clouds.push(m);g.add(m)}
 g.userData.clouds=clouds;g.renderOrder=-1;g.traverse(o=>o.renderOrder=-1)
 return g
}
// A ring of ridge silhouettes beyond (x,z) toward azimuth `az` (0 north, clockwise), each layer at its own distance.
// layers: [{dist, base (deg above the eye), peaks:[[az offset deg, deg up, width deg]], jag, color, rim}]
function ridges(x,z,eye,az,layers,span=80){
 const g=new THREE.Group()
 for(const L of layers){const N=110,pos=[],col=[],dark=C(L.color||'#34383a',.55),rim=C(L.rim||'#7c8286',.62),deep=C('#121415')
  const elev=a=>{let e=L.base;for(const [o,u,w] of L.peaks||[])e+=u*Math.exp(-(((a-o)/w)**2));const j=L.jag??.4;return e+j*(Math.sin(a*.9+L.dist)*.6+Math.sin(a*2.3+L.dist*.3)*.3+Math.sin(a*5.1)*.15)}
  const at=(a,y)=>{const q=(az+a)*D;return [x+Math.sin(q)*L.dist,y,z-Math.cos(q)*L.dist]}
  for(let i=0;i<N;i++){const a0=-span+2*span*i/N,a1=-span+2*span*(i+1)/N,t0=eye+Math.tan(elev(a0)*D)*L.dist,t1=eye+Math.tan(elev(a1)*D)*L.dist,b=-30
   // Three rows: the bottom fades to near black, a body, and a lighter rim along the ridge.
   const bd=L.band??5,P0=[at(a0,b),at(a0,t0-bd),at(a0,t0)],P1=[at(a1,b),at(a1,t1-bd),at(a1,t1)],cs=[deep,dark,rim]
   for(let r=0;r<2;r++){const q=[P0[r],P1[r],P1[r+1],P0[r],P1[r+1],P0[r+1]],cc=[cs[r],cs[r],cs[r+1],cs[r],cs[r+1],cs[r+1]];q.forEach(p=>pos.push(...p));cc.forEach(c=>col.push(c.r,c.g,c.b))}}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.computeVertexNormals()
  // Letters stand upright on the ridge: the shader lays them by the normal, so every normal faces the viewer's axis.
  const n=geo.attributes.normal,ax=Math.abs(Math.sin(az*D))>.7;for(let i=0;i<n.count;i++)n.setXYZ(i,ax?1:0,0,ax?0:1)
  const m=new THREE.Mesh(geo,ridgeMat);m.renderOrder=-2;m.frustumCulled=false;g.add(m)}
 return g
}
export function sky(land,{moon:M,mountains=[]}={}){
 const scene=land.scene,cam=()=>land.camera,P=land.player
 const disc=moon();disc.visible=false;scene.add(disc);let fade=0
 const hills=mountains.map(o=>{const g=ridges(o.x,o.z,o.y+5.25,o.az,o.layers,o.span);g.visible=false;scene.add(g);return {o,g,k:0}})
 // The pond Pride's shrine registers: the moon lies on it as a broken red streak on the camera→moon line.
 const strokes=new THREE.Group();for(let i=0;i<10;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(1,.15).rotateX(-PI/2),streakMat);m.geometry.setAttribute('color',new THREE.BufferAttribute(new Float32Array(m.geometry.attributes.position.count*3).map((v,i)=>[1,.36,.28][i%3]),3));strokes.add(m)}
 strokes.visible=false;scene.add(strokes);sky.pond=null
 const red=new THREE.Color('#d88a7a'),dir=new V(),tmp=new V()
 land.systems.push(dt=>{
  T.value+=dt;const c=cam();if(!c)return;const p=P.pos
  // Moon: The Far West, or near Pride's shrine.
  let want=0;if(M){const d=Math.hypot(p.x-M.x,p.z-M.z);want=d<220||landAt(p.x,p.z)?.id==='west'?1:0
   fade+=Math.sign(want-fade)*Math.min(Math.abs(want-fade),dt/2);disc.visible=fade>.01
   if(disc.visible){const az=20*D,el=4.5*D;dir.set(Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el));disc.position.copy(c.position).addScaledVector(dir,140);disc.lookAt(c.position)
    disc.traverse(o=>{if(o.material)o.material.opacity=fade});for(const m of disc.userData.clouds){const u=m.userData;m.position.x=((T.value*u.speed+u.o)%(u.w+16))-(u.w+16)/2}}
   // The moonlight takes a little of its colour near the shrine.
   const k=Math.max(0,1-d/120)*.3*fade;if(k>0)land.world.moon.color.lerp(red,k)
   const pd=sky.pond;strokes.visible=false
   if(pd&&disc.visible&&d<60){const ax=Math.sin(20*D),az_=-Math.cos(20*D);let n=0
    // Walk the camera→moon line across the pond's surface and lay strokes where it is over water.
    for(let t=4;t<70&&n<10;t+=.45){const x=c.position.x+ax*t,z=c.position.z+az_*t;if(!pd.inside(x,z))continue;const m=strokes.children[n++];m.position.set(x+(Math.random()-.5)*.02,pd.y+.1,z);m.rotation.y=-20*D;m.scale.set(1.3-.08*n+.3*Math.sin(n*2.1),1,1);m.material.opacity=fade}
    for(let i=n;i<10;i++)strokes.children[i].position.y=-999;strokes.visible=n>0}}
  // Mountains: only near their arena, faded in over a second or two.
  for(const h of hills){const d=Math.hypot(p.x-h.o.x,p.z-h.o.z),w=d<70?1:0;h.k+=Math.sign(w-h.k)*Math.min(Math.abs(w-h.k),dt/1.5);h.g.visible=h.k>.01;if(h.g.visible)h.g.traverse(o=>{if(o.material)o.material.opacity=h.k})}
 })
 return {disc,hills,strokes}
}
