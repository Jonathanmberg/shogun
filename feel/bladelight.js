// Light on a blade: the glow that says the next cut counts double, the short light of a stance that is ready, and fire (the samurai of the road).
// Letters again: two thin sheets of them along the steel, brighter and dimmer as they please. For fire they are tongues that rise from the steel, bend
// back when it moves, and let go of a few sparks.
import * as THREE from 'three'
import {glyphs} from './ascii.js'
import {FIRES,glsl} from './mantle.js'
const V=THREE.Vector3,Q=THREE.Quaternion,rnd=(a,b)=>a+(b-a)*Math.random(),UP=new V(0,1,0)
const glow=(color,wide)=>{
 const g=new THREE.Group(),m=glyphs(new THREE.MeshBasicMaterial({color,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}),{cell:[.04,.06],space:'rest',gap:.18})
 for(const a of [0,Math.PI/2]){const p=new THREE.Mesh(new THREE.PlaneGeometry(.94,wide).rotateY(-Math.PI/2).rotateZ(a),m);p.position.set(0,.02,.58);p.frustumCulled=false;g.add(p)}
 g.material=m;return g}
// L: from the guard to a little past the point. up: which way is up, seen from the blade (z: along it).
const L=1.24,H=1.16
const fire=F=>{
 const u={now:{value:rnd(0,9)},k:{value:0},far:{value:1},up:{value:new V(0,1,0)}},g=new THREE.Group()
 const m=glyphs(new THREE.MeshBasicMaterial({color:'#ffffff',side:THREE.DoubleSide,depthWrite:false}),{cell:[.03,.048],gap:.2,uniforms:u,vertexHead:'uniform vec3 up;varying float vUp;',vertex:'vUp=dot(position.xy,up.xy);',fragmentHead:'uniform float now,k,far;uniform vec3 up;varying float vUp;',fragment:`vec2 c_=(id+.5)*cell;float a_=c_.x/.98,y_=abs(c_.y),r_=clamp(vUp/max(.001,abs(vSheet.y)),-1.,1.),z_=max(0.,up.z);
  float root_=smoothstep(-.03,.1,a_)*(1.-smoothstep(far-.06,far+.03,a_-(far>.99?.24*z_:0.)));
  float lick_=.42+.34*sin(a_*17.-now*10.+sin(a_*8.+now*4.3)*1.6)+.24*sin(a_*41.+now*16.);
  float w_=k*root_*(.03+.055*z_+(.1+.46*lick_)*max(0.,r_)*(1.-.3*a_)),b_=1.-y_/max(.001,w_);
  if(b_<0.||hash(id+floor(now*13.))<.1+.42*(1.-b_)*(1.-b_))discard;
  outgoingLight=mix(${glsl(F.deep)},mix(${glsl(F.mid)},${glsl(F.core)},smoothstep(.5,.92,b_)),smoothstep(.04,.42,b_));`})
 for(const a of [0,Math.PI/2]){const s=new THREE.PlaneGeometry(L,H,1,2),p=s.attributes.position,uv=s.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)+L/2,p.getY(i));const q=new THREE.Mesh(s.rotateY(-Math.PI/2).rotateZ(a).translate(0,0,L/2),m);q.position.set(0,.02,.13);q.frustumCulled=false;g.add(q)}
 g.material=m;g.u=u;g.was=null;return g}
const drop=g=>{g.removeFromParent();g.children.forEach(c=>c.geometry.dispose());g.material.dispose()}
const T=new V(),D=new V(),R=new Q()
// Where up is for the flames: up, and away from where the steel is going.
const blow=(g,sword,dt)=>{sword.getWorldQuaternion(R);D.set(0,0,.7).applyQuaternion(R);sword.getWorldPosition(T).add(D);const v=g.was&&dt>0?D.copy(T).sub(g.was).divideScalar(dt):D.set(0,0,0);(g.was||=new V()).copy(T);v.multiplyScalar(-.16).clampLength(0,1.5).add(UP).clampLength(0,1);(g.lean||=new V(0,1,0)).lerp(v,1-Math.exp(-dt*16));g.u.up.value.copy(g.lean).applyQuaternion(R.invert())}
// want: null, or {color, power 0..1, fire (true, or which one: mantle.js FIRES), upto 0..1 (how far along the steel it has got)}. Called with every step for whoever has one.
export function bladeLight(f,want,dt,fx){
 let q=f.lit_;if(!q&&!want)return
 const swords=()=>[f.sword,...(q.fire&&f.second?f.second.children.filter(o=>o.isGroup).slice(0,1):[])]
 const kind=want?.fire?FIRES[want.fire]||FIRES.hot:null,key=want&&(kind?'fire:'+(FIRES[want.fire]?want.fire:'hot'):want.color)
 if(want&&(!q||q.key!==key)){if(q)q.g.forEach(drop);q=f.lit_={key,k:0,t:0,due:0,fire:!!kind,sparks:kind?.sparks,color:want.color};q.g=swords().map(()=>kind?fire(kind):glow(want.color,.12))}
 // A new sword in his hand (other armor, another blade): the light goes with it.
 swords().forEach((s,i)=>{if(q.g[i]&&q.g[i].parent!==s)s.add(q.g[i])})
 q.t+=dt;q.k+=((want?want.power??1:0)-q.k)*(1-Math.exp(-dt/(want?.07:.16)));const far=want?.upto??1
 if(!want&&q.k<.02){q.g.forEach(drop);f.lit_=null;return}
 for(const [i,g] of q.g.entries()){g.visible=q.k>.02
  // The second sword takes the fire from the first one.
  if(q.fire){g.u.now.value+=dt;g.u.k.value=Math.min(1.25,q.k)*(i&&far<1?0:1);g.u.far.value=i?1:Math.max(.02,far);blow(g,g.parent,dt)}
  else g.material.opacity=Math.min(1,q.k*(.78+.22*Math.sin(q.t*7)))}
 // What comes loose from it.
 if(!fx||!f.steelAt||q.k<.3)return
 q.due-=dt*(q.fire?26:9);while(q.due<0){q.due+=1;let s;try{s=f.steelAt()}catch{return}const at=s.at.clone().addScaledVector(s.dir,rnd(-.42,-.42+.92*far)*f.size)
  if(q.fire)fx.burst(at,{count:1,color:q.sparks[Math.random()<.22?0:Math.random()<.5?1:2],speed:.35,up:rnd(.9,1.9),fall:-.9,life:rnd(.25,.6),size:rnd(.05,.1)})
  else fx.burst(at,{count:1,color:q.color,speed:.2,up:.25,fall:-.1,life:.4,size:.07})}
}
