import * as THREE from 'three'
import {glyphs,hash,hero,pool,atlas,ROWS} from './ascii.js'
import {models,material} from './nature.js'
const FIELD=46,BLADES=120000,SIZE=32,TEX=256
const V=THREE.Vector3
// Ground tint, grass root, grass tip, grass height and tree mix for each region.
// Nearly gray. Only grain, blossom and ash have a color of their own.
const regions={
 sea:['#62686c','#0b1113','#35454b',.1],lake:['#5f676a','#0b1113','#46575a',.5],
 plain:['#6a6a68','#0f1615','#566b66',.5,[['oak',.004],['stone',.002]]],
 forest:['#5c625e','#0c1413','#466058',.42,[['pine',.02],['oak',.012],['stone',.003]]],
 field:['#6c675c','#16150f','#7d7862',.8,[['oak',.0008],['stone',.001]]],
 blossom:['#6a6367','#121113','#5d6a6c',.36,[['blossom',.014],['stone',.002]]],
 snow:['#b4bcc4','#4c555d','#a9b5bf',.14,[['pine',.006],['bare',.003],['stone',.004]]],
 ash:['#665a59','#140d0d','#6d4843',.26,[['bare',.008],['stone',.005]]],
 bamboo:['#626760','#0e1512','#56705a',.34,[['bamboo',.07],['stone',.002]]]
}
const names=Object.keys(regions)
export const rand=(x,y,k=0)=>{let n=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(k,1442695041);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296}
export class World{
 constructor(scene,map){
  this.scene=scene;this.map=map;this.chunks=new Map();this.solids=new Map();this.decks=[];this.queue=[];this.clearings=map.sites.filter(s=>s.icon!=='flower'&&s.icon!=='reed');this.clearings.push({x:442,y:295,r:8},{x:976,y:845,r:7.5})
  scene.background=new THREE.Color('#050808');scene.fog=new THREE.Fog('#050808',24,50)
  this.sky=new THREE.HemisphereLight('#a3b7c4','#2b322f',1.75);scene.add(this.sky)
  this.moon=new THREE.DirectionalLight('#dfe9f2',2.5)
  this.moon.castShadow=true;this.moon.shadow.mapSize.set(2048,2048);this.moon.shadow.bias=-.0006;this.moon.shadow.normalBias=.04
  Object.assign(this.moon.shadow.camera,{left:-17,right:17,top:17,bottom:-17,near:1,far:60})
  scene.add(this.moon,this.moon.target)
  // Height and plants near the player, readable by the grass and water shaders.
  this.data=new Float32Array(TEX*TEX*4);this.near=new THREE.DataTexture(this.data,TEX,TEX,THREE.RGBAFormat,THREE.FloatType)
  this.near.wrapS=this.near.wrapT=THREE.RepeatWrapping
  this.u={time:{value:0},player:hero,center:{value:new V()},gust:{value:new THREE.Vector2()},near:{value:this.near},
   unseen:{value:new V()},tide:{value:0},rings:{value:Array.from({length:8},()=>new V(0,0,-99))}}
  this.ringAt=0;this.lastRing=new V()
  this.groundMaterial=glyphs(new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}),{cell:[.052,.09],gap:.2,land:true,line:0,
   vertexHead:'attribute vec4 cover;varying vec4 vCover;varying float vUp;',vertex:'vCover=cover;vUp=normal.y;vSheet=vec2(position.x,-position.z);',
   fragmentHead:'varying vec4 vCover;varying float vUp;',
   // cover: dirt, paving, planks, snow.
   fragment:`vec2 w=vec2(sheet.x,-sheet.y);
    float patchy=.72+.5*hash(floor(w/vec2(.6,.45)))*.5+.25*sin(w.x*.7+sin(w.y*.5)*2.);
    float drift=sin(w.y*2.1+1.6*sin(w.x*.43)+2.2*sin(w.x*.17+w.y*.21))+.5*sin(w.x*1.1-w.y*.6);
    vec3 base=outgoingLight*patchy*mix(.3,.62*(.4+.6*smoothstep(-1.1,.9,drift))*step(.18*hash(id+71.)+.02,hash(id+73.)),vCover.w);
    float rock=smoothstep(.86,.72,vUp);base=mix(base,outgoingLight*(.35+.8*step(.3,fract(vWorld.y*1.1+.25*sin(w.x*1.3)+.2*hash(floor(w*1.5))))),rock);
    vec2 brick=vec2(1.5,.82);float row=floor(w.y/brick.y);vec2 b=vec2(w.x/brick.x+.5*mod(row,2.)+hash(vec2(row,3.))*.3,w.y/brick.y),bf=fract(b),e=min(bf,1.-bf)*brick;
    float tone=hash(floor(b)+11.);vec3 paved=outgoingLight*mix(0.,.6+.7*tone,smoothstep(.025,.05,min(e.x,e.y)));
    float wear=hash(floor(w/vec2(.31,.22))+4.);vec2 slab=vec2(1.25,.74);float sr=floor(w.y/slab.y);vec2 sb=vec2(w.x/slab.x+hash(vec2(sr,9.)),w.y/slab.y),sf=fract(sb),se=min(sf,1.-sf)*slab;float worn=hash(floor(sb)+23.);vec3 dirt=outgoingLight*(.45+.55*worn)*step(.07,worn)*step(.1*wear,hash(id+61.))*mix(.0,1.,smoothstep(.035,.06,min(se.x,se.y)));
    float pl=fract(w.x/.42+.0*w.y);vec3 earth=outgoingLight*patchy*(.34+.36*hash(floor(w/vec2(.31,.22))+4.))*step(.05,hash(floor(w/vec2(.17,.13))+29.));
    vec3 plank=outgoingLight*mix(0.,.75+.5*hash(vec2(floor(w.x/.42),2.)),smoothstep(.03,.1,min(pl,1.-pl)));
    float ragged=(hash(id+2.)-.5)*.35;
    outgoingLight=mix(base,dirt,smoothstep(.35,.6,vCover.x+ragged));outgoingLight=mix(outgoingLight,earth,smoothstep(.35,.6,-vCover.x+ragged));outgoingLight=mix(outgoingLight,paved,smoothstep(.45,.55,vCover.y+ragged));outgoingLight=mix(outgoingLight,plank,step(.5,vCover.z));`})
  this.makeGrass();this.makeWater();this.makeAir()
  this.wind=new V()
 }
 height(x,z){const d=this.deckAt(x,z),y=this.map.height(x,z);return d?Math.max(d.y,y):y}
 // Piers, stages and floors that stand above the ground.
 deck(d){this.decks.push(d)}
 deckAt(x,z){let best=null;for(const d of this.decks){const dx=x-d.x,dz=z-d.z,c=Math.cos(d.a),s=Math.sin(d.a);if(Math.abs(dx*c-dz*s)<d.hx&&Math.abs(dx*s+dz*c)<d.hz&&(!best||d.y>best.y))best=d}return best}
 open(x,z){return !!this.deckAt(x,z)||this.map.open(x,z)}
 // Is there something solid between two points?
 hidden(a,b,tall=0){const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.5);for(let i=1;i<n;i++){const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n;for(const s of this.solids.get(Math.floor(x/8)+','+Math.floor(z/8))||[]){if(tall&&!s.tall)continue;const dx=x-s.x,dz=z-s.z;if(s.r!==undefined?Math.hypot(dx,dz)<s.r:(()=>{const c=Math.cos(s.a||0),q=Math.sin(s.a||0);return Math.abs(dx*c-dz*q)<s.hx&&Math.abs(dx*q+dz*c)<s.hz})())return true}}return false}
 // ---- solid things ----
 solid(s,owner){
  s.owner=owner;const r=s.r??Math.hypot(s.hx,s.hz)
  for(let i=Math.floor((s.x-r-1)/8);i<=Math.floor((s.x+r+1)/8);i++)for(let j=Math.floor((s.z-r-1)/8);j<=Math.floor((s.z+r+1)/8);j++){const k=i+','+j;if(!this.solids.has(k))this.solids.set(k,[]);this.solids.get(k).push(s)}
 }
 release(owner){this.decks=this.decks.filter(d=>d.owner!==owner);for(const [k,l] of this.solids){const m=l.filter(s=>s.owner!==owner);if(m.length)this.solids.set(k,m);else this.solids.delete(k)}}
 push(p,r){
  for(const s of this.solids.get(Math.floor(p.x/8)+','+Math.floor(p.z/8))||[]){
   const dx=p.x-s.x,dz=p.z-s.z
   if(s.r!==undefined){const d=Math.hypot(dx,dz)||.01,m=s.r+r;if(d<m){p.x+=dx/d*(m-d);p.z+=dz/d*(m-d)}continue}
   const c=Math.cos(s.a||0),n=Math.sin(s.a||0),u=dx*c-dz*n,v=dx*n+dz*c,ox=s.hx+r-Math.abs(u),oz=s.hz+r-Math.abs(v)
   if(ox>0&&oz>0){const a=ox<oz?ox*Math.sign(u||1):0,b=ox<oz?0:oz*Math.sign(v||1);p.x+=a*c+b*n;p.z+=-a*n+b*c}
  }
 }
 // Walk from a to b in short steps, sliding along whatever is in the way. b receives the result.
 sweep(a,b,r){
  let x=a.x,z=a.z;const dx=b.x-x,dz=b.z-z,n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.3)),p={x,z},m=this
  for(let i=0;i<n;i++){
   p.x=x+dx/n;p.z=z+dz/n;this.push(p,r)
   if(!m.open(p.x,p.z)&&m.open(x,z)){if(m.open(p.x,z))p.z=z;else if(m.open(x,p.z))p.x=x;else{p.x=x;p.z=z}}
   x=p.x;z=p.z
  }
  b.x=x;b.z=z
 }
 // ---- ground ----
 build(ci,cj){
  const m=this.map,n=SIZE+1,x0=ci*SIZE,z0=cj*SIZE,P=new Float32Array(n*n*3),N=new Float32Array(n*n*3),C=new Float32Array(n*n*3),K=new Float32Array(n*n*4),index=[],c=new THREE.Color(),q=new V()
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const k=j*n+i,x=x0+i,z=z0+j,h=m.height(x,z),t=m.type(x,z),road=m.road(x,z),kind=m.kind(x,z)
   P.set([x,h,z],k*3);q.set(m.height(x-1,z)-m.height(x+1,z),2,m.height(x,z-1)-m.height(x,z+1)).normalize().toArray(N,k*3)
   c.set(regions[t][0]);if(road>.1){const u=new THREE.Color(kind===1?'#77787a':kind===2?'#7d7266':t==='snow'?'#94989c':'#706d69');c.lerp(u,Math.min(1,road*1.2))}
   if(h<.35)c.lerp(new THREE.Color('#5a564a'),Math.min(1,(.35-h)*3));if(t!=='snow'&&h>46)c.lerp(new THREE.Color('#aab2b8'),Math.min(1,(h-46)/12))
   c.toArray(C,k*3);K.set([kind===0||kind===3?road:kind===4?-road:0,kind===1?road:0,kind===2?road:0,t==='snow'?1:0],k*4)
   if(i<SIZE&&j<SIZE){
    const a=((z%TEX+TEX)%TEX*TEX+(x%TEX+TEX)%TEX)*4
    const bare=Math.max(0,1-road*3)*(h>.35?1:0)*(q.y>.78?1:0)*this.room(x,z,true)
    this.data.set([h,regions[t][3]*bare*(h>50?.3:1),names.indexOf(t),road],a)
    index.push(k,k+n,k+1,k+1,k+n,k+n+1)
   }
  }
  this.near.needsUpdate=true
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('color',new THREE.BufferAttribute(C,3));g.setAttribute('cover',new THREE.BufferAttribute(K,4));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(n*n*2),2));g.setIndex(index)
  const ground=new THREE.Mesh(g,this.groundMaterial);ground.receiveShadow=true
  const group=new THREE.Group();group.add(ground);const key=ci+','+cj
  // Plants are placed by position, so the same tree is always in the same place.
  const found={},M=new THREE.Matrix4(),Q=new THREE.Quaternion(),S=new V(),up=new V(0,1,0)
  for(let j=0;j<SIZE;j+=2)for(let i=0;i<SIZE;i+=2){
   const x=x0+i+2*rand(x0+i,z0+j,1),z=z0+j+2*rand(x0+i,z0+j,2),h=m.height(x,z);if(h<.6||m.road(x,z)>.02)continue
   const slope=m.slope(x,z),room=this.room(x,z);if(room<1&&rand(x*9,z*9,8)>room*.4)continue
   let pick=rand(x0+i,z0+j,3)/4;const mix=regions[m.type(x,z)][4]||[]
   for(const [name,d] of [...mix,['stone',slope>.45?.03:0]]){
    if(pick<d){
     if(slope>.75&&name!=='stone')break
     const s=name==='stone'?.35+1.3*rand(x*7,z*7,4)**2*(slope>.45?1.5:1):.75+.55*rand(x*7,z*7,4)
     M.compose(new V(x,h-(name==='stone'?.1:0),z),Q.setFromAxisAngle(up,6.28*rand(x*5,z*5,5)),S.set(s,s*(.85+.3*rand(x*3,z*3,6)),s));(found[name]||=[]).push(M.clone())
     if(name!=='stone'||s>.5)this.solid({x,z,r:models[name].solid*s},key)
     break
    }
    pick-=d
   }
  }
  for(const name in found){
   const list=found[name],mesh=new THREE.InstancedMesh(models[name].geometry,material,list.length);list.forEach((a,i)=>{mesh.setMatrixAt(i,a);const t=.75+.5*rand(i,ci*31+cj,7);mesh.setColorAt(i,c.setRGB(t,t*(.94+.12*rand(i,cj,9)),t))})
   mesh.castShadow=mesh.receiveShadow=true;mesh.computeBoundingSphere();group.add(mesh)
  }
  this.scene.add(group);this.chunks.set(key,{group,ci,cj})
 }
 // 1 in open country, 0 inside a village, shrine or arena.
 // The wild places keep most of their grass.
 room(x,z,grass){let r=1;for(const s of this.clearings){const d=Math.hypot(s.x-x,s.y-z)/s.r;if(d<1.15)r=Math.min(r,Math.max(grass&&s.wild?Math.min(.62,Math.max(0,(d*s.r-5)/6)):0,(d-.85)/.3))}return r}
 drop(key){
  const c=this.chunks.get(key);this.scene.remove(c.group)
  for(const m of c.group.children)if(m.isInstancedMesh)m.dispose();else m.geometry.dispose()
  this.release(key);this.chunks.delete(key)
 }
 stream(p,all){
  const ci=Math.floor(p.x/SIZE),cj=Math.floor(p.z/SIZE),want=[]
  const R=this.reach||2
  for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++)if(!this.chunks.has((ci+i)+','+(cj+j))){
   const dx=(ci+i+.5)*SIZE-p.x,dz=(cj+j+.5)*SIZE-p.z;want.push([Math.hypot(dx,dz),ci+i,cj+j])
  }
  want.sort((a,b)=>a[0]-b[0]);for(const [,i,j] of all?want:want.slice(0,1))this.build(i,j)
  for(const [key,c] of this.chunks)if(Math.abs(c.ci-ci)>R+1||Math.abs(c.cj-cj)>R+1)this.drop(key)
 }
 makeGrass(){
  const blade=new THREE.BufferGeometry()
  blade.setAttribute('position',new THREE.Float32BufferAttribute([-.5,0,0,.5,0,0,-.5,.5,0,.5,.5,0,-.5,.94,0,.5,.94,0,0,.9,0,-1.5,.95,0,1.5,.95,0,0,1,0],3))
  blade.setAttribute('normal',new THREE.Float32BufferAttribute(Array(10).fill([0,1,0]).flat(),3));blade.setIndex([0,1,2,2,1,3,2,3,4,4,3,5,6,8,7,7,8,9])
  const seed=new Float32Array(BLADES*4);for(let i=0;i<seed.length;i++)seed[i]=Math.random()
  const g=new THREE.InstancedBufferGeometry().copy(blade);g.instanceCount=BLADES;g.setAttribute('seed',new THREE.InstancedBufferAttribute(seed,4))
  this.u.roots={value:names.map(n=>new THREE.Color(regions[n][1]))};this.u.tips={value:names.map(n=>new THREE.Color(regions[n][2]))}
  const mat=new THREE.MeshLambertMaterial({color:'#ffffff',side:THREE.DoubleSide})
  mat.onBeforeCompile=s=>{
   Object.assign(s.uniforms,this.u)
   s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
    attribute vec4 seed;uniform float time;uniform vec3 player,center,unseen;uniform vec2 gust;uniform sampler2D near;uniform vec3 roots[9],tips[9];varying vec3 vTint;${pool}
    vec4 at(ivec2 p){return texelFetch(near,ivec2(p.x&${TEX-1},p.y&${TEX-1}),0);}`)
    .replace('#include <begin_vertex>',`
     vec2 home=seed.xy*${FIELD}.,base=center.xz+mod(home-center.xz,${FIELD}.)-${FIELD/2}.;
     ivec2 c=ivec2(floor(base));vec2 f=fract(base);vec4 A=at(c),B=at(c+ivec2(1,0)),C=at(c+ivec2(0,1)),D=at(c+ivec2(1,1));
     vec4 here=mix(mix(A,B,f.x),mix(C,D,f.x),f.y);int kind=int(A.z);
     float patchy=.55+.45*sin(base.x*.31+1.7*sin(base.y*.17))*sin(base.y*.27);
     float h=here.y*(.55+seed.z)*(.6+.7*patchy);
     float a=seed.w*6.283;vec2 side=vec2(cos(a),sin(a));
     vec2 lean=(seed.zw-.5)*.5+gust*(.5+.5*sin(time*1.9-dot(base,vec2(.35,.22))+seed.z*1.5));
     vec2 away=base-player.xz;float d=length(away);lean+=away/max(d,.05)*1.5*smoothstep(.75,.1,d);{vec2 w=base-unseen.xz;float r=length(w);lean+=w/max(r,.05)*2.4*unseen.y*smoothstep(1.25,.15,r);}
     float t=position.y;
     vec3 transformed=vec3(base.x,0.,base.y);
     transformed.xz+=side*position.x*.015*step(.05,h)+lean*h*t*t;
     transformed.y=here.x-.02+h*t/(1.+.45*dot(lean,lean)*t);
     vTint=mix(roots[kind],tips[kind]*(.7+.6*patchy),.25+.75*t)*(.07+.38*seed.z*seed.z)*lamp(base,player.xz)*(t>.89?1.5:1.);`)
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vTint;').replace('#include <color_fragment>','diffuseColor.rgb*=vTint;')
  }
  this.grass=new THREE.Mesh(g,mat);this.grass.frustumCulled=false;this.grass.receiveShadow=true;this.scene.add(this.grass)
 }
 makeWater(){
  const g=new THREE.PlaneGeometry(130,130,65,65).rotateX(-Math.PI/2)
  const mat=glyphs(new THREE.MeshStandardMaterial({color:'#50707c',roughness:.5,transparent:true,opacity:.9}),{cell:[.07,.11],gap:.3,land:true,uniforms:this.u,
   vertexHead:'uniform float time;uniform vec3 center;varying float vWave;float swell(vec2 p){return sin(p.x*.55+time*1.1)*.5+sin(p.y*.8-time*.9+p.x*.2)*.35+sin((p.x+p.y)*1.7+time*2.)*.15;}',
   vertex:'vec2 wp=position.xz+center.xz;vSheet=vec2(wp.x,-wp.y);vWave=swell(wp);transformed.y+=vWave*.07;',
   fragmentHead:`uniform float time,tide;uniform sampler2D near;uniform vec3 rings[8];varying float vWave;
    float depth(vec2 p){ivec2 c=ivec2(floor(p));vec2 f=fract(p);
     #define AT(o) texelFetch(near,ivec2((c.x+o.x)&${TEX-1},(c.y+o.y)&${TEX-1}),0).x
     return -mix(mix(AT(ivec2(0,0)),AT(ivec2(1,0)),f.x),mix(AT(ivec2(0,1)),AT(ivec2(1,1)),f.x),f.y);}`,
   fragment:`vec2 wp=vWorld.xz;float deep=depth(wp)+tide,lip=smoothstep(.5,0.,deep);
    float crest=smoothstep(.25,.8,vWave+.25*sin(wp.x*3.+wp.y*2.+time*2.3));
    float foam=lip*step(.35,fract(deep*3.4-time*.35+.2*hash(id)));
    float ring=0.;for(int i=0;i<8;i++){float age=time-rings[i].z,r=distance(wp,rings[i].xy);ring+=smoothstep(.12,0.,abs(r-.25-age*1.1))*max(0.,1.-age/1.8)*step(0.,age);}
    outgoingLight*=mix(.22,.5,lip)+crest*.75+foam*1.1+ring*2.2;`})
  this.water=new THREE.Mesh(g,mat);this.water.receiveShadow=true;this.water.frustumCulled=false;this.scene.add(this.water)
 }
 // Petals, snow or ash drifting past, depending on where you are.
 makeAir(){
  const n=420,g=new THREE.BufferGeometry(),s=new Float32Array(n*3);for(let i=0;i<s.length;i++)s[i]=Math.random()
  g.setAttribute('position',new THREE.BufferAttribute(s,3))
  this.air={time:this.u.time,center:this.u.center,wind:this.u.gust,color:{value:new THREE.Color('#d98cab')},amount:{value:0},fall:{value:.5},size:{value:1},atlas:{value:atlas}}
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:this.air,
   vertexShader:`uniform float time,amount,fall,size;uniform vec3 center;uniform vec2 wind;varying float vA,vK;
    void main(){vK=floor(position.x*16.);vec3 box=vec3(30.,9.,30.),p=position*box;p.y-=time*fall*(.6+position.x);p.xz+=wind*time*1.4+vec2(sin(time*.9+position.y*40.),cos(time*.7+position.x*40.))*.5;
     p=mod(p-center,box)-vec3(15.,0.,15.);p+=center;vA=step(position.z*position.x*3.,amount)*smoothstep(0.,1.,p.y-center.y+.3);
     vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=size*(110.+70.*position.y)/-q.z;}`,
   fragmentShader:'uniform vec3 color;uniform sampler2D atlas;varying float vA,vK;void main(){vec2 u=gl_PointCoord;if(vA<.02||texture2D(atlas,vec2((vK+u.x)/16.,(1.-u.y)/'+ROWS.toFixed(1)+')).r<.35)discard;gl_FragColor=vec4(color,.85*vA);\n#include <colorspace_fragment>\n}'})
  this.flakes=new THREE.Points(g,m);this.flakes.frustumCulled=false;this.scene.add(this.flakes)
 }
 // day: 0 midnight, .5 noon. The land is never bright, only less dark.
 daylight(dt){
  const t=this.day??.35,up=Math.max(0,Math.min(1,.5-.62*Math.cos(t*6.283)+.12)),dusk=Math.max(0,1-Math.abs(up-.42)*4),c=this.c_||=[new THREE.Color(),new THREE.Color()]
  const f=this.flood_=(this.flood_||1)+((this.flood||1)-(this.flood_||1))*Math.min(1,dt*1.2);this.sky.intensity=(1.4+1.1*up)*f;this.moon.intensity=(1.9+1.7*up)*f
  c[0].set('#a9bfdd').lerp(c[1].set('#fff3dc'),up).lerp(c[1].set('#ffb98a'),dusk*.45);this.moon.color.copy(c[0]);this.night=1-up
 }
 ripple(x,z){this.u.rings.value[this.ringAt++%8].set(x,z,this.u.time.value)}
 update(time,player,focus,dt=1/60){
  this.stream(player)
  const strength=(.35+.65*Math.max(0,Math.sin(time*.43)*Math.sin(time*.19+1)))*(this.hush?.05:1)
  this.wind.set(2.6,0,-.9).multiplyScalar(strength)
  this.u.time.value=time;hero.value.copy(player);this.u.center.value.copy(focus);this.u.gust.value.set(this.wind.x,this.wind.z).multiplyScalar(.28)
  this.water.position.set(focus.x,this.u.tide.value,focus.z)
  this.moon.target.position.copy(player);this.moon.position.copy(player).add(new V(-11,21,8));this.daylight(dt)
  if(player.y<.12+this.u.tide.value&&this.lastRing.distanceTo(player)>.7){this.lastRing.copy(player);this.ripple(player.x,player.z)}
  const t=this.map.type(player.x,player.z),a=this.air,[color,amount,fall,size]=this.rain?['#b4ccd8',3,13,1.7]:{blossom:['#d98cab',1,.55,1.3],snow:['#e8eef2',3,1.1,1],ash:['#8f7a74',1.6,.35,1],bamboo:['#8fa86a',.35,.5,1.2],forest:['#7c8a5e',.12,.4,1.1]}[t]||['#a99a74',.06,.4,1]
  const k=Math.min(1,dt*.7);a.color.value.lerp(new THREE.Color(color),k);a.amount.value+=(amount-a.amount.value)*k;a.fall.value=fall;a.size.value=size
  const fog=t==='snow'?'#0d1215':t==='ash'?'#0d0707':'#050808';this.scene.fog.color.lerp(new THREE.Color(fog),k);this.scene.background.copy(this.scene.fog.color)
 }
}
