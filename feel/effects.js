import * as THREE from 'three'
import {glyphs,atlas,ROWS} from './ascii.js'
const V=THREE.Vector3,MAX=90
// The arc a blade leaves behind.
export class Trail{
 constructor(scene,color){
  const g=new THREE.BufferGeometry(),index=[]
  this.p=new Float32Array(MAX*6);this.uv=new Float32Array(MAX*4);this.a=new Float32Array(MAX*2)
  g.setAttribute('position',new THREE.BufferAttribute(this.p,3));g.setAttribute('uv',new THREE.BufferAttribute(this.uv,2));g.setAttribute('age',new THREE.BufferAttribute(this.a,1))
  for(let i=0;i<MAX-1;i++){const b=i*2;index.push(b,b+1,b+2,b+2,b+1,b+3)}
  g.setIndex(index)
  const mat=glyphs(new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}),{cell:[.045,.075],gap:.35,
   vertexHead:'attribute float age;varying float vAge;',vertex:'vAge=age;',fragmentHead:'varying float vAge;',
   // The outer edge stays solid longest. The inside breaks into characters first.
   fragment:`float e=clamp(vSheet.y/.53,0.,1.),t=clamp(vAge,0.,1.);
    if(vAge>=1.||hash(id+5.)<t*1.5-e*.75)discard;
    float body=.1+.5*e*e+1.2*smoothstep(.86,1.,e);outgoingLight*=body*(1.-t)*(1.-t);`})
  this.mesh=new THREE.Mesh(g,mat);this.mesh.frustumCulled=false;this.mesh.visible=false;scene.add(this.mesh)
  this.list=[];this.along=0
 }
 cut(){if(this.list.length)this.list[this.list.length-1].end=true}
 add(base,tip){
  // Where the blade comes to rest the pictures of it lay on top of each other and burned out to one white patch.
  const l=this.list[this.list.length-1];if(l&&!l.end&&l.tip.distanceTo(tip)<.045&&l.base.distanceTo(base)<.045)return
  if(l&&!l.end)this.along+=l.tip.distanceTo(tip)
  this.list.push({base,tip,age:0,along:this.along});if(this.list.length>MAX)this.list.shift()
 }
 update(dt){
  if(!this.list.length){this.mesh.visible=false;return}
  for(const s of this.list)s.age+=dt/.26
  while(this.list.length&&this.list[0].age>1)this.list.shift()
  this.list.forEach((s,i)=>{
   s.base.toArray(this.p,i*6);s.tip.toArray(this.p,i*6+3);this.uv.set([s.along,0,s.along,s.base.distanceTo(s.tip)],i*4)
   this.a[i*2]=this.a[i*2+1]=s.end?1:s.age
  })
  const g=this.mesh.geometry;g.setDrawRange(0,Math.max(0,this.list.length-1)*6)
  for(const k in g.attributes)g.attributes[k].needsUpdate=true
  this.mesh.visible=this.list.length>1
 }
}
// Blood is written too: solid red blocks with a letter stamped in each. They tumble, land where the ground is, and stay.
const TILES=1500,Q=new THREE.Quaternion(),E_=new THREE.Euler(),M_=new THREE.Matrix4(),S_=new V(),UP=new V(0,1,0)
const stamp=(()=>{const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,512,128);g.fillStyle='#000';g.font='bold 122px "Game Mono",Menlo,monospace';g.textAlign='center';g.textBaseline='middle';[...'@&@#'].forEach((k,i)=>g.fillText(k,64+i*128,66));const t=new THREE.CanvasTexture(c);t.anisotropy=8;return t})()
const isBlood=c=>c.r>.2&&c.g<c.r*.16&&c.b<c.r*.16
class Blood{
 constructor(scene,fx){
  this.fx=fx;this.l=Array.from({length:TILES},()=>({p:new V(),v:new V(),r:new V(),w:new V(),s:0,age:1e9,rest:true}));this.n=0;this.fly=new Set();this.old=0;this.wells=[]
  const g=new THREE.BoxGeometry(1,.42,1);g.setAttribute('tone',this.tone=new THREE.InstancedBufferAttribute(new Float32Array(TILES*2),2))
  this.mesh=new THREE.InstancedMesh(g,new THREE.ShaderMaterial({fog:true,uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{map:{value:null}}]),
   vertexShader:'attribute vec2 tone;varying vec2 vU,vT;varying float vL;\n#include <fog_pars_vertex>\nvoid main(){vU=uv;vT=tone;vec3 n=normalize(mat3(instanceMatrix)*normal);vL=.42+.58*max(0.,dot(n,normalize(vec3(.35,.85,.4))));vec4 mvPosition=viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
   fragmentShader:'uniform sampler2D map;varying vec2 vU,vT;varying float vL;\n#include <fog_pars_fragment>\nvoid main(){vec2 u=vec2((floor(vT.x*4.)+.04+.92*vU.x)/4.,vU.y);float k=texture2D(map,u).r;vec3 c=mix(vec3(.10,.006,.004),vec3(.80,.075,.045)*(.55+.6*vT.y),k)*vL;gl_FragColor=vec4(c,.22);\n#include <fog_fragment>\n}'}),TILES)
  this.mesh.material.uniforms.map.value=stamp;this.mesh.frustumCulled=false;this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);M_.makeScale(0,0,0);for(let i=0;i<TILES;i++)this.mesh.setMatrixAt(i,M_);scene.add(this.mesh)
 }
 floor(x,z,y){const g=this.fx.ground;if(!g)return this.fx.floor;const h=g(x,z);return h>y+1.2?this.fx.floor:h+.02}
 one(p,v,s){const i=this.n++%TILES,t=this.l[i];t.p.copy(p);t.v.copy(v);t.r.set(Math.random()*6,Math.random()*6,Math.random()*6);t.w.set(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(17);t.s=s;t.age=0;t.rest=false;t.hop=0;t.up=Math.random()<.45?.12+.5*Math.random():0;this.fly.add(i);this.tone.setXY(i,Math.random()*.999,Math.random());this.tone.needsUpdate=true}
 spray(at,n,{speed,dir,up,spread}){for(let i=0;i<n;i++){const v=new V(Math.random()-.5,Math.random()*.7-.1,Math.random()-.5).normalize().multiplyScalar(speed*(.2+.6*Math.random()));if(dir)v.addScaledVector(dir,speed*.65*Math.random());v.y+=up*(.4+Math.random());this.one(spread?at.clone().add(new V(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(spread)):at,v,(.055+.075*Math.random()**1.6)*(this.fine||1))}}
 // All of it gone at once.
 clear(){M_.makeScale(0,0,0);for(let i=0;i<TILES;i++){const t=this.l[i];t.age=1e9;t.rest=true;t.s=0;this.mesh.setMatrixAt(i,M_)}this.fly.clear();this.wells=[];this.mesh.instanceMatrix.needsUpdate=true}
 // It keeps coming: blocks well up under him and push outward.
 well(x,y,z,size){this.wells.push({x,y,z,size,t:0,n:Math.round(46*size),k:0})}
 set(i,t,s){E_.set(t.r.x,t.r.y,t.r.z);M_.compose(t.p,Q.setFromEuler(E_),S_.setScalar(s));this.mesh.setMatrixAt(i,M_)}
 update(dt){
  let dirty=false
  for(const w of this.wells){w.t+=dt;const want=Math.min(w.n,Math.ceil(w.n*(1-Math.exp(-w.t*1.1))+w.t));while(w.k<want){const f=w.k++/w.n,a=w.k*2.39996+w.x,r=w.size*(.12+.86*Math.sqrt(f))*(.8+.35*Math.random());this.one(new V(w.x+Math.cos(a)*r*.82,w.y+.09,w.z+Math.sin(a)*r*.82),new V(Math.cos(a)*.5,.5+.5*Math.random(),Math.sin(a)*.5),.07+.07*Math.random())}}
  this.wells=this.wells.filter(w=>w.k<w.n)
  for(const i of this.fly){const t=this.l[i];t.v.y-=11*dt;t.v.x*=1-.7*dt;t.v.z*=1-.7*dt;t.p.addScaledVector(t.v,dt);t.r.addScaledVector(t.w,dt);dirty=true
   const y=this.floor(t.p.x,t.p.z,t.p.y)+(t.up&&this.fx.grass?.(t.p.x,t.p.z)?t.up:0);if(t.p.y<=y+t.s*.2){t.p.y=y+t.s*.2
    if(t.v.y<-2.2&&t.hop++<1){t.v.y*=-.24;t.v.x*=.45;t.v.z*=.45;t.w.multiplyScalar(.4)}
    else{t.rest=true;t.r.set((Math.random()-.5)*.35,t.r.y,(Math.random()-.5)*.35);t.p.y+=Math.random()*.035;this.fly.delete(i)}}
   this.set(i,t,t.s)}
  // They dry up after a while, a few each frame.
  for(let k=0;k<40;k++){const i=this.old++%TILES,t=this.l[i];if(t.age>1e8||!t.rest)continue;t.age+=dt*TILES/40;if(t.age>48){const s=t.s*Math.max(0,1-(t.age-48)/7);this.set(i,t,s);if(s<=0)t.age=1e9;dirty=true}}
  if(dirty)this.mesh.instanceMatrix.needsUpdate=true
 }
}
const SPARKS=1600
// With wooden swords (sparring.js) nobody bleeds: what flies then is dust out of the cloth.
const DRY=new Set(['#ff6a50','#ff3b2e','#ff2f22','#ff4a38','#ff7a66','#d8261c','#e0382c']),DUST='#d9c9a2'
const TINT=new THREE.Color()
export class Effects{
 constructor(scene){
  const g=this.g=new THREE.BufferGeometry(),a=(n,s)=>{const b=new THREE.BufferAttribute(new Float32Array(SPARKS*s),s);g.setAttribute(n,b);return b.array}
  this.p=a('position',3);this.c=a('color',3);this.k=a('kind',3)
  this.s=Array.from({length:SPARKS},()=>({p:new V(),v:new V(),c:new THREE.Color(),g:9,life:0,max:1,size:1,char:0}));this.next=0;this.floor=.03
  this.points=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{atlas:{value:atlas},scale:{value:800}},
   vertexShader:'attribute vec3 color,kind;varying vec3 vC;varying vec2 vK;varying float vR;uniform float scale;void main(){vC=color;vK=kind.xy;vR=(kind.x*2.4+position.x*.7+position.y*1.3)*.5;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(260.,kind.z*(.62+.38*kind.y)*2.7*scale/-m.z);}',
   // White-hot and fat when it is born, then its own colour, then a thin stroke in a deeper hue. A soft light sits round every letter.
   fragmentShader:`uniform sampler2D atlas;varying vec3 vC;varying vec2 vK;varying float vR;void main(){float L=vK.y;if(L<=0.)discard;vec2 c=gl_PointCoord-.5;float d=length(c)*2.;if(d>1.)discard;
    float s=sin(vR),k=cos(vR);vec2 u=mat2(k,-s,s,k)*c*2.7+.5;float ink=0.;if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){float row=L>.42?0.:${(ROWS-1-2).toFixed(1)};ink=smoothstep(.2,.6,texture2D(atlas,vec2((floor(vK.x)+.04+u.x*.92)/16.,(row+1.-u.y)/${ROWS.toFixed(1)})).r);}
    float top=max(vC.r,max(vC.g,vC.b));vec3 deep=vC*vC/max(top,.001),hue=mix(deep,vC,smoothstep(.1,.6,L));hue=mix(hue,vec3(top),pow(L,5.)*.6);
    float halo=pow(1.-d,2.4)*.26*L*top;vec3 o=hue*ink*(.25+1.15*L)+deep*halo;if(max(o.r,max(o.g,o.b))<.004)discard;gl_FragColor=vec4(o,1.);\n#include <colorspace_fragment>\n}`}))
  this.points.frustumCulled=false;scene.add(this.points)
  this.blood=new Blood(scene,this);this.time=0
  // Bright lines that cross a target on contact.
  this.lines=Array.from({length:26},()=>{
   const m=new THREE.Mesh(new THREE.CircleGeometry(.5,4),glyphs(new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,depthTest:false,depthWrite:false,blending:THREE.AdditiveBlending}),{cell:[.085,.13],exact:true,gap:.2,vertex:'vSheet=position.xy*vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz))+vec2(0.,.065);'}))
   m.visible=false;m.life=0;scene.add(m);return m
  });this.line=0
  const blood=glyphs(new THREE.MeshStandardMaterial({color:'#6e1512',roughness:.6}),{cell:[.04,.07],gap:.5,space:'rest',fragment:'if(length(vRest.xz)>.72+.28*hash(floor(normalize(vRest.xz)*4.)))discard;'})
  this.pools=Array.from({length:14},()=>{const m=new THREE.Mesh(new THREE.CircleGeometry(1,18).rotateX(-Math.PI/2),blood);m.visible=false;m.receiveShadow=true;scene.add(m);return m});this.poolAt=0
  this.waves=Array.from({length:6},()=>{const m=new THREE.Mesh(new THREE.RingGeometry(.93,1,48).rotateX(-Math.PI/2),glyphs(new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}),{cell:[.02,.03],space:'rest',gap:.05,exact:true}));m.visible=false;scene.add(m);return m});this.waveAt=0
 }
 // Blood spreads slowly under the fallen.
 pool(x,y,z,size=1){
  const m=this.pools[this.poolAt++%this.pools.length];m.position.set(x,y+.025,z);m.rotation.y=Math.random()*6;m.grow=0;m.size=size*(.42+.2*Math.random());m.visible=true;m.age=0;this.blood.well(x,y,z,size)
 }
 // A ring that runs along the ground.
 ring(at,color,size=5,life=.6){const m=this.waves[this.waveAt++%this.waves.length];m.position.copy(at);m.material.color.set(color);m.size=size;m.life=m.max=life;m.visible=true}
 // thin: nothing hot about it. Thin dark strokes from the start and hardly a light round them (breath, earth, chaff).
 burst(at,{count=24,color='#ffd9a0',speed=5,dir,up=2,size=.11,life=.45,fall=9,spread=0,thin=false}){
  if(this.dry&&DRY.has(color))color=DUST;TINT.set(color);if(count>4&&fall>0&&isBlood(TINT)){this.blood.spray(at,Math.min(46,Math.ceil(count*.75)),{speed,dir,up,spread});count=Math.ceil(count*.35)}
  for(let i=0;i<count;i++){
   const s=this.s[this.next++%SPARKS];s.p.copy(at);s.g=fall;if(spread)s.p.add(new V(Math.random()-.5,(Math.random()-.5)*1.7,Math.random()-.5).multiplyScalar(spread))
   s.v.set(Math.random()-.5,Math.random()*.8-.2,Math.random()-.5).normalize().multiplyScalar(speed*(.25+Math.random()*.75));if(dir)s.v.addScaledVector(dir,speed*.7*Math.random())
   s.v.y+=up*Math.random();s.c.set(color);s.life=life*(.5+Math.random());s.max=thin?s.life/(thin===true?.4:thin):s.life;s.size=size*(.6+Math.random()*.7);s.char=Math.floor(Math.random()*16)
  }
 }
 // What a heavy step throws up: letters that run out low over the ground. (In duels nothing is drawn on the ground any more, no ring either.)
 puff(at,color='#b7a88c',size=3,count=34){TINT.set(color);for(let i=0;i<count;i++){const s=this.s[this.next++%SPARKS],a=Math.random()*Math.PI*2,o=.15+Math.random()*.9,k=.15+Math.random()*Math.random()*1.5;s.p.set(at.x+Math.cos(a)*o,at.y+.05+Math.random()*.12,at.z+Math.sin(a)*o);s.g=1.6;s.v.set(Math.cos(a)*size*1.7*k,.25+Math.random()*1.1,Math.sin(a)*size*1.7*k);s.c.set(color).multiplyScalar(.2+Math.random()*.32);s.life=s.max=.35+Math.random()*.6;s.size=.07+Math.random()*.07;s.char=Math.floor(Math.random()*16)}}
 // Fire that never stops: call it every frame. Fat bright letters at the root, thin strokes that curl away above.
 flame(at,dt,{color='#ff7a2a',core='#ffdca0',size=1,rate=26}={}){
  if(Math.random()<dt*rate)this.burst(at,{count:1,color:core,speed:.25,up:.7*size,fall:-.8,life:.5,size:.17*size,spread:.3*size})
  if(Math.random()<dt*rate)this.burst(at.clone().setY(at.y+.18*size),{count:1,color,speed:.3,up:1.1*size,fall:-1.3,life:.95,size:.125*size,spread:.34*size})
 }
 slash(at,angle,{length=3,width=.13,color='#ffffff',life=.2}={}){
  if(this.dry&&DRY.has(color))color=DUST;const m=this.lines[this.line++%26];m.position.copy(at);m.angle=angle;m.life=m.max=life;m.len=length;m.wide=width;m.material.color.set(color);m.visible=true
 }
 update(dt,camera){
  this.time+=dt;this.blood.update(dt);const T=this.time
  this.s.forEach((s,i)=>{
   if(s.life>0){s.life-=dt;s.v.y-=s.g*dt;s.v.multiplyScalar(1-2.2*dt);if(s.g<1.5){const q=i*1.7;s.v.x+=Math.sin(s.p.y*5.2+T*3.1+q)*2.1*dt;s.v.z+=Math.cos(s.p.y*4.6-T*2.7+q)*2.1*dt}s.p.addScaledVector(s.v,dt);if(s.p.y<this.floor){s.p.y=this.floor;s.v.y*=-.3}}
   s.p.toArray(this.p,i*3);s.c.toArray(this.c,i*3);this.k[i*3]=s.char;this.k[i*3+1]=Math.max(0,s.life/s.max);this.k[i*3+2]=s.size
  })
  for(const k in this.g.attributes)this.g.attributes[k].needsUpdate=true
  for(const m of this.pools)if(m.visible){m.age+=dt;m.grow+=(m.size-m.grow)*Math.min(1,dt*.9);m.scale.setScalar(Math.max(.01,m.grow*Math.max(0,Math.min(1,(40-m.age)/6))));if(m.age>40)m.visible=false}
  for(const m of this.waves)if(m.visible){m.life-=dt;const t=m.life/m.max;m.visible=t>0;m.scale.setScalar(m.size*(1-t*t)+.1);m.material.opacity=Math.max(0,t)}
  for(const m of this.lines)if(m.visible){
   m.life-=dt;const t=m.life/m.max;m.visible=t>0
   m.quaternion.copy(camera.quaternion);m.rotateZ(m.angle);m.scale.set(m.len*(1.25-.25*t),m.wide*2.2*(.35+.65*t),1);m.material.opacity=Math.min(1,t*1.6)
  }
 }
}
