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
  const l=this.list[this.list.length-1];if(l&&!l.end)this.along+=l.tip.distanceTo(tip)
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
const SPARKS=900
export class Effects{
 constructor(scene){
  const g=this.g=new THREE.BufferGeometry(),a=(n,s)=>{const b=new THREE.BufferAttribute(new Float32Array(SPARKS*s),s);g.setAttribute(n,b);return b.array}
  this.p=a('position',3);this.c=a('color',3);this.k=a('kind',3)
  this.s=Array.from({length:SPARKS},()=>({p:new V(),v:new V(),c:new THREE.Color(),g:9,life:0,max:1,size:1,char:0}));this.next=0;this.floor=.03
  this.points=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{atlas:{value:atlas},scale:{value:800}},
   vertexShader:'attribute vec3 color,kind;varying vec3 vC;varying vec2 vK;uniform float scale;void main(){vC=color;vK=kind.xy;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=kind.z*scale/-m.z;}',
   fragmentShader:'uniform sampler2D atlas;varying vec3 vC;varying vec2 vK;void main(){if(vK.y<=0.)discard;vec2 u=gl_PointCoord;float i=texture2D(atlas,vec2((floor(vK.x)+u.x)/16.,(1.-u.y)/'+ROWS.toFixed(1)+')).r;if(i<.2)discard;gl_FragColor=vec4(vC*vK.y*i,1.);\n#include <colorspace_fragment>\n}'}))
  this.points.frustumCulled=false;scene.add(this.points)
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
  const m=this.pools[this.poolAt++%this.pools.length];m.position.set(x,y+.025,z);m.rotation.y=Math.random()*6;m.grow=0;m.size=size*(.7+.5*Math.random());m.visible=true;m.age=0
 }
 // A ring that runs along the ground.
 ring(at,color,size=5,life=.6){const m=this.waves[this.waveAt++%this.waves.length];m.position.copy(at);m.material.color.set(color);m.size=size;m.life=m.max=life;m.visible=true}
 burst(at,{count=24,color='#ffd9a0',speed=5,dir,up=2,size=.11,life=.45,fall=9,spread=0}){
  for(let i=0;i<count;i++){
   const s=this.s[this.next++%SPARKS];s.p.copy(at);s.g=fall;if(spread)s.p.add(new V(Math.random()-.5,(Math.random()-.5)*1.7,Math.random()-.5).multiplyScalar(spread))
   s.v.set(Math.random()-.5,Math.random()*.8-.2,Math.random()-.5).normalize().multiplyScalar(speed*(.25+Math.random()*.75));if(dir)s.v.addScaledVector(dir,speed*.7*Math.random())
   s.v.y+=up*Math.random();s.c.set(color);s.life=s.max=life*(.5+Math.random());s.size=size*(.6+Math.random()*.7);s.char=Math.floor(Math.random()*16)
  }
 }
 slash(at,angle,{length=3,width=.13,color='#ffffff',life=.2}={}){
  const m=this.lines[this.line++%26];m.position.copy(at);m.angle=angle;m.life=m.max=life;m.len=length;m.wide=width;m.material.color.set(color);m.visible=true
 }
 update(dt,camera){
  this.s.forEach((s,i)=>{
   if(s.life>0){s.life-=dt;s.v.y-=s.g*dt;s.v.multiplyScalar(1-2.2*dt);s.p.addScaledVector(s.v,dt);if(s.p.y<this.floor){s.p.y=this.floor;s.v.y*=-.3}}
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
