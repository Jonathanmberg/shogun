import * as THREE from 'three'
import {clouds,glyphs,hash,hero,pool,atlas,ROWS,day,pale} from './ascii.js'
import {mirrorHead,mirrorUniforms} from './mirror.js'
import {models,material,stoneMaterial,isKept} from './nature.js'
import {thrift} from './thrift.js'
const FIELD=46,BLADES=120000,SIZE=32,TEX=256,PATCH=10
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
 bamboo:['#626760','#0e1512','#56705a',.34,[['bamboo',.07],['stone',.002]]],
 // The island of the black rock: black stone with a little grass in its cracks.
 stone:['#3f4348','#0a0c0e','#39444a',.12,[['stone',.02]]],
 // The water in front of the temple (stages.js).
 river:['#23292c','#0b1113','#35454b',0],
 // Nothing at all: around a room that has no outside (ship.js).
 void:['#000000','#000000','#000000',0]
}
// The night mist of each land. Dark, but never plain black: far things stand out against it, and no two lands feel the same.
const MIST={sea:'#0a1218',lake:'#0a1317',plain:'#0c1213',forest:'#0b1612',field:'#13110b',blossom:'#150d12',snow:'#161e25',ash:'#180c0a',bamboo:'#0c1710',stone:'#0a1115',river:'#040709',void:'#010102'}
const names=Object.keys(regions)
export const rand=(x,y,k=0)=>{let n=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(k,1442695041);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296}
export class World{
 constructor(scene,map){
  this.scene=scene;this.map=map;this.chunks=new Map();this.solids=new Map();this.held=new Map();this.decks=[];this.floors=new Map();this.queue=[];this.clearings=map.sites.filter(s=>s.icon!=='flower'&&s.icon!=='reed');this.clearings.push({x:360,y:273,r:8},{x:1260,y:750,r:11,wild:true});this.marks=[];this.dirty=new Set()
  scene.background=new THREE.Color('#050808');scene.fog=new THREE.Fog('#050808',24,50)
  this.sky=new THREE.HemisphereLight('#a3b7c4','#2b322f',1.75);scene.add(this.sky)
  this.moon=new THREE.DirectionalLight('#dfe9f2',2.5)
  this.moon.castShadow=true;this.moon.shadow.mapSize.set(2048,2048);this.moon.shadow.bias=-.0006;this.moon.shadow.normalBias=.04
  Object.assign(this.moon.shadow.camera,{left:-17,right:17,top:17,bottom:-17,near:1,far:60})
  scene.add(this.moon,this.moon.target)
  // Height and plants near the player, readable by the grass and water shaders.
  this.data=new Float32Array(TEX*TEX*4);this.near=new THREE.DataTexture(this.data,TEX,TEX,THREE.RGBAFormat,THREE.FloatType)
  this.near.wrapS=this.near.wrapT=THREE.RepeatWrapping
  this.u={time:{value:0},player:hero,center:{value:new V()},gust:{value:new THREE.Vector2()},lane:{value:new THREE.Vector4()},laneW:{value:new V()},near:{value:this.near},
   unseen:{value:new V()},tide:{value:0},rings:{value:Array.from({length:8},()=>new V(0,0,-99))}}
  this.ringAt=0;this.lastRing=new V()
  this.groundMaterial=glyphs(new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}),{cell:[.052,.09],gap:.2,land:true,hill:true,line:0,uniforms:{pale},
   vertexHead:'attribute vec4 cover;varying vec4 vCover;varying float vUp;',vertex:'vCover=cover;vUp=normal.y;vSheet=vec2(position.x,-position.z);',
   // vn: soft value noise, so drifts on snow and slopes wander instead of running in regular sine bands.
   fragmentHead:'uniform float pale;varying vec4 vCover;varying float vUp;float vh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(vh(i),vh(i+vec2(1.,0.)),f.x),mix(vh(i+vec2(0.,1.)),vh(i+1.),f.x),f.y);}',
   // cover: dirt, paving, planks, snow. Mountain trails (kind 3) show as trodden earth like village yards, not slabs.
   fragment:`vec2 w=vec2(sheet.x,-sheet.y);
    float patchy=.72+.5*hash(floor(w/vec2(.6,.45)))*.5+.25*sin(w.x*.7+sin(w.y*.5)*2.);
    float drift=3.*(vn(w*vec2(.23,.31))*.65+vn(w*vec2(.71,.93)+17.)*.35)-1.6;
    vec3 base=outgoingLight*patchy*mix(.3,.62*(.4+.6*smoothstep(-1.1,.9,drift))*mix(.35,1.,step(.18*hash(id+71.)+.02,hash(id+73.))),vCover.w);
    // A storm that turns the whole land white (storm.js): fresh snow, soft drifts, no bare patch left.
    base=mix(base,(vec3(.30,.345,.375)+outgoingLight*.75)*(.72+.42*smoothstep(-1.2,1.,drift)),pale*vCover.w);
    // Rock strata only on real rock faces, and broken by noise so a gentle snow slope never shows contour stripes.
    float rock=smoothstep(.84,.7,vUp)*(1.-.6*vCover.w);base=mix(base,outgoingLight*(.35+.8*step(.3,fract(vWorld.y*1.1+1.2*vn(w*.3)+.45*vn(w*1.4+5.)+.2*hash(floor(w*1.5))))),rock);
    vec2 brick=vec2(1.5,.82);float row=floor(w.y/brick.y);vec2 b=vec2(w.x/brick.x+.5*mod(row,2.)+hash(vec2(row,3.))*.3,w.y/brick.y),bf=fract(b),e=min(bf,1.-bf)*brick;
    float tone=hash(floor(b)+11.);vec3 paved=outgoingLight*mix(.24,.8+.75*tone,smoothstep(.025,.05,min(e.x,e.y)));
    float wear=hash(floor(w/vec2(.31,.22))+4.);vec2 slab=vec2(1.25,.74);float sr=floor(w.y/slab.y);vec2 sb=vec2(w.x/slab.x+hash(vec2(sr,9.)),w.y/slab.y),sf=fract(sb),se=min(sf,1.-sf)*slab;float worn=hash(floor(sb)+23.);vec3 dirt=outgoingLight*(.45+.55*worn)*mix(.42,1.,step(.07,worn))*step(.1*wear,hash(id+61.))*mix(.22,1.,smoothstep(.035,.06,min(se.x,se.y)));
    float pl=fract(w.x/.42+.0*w.y);vec3 earth=outgoingLight*patchy*(.58+.5*hash(floor(w/vec2(.31,.22))+4.))*mix(.35,1.,step(.05,hash(floor(w/vec2(.17,.13))+29.)));
    vec3 plank=outgoingLight*mix(0.,.75+.5*hash(vec2(floor(w.x/.42),2.)),smoothstep(.03,.1,min(pl,1.-pl)));
    float ragged=(hash(id+2.)-.5)*.35;
    float level=smoothstep(.8,.9,vUp);dirt=mix(earth,dirt,level);paved=mix(earth,paved,level);
    outgoingLight=mix(base,dirt,smoothstep(.35,.6,vCover.x+ragged));outgoingLight=mix(outgoingLight,earth,smoothstep(.35,.6,-vCover.x+ragged));outgoingLight=mix(outgoingLight,paved,smoothstep(.45,.55,vCover.y+ragged));outgoingLight=mix(outgoingLight,plank,step(.5,vCover.z));`})
  this.makeGrass();this.makeWater();this.makeAir()
  this.wind=new V()
 }
 height(x,z){const d=this.deckAt(x,z),y=this.map.height(x,z);return d?Math.max(d.y,y):y}
 // Piers, stages and floors that stand above the ground.
 // They are kept in squares of 8 m: the height of the ground is asked for hundreds of times a picture, and thousands of times while a place is built.
 deck(d){this.decks.push(d);d.cos_=Math.cos(d.a);d.sin_=Math.sin(d.a);d.cells_=[];const r=Math.hypot(d.hx,d.hz)
  for(let i=Math.floor((d.x-r)/8);i<=Math.floor((d.x+r)/8);i++)for(let j=Math.floor((d.z-r)/8);j<=Math.floor((d.z+r)/8);j++){const k=i*8192+j,l=this.floors.get(k);d.cells_.push(k);if(l)l.push(d);else this.floors.set(k,[d])}}
 deckAt(x,z){const l=this.floors.get(Math.floor(x/8)*8192+Math.floor(z/8));if(!l)return null;let best=null;for(const d of l){const dx=x-d.x,dz=z-d.z;if(Math.abs(dx*d.cos_-dz*d.sin_)<d.hx&&Math.abs(dx*d.sin_+dz*d.cos_)<d.hz&&(!best||d.y>best.y))best=d}return best}
 open(x,z){return !!this.deckAt(x,z)||this.map.open(x,z)}
 // Is there something solid between two points?
 hidden(a,b,tall=0){const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.5);for(let i=1;i<n;i++){const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n;for(const s of this.solids.get(Math.floor(x/8)+','+Math.floor(z/8))||[]){if(s.low||tall&&!s.tall)continue;const dx=x-s.x,dz=z-s.z;if(s.r!==undefined?Math.hypot(dx,dz)<s.r:(()=>{const c=Math.cos(s.a||0),q=Math.sin(s.a||0);return Math.abs(dx*c-dz*q)<s.hx&&Math.abs(dx*q+dz*c)<s.hz})())return true}}return false}
 // Would somebody this wide be standing in a house, a fence, a cart?
 inside(x,z,r){for(const s of this.solids.get(Math.floor(x/8)+','+Math.floor(z/8))||[]){const dx=x-s.x,dz=z-s.z;if(s.r!==undefined){const m=s.r+r;if(dx*dx+dz*dz<m*m)return true;continue}const c=Math.cos(s.a||0),q=Math.sin(s.a||0);if(Math.abs(dx*c-dz*q)<s.hx+r&&Math.abs(dx*q+dz*c)<s.hz+r)return true}return false}
 // ---- solid things ----
 solid(s,owner){
  s.owner=owner;const r=s.r??Math.hypot(s.hx,s.hz);let mine=this.held.get(owner);if(!mine)this.held.set(owner,mine=new Set())
  for(let i=Math.floor((s.x-r-1)/8);i<=Math.floor((s.x+r+1)/8);i++)for(let j=Math.floor((s.z-r-1)/8);j<=Math.floor((s.z+r+1)/8);j++){const k=i+','+j;mine.add(k);if(!this.solids.has(k))this.solids.set(k,[]);this.solids.get(k).push(s)}
 }
 release(owner){
  const off=this.decks.filter(d=>d.owner===owner);if(off.length){this.decks=this.decks.filter(d=>d.owner!==owner);for(const d of off)for(const k of d.cells_){const l=(this.floors.get(k)||[]).filter(q=>q!==d);if(l.length)this.floors.set(k,l);else this.floors.delete(k)}}
  for(const k of this.held.get(owner)||[]){const m=(this.solids.get(k)||[]).filter(s=>s.owner!==owner);if(m.length)this.solids.set(k,m);else this.solids.delete(k)}this.held.delete(owner)}
 push(p,r){
  for(const s of this.solids.get(Math.floor(p.x/8)+','+Math.floor(p.z/8))||[]){
   let dx=p.x-s.x,dz=p.z-s.z
   // Standing exactly on the centre of something round still gets pushed out.
   if(s.r!==undefined){if(Math.abs(dx)+Math.abs(dz)<1e-4)dx=1e-3;const d=Math.hypot(dx,dz)||.01,m=s.r+r;if(d<m){p.x+=dx/d*(m-d);p.z+=dz/d*(m-d)}continue}
   const c=Math.cos(s.a||0),n=Math.sin(s.a||0),u=dx*c-dz*n,v=dx*n+dz*c,ox=s.hx+r-Math.abs(u),oz=s.hz+r-Math.abs(v)
   if(ox>0&&oz>0){const a=ox<oz?ox*Math.sign(u||1):0,b=ox<oz?0:oz*Math.sign(v||1);p.x+=a*c+b*n;p.z+=-a*n+b*c}
  }
 }
 // Walk from a to b in short steps, sliding along whatever is in the way. b receives the result.
 sweep(a,b,r){
  let x=a.x,z=a.z;const dx=b.x-x,dz=b.z-z,n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.3)),p={x,z},m=this
  for(let i=0;i<n;i++){
   p.x=x+dx/n;p.z=z+dz/n;this.push(p,r)
   // Blocked by a slope too steep to climb: slide along it (the part of the step that runs across the slope), then
   // try each axis, so a bank deflects you rather than stopping you dead like an invisible wall.
   if(!m.can(x,z,p.x,p.z)){const sx=p.x-x,sz=p.z-z,map=m.map,gx=map.height(x+.4,z)-map.height(x-.4,z),gz=map.height(x,z+.4)-map.height(x,z-.4),g=Math.hypot(gx,gz)||1,ux=-gz/g,uz=gx/g,t=sx*ux+sz*uz,cx=x+ux*t,cz=z+uz*t
    if(Math.abs(t)>.004&&m.can(x,z,cx,cz)){p.x=cx;p.z=cz}else if(m.can(x,z,p.x,z))p.z=z;else if(m.can(x,z,x,p.z))p.x=x;else{p.x=x;p.z=z}}
   x=p.x;z=p.z
  }
  b.x=x;b.z=z
 }
 // One short step. Open ground always takes you. Steep rock lets you down or across but never up, so no hilltop is a trap
 // and no cliff can be climbed. Deep water and the map's rim stop you, unless you are already somewhere you shouldn't be.
 // The bake marks the few drops that lead nowhere (a beach under a sea cliff): you stop at their edge instead.
 // A way round for someone chasing across ground they cannot climb (enemies, followers): null while the straight line
 // works; otherwise the next point of a short walk on a 1 m grid, by the same rule as can(), recomputed every 1.5 s.
 detour(who,to,far){
  const p=who.pos;if(far<2.5||far>70){who._det=null;who.walls_=false;return null}
  if(who.blockedFor>.3)who.walls_=true
  if(who.walls_)return this.around(who,to,far)
  let x=p.x,z=p.z,ok=true;const n=Math.ceil(Math.min(far,8)/.6),dx=(to.x-x)/far*.6,dz=(to.z-z)/far*.6
  for(let i=0;i<n&&ok;i++){if(!this.can(x,z,x+dx,z+dz))ok=false;x+=dx;z+=dz}
  if(ok){who._det=null;return null}
  // Only once they stop getting closer: sliding along the bank (sweep) already takes most people round it.
  const now=performance.now(),d=who._det;who._near??={far,t:now}
  if(far<who._near.far-.5)who._near={far,t:now};else if(now-who._near.t<900&&!d)return null
  if(!d||now-d.t>1500||Math.hypot(d.tx-to.x,d.tz-to.z)>4){
   const x0=Math.floor(Math.min(p.x,to.x)-20),z0=Math.floor(Math.min(p.z,to.z)-20),W=Math.min(110,Math.ceil(Math.abs(p.x-to.x))+41),D=Math.min(110,Math.ceil(Math.abs(p.z-to.z))+41),N=W*D
   const at=(x,z)=>{const i=Math.floor(x-x0),j=Math.floor(z-z0);return i<0||j<0||i>=W||j>=D?-1:j*W+i},s=at(p.x,p.z),e=at(to.x,to.z),from=new Int32Array(N).fill(-2)
   let path=null
   if(s>=0&&e>=0){from[s]=-1;const q=[s];for(let h=0;h<q.length&&from[e]===-2;h++){const k=q[h],i=k%W,j=k/W|0,cx=x0+i+.5,cz=z0+j+.5
     for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const ii=i+a,jj=j+b;if(ii<0||jj<0||ii>=W||jj>=D)continue;const m=jj*W+ii;if(from[m]!==-2||!this.can(cx,cz,cx+a,cz+b))continue;from[m]=k;q.push(m)}}
    if(from[e]!==-2){path=[];for(let k=e;k>=0;k=from[k])path.push({x:x0+k%W+.5,z:z0+(k/W|0)+.5});path.reverse()}}
   who._det={t:now,tx:to.x,tz:to.z,path,i:0}
  }
  const q=who._det.path;if(!q)return null
  let i=who._det.i;while(i<q.length-1&&Math.hypot(q[i].x-p.x,q[i].z-p.z)<1.6)i++;who._det.i=i
  const clear=(t)=>{let x=p.x,z=p.z;const L=Math.hypot(t.x-x,t.z-z),n=Math.max(1,Math.ceil(L/.3));for(let k=0;k<n;k++){const nx=x+(t.x-p.x)/n,nz=z+(t.z-p.z)/n;if(!this.can(x,z,nx,nz))return false;x=nx;z=nz}return true}
  for(let j=Math.min(q.length-1,i+10);j>i;j--)if(clear(q[j]))return q[j]
  return q[i]
 }
 // The same round houses, fences and carts, for somebody who has run into one (blockedFor, fighter.js): half a metre at a time and
 // as wide as he is, until the straight way is free again.
 around(who,to,far){
  const p=who.pos,R=.32*(who.size||1)-.02,S=.5,M=10,free=()=>{who.walls_=false;who._det=null;return null};if(far>45)return free()
  // Nothing in the way from a to b (the first skip metres and everything past most do not count).
  const line=(ax,az,bx,bz,most=99,skip=0)=>{const L=Math.hypot(bx-ax,bz-az),l=Math.min(L,most),n=Math.max(1,Math.ceil(l/.3));let x=ax,z=az;for(let k=1;k<=n;k++){const t=k/n*l/(L||1),nx=ax+(bx-ax)*t,nz=az+(bz-az)*t;if(!this.can(x,z,nx,nz)||t*L>skip&&this.inside(nx,nz,R))return false;x=nx;z=nz}return true}
  if(line(p.x,p.z,to.x,to.z,Math.min(14,far-.8),.3))return free()
  const now=performance.now();let d=who._det
  if(!d||!d.walls||now-d.t>(d.path?1500:3000)||Math.hypot(d.tx-to.x,d.tz-to.z)>3){
   const x0=Math.min(p.x,to.x)-M,z0=Math.min(p.z,to.z)-M,W=Math.ceil((Math.abs(p.x-to.x)+2*M)/S),D=Math.ceil((Math.abs(p.z-to.z)+2*M)/S),from=new Int32Array(W*D).fill(-2),kind=new Int8Array(W*D),q=[]
   const X=k=>x0+(k%W+.5)*S,Z=k=>z0+((k/W|0)+.5)*S,at=(x,z)=>{const i=Math.floor((x-x0)/S),j=Math.floor((z-z0)/S);return i<0||j<0||i>=W||j>=D?-1:j*W+i}
   // 1 open, 2 something stands there, 3 ground that depends on where you come from (can).
   const what=k=>kind[k]||(kind[k]=this.inside(X(k),Z(k),R)?2:this.map.stop(X(k),Z(k))||!this.open(X(k),Z(k))?3:1)
   for(let a=-2;a<3;a++)for(let b=-2;b<3;b++){const k=at(p.x+a*S,p.z+b*S);if(k>=0&&from[k]===-2&&what(k)!==2&&line(p.x,p.z,X(k),Z(k),99,.3)){from[k]=-1;q.push(k)}}
   let end=-1;for(let h=0;h<q.length&&h<9000;h++){const k=q[h],x=X(k),z=Z(k),L=Math.hypot(x-to.x,z-to.z);if(L<1.6&&line(x,z,to.x,to.z,Math.max(.05,L-.6))){end=k;break}
    const i=k%W,j=k/W|0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const ii=i+a,jj=j+b;if(ii<0||jj<0||ii>=W||jj>=D)continue;const m=jj*W+ii;if(from[m]!==-2)continue;const w=what(m);if(w===2||w===3&&!this.can(x,z,X(m),Z(m)))continue;from[m]=k;q.push(m)}}
   let path=null;if(end>=0){path=[];for(let k=end;k>=0;k=from[k])path.push({x:X(k),z:Z(k)});path.reverse()}
   d=who._det={t:now,tx:to.x,tz:to.z,path,i:0,walls:true}
  }
  const q=d.path;if(!q)return null
  while(d.i<q.length-1&&Math.hypot(q[d.i].x-p.x,q[d.i].z-p.z)<.6)d.i++
  for(let j=Math.min(q.length-1,d.i+18);j>d.i;j--)if(line(p.x,p.z,q[j].x,q[j].z,99,.3))return q[j]
  return q[d.i]
 }
 can(x,z,px,pz){
  if(this.map.stop(px,pz)&&!this.map.stop(x,z)&&!this.deckAt(px,pz))return false
  if(this.open(px,pz))return true
  const m=this.map,dry=m.height(px,pz)>-.45&&px>4&&pz>4&&px<m.width-4&&pz<m.depth-4
  if(!dry)return !this.open(x,z)&&!(m.height(x,z)>-.45)
  return m.height(px,pz)<=this.height(x,z)+.08*Math.hypot(px-x,pz-z)+.012
 }
 // ---- ground ----
 // A piece of ground takes far longer than a frame. all: at once (a teleport). Else a few milliseconds a frame until it is done.
 build(ci,cj){for(const _ of this.make(ci,cj));}
 *make(ci,cj){
  const near=this.clearings.filter(s=>{const d=Math.hypot(Math.max(0,Math.abs(s.x-(ci+.5)*SIZE)-SIZE/2),Math.max(0,Math.abs(s.y-(cj+.5)*SIZE)-SIZE/2));return d<s.r*1.95+2}),solids=[]
  const m=this.map,n=SIZE+1,x0=ci*SIZE,z0=cj*SIZE,YD=this.yards(x0,z0),P=new Float32Array(n*n*3),N=new Float32Array(n*n*3),C=new Float32Array(n*n*3),K=new Float32Array(n*n*4),index=[],c=new THREE.Color(),q=new V()
  for(let j=0;j<n;j++){if(j%3===2)yield;for(let i=0;i<n;i++){
   const k=j*n+i,x=x0+i,z=z0+j,h=m.height(x,z),t=m.type(x,z),road=m.road(x,z),kind=m.kind(x,z)
   P.set([x,h,z],k*3);q.set(m.height(x-1,z)-m.height(x+1,z),2,m.height(x,z-1)-m.height(x,z+1)).normalize().toArray(N,k*3)
   c.set(regions[t][0]);if(road>.1){const u=new THREE.Color(kind===1?'#77787a':kind===2?'#7d7266':t==='snow'?'#94989c':'#706d69');c.lerp(u,Math.min(1,road*1.2))}
   if(h<.35)c.lerp(new THREE.Color('#5a564a'),Math.min(1,(.35-h)*3));if(t!=='snow'&&h>46)c.lerp(new THREE.Color('#aab2b8'),Math.min(1,(h-46)/12))
   const rm=this.room(x,z,true,near),g=rm<1?this.yard(x,z,rm,c,YD):(this.tuft_=0);c.toArray(C,k*3);K.set([kind===0?(road>.05?road:-g):kind===3||kind===4?-Math.max(road,g):-g,kind===1?road:0,kind===2?road:0,t==='snow'?1:0],k*4)
   if(i<SIZE&&j<SIZE){
    const a=((z%TEX+TEX)%TEX*TEX+(x%TEX+TEX)%TEX)*4
    const wet=m.creekAt?.(x,z),bare=(m.stop?.(x,z)||m.stage&&m.bare(x,z)||wet&&wet[0]<4.5&&h<wet[1]+.8?0:1)*Math.max(0,1-road*5)*(h>.35?1:0)*(q.y>.84?1:0)*Math.max(rm,this.tuft_)
    this.data.set([h,regions[t][3]*bare*(h>50?.3:1),names.indexOf(t),road],a)
    index.push(k,k+n,k+1,k+1,k+n,k+n+1)
   }
  }}
  this.near.needsUpdate=true;yield
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('color',new THREE.BufferAttribute(C,3));g.setAttribute('cover',new THREE.BufferAttribute(K,4));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(n*n*2),2));g.setIndex(index)
  const ground=new THREE.Mesh(g,this.groundMaterial);ground.receiveShadow=true
  const group=new THREE.Group();group.add(ground);const key=ci+','+cj
  // Plants are placed by position, so the same tree is always in the same place.
  const found={},M=new THREE.Matrix4(),Q=new THREE.Quaternion(),S=new V(),up=new V(0,1,0)
  for(let j=0;j<SIZE;j+=2){if(j%4===2)yield;for(let i=0;i<SIZE;i+=2){
   const x=x0+i+2*rand(x0+i,z0+j,1),z=z0+j+2*rand(x0+i,z0+j,2),h=m.height(x,z);if(h<.6||m.road(x,z)>.02||m.bare?.(x,z)||m.stop?.(x,z)||(m.creekAt?.(x,z)?.[0]??99)<3.5||isKept(x,z,1.4))continue
   const slope=m.slope(x,z),room=this.room(x,z,false,near);if(room<1&&rand(x*9,z*9,8)>room*.4)continue
   let pick=rand(x0+i,z0+j,3)/4;const mix=regions[m.type(x,z)][4]||[]
   for(const [name,d] of [...mix,['stone',slope>.45?.03:0]]){
    if(pick<d){
     if(slope>.75&&name!=='stone')break
     const s=name==='stone'?.35+1.3*rand(x*7,z*7,4)**2*(slope>.45?1.5:1):.75+.55*rand(x*7,z*7,4)
     Q.setFromAxisAngle(up,6.28*rand(x*5,z*5,5))
     // Stones lie along the slope and sit into it, so no edge hangs over the ground below.
     let y=h;if(name==='stone'){const r=Math.max(1,s),gx=(m.height(x+r,z)-m.height(x-r,z))/(2*r),gz=(m.height(x,z+r)-m.height(x,z-r))/(2*r);const bend=Math.max(...[[1,1],[1,-1],[-1,1],[-1,-1]].map(([u,v])=>Math.abs(m.height(x+u*r*.7,z+v*r*.7)-h-(u*gx+v*gz)*r*.7)));if(bend>.45*s+.2)break;Q.premultiply(new THREE.Quaternion().setFromUnitVectors(up,new V(-gx,1,-gz).normalize()));y=h-.1-s*(.18*Math.min(1,Math.hypot(gx,gz)*2)+.5*Math.min(bend,.6*s)/Math.max(s,.01))}
     M.compose(new V(x,y,z),Q,S.set(s,s*(.85+.3*rand(x*3,z*3,6)),s));(found[name]||=[]).push(M.clone())
     if(name!=='stone'||s>.5)solids.push({x,z,r:models[name].solid*s})
     break
    }
    pick-=d
   }
  }}
  for(const name in found){
   const list=found[name],mesh=new THREE.InstancedMesh(models[name].geometry,name==='stone'?stoneMaterial:material,list.length);list.forEach((a,i)=>{mesh.setMatrixAt(i,a);const t=.75+.5*rand(i,ci*31+cj,7);mesh.setColorAt(i,c.setRGB(t,t*(.94+.12*rand(i,cj,9)),t))})
   mesh.castShadow=mesh.receiveShadow=true;mesh.computeBoundingSphere();group.add(mesh)
  }
  // Rebuilt: the old piece goes in the same moment the new one comes.
  if(this.chunks.has(key))this.drop(key);for(const s of solids)this.solid(s,key)
  this.scene.add(group);this.chunks.set(key,{group,ci,cj})
 }
 // 1 in open country, 0 inside a village, shrine or arena.
 // The wild places keep most of their grass.
  // A clearing's edge wanders and fades over a few metres, so no arena or yard is a stamped oval in the grass.
 room(x,z,grass,near=this.clearings){let r=1;for(const s of near){const fx=s.x-x,fz=s.y-z;if(fx*fx+fz*fz>3.7*s.r*s.r)continue;const q=Math.atan2(z-s.y,x-s.x),d=Math.hypot(s.x-x,s.y-z)/s.r*(1+.14*Math.sin(q*3+s.x)+.08*Math.sin(q*7+s.y)+.07*Math.sin(x*.41+z*.37));if(d<1.35)r=Math.min(r,Math.max(grass&&s.wild&&s.icon!=='village'&&s.kind!=='camp'&&s.kind!=='scene'?Math.min(.62,Math.max(0,(d*s.r-5)/6)):0,(d-.78)/.5))}return r}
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
  want.sort((a,b)=>a[0]-b[0]);if(all){this.job=null;for(const [,i,j] of want)this.build(i,j)}
  // One piece at a time. Right under your feet it cannot wait.
  if(!all){if(want.length&&want[0][0]<SIZE*.8){const k=want[0];if(this.job?.key===k[1]+','+k[2]){for(const _ of this.job.g);this.job=null}else this.build(k[1],k[2])}
   else{if(!this.job){let k=want[0]&&want[0][1]+','+want[0][2];if(!k&&this.dirty.size){k=this.dirty.values().next().value;this.dirty.delete(k);if(!this.chunks.has(k))k=null}if(k){const [a,b]=k.split(',').map(Number);this.job={key:k,g:this.make(a,b)}}}
    if(this.job){const t=performance.now();do{if(this.job.g.next().done){this.job=null;break}}while(performance.now()-t<2.5)}}}
  for(const [key,c] of this.chunks)if(Math.abs(c.ci-ci)>R+1||Math.abs(c.cj-cj)>R+1)this.drop(key)
  // Chunks under a place that was just built get their yards (paths, damp, tufts): rebuilt the same way, above.
 }
 // ---- yards ----
 // Houses and wells report themselves (structures.js); the ground under a settlement then shows worn paths
 // door to well and well to road, a dark damp ring round each well, short tufts along house walls, and a scuffed edge.
 mark(o){if(this.marks.some(q=>q.kind===o.kind&&Math.abs(q.x-o.x)<.3&&Math.abs(q.z-o.z)<.3))return
  this.marks.push(o);const r=o.kind==='well'?52:48
  for(let i=Math.floor((o.x-r)/SIZE);i<=Math.floor((o.x+r)/SIZE);i++)for(let j=Math.floor((o.z-r)/SIZE);j<=Math.floor((o.z+r)/SIZE);j++)if(this.chunks.has(i+','+j))this.dirty.add(i+','+j)}
 yards(x0,z0){if(this.noYards)return null
  const near=(o,r)=>o.x>x0-r&&o.x<x0+SIZE+r&&o.z>z0-r&&o.z<z0+SIZE+r,L=this.marks.filter(o=>near(o,56));if(!L.length)return null
  const wells=L.filter(o=>o.kind==='well'),houses=L.filter(o=>o.kind==='house'),segs=[]
  const road=(x,z,most)=>{let b=null,bd=most;for(const r of this.map.roads||[])for(const [px,pz] of r.points){const d=Math.hypot(px-x,pz-z);if(d<bd){bd=d;b=[px,pz]}}return b}
  for(const h of houses){let t=null,bd=45;for(const w of wells){const d=Math.hypot(w.x-h.at[0],w.z-h.at[1]);if(d<bd){bd=d;t=[w.x,w.z]}}t=t||road(h.at[0],h.at[1],35);if(t)segs.push([h.at[0],h.at[1],t[0],t[1]])}
  for(const w of wells){const t=road(w.x,w.z,50);if(t)segs.push([w.x,w.z,t[0],t[1]])}
  return {wells:wells.filter(o=>near(o,6)),houses:houses.filter(o=>near(o,4)),segs:segs.filter(([a,b,c,d])=>Math.max(a,c)>x0-3&&Math.min(a,c)<x0+SIZE+3&&Math.max(b,d)>z0-3&&Math.min(b,d)<z0+SIZE+3)}
 }
 yard(x,z,rm,c,S){if(this.noYards){this.tuft_=0;return 0}
  const ss=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)},inside=1-rm
  // Packed and bare ground in loose patches, so a yard is never one flat field.
  const n=.5+.25*Math.sin(x*.21+1.7*Math.sin(z*.17))*Math.sin(z*.23+.6*Math.sin(x*.11))+.25*Math.sin(x*.53-z*.41+Math.sin(z*.37)),hz=rand(x,z,41)
  c.multiplyScalar(1+inside*(.5*n-.18));let g=inside*(n>.62?ss(.62,.8,n)*.7:0),tuft=0
  // Scuffed edge: bare earth breaks into the grass in flecks where the yard ends.
  if(rm>.08&&rm<.92&&hz>.45)g=Math.max(g,.62)
  if(S){
   for(const [ax,az,bx,bz] of S.segs){const dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1))),wob=.45*Math.sin((ax+bz)*.7+t*9.)+.25*Math.sin(x*1.3+z*.9),d=Math.hypot(ax+dx*t-x,az+dz*t-z)+wob*.6
    const p=ss(1.25,.35,d)*(1-.25*hz);if(p>0){g=Math.max(g,p);c.lerp(this.c_path||=new THREE.Color('#b4a586'),.6*p)}}
   for(const w of S.wells){const d=Math.hypot(w.x-x,w.z-z)+.7*Math.sin(Math.atan2(z-w.z,x-w.x)*3+w.x)+.35*hz,dm=ss(3.6,1.4,d);if(dm>0){c.multiplyScalar(1-.55*dm);g=Math.max(g,.75*dm)}}
   for(const h of S.houses){const rx=x-h.x,rz=z-h.z,lx=rx*h.ux[0]+rz*h.ux[1],lz=rx*h.uz[0]+rz*h.uz[1],e=Math.hypot(Math.max(0,Math.abs(lx)-h.w/2),Math.max(0,Math.abs(lz)-h.d/2))
    if(e>.1&&e<1.15&&!(lz>0&&Math.abs(lx)<h.door/2+.8)&&hz>.3)tuft=Math.max(tuft,.32+.25*rand(x,z,43))}
  }
  this.tuft_=tuft*(1-ss(.3,.6,g));return g}
 makeGrass(){
  const blade=new THREE.BufferGeometry()
  blade.setAttribute('position',new THREE.Float32BufferAttribute([-.5,0,0,.5,0,0,-.5,.5,0,.5,.5,0,-.5,.94,0,.5,.94,0,0,.9,0,-1.5,.95,0,1.5,.95,0,0,1,0],3))
  blade.setAttribute('normal',new THREE.Float32BufferAttribute(Array(10).fill([0,1,0]).flat(),3));blade.setIndex([0,1,2,2,1,3,2,3,4,4,3,5,6,8,7,7,8,9])
  // The blades lie sorted by the patch they stand in (PATCH x PATCH over the field), so each picture only asks for the patches it can show (mow, below).
  const loose=new Float32Array(BLADES*4),seed=new Float32Array(BLADES*4),first=this.first=new Uint32Array(PATCH*PATCH+1);for(let i=0;i<loose.length;i++)loose[i]=Math.random()
  const patch=i=>Math.min(PATCH-1,loose[i*4+1]*PATCH|0)*PATCH+Math.min(PATCH-1,loose[i*4]*PATCH|0)
  for(let i=0;i<BLADES;i++)first[patch(i)+1]++;for(let i=0;i<PATCH*PATCH;i++)first[i+1]+=first[i]
  {const next=first.slice();for(let i=0;i<BLADES;i++){const k=next[patch(i)]++*4;for(let e=0;e<4;e++)seed[k+e]=loose[i*4+e]}}
  const blades=new THREE.InstancedInterleavedBuffer(seed,4)
  this.u.roots={value:names.map(n=>new THREE.Color(regions[n][1]))};this.u.tips={value:names.map(n=>new THREE.Color(regions[n][2]))}
  const mat=new THREE.MeshLambertMaterial({color:'#ffffff',side:THREE.DoubleSide});mat.holes=false
  mat.onBeforeCompile=s=>{
   Object.assign(s.uniforms,this.u,{day})
   s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
    attribute vec4 seed;uniform float time;uniform vec3 player,center,unseen;uniform vec2 gust;uniform vec4 lane;uniform vec3 laneW;uniform sampler2D near;uniform vec3 roots[${names.length}],tips[${names.length}];varying vec3 vTint;uniform float day;${pool}
    vec4 at(ivec2 p){return texelFetch(near,ivec2(p.x&${TEX-1},p.y&${TEX-1}),0);}`)
    .replace('#include <begin_vertex>',`
     vec2 home=seed.xy*${FIELD}.,base=center.xz+mod(home-center.xz,${FIELD}.)-${FIELD/2}.;
     ivec2 c=ivec2(floor(base));vec2 f=fract(base);vec4 A=at(c),B=at(c+ivec2(1,0)),C=at(c+ivec2(0,1)),D=at(c+ivec2(1,1));
     vec4 here=mix(mix(A,B,f.x),mix(C,D,f.x),f.y);int kind=int(A.z);
     float patchy=.55+.45*sin(base.x*.31+1.7*sin(base.y*.17))*sin(base.y*.27);
     float h=here.y*(.55+seed.z)*(.6+.7*patchy);
     float a=seed.w*6.283;vec2 side=vec2(cos(a),sin(a));
     vec2 lean=(seed.zw-.5)*.5+gust*(.5+.5*sin(time*1.9-dot(base,vec2(.35,.22))+seed.z*1.5));
     // A guiding gust (way.js) runs down the path: the grass under its front bends the way it blows.
     if(laneW.z>.001){vec2 ab=lane.zw-lane.xy;float q=clamp(dot(base-lane.xy,ab)/max(dot(ab,ab),.01),0.,1.);lean+=laneW.xy*laneW.z*smoothstep(3.8,.6,length(base-lane.xy-ab*q))*(.4+.6*q)*(.8+.4*seed.z);}
     vec2 away=base-player.xz;float d=length(away);lean+=away/max(d,.05)*1.5*smoothstep(.75,.1,d);{vec2 w=base-unseen.xz;float r=length(w);lean+=w/max(r,.05)*2.4*unseen.y*smoothstep(1.25,.15,r);}
     float t=position.y;
     vec3 transformed=vec3(base.x,0.,base.y);
     transformed.xz+=side*position.x*.015*step(.05,h)+lean*h*t*t;
     transformed.y=here.x-.02+h*t/(1.+.45*dot(lean,lean)*t);
     vTint=mix(roots[kind],tips[kind]*(.7+.6*patchy),.25+.75*t)*(.07+.38*seed.z*seed.z)*lamp(base,player.xz)*(t>.89?1.5:1.);`)
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vTint;').replace('#include <color_fragment>','diffuseColor.rgb*=vTint;')
  }
  this.grass=new THREE.Group();this.grass.material=mat
  for(let k=0;k<PATCH*PATCH;k++){
   const g=new THREE.InstancedBufferGeometry();g.index=blade.index;g.setAttribute('position',blade.attributes.position);g.setAttribute('normal',blade.attributes.normal)
   g.setAttribute('seed',new THREE.InterleavedBufferAttribute(blades,4,first[k]*4));g.instanceCount=0
   const m=new THREE.Mesh(g,mat);m.frustumCulled=false;m.matrixAutoUpdate=false;m.receiveShadow=true;m.visible=false;this.grass.add(m)
  }
  this.scene.add(this.grass);const was=this.scene.onBeforeRender,mow=this.mow.bind(this);this.scene.onBeforeRender=function(r,s,camera,...rest){was?.call(this,r,s,camera,...rest);mow(camera)}
 }
 // Only the patches of grass this camera can see, and only where grass grows at all. Two thirds of the blades stood behind the camera
 // or on bare ground and were worked out for nothing. Neighbours in a row go in one draw. thrift.on=false draws them all (for tests).
 mow(camera){
  const tiles=this.grass.children,first=this.first,P=PATCH,N=P*P,M=this.mown||={lo:new Float32Array(N),hi:new Float32Array(N),tall:new Float32Array(N),see:new Uint8Array(N),span:[[],[]],at:new V(1e9,0,0),version:-1,blades:0,draws:0,view:new THREE.Frustum(),m:new THREE.Matrix4()}
  if(!this.grass.visible)return
  for(const t of tiles)t.visible=false
  M.blades=M.draws=0;const show=(a,b)=>{const t=tiles[a];t.visible=true;t.geometry.instanceCount=first[b+1]-first[a];M.blades+=t.geometry.instanceCount;M.draws++}
  if(!thrift.on)return show(0,N-1)
  const c=this.u.center.value,s=FIELD/P,D=this.data,far=FIELD/2
  // Where each row and column of patches lies now. The field moves with the player, so one of them can be cut in two, one half at each end.
  for(const [e,at] of [[0,c.x],[1,c.z]])for(let i=0;i<P;i++){const u=((i*s-at)%FIELD+FIELD)%FIELD,l=(M.span[e][i]||=[0,0,0,0,0]);l[0]=1;l[1]=at-far+u;l[2]=l[1]+s;if(u+s>FIELD){l[0]=2;l[2]=at+far;l[3]=at-far;l[4]=at-far+u+s-FIELD}}
  if(M.version!==this.near.version||Math.hypot(M.at.x-c.x,M.at.z-c.z)>.5){
   M.version=this.near.version;M.at.copy(c)
   for(let k=0;k<N;k++){
    const X=M.span[0][k%P],Z=M.span[1][k/P|0];let lo=1e9,hi=-1e9,tall=0
    for(let i=0;i<X[0];i++)for(let j=0;j<Z[0];j++)for(let z=Math.floor(Z[1+j*2])-1,z1=Math.ceil(Z[2+j*2])+1;z<=z1;z++)for(let x=Math.floor(X[1+i*2])-1,x1=Math.ceil(X[2+i*2])+1;x<=x1;x++){const q=((z&TEX-1)*TEX+(x&TEX-1))*4,y=D[q],h=D[q+1];if(y<lo)lo=y;if(y>hi)hi=y;if(h>tall)tall=h}
    M.lo[k]=lo;M.hi[k]=hi;M.tall[k]=tall
   }
  }
  const pl=M.view.setFromProjectionMatrix(M.m.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem).planes
  const g=this.u.gust.value,w=this.u.laneW.value,bend=.4+Math.hypot(g.x,g.y)+1.2*Math.hypot(w.x,w.y)*w.z,hero=this.u.player.value,un=this.u.unseen.value
  const out=(x0,x1,y0,y1,z0,z1)=>{for(const {normal:n,constant:d} of pl)if(n.x*(n.x>0?x1:x0)+n.y*(n.y>0?y1:y0)+n.z*(n.z>0?z1:z0)+d<0)return true;return false}
  for(let k=0;k<N;k++){
   // Tallest blade: height * 1.55 * 1.3 (the shader above). Under .05 it draws nothing.
   const h=M.tall[k]*2.02,X=M.span[0][k%P],Z=M.span[1][k/P|0];M.see[k]=0;if(h<.05)continue
   for(let i=0;i<X[0]&&!M.see[k];i++)for(let j=0;j<Z[0];j++){
    let r=.1+h*bend;const x0=X[1+i*2],x1=X[2+i*2],z0=Z[1+j*2],z1=Z[2+j*2],by=(p,q)=>p.x>x0-q&&p.x<x1+q&&p.z>z0-q&&p.z<z1+q
    if(by(hero,.8))r+=1.5*h;if(un.y>.001&&by(un,1.3))r+=2.4*h*un.y
    if(!out(x0-r,x1+r,M.lo[k]-.1,M.hi[k]+h+.1,z0-r,z1+r)){M.see[k]=1;break}
   }
  }
  for(let r=0;r<P;r++){let a=-1,b=-1;for(let q=0;q<P;q++){if(!M.see[r*P+q])continue;if(a>=0&&q-b>2){show(r*P+a,r*P+b);a=-1}if(a<0)a=q;b=q}if(a>=0)show(r*P+a,r*P+b)}
 }
 makeWater(){
  this.makeCreeks()
  // Wide enough to reach the fog from any camera, so the sea runs on past the edge of the world instead of ending in a void.
  const g=new THREE.PlaneGeometry(190,190,95,95).rotateX(-Math.PI/2)
  const mat=glyphs(new THREE.MeshStandardMaterial({color:'#50707c',roughness:.5,transparent:true,opacity:.9}),{cell:[.07,.11],gap:.3,land:true,uniforms:{...this.u,...mirrorUniforms},
   vertexHead:'uniform float time;uniform vec3 center;varying float vWave;float swell(vec2 p){return sin(p.x*.55+time*1.1)*.5+sin(p.y*.8-time*.9+p.x*.2)*.35+sin((p.x+p.y)*1.7+time*2.)*.15;}',
   vertex:'vec2 wp=position.xz+center.xz;vSheet=vec2(wp.x,-wp.y);vWave=swell(wp);transformed.y+=vWave*.07;',
   fragmentHead:mirrorHead+`uniform float time,tide;uniform sampler2D near;uniform vec3 rings[8];varying float vWave;float wn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
    float depth(vec2 p){ivec2 c=ivec2(floor(p));vec2 f=fract(p);
     #define AT(o) texelFetch(near,ivec2((c.x+o.x)&${TEX-1},(c.y+o.y)&${TEX-1}),0).x
     return -mix(mix(AT(ivec2(0,0)),AT(ivec2(1,0)),f.x),mix(AT(ivec2(0,1)),AT(ivec2(1,1)),f.x),f.y);}`,
   fragment:`vec2 wp=vWorld.xz;float deep=depth(wp)+tide,lip=smoothstep(.5,0.,deep);
    float crest=smoothstep(.25,.8,vWave+.25*sin(wp.x*3.+wp.y*2.+time*2.3));
    float foam=lip*step(.35,fract(deep*3.4-time*.35+.2*hash(id)));
    float ring=0.;for(int i=0;i<8;i++){float age=time-rings[i].z,r=distance(wp,rings[i].xy);ring+=smoothstep(.12,0.,abs(r-.25-age*1.1))*max(0.,1.-age/1.8)*step(0.,age);}
    // By day water catches the grey sky: a little lighter than the land, never glowing. A thin pale line where it meets the bank.
    float bank=smoothstep(.16,.03,deep);
    // Black and still. What moves is thin: broken arcs of light wandering over it, a few letters that catch the moon, a dotted line along the bank.
    vec2 mid=vec2((id.x+.5)*cell.x,-(id.y+.5)*cell.y);
    float wander=wn(mid*.33+vec2(time*.05,-time*.035))+.5*wn(mid*.9-vec2(time*.07,0.)),arc=smoothstep(.022,.006,abs(fract(wander*2.6-time*.05)-.5))*step(.42,hash(id+31.));
    float glint=step(.9925,hash(id+floor(time*.8+hash(id+5.)*7.)*1.7))*(.5+.5*sin(time*3.+hash(id)*6.));
    vec3 deepc=outgoingLight;outgoingLight*=mix(.10,.42,lip)+crest*.12+arc*.85+foam*.9+ring*2.6+bank*1.5*step(.25,hash(id+13.))+glint*1.5;
    outgoingLight+=vec3(.012,.018,.026);
    vec2 wob=vec2(sin(mid.y*3.1+time*1.7),cos(mid.x*2.3+time*1.3))*(.035+.05*crest)+vec2(ring*.18);
    outgoingLight+=mirrored(mid,vWorld.y,wob)*(1.-.75*lip)*1.25*step(.06,hash(id+floor(time*3.)*.37+41.));`})
  this.water=new THREE.Mesh(g,mat);this.water.receiveShadow=true;this.water.frustumCulled=false;this.scene.add(this.water)
 }
 // Creeks above sea level (map.creeks from the bake): a ribbon of the sea's own water, at the creek's level, along its line.
 // Same glyph material and swell; depth is read against the creek's level instead of the tide, so the banks get the lip.
 makeCreeks(list=this.map.creeks||[]){
  const made=[];for(const c of list){
   const p=c.points,pos=[],idx=[]
   const uv=[];let along=0
   for(let i=0;i<p.length;i++){if(i)along+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);uv.push(-c.half,along,c.half,along);const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,nx=-dz/l,nz=dx/l,taper=Math.min(1,i/3+.35)
    const lv=p[i][2]??c.level;for(const s of [-1,1])pos.push(p[i][0]+nx*s*c.half*taper,lv,p[i][1]+nz*s*c.half*taper);if(i)idx.push(2*i-2,2*i,2*i-1,2*i-1,2*i,2*i+1)}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
   const mat=glyphs(new THREE.MeshStandardMaterial({color:'#50707c',roughness:.5,transparent:true,opacity:.9,side:THREE.DoubleSide}),{cell:[.07,.11],gap:.3,land:true,uniforms:{...this.u,center:{value:new V(0,0,0)},tide:{value:0},...mirrorUniforms,posts:{value:[0,1,2,3].map(i=>{const b=(c.bridges||[])[i>>1];return b?new V(b[0],b[1]+(i&1?1.18:-1.18),1):new V(0,0,0)})}},
    vertexHead:'uniform float time;uniform vec3 center;varying float vWave,vLevel;float swell(vec2 p){return sin(p.x*.55+time*1.1)*.5+sin(p.y*.8-time*.9+p.x*.2)*.35+sin((p.x+p.y)*1.7+time*2.)*.15;}',
    vertex:'vec2 wp=position.xz;vLevel=position.y;vSheet=vec2(uv.x,-uv.y'+(c.still?'':'+time*.9')+');vWave=swell(wp);transformed.y+=vWave*'+(c.still?'.006':'.03')+';',
    fragmentHead:mirrorHead+`uniform float time,tide;uniform sampler2D near;uniform vec3 posts[4];varying float vWave,vLevel;
     float depth(vec2 p){ivec2 c=ivec2(floor(p));vec2 f=fract(p);
      #define AT(o) texelFetch(near,ivec2((c.x+o.x)&${TEX-1},(c.y+o.y)&${TEX-1}),0).x
      return -mix(mix(AT(ivec2(0,0)),AT(ivec2(1,0)),f.x),mix(AT(ivec2(0,1)),AT(ivec2(1,1)),f.x),f.y);}`,
    fragment:`vec2 wp=vWorld.xz;float deep=depth(wp)+vLevel,lip=smoothstep(.5,0.,deep);
     float crest=smoothstep(.25,.8,vWave+.25*sin(wp.x*3.+wp.y*2.+time*2.3));
     float foam=lip*step(.35,fract(deep*3.4-time*.35+.2*hash(id)));
     // A shallow creek catches more sky than the deep sea: a little brighter, and its letters drift downstream (vSheet).
     // Pale line at the banks, and water breaking white round the bridge trestles, trailing a little downstream (+z here).
     float bank=smoothstep(.22,.04,deep),wake=0.,riffle=smoothstep(.5,.3,deep)*smoothstep(.02,.15,deep)*step(.62,fract(dot(wp,vec2(.6,.8))*1.7-time*1.1+.4*sin(wp.x*.9+wp.y*1.3)));for(int i=0;i<4;i++){if(posts[i].z<.5)continue;vec2 r=wp-posts[i].xy;float d=length(r*vec2(1.,r.y>0.?.45:1.));wake+=smoothstep(.75,.3,d)*smoothstep(.15,.3,d)*(.6+.4*sin(time*6.+d*9.));}
     outgoingLight*=mix(.34+.24*day,.58+.14*day,lip)+crest*(.6+.3*day)+foam*1.1+bank*(1.+.5*day)+wake*1.4+riffle*(.7+.4*day);
     // Moonlight on moving water: just enough to see where the creek runs at night.
     outgoingLight+=vec3(.03,.04,.05)*(.5+crest+bank*2.+wake+riffle)*(1.-.6*day);
     outgoingLight+=mirrored(wp,vWorld.y,vec2(sin(wp.y*4.+time*3.),cos(wp.x*3.+time*2.4))*.09)*(1.-.7*lip)*.9;`+(c.still?`
     // Nothing moves on it: black, a thin pale line at its edge, and whatever stands over it.
     outgoingLight=diffuseColor.rgb*(.05+.5*bank*step(.3,hash(id+13.)))+vec3(.010,.015,.022)+step(.994,hash(id+floor(time*.6+hash(id+5.)*7.)*1.7))*.3+mirrored(wp,vWorld.y,vec2(sin(wp.y*2.+time*.7),cos(wp.x*1.7+time*.6))*.02)*1.15;`:'')})
   const m=new THREE.Mesh(g,mat);m.receiveShadow=true;m.renderOrder=1;this.scene.add(m);(this.creekMeshes||=[]).push(m);made.push(m)
   // Fords: river stones on the gravel bar, a few breaking the surface, so the shallow crossing reads from the bank.
   const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),S=new V(),up=new V(0,1,0),list=[]
   for(const [fx,fz,lv] of c.still?[]:c.fords||[]){let a=0,b=1e9;p.forEach((q,i)=>{const d=Math.hypot(q[0]-fx,q[1]-fz);if(d<b){b=d;a=i}});const A=p[Math.max(0,a-1)],B=p[Math.min(p.length-1,a+1)],l=Math.hypot(B[0]-A[0],B[1]-A[1])||1,dx=(B[0]-A[0])/l,dz=(B[1]-A[1])/l
    for(let i=0;i<22;i++){const u=(rand(fx+i,fz,11)-.5)*7,v=(rand(fx,fz+i,12)-.5)*2*(c.half+.6),x=fx+dx*u-dz*v,z=fz+dz*u+dx*v,h=this.map.height(x,z),s=.16+.3*rand(x*3,z*3,13)**1.5*(Math.abs(v)>c.half*.6?1.4:1)
     if(h>lv+.25)continue;Q.setFromAxisAngle(up,6.28*rand(x,z,14));M.compose(new V(x,h-.25*s,z),Q,S.set(s*1.2,s*(.6+.3*rand(x,z,15)),s));list.push(M.clone())}}
   if(list.length){const st=new THREE.InstancedMesh(models.stone.geometry,stoneMaterial,list.length),cc=new THREE.Color();list.forEach((a,i)=>{st.setMatrixAt(i,a);const t=.7+.35*rand(i,7,16);st.setColorAt(i,cc.setRGB(t,t,t*1.03))});st.castShadow=st.receiveShadow=true;st.computeBoundingSphere();this.scene.add(st);(this.creekMeshes||=[]).push(st);made.push(st)}
  }
  return made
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
     vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;vA*=smoothstep(3.,7.,-q.z);gl_PointSize=min(size*(110.+70.*position.y)/-q.z,13.);}`,
   fragmentShader:'uniform vec3 color;uniform sampler2D atlas;varying float vA,vK;void main(){vec2 u=gl_PointCoord;if(vA<.02||texture2D(atlas,vec2((vK+u.x)/16.,(1.-u.y)/'+ROWS.toFixed(1)+')).r<.35)discard;gl_FragColor=vec4(color,.85*vA);\n#include <colorspace_fragment>\n}'})
  this.flakes=new THREE.Points(g,m);this.flakes.frustumCulled=false;this.scene.add(this.flakes)
 }
 // day: 0 midnight, .5 noon. The land is never bright, only less dark. Grey dawn from about .22 (half light at .3), full
 // day .42-.58, dusk falling to night by .82. cam.js reads world.up for the glyph shader.
 daylight(dt){
  // Always night (Jonathan 2026-12-21): the light never follows the clock. The clock still runs for routines and sleep.
  const t=.9,ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},up=this.up=ss(.2,.42,t)*(1-ss(.58,.82,t)),dusk=Math.max(0,1-Math.abs(up-.42)*4),c=this.c_||=[new THREE.Color(),new THREE.Color()]
  const f=this.flood_=(this.flood_||1)+((this.flood||1)-(this.flood_||1))*Math.min(1,dt*1.2);this.sky.intensity=(1.75+1.1*up)*f;this.moon.intensity=(2.15+1.7*up)*f
  c[0].set('#a9bfdd').lerp(c[1].set('#fff3dc'),up).lerp(c[1].set('#ffb98a'),dusk*.45);this.moon.color.copy(c[0]);this.night=1-up
 }
 ripple(x,z){this.u.rings.value[this.ringAt++%8].set(x,z,this.u.time.value)}
 update(time,player,focus,dt=1/60){
  this.stream(player)
  const strength=(.35+.65*Math.max(0,Math.sin(time*.43)*Math.sin(time*.19+1)))*(this.hush&&!this.duel?.05:1)*(1-Math.min(.8,(this.duel?.wind||0)*.4))+(this.duel?.wind||this.storm?.wind||0)
  this.wind.set(2.6,0,-.9).multiplyScalar(strength)
  this.u.time.value=time;clouds.value.set(time*.075,-time*.05,time*.09,0);hero.value.copy(player);this.u.center.value.copy(focus);this.u.gust.value.set(this.wind.x,this.wind.z).multiplyScalar(.28)
  this.water.position.set(focus.x,this.u.tide.value,focus.z)
  this.moon.target.position.copy(player);this.moon.position.copy(player).add(new V(-11,21,8));this.daylight(dt)
  if(player.y<.12+this.u.tide.value&&this.lastRing.distanceTo(player)>.7){this.lastRing.copy(player);this.ripple(player.x,player.z)}
  const t=this.map.type(player.x,player.z),a=this.air,[color,amount,fall,size]=this.storm?.air||(this.rain?['#b4ccd8',3,13,1.7]:{blossom:['#d98cab',1,.55,1.3],snow:['#e8eef2',3,1.1,1],ash:['#8f7a74',1.6,.35,1],bamboo:['#8fa86a',.35,.5,1.2],forest:['#7c8a5e',.12,.4,1.1]}[t]||['#a99a74',.06,.4,1]),D=this.duel?.air
  if(D){const q=Math.min(1,dt*1.6);a.color.value.lerp(this.dc_||=new THREE.Color(),0);this.dc_.set(D[0]);a.color.value.lerp(this.dc_,q)}
  const k=Math.min(1,dt*.7);if(!D)a.color.value.lerp(new THREE.Color(color),k);a.amount.value+=((D?Math.max(D[1],this.rain?amount:0):amount)-a.amount.value)*Math.min(1,dt*(D?1.6:.7));a.fall.value=D&&!this.rain?D[2]:fall;a.size.value=D?D[3]:size
  // The sky and haze carry the hour: black at night, a cold grey dawn, a dull overcast grey by day, a rust dusk.
  const up=this.up??0,dusk=Math.max(0,1-Math.abs(up-.3)*3.5)*(this.day>.5?1:.35),sky=this.c_sky||=new THREE.Color(),tint=this.c_tint||=new THREE.Color()
  sky.set(MIST[t]||MIST.plain).lerp(tint.set(t==='snow'?'#6c767c':t==='ash'?'#4a3c39':'#566064'),Math.pow(up,.8)).lerp(tint.set('#5a4038'),dusk*.55)
  // Snow so thick that there is nothing else (whitewoman.js): white says how much of it, wt is how much there is now.
  pale.value+=((this.pale||0)-pale.value)*Math.min(1,dt*1.6);const W=this.wt=(this.wt||0)+((this.white||0)-(this.wt||0))*Math.min(1,dt*2.6);if(W>.004)sky.lerp(tint.set('#97a5ae'),W)
  this.scene.fog.color.lerp(sky,W>.004?Math.min(1,dt*7):k);this.scene.background.copy(this.scene.fog.color)
 }
}
