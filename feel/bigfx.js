// What the great attacks are made of (signature.js): coins, crescents, fire, stones, lanterns, a sign written into the air. All of it is letters.
// Everything is built once, when the boss comes, and only shown when he needs it: nothing new has to be made in the middle of a fight.
import * as THREE from 'three'
import {glyphs} from './ascii.js'
import {glsl} from './mantle.js'
const V=THREE.Vector3,TAU=Math.PI*2,rnd=(a,b)=>a+(b-a)*Math.random(),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),S=new V()
const glow=(color,o={})=>new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,...o})
const NONE=M.clone().makeScale(0,0,0)
// ---- a cut that leaves the sword and flies. Lies flat, its middle in front, the tips behind. Bright along the front edge, breaking into letters behind it. ----
const arc=(()=>{const g=new THREE.BufferGeometry(),p=[],uv=[],ed=[],ix=[],n=44,R=2.3,A=1.22;for(let i=0;i<=n;i++){const u=i/n,a=-A+2*A*u,w=.95*Math.pow(Math.sin(Math.PI*u),.7)+.02;for(const [r,e] of [[R-w,0],[R,1]]){p.push(Math.sin(a)*r,0,Math.cos(a)*r-R);uv.push(a*R,r-R+1);ed.push(e)}if(i<n){const b=i*2;ix.push(b,b+1,b+2,b+2,b+1,b+3)}}g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('edge',new THREE.Float32BufferAttribute(ed,1));g.setIndex(ix);return g})()
const EDGE={vertexHead:'attribute float edge;varying float vEdge;',vertex:'vEdge=edge;',fragmentHead:'varying float vEdge;'}
export function crescent(color='#ffffff'){
 const m=new THREE.Mesh(arc,glyphs(glow(color),{cell:[.07,.115],gap:.34,...EDGE,fragment:'float ed_=clamp(vEdge,0.,1.);if(hash(id+5.)>.12+ed_*1.55)discard;outgoingLight*=.14+.5*ed_*ed_+1.5*smoothstep(.7,1.,ed_);outgoingLight=mix(outgoingLight,vec3(1.35),.6*smoothstep(.84,1.,ed_));'}))
 m.frustumCulled=false;m.visible=false;return m}
// ---- a wall of fire that runs over the ground: tongues of flame shoulder to shoulder, each of them turned to the eye, so it is fire from every side ----
const WIDE=6.6,TALL=3.5,HALF=.9,HOT={deep:[.5,.035,.008],mid:[1.05,.27,.04],core:[1.25,.95,.55]}
// n tongues of flame. half, tall: how big one is. fire: its colors, from the edge to the heart. own: each keeps its own flicker while it moves.
export const tongues=(n,{half=HALF,tall=TALL,cell=[.085,.14],fire=HOT,own}={})=>{
 const u={now:{value:0},rise:{value:0}},plane=new THREE.PlaneGeometry(half*2,tall).translate(0,tall/2,0),P=plane.attributes.position,uv=plane.attributes.uv;for(let i=0;i<P.count;i++)uv.setXY(i,P.getX(i),P.getY(i))
 if(own)plane.setAttribute('seed',new THREE.InstancedBufferAttribute(Float32Array.from({length:n},()=>rnd(0,40)),1))
 // Each letter burns or does not: the shape is decided once for a whole letter.
 const m=new THREE.InstancedMesh(plane,glyphs(new THREE.MeshBasicMaterial({color:'#ffffff',side:THREE.DoubleSide}),{cell,gap:.34,uniforms:u,vertexHead:(own?'attribute float seed;':'')+'varying float vSeed;',vertex:'{vec3 r_=normalize((vec4(viewMatrix[0][0],0.,viewMatrix[2][0],0.)*modelMatrix).xyz);transformed=r_*position.x+vec3(0.,position.y,0.);}\n#ifdef USE_INSTANCING\nvSeed='+(own?'seed':'instanceMatrix[3].x*3.7+instanceMatrix[3].z*9.1')+';\n#endif',fragmentHead:'uniform float now,rise;varying float vSeed;',fragment:`vec2 c_=(id+.5)*cell;float k_=c_.y/(${tall.toFixed(2)}*max(.02,rise)*(.8+.2*sin(now*6.5+vSeed*2.))),w_=${(half*.84).toFixed(3)}*sqrt(max(0.,1.-k_))*(.78+.22*sin(k_*9.-now*11.+vSeed*5.)),b_=1.-abs(c_.x-${(.24*half/HALF).toFixed(3)}*k_*sin(k_*5.-now*8.+vSeed))/max(.02,w_);
   if(k_>1.||b_<0.||hash(id+floor(now*12.)+floor(vSeed))<.08+.5*k_*k_)discard;
   float q_=b_*(1.-.72*k_);outgoingLight=mix(${glsl(fire.deep)},mix(${glsl(fire.mid)},${glsl(fire.core)},smoothstep(.42,.86,q_)),smoothstep(.04,.34,q_));`}),n)
 m.frustumCulled=false;m.visible=false;return {m,u}}
export function firewall(n=22,fire){
 const {m,u}=tongues(n,{fire})
 for(let i=0;i<n;i++){const row=i%2,x=((i>>1)+.5+row*.5)/(n/2+.5)*WIDE-WIDE/2,z=rnd(.82,1.18)*(1-.3*Math.pow(Math.abs(x)/(WIDE/2),3));m.setMatrixAt(i,M.compose(S.set(x,0,-.55*row+rnd(-.16,.16)),Q.identity(),new V(z,z*rnd(.8,1.12),z)))}
 return {m,u}}
// ---- the same fire in a ring that runs outward over the stone. Its edge is red: get through it. ----
export class FireRing{
 constructor(rings=4,n=54,fire){const {m,u}=tongues(rings*n,{half:.46,tall:1.5,cell:[.058,.096],fire,own:true});this.m=m;this.u=u;u.rise.value=1;this.per=n;this.l=Array.from({length:rings},()=>null);this.z=Array.from({length:rings*n},()=>[rnd(-.32,.32),rnd(-.2,.12),rnd(.72,1.18)]);for(let i=0;i<rings*n;i++)m.setMatrixAt(i,NONE)}
 go(at,{speed=8,far=10}={}){const i=this.l.findIndex(q=>!q),k=i<0?0:i;this.m.visible=true;return this.l[k]={k,at:at.clone(),r:.45,speed,far}}
 update(dt,fx,floor){
  if(!this.m.visible)return
  let live=0;this.u.now.value+=dt
  this.l.forEach((q,k)=>{if(!q)return;live++;q.r+=q.speed*dt;const out=Math.min(1,(q.r-.3)*1.1,(q.far-q.r)*.9),n=this.per,w=Math.max(.34,Math.min(1.5,Math.PI*2*q.r/n/.46*.86))
   for(let j=0;j<n;j++){const [da,dr,h]=this.z[k*n+j],a=(j+da)/n*TAU,r=q.r+dr,x=q.at.x+Math.sin(a)*r,z=q.at.z+Math.cos(a)*r;this.m.setMatrixAt(k*n+j,out>.02?M.compose(S.set(x,floor(x,z),z),Q.identity(),new V(w,Math.max(.05,out)*h,w)):NONE)}
   for(let i=0;i<4;i++){const a=rnd(0,TAU),x=q.at.x+Math.sin(a)*q.r,z=q.at.z+Math.cos(a)*q.r;fx.burst(new V(x,floor(x,z)+rnd(.05,.6),z),{count:1,color:i?'#ffffff':'#ff4a26',speed:.8,up:2.2,fall:-.6,life:.6,size:.13})}
   if(q.r>=q.far){for(let j=0;j<n;j++)this.m.setMatrixAt(k*n+j,NONE);this.l[k]=null}})
  this.m.instanceMatrix.needsUpdate=true;if(!live)this.m.visible=false}
 clear(){this.l.fill(null);for(let i=0;i<this.m.count;i++)this.m.setMatrixAt(i,NONE);this.m.instanceMatrix.needsUpdate=true;this.m.visible=false}
}
// ---- the end of the world: nothing at all on every side, and one sun in it that gives no light. It hangs where it hangs, however far you walk. ----
const FARSUN=50,SUN=8.4
export class BlackSun{
 // way: which way it hangs from you (flat), up: how high, in degrees.
 constructor(way=new V(0,0,-1),up=-2.5){
  const g=this.g=new THREE.Group(),u=this.u={now:{value:0},k:{value:0},wild:{value:1}},R=SUN+9.5;this.way=way.clone().normalize().multiplyScalar(Math.cos(up*Math.PI/180)*FARSUN).setY(Math.sin(up*Math.PI/180)*FARSUN)
  this.dome=new THREE.Mesh(new THREE.SphereGeometry(60,24,14),new THREE.MeshBasicMaterial({color:'#000000',side:THREE.BackSide,fog:false}));this.dome.frustumCulled=false
  const ring=new THREE.PlaneGeometry(R*2,R*2),P=ring.attributes.position,uv=ring.attributes.uv;for(let i=0;i<P.count;i++)uv.setXY(i,P.getX(i),P.getY(i))
  // Its rim is written as thin as it can be, and what streams off it gets thinner the further out it is.
  this.ring=new THREE.Mesh(ring,glyphs(new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}),{cell:[.27,.45],exact:true,gap:.12,uniforms:u,fragmentHead:'uniform float now,k,wild;',
   fragment:`vec2 c_=(id+.5)*cell;float r_=length(c_)-${SUN.toFixed(2)},a_=atan(c_.y,c_.x);
    float n_=.5*sin(a_*5.+now*.16)+.32*sin(a_*11.-now*.23+2.)+.26*sin(a_*23.+now*.41+1.),L_=(1.6+4.6*pow(clamp(.5+.5*n_,0.,1.),2.2))*wild;
    float ray_=clamp(1.-r_/L_,0.,1.),b_=(1.5*exp(-max(0.,r_)*2.1)+.62*ray_*ray_)*k;
    if(r_<-.12||b_<.05||hash(id+floor(now*2.2+hash(id)*7.))<.62-1.25*b_)discard;
    outgoingLight=vec3(.9,.95,1.)*b_;`}));this.ring.frustumCulled=false;this.ring.position.copy(this.way);this.ring.lookAt(0,0,0);this.dome.renderOrder=-3;this.ring.renderOrder=-2;g.add(this.dome,this.ring);g.visible=false}
 // on: 0 not there, 1 there. wild: how far it burns outward.
 update(dt,eye,on,wild=1){const u=this.u;u.now.value+=dt;u.k.value+=(on-u.k.value)*(1-Math.exp(-dt/1.4));u.wild.value+=(wild-u.wild.value)*(1-Math.exp(-dt/1.2));if(eye)this.g.position.copy(eye)}
 dispose(){this.g.parent?.remove(this.g);for(const m of [this.dome,this.ring]){m.geometry.dispose();m.material.dispose()}}
}
// ---- money. rest: hangs round him. line: drawn up in a row. shot: on its way to you. ----
export class Coins{
 constructor(n=24){
  this.m=new THREE.InstancedMesh(new THREE.CylinderGeometry(.2,.2,.05,16),glyphs(new THREE.MeshBasicMaterial({color:'#ffcf52'}),{cell:[.05,.08],space:'rest',gap:.62}),n);this.m.frustumCulled=false;this.m.visible=false;this.l=[];this.n=n
  for(let i=0;i<n;i++)this.m.setMatrixAt(i,NONE)}
 // n coins come up out of the ground round this man.
 rise(e,n,floor){this.l=Array.from({length:Math.min(n,this.n)},(_,i)=>{const a=rnd(0,TAU),r=rnd(1,3.8),x=e.pos.x+Math.sin(a)*r,z=e.pos.z+Math.cos(a)*r;return {i,p:new V(x,floor(x,z)-.15,z),v:new V(),t:-.028*i,a:i/n*TAU,r:1.35+.3*(i%3),h:1.15+.55*(i%4),s:rnd(5,11),e:rnd(0,6),is:'rest'}});this.m.visible=true}
 // A row of them, and off they go.
 line(k,at,right){this.l.filter(c=>c.k===k).forEach((c,i,q)=>{c.is='line';c.to=at.clone().addScaledVector(right,(i-(q.length-1)/2)*.52).add(new V(0,.12*Math.sin(i*2.1),0))})}
 fire(k,to,speed){for(const c of this.l)if(c.k===k){c.is='shot';c.v.copy(to).sub(c.p);const off=c.v.clone();c.v.normalize().multiplyScalar(speed);c.life=off.length()/speed+.5}}
 // The rest of them go into the steel.
 into(at){for(const c of this.l)if(c.is==='rest'||c.is==='line'){c.is='in';c.q=0;c.s*=2;c.into=at}}
 gone(k,fx){for(const c of this.l)if(k===undefined||c.k===k){if(fx)fx.burst(c.p,{count:4,color:'#ffd45a',speed:3.4,up:2,life:.6,size:.12});c.is='gone'}}
 update(dt,e,fx){
  if(!this.m.visible)return
  let live=0;for(const c of this.l){c.t+=dt;if(c.is==='gone'){this.m.setMatrixAt(c.i,NONE);continue}live++
   if(c.is==='rest'){if(c.t>0){const u=Math.min(1,c.t/.75),k=u*u*(3-2*u),a=c.a+c.t*.9;S.set(e.pos.x+Math.sin(a)*c.r,e.pos.y+c.h+.12*Math.sin(c.t*2.4+c.e),e.pos.z+Math.cos(a)*c.r);c.p.lerp(S,Math.min(1,dt*(2+9*k)))}}
   else if(c.is==='line')c.p.lerp(c.to,Math.min(1,dt*22))
   else if(c.is==='in'){c.q+=dt;S.copy(c.into());c.p.lerp(S,Math.min(1,dt*(1.5+26*c.q)));if(c.q>.7||c.p.distanceTo(S)<.3){c.is='gone';fx.burst(c.p,{count:3,color:'#ffd45a',speed:2,life:.35,size:.11})}}
   else{c.p.addScaledVector(c.v,dt);c.life-=dt;if(Math.random()<dt*70)fx.burst(c.p,{count:1,color:Math.random()<.4?'#fff0b8':'#ffb92e',speed:.4,up:.2,fall:1,life:.45,size:.13});if(c.life<0)c.is='gone'}
   E.set(c.e+c.t*c.s,c.a,c.t*c.s*.6);M.compose(c.p,Q.setFromEuler(E),S.set(1,1,1));this.m.setMatrixAt(c.i,M)}
  this.m.instanceMatrix.needsUpdate=true;if(!live)this.m.visible=false}
}
// ---- the ground, thrown up in a ring that runs outward ----
export class Quake{
 constructor(rings=3,n=44){
  this.per=n;this.m=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.27,0),glyphs(new THREE.MeshBasicMaterial({color:'#c2a274'}),{cell:[.05,.085],space:'rest',gap:.3,fragment:'outgoingLight*=.22+.9*max(0.,dot(normalize(vRestN),vec3(.41,.8,.44)));'}),rings*n);this.m.frustumCulled=false;this.m.visible=false;this.l=Array.from({length:rings},()=>null);for(let i=0;i<rings*n;i++)this.m.setMatrixAt(i,NONE)}
 go(at,{speed=9,far=9.5}={}){const i=this.l.findIndex(q=>!q),k=i<0?0:i,q=this.l[k]={k,at:at.clone(),r:.7,speed,far,s:Array.from({length:this.per},(_,j)=>({a:(j+rnd(-.4,.4))/this.per*TAU,d:rnd(-.45,.2),h:rnd(.5,1.35),z:rnd(.6,1.5),e:[rnd(0,6),rnd(0,6),rnd(-9,9),rnd(-9,9)]}))};this.m.visible=true;return q}
 update(dt,fx,floor){
  if(!this.m.visible)return
  let live=0;this.l.forEach((q,k)=>{if(!q)return;live++;q.r+=q.speed*dt;const u=q.r/q.far,out=Math.min(1,(1-u)*4)
   q.s.forEach((s,j)=>{const r=q.r+s.d,x=q.at.x+Math.sin(s.a)*r,z=q.at.z+Math.cos(s.a)*r,b=Math.sin(Math.min(1,Math.max(0,.5-s.d))*Math.PI);E.set(s.e[0]+s.e[2]*q.r*.16,s.e[1]+s.e[3]*q.r*.16,0);M.compose(new V(x,floor(x,z)+s.h*(.25+.75*b)*Math.min(1,q.r*.6),z),Q.setFromEuler(E),S.setScalar(s.z*Math.max(.001,out)));this.m.setMatrixAt(k*this.per+j,M)})
   for(let i=0;i<5;i++){const a=rnd(0,TAU);fx.burst(new V(q.at.x+Math.sin(a)*q.r,floor(q.at.x+Math.sin(a)*q.r,q.at.z+Math.cos(a)*q.r)+.15,q.at.z+Math.cos(a)*q.r),{count:1,color:i<2?'#ff4a26':'#cbb48c',speed:1,up:2.6,fall:3,life:.7,size:.15})}
   if(u>=1){for(let j=0;j<this.per;j++)this.m.setMatrixAt(k*this.per+j,NONE);this.l[k]=null}})
  this.m.instanceMatrix.needsUpdate=true;if(!live)this.m.visible=false}
 clear(){this.l.fill(null);for(let i=0;i<this.m.count;i++)this.m.setMatrixAt(i,NONE);this.m.instanceMatrix.needsUpdate=true;this.m.visible=false}
}
// ---- a paper lantern that hangs on nothing ----
export function lantern(){
 const g=new THREE.Group(),skin=new THREE.MeshBasicMaterial({color:'#ffb25e',side:THREE.DoubleSide}),paper=new THREE.Mesh(new THREE.SphereGeometry(.3,16,10),glyphs(skin,{cell:[.055,.08],space:'rest',gap:.78,fragment:'outgoingLight*=.55+.65*(1.-abs(vRest.y)/.34);if(abs(fract(vRest.y*9.)-.5)>.42)outgoingLight*=.35;'})),dark=glyphs(new THREE.MeshBasicMaterial({color:'#4a3524'}),{cell:[.05,.05],space:'rest',gap:.4})
 paper.scale.set(1,1.22,1);for(const y of [-.36,.36]){const c=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.07,12),dark);c.position.y=y;g.add(c)}
 g.add(paper);for(const o of g.children)o.frustumCulled=false;g.visible=false;return {m:g,skin,t:0,on:0,want:0,at:new V()}}
// ---- a sign written into the air with a sword. Every stroke grows while he draws it, hangs there, and leaves when he lets it go. ----
// x to the right of the one who reads it, y up, in the order a hand writes them. way: the cut that draws it (seen from his side of it, schools.js).
const STROKES={
 '人':[{way:'back',p:[[.05,.94],[.0,.34],[-.3,-.28],[-.88,-.86]]},{way:'kesa',p:[[.0,.36],[.22,-.16],[.52,-.55],[.95,-.84]]}],
 '大':[{way:'flat',p:[[-.92,.28],[0,.33],[.92,.42]]},{way:'back',p:[[.02,.98],[.0,.32],[-.3,-.3],[-.88,-.88]]},{way:'kesa',p:[[.02,.3],[.22,-.18],[.52,-.57],[.95,-.86]]}],
 '天':[{way:'flat',p:[[-.64,.78],[0,.82],[.66,.89]]},{way:'flat',p:[[-.94,.14],[0,.19],[.94,.28]]},{way:'back',p:[[.02,.8],[.0,.18],[-.3,-.38],[-.88,-.92]]},{way:'kesa',p:[[.03,.16],[.22,-.27],[.52,-.63],[.95,-.9]]}]}
// How a brush gets wide and narrow on its way: level, falling to the left, falling to the right.
const WIDE_={flat:u=>.115*(.76+.3*Math.pow(Math.abs(2*u-1),1.5))*Math.sqrt(Math.min(1,u/.04,(1-u)/.03)),back:u=>.15*(1-.94*Math.pow(u,1.5))*Math.sqrt(Math.min(1,u/.04)),kesa:u=>u<.84?.05+.12*Math.pow(u/.84,1.5):.17*Math.pow((1-u)/.16,.8)}
const brush=({way,p},z)=>{const n=30,C=new THREE.CatmullRomCurve3(p.map(([x,y])=>new V(x*z,y*z,0)),false,'centripetal'),len=C.getLength(),mid=C.getPointAt(.5),P=[],uv=[],ed=[],ix=[];for(let i=0;i<=n;i++){const u=i/n,c=C.getPointAt(u).sub(mid),t=C.getTangentAt(u),w=Math.max(.004,WIDE_[way](u)*z);for(const s of [-1,1]){P.push(c.x-t.y*w*s,c.y+t.x*w*s,0);uv.push(u*len,w*s);ed.push(s)}if(i<n){const b=i*2;ix.push(b,b+1,b+2,b+2,b+1,b+3)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('edge',new THREE.Float32BufferAttribute(ed,1));g.setIndex(ix);const a=C.getTangentAt(.5);return {g,len,way,mid,turn:Math.atan2(a.y,a.x)}}
export class Sign{
 // signs: all he will ever write. z: half as high as they are.
 constructor(signs,z=1.4){
  this.z=z;this.m=new THREE.Group();this.all=Object.fromEntries(signs.map(s=>[s,STROKES[s].map(q=>brush(q,z))]));this.at=new V();this.yaw=0;this.r=new V();this.u=new V()
  this.l=Array.from({length:Math.max(...signs.map(s=>STROKES[s].length))},()=>{const u={grown:{value:0},fray:{value:0},hot:{value:0},len:{value:1}},skin=glow('#ffffff'),m=new THREE.Mesh(this.all[signs[0]][0].g,glyphs(skin,{cell:[.068,.1],gap:.4,uniforms:u,...EDGE,fragmentHead:EDGE.fragmentHead+'uniform float grown,fray,hot,len;',
    fragment:'float a_=vSheet.x/len,e_=abs(vEdge),f_=smoothstep(grown-.16,grown,a_)*step(grown,.999);if(a_>grown||hash(id+5.)>1.32-.62*e_*e_||hash(id+11.)<fray)discard;outgoingLight*=(.34+.95*(1.-e_*e_))*(1.+hot)+2.*f_;outgoingLight=mix(outgoingLight,vec3(1.35),.42*(1.-smoothstep(.0,.5,e_))*(.6+hot)+.7*f_);'}))
   m.frustumCulled=false;m.visible=false;m.rotation.order='YXZ';this.m.add(m);return {m,u,skin,is:'gone'}})}
 // Where it will hang and who is going to read it (yaw: the way from the sign to the eye).
 begin(s,at,yaw){this.gone();this.s=this.all[s];this.at.copy(at);this.yaw=yaw;return this.s.length}
 draw(i,color,t){const q=this.l[i],g=this.s[i];q.g=g;q.m.geometry=g.g;q.u.len.value=g.len;q.u.grown.value=q.u.fray.value=q.u.hot.value=0;q.skin.color.set(color);q.v=1/t;q.is='hang';q.t=0;q.m.scale.setScalar(1);q.m.visible=true;this.hang(q);return q}
 // This one is next.
 wake(i){this.l[i].is='next'}
 fly(i){const q=this.l[i];q.is='shot';return q}
 fade(i){const q=this.l[i];if(q.is!=='gone')q.is='fade'}
 gone(i,fx){for(const q of i===undefined?this.l:[this.l[i]])if(q.is!=='gone'){if(fx)for(let j=0;j<7;j++)fx.burst(this.spot(q,(j+.5)/7),{count:5,color:'#'+q.skin.color.getHexString(),speed:3.2,up:.8,fall:2.4,life:.7,size:.13});q.is='gone';q.m.visible=false}}
 // A place along a stroke, as it stands now.
 spot(q,u){const a=q.g.g.attributes.position,i=Math.min(a.count/2-1,Math.floor(u*a.count/2))*2;return new V((a.getX(i)+a.getX(i+1))/2,(a.getY(i)+a.getY(i+1))/2,0).applyMatrix4(q.m.matrixWorld)}
 hang(q){const t=.3;this.r.set(Math.cos(this.yaw),0,-Math.sin(this.yaw));this.u.set(-Math.sin(this.yaw)*Math.sin(t),Math.cos(t),-Math.cos(this.yaw)*Math.sin(t));q.m.position.copy(this.at).addScaledVector(this.r,q.g.mid.x).addScaledVector(this.u,q.g.mid.y);q.m.rotation.set(-t,this.yaw,0);q.m.updateMatrixWorld()}
 update(dt,yaw,fx){
  if(yaw!==undefined)this.yaw+=Math.atan2(Math.sin(yaw-this.yaw),Math.cos(yaw-this.yaw))*Math.min(1,dt*5)
  for(const q of this.l){if(q.is==='gone')continue;q.t+=dt;const g=q.u.grown;if(g.value<1){g.value=Math.min(1,g.value+dt*q.v);if(fx&&q.is==='hang')fx.burst(this.spot(q,g.value),{count:3,color:'#'+q.skin.color.getHexString(),speed:1.6,up:.3,fall:1.4,life:.6,size:.13})}
   if(q.is==='hang'||q.is==='next'){this.hang(q);if(fx&&Math.random()<dt*3)fx.burst(this.spot(q,Math.random()),{count:1,color:'#'+q.skin.color.getHexString(),speed:.15,up:0,fall:1.6,life:1,size:.11})}
   const w=q.is==='next'||q.is==='shot'?1:0;q.u.hot.value+=(w-q.u.hot.value)*Math.min(1,dt*9);q.m.scale.setScalar(1+.16*q.u.hot.value)
   if(q.is==='fade'&&(q.u.fray.value+=dt*2.6)>=1){q.is='gone';q.m.visible=false}}}
}
// ---- the swords of the dead. up: out of the ground and into a fan at his back. aim: one of them turns to you. shot: it comes. in: it goes into his own. ----
const spike=(()=>{// A curved blade with its slanted point, a small guard, a long grip. Its length runs along +Z.
 const p=[],n=[],ix=[],box=(z0,z1,w0,w1,h0,h1,y0=0,y1=0)=>{const b=[[w0,y0+h0,z0],[-w0,y0+h0,z0],[-w0,y0-h0,z0],[w0,y0-h0,z0],[w1,y1+h1,z1],[-w1,y1+h1,z1],[-w1,y1-h1,z1],[w1,y1-h1,z1]];for(const f of [[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7],[3,2,1,0]]){const o=p.length/3,A=new V(...b[f[1]]).sub(new V(...b[f[0]])),B=new V(...b[f[3]]).sub(new V(...b[f[0]])),N=A.cross(B).normalize();for(const i of f){p.push(...b[i]);n.push(N.x,N.y,N.z)}ix.push(o,o+1,o+2,o,o+2,o+3)}},bend=z=>.13*(z/1.5)**2
 box(-.4,0,.024,.024,.027,.027);box(0,.022,.062,.062,.062,.062);for(let i=0;i<8;i++){const a=.022+i*.165,b=a+.165;box(a,b,.013,.013,.036-.001*i,.035-.001*i,bend(a),bend(b))}box(1.342,1.5,.013,.003,.028,.002,bend(1.342),bend(1.5)+.02)
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(p.length/3*2,2));g.setIndex(ix);return g})()
export class Blades{
 constructor(n=9,color='#eef4f7'){this.m=new THREE.InstancedMesh(spike,glyphs(new THREE.MeshBasicMaterial({color}),{cell:[.04,.066],space:'rest',gap:.72,fragment:'outgoingLight*=vRest.z<.024?.4:1.25;'}),n);this.m.frustumCulled=false;this.m.visible=false;this.l=[];this.n=n;for(let i=0;i<n;i++)this.m.setMatrixAt(i,NONE)}
 up(e,n,floor){n=Math.min(n,this.n);const s=Math.sin(e.yaw),c=Math.cos(e.yaw);this.l=Array.from({length:n},(_,i)=>{const u=n>1?i/(n-1)*2-1:0,x=e.pos.x-s*(1.3+.5*Math.abs(u))+c*u*3.1,z=e.pos.z-c*(1.3+.5*Math.abs(u))-s*u*3.1;return {i,u,p:new V(x,floor(x,z)-1.7,z),q:new THREE.Quaternion().setFromUnitVectors(new V(0,0,1),new V(0,1,0)),v:new V(),t:-.07*Math.abs(u)*n/2,e:rnd(0,6),is:'up'}});this.m.visible=true}
 // One that still waits: from the outside in, or anywhere.
 pick(){const l=this.l.filter(b=>b.is==='up');return l[Math.floor(Math.random()*l.length)]}
 aim(b){b.is='aim';b.a=0}
 fire(b,v){b.is='shot';b.v.copy(v);b.life=1.1}
 into(at){for(const b of this.l)if(b.is==='up'||b.is==='aim'){b.is='in';b.a=0;b.into=at}}
 gone(b,fx){for(const o of b?[b]:this.l)if(o.is!=='gone'){if(fx)fx.burst(o.p.clone().addScaledVector(new V(0,0,1).applyQuaternion(o.q),.7),{count:b?26:12,color:'#dfe9ee',speed:4,up:.8,fall:3,life:.7,size:.12});o.is='gone'}}
 update(dt,e,fx,aim){
  if(!this.m.visible)return
  const s=Math.sin(e.yaw),c=Math.cos(e.yaw),R=2.05*e.size,Z=new V(0,0,1),q=new THREE.Quaternion(),d=new V();let live=0
  for(const b of this.l){b.t+=dt;if(b.is==='gone'){this.m.setMatrixAt(b.i,NONE);continue}live++
   if(b.is==='up'||b.is==='aim'){const a=b.u*1.42;d.set(c*Math.sin(a),Math.cos(a),-s*Math.sin(a));S.set(e.pos.x-s*.75,e.pos.y+1.05*e.size,e.pos.z-c*.75).addScaledVector(d,R*.55).add(new V(0,.05*Math.sin(b.t*2.1+b.e),0));if(b.t>0)b.p.lerp(S,Math.min(1,dt*(1+7*Math.min(1,b.t/.5))));if(b.is==='aim'){b.a+=dt;d.copy(aim).sub(b.p).normalize()}b.q.slerp(q.setFromUnitVectors(Z,d),Math.min(1,dt*(b.is==='aim'?16:9)));if(b.t>0&&b.t<.5&&Math.random()<dt*30)fx.burst(b.p.clone(),{count:2,color:'#cfd9de',speed:1,up:.6,fall:2,life:.6,size:.12})}
   else if(b.is==='shot'){b.p.addScaledVector(b.v,dt);b.q.slerp(q.setFromUnitVectors(Z,d.copy(b.v).normalize()),Math.min(1,dt*30));b.life-=dt;for(let i=0;i<2;i++)if(Math.random()<dt*70)fx.burst(b.p.clone().addScaledVector(d,rnd(-.4,1)),{count:1,color:'#ffffff',speed:.3,up:.1,fall:0,life:.4,size:.12});if(b.life<0)b.is='gone'}
   else{b.a+=dt;S.copy(b.into());b.p.lerp(S,Math.min(1,dt*(1.5+24*b.a)));b.q.slerp(q.setFromUnitVectors(Z,d.copy(S).sub(b.p).normalize()),Math.min(1,dt*14));if(b.a>.7||b.p.distanceTo(S)<.35){b.is='gone';fx.burst(b.p,{count:10,color:'#ffffff',speed:3,life:.35,size:.12})}}
   M.compose(b.p,b.q,S.setScalar(1));this.m.setMatrixAt(b.i,M)}
  this.m.instanceMatrix.needsUpdate=true;if(!live)this.m.visible=false}
}
// ---- where he went through, one thin line that stays for a moment ----
export class Streaks{
 constructor(n=4){
  this.m=new THREE.Group();this.l=Array.from({length:n},()=>{const u={age:{value:9}},g=new THREE.BufferGeometry(),p=[],uv=[],ix=[];for(const t of [0,1]){const o=p.length/3;for(let i=0;i<=24;i++){const v=i/24,x=Math.sin(Math.PI*v)*.045+.004;p.push(...(t?[0,-x,v,0,x,v]:[-x,0,v,x,0,v]));uv.push(v,0,v,1);if(i<24){const b=o+i*2;ix.push(b,b+1,b+2,b+2,b+1,b+3)}}}g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix)
   const m=new THREE.Mesh(g,glyphs(glow('#ffffff'),{cell:[.02,.5],gap:.95,exact:true,uniforms:u,fragmentHead:'uniform float age;',fragment:'if(vSheet.x>age*22.||hash(id+7.)<(age-.35)*1.5)discard;outgoingLight*=1.6*(1.-min(1.,age));'}));m.frustumCulled=false;m.visible=false;this.m.add(m);return {m,u}});this.n=0}
 go(a,b,color='#ffffff'){const s=this.l[this.n++%this.l.length],d=b.clone().sub(a);s.m.position.copy(a);s.m.lookAt(b);s.m.scale.set(1,1,Math.max(.01,d.length()));s.m.material.color.set(color);s.u.age.value=0;s.m.visible=true}
 update(dt){for(const s of this.l)if(s.m.visible&&(s.u.age.value+=dt*1.15)>1)s.m.visible=false}
 clear(){for(const s of this.l)s.m.visible=false}
}
