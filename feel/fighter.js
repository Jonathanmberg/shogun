import * as THREE from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {glyphs as surface} from './ascii.js'
import {Cloth} from './cloth.js'
import {Trail} from './effects.js'
const V=THREE.Vector3,Q=THREE.Quaternion,UP=new V(0,1,0)
// Where the game camera is (cam.js keeps it). Cloth far from it is simulated more coarsely: nobody sees a robe's fold at 30 m.
export const clothEye=new V(0,-999,0)
export const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
export const follow=(tau,dt)=>1-Math.exp(-dt/tau)
export const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
export const STEP=.57
// How fast a turn that was cut short is taken back, in radians a second.
const TURN=14
const GAITS=['Walk_Loop','Jog_Fwd_Loop','Crouch_Fwd_Loop'],STANDS=['Idle_Loop','Crouch_Idle_Loop','Sword_Idle']
// Critically damped spring. Returns [value, velocity].
function spring(x,v,goal,time,dt){
 const w=2/time,d=wrap(x-goal),e=Math.exp(-w*dt),t=(v+w*d)*dt
 return [goal+(d+t)*e,(v-w*t)*e]
}
const bones=root=>{const out={};root.traverse(o=>{if(o.isBone)out[o.name.replace(/^DEF-/,'')]=o});return out}

// One loaded model and one set of prepared clips, shared by every fighter.
export async function loadKit(){
 const gltf=await new GLTFLoader().loadAsync('./character.glb'),root=gltf.scene,bone=bones(root),clip={}
 const mixer=new THREE.AnimationMixer(root),a=new V(),b=new V()
 const sample=(act,t)=>{act.time=t;mixer.update(0);root.updateMatrixWorld(true)}
 for(const c of gltf.animations){
  const g=clip[c.name]={length:c.duration},act=mixer.clipAction(c);act.play()
  if(GAITS.includes(c.name)){
   // Read each gait's natural speed from its planted foot so the feet do not slide.
   const N=64,z=[],y=[],rates=[];let front=0
   for(let i=0;i<=N;i++){
    sample(act,i/N*g.length*.9999);bone.footL.getWorldPosition(a);bone.footR.getWorldPosition(b)
    z.push([a.z,b.z]);y.push([a.y,b.y])
   }
   const floor=Math.min(...y.flat())
   for(let i=0;i<N;i++){
    const s=y[i][0]<y[i][1]?0:1
    if(y[i][s]<floor+.02)rates.push((z[i][s]-z[i+1][s])/(g.length/N))
    if(z[i][0]>z[front][0])front=i
   }
   g.speed=rates.sort((p,q)=>p-q)[rates.length>>1];g.offset=front/N
  }else if(!STANDS.includes(c.name)){
   // Attacks stay in place here. The fight decides how far each one travels.
   const t=c.tracks.find(t=>/root\.position$/.test(t.name)),h=c.tracks.find(t=>/hips\.position$/.test(t.name))
   if(t)for(let i=0;i<t.values.length;i++)t.values[i]=0
   for(let i=0;i<h.times.length;i++){h.values[i*3]=0;h.values[i*3+1]=.08}
  }
  act.stop()
  if(GAITS.includes(c.name)||STANDS.includes(c.name)){
   const up=t=>/spine00[23]|neck|head|shoulder|arm|hand|f_|thumb/.test(t.name)
   g.low=new THREE.AnimationClip(c.name+'_low',c.duration,c.tracks.filter(t=>!up(t)))
   g.high=new THREE.AnimationClip(c.name+'_high',c.duration,c.tracks.filter(up))
  }else g.full=c
 }
 mixer.uncacheRoot(root)
 root.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.pose()})
 return {root,clip}
}

// A move is a list of clip segments played at chosen speeds.
// [duration, clip, from, to]. contact: when the blade lands. free: when walking may interrupt. sweep: trail window.
export const move=(segments,o)=>({segments,length:segments.reduce((s,a)=>s+a[0],0),fade:.07,grip:1,...o})

// How big a body is, for sorting only (it is never culled). Left empty, three.js measures it point by point through every bone at its first drawing: 2 ms a man.
const TALL=new THREE.Sphere(new V(0,.95,0),1.3)
const PARTS={},part=(k,make)=>{const q=PARTS[k]||=make();q.dispose=()=>{};return q}
// Half of what a new body costs is the same for everybody: his bones and the clips on them. A few such bare bodies are kept ready and refilled beside the
// game (land.js), more of them while a town is being built, so its twenty people do not all have to be made in the picture that shows them first.
const bare=kit=>{
 const root=clone(kit.root),restQ={},restP={},act={};root.updateMatrixWorld(true)
 const bone=bones(root),mixer=new THREE.AnimationMixer(root)
 for(const k in bone){restQ[k]=bone[k].getWorldQuaternion(new Q());restP[k]=bone[k].getWorldPosition(new V())}
 for(const k in kit.clip)for(const part of ['low','high','full'])if(kit.clip[k][part]){const a=mixer.clipAction(kit.clip[k][part]);a.play();a.weight=0;a.enabled=true;act[k+part]=a}
 return {root,bone,restQ,restP,mixer,act}
}
export const ready=(kit,want=6,n=1)=>{const s=kit.ready||=[];while(n-->0&&s.length<want)s.push(bare(kit))}
export class Fighter{
 constructor(scene,kit,look){
  this.scene=scene;this.kit=kit;this.weapon=look.weapon||'katana';this.size=look.size||1;this.lite=look.lite;this.clips=kit.clip
  const own=kit.ready?.pop()||bare(kit),root=this.root=own.root
  scene.add(root);this.bone=own.bone;this.restQ=own.restQ;this.restP=own.restP;this.mixer=own.mixer;this.act=own.act
  for(const k in own.restP)own.restP[k].multiplyScalar(this.size)
  root.scale.setScalar(this.size)
  this.dress(root,look)
  const c=kit.clip;this.pace={walk:c.Walk_Loop.speed*c.Walk_Loop.length/(2*STEP),run:c.Jog_Fwd_Loop.speed*.82,sneak:c.Crouch_Fwd_Loop.speed}
  this.still=new V();this.pos=new V();this.vel=new V();this.dir=new V(0,0,1)
  this.yaw=this.headYaw=this.goal=0;this.yawV=this.headV=0
  this.phase=0;this.speed=0;this.run=0;this.sneak=0;this.lean=0;this.guard=0;this.hold=0
  this.standing=Math.random()*2
  this.from=new Map();this.fade=0;this.fadeTime=1
  this.move=null;this.t=0
  this.trail=new Trail(scene,look.trail||'#ffffff')
 }
 at(x,z,yaw){this.pos.set(x,0,z);this.sure=null;this.last=null;this.settle(0);this.yaw=this.headYaw=this.goal=yaw;for(const c of this.cloths)c.first=true}
 // Remember the current pose and ease out of it, so any move can interrupt any other.
 blend(time){
  this.sunkFrom=this.sunk||0;this.turnBack=wrap((this.turnBack||0)+(this.turned||0));this.spin=0
  for(const k in this.bone){const b=this.bone[k],s=this.from.get(b)||{q:new Q(),p:new V()};s.q.copy(b.quaternion);s.p.copy(b.position);this.from.set(b,s)}
  this.fade=this.fadeTime=time
 }
 melt(w){for(const [b,f] of this.from){b.quaternion.slerp(f.q,w);b.position.lerp(f.p,w)}}
 play(m,then){this.blend(m.fade&&Math.max(m.fade,.055));this.move=m;this.t=0;this.then=then;this.trail.cut();this.travel=0;this.slide=null}
 stop(time=.18){if(!this.move)return;this.blend(time);this.move=null;this.trail.cut()}
 // Glide to a spot by the time of contact.
 reach(distance,dir,from=0,to=this.move?.contact??.2){this.slide={distance,dir:dir.clone(),from,to};this.travel=0}
 // Two clips in one move that do not meet: he goes over from the one to the other instead of jumping there.
 seam(m){
  let t=this.t,i=0;while(i<m.segments.length-1&&t>m.segments[i][0])t-=m.segments[i++][0]
  const q=this.seam_;if(q&&q.m===m&&q.i===i)return
  if(q&&q.m===m&&i>q.i&&!m.keys){const a=m.segments[i-1],b=m.segments[i];if((a[1]!==b[1]||Math.abs(a[3]-b[2])>.09)&&this.fade<.03)this.blend(.09)}
  this.seam_={m,i}
 }
 clipAt(m,t){
  for(const [d,clip,a,b] of m.segments){if(t<=d)return [clip,a+(b-a)*t/d];t-=d}
  const s=m.segments[m.segments.length-1];return [s[1],s[3]]
 }
 tick(dt){
  const m=this.move,before=this.t;if(!m)return
  this.t+=dt;this.step_=dt
  if(this.slide){
   const s=this.slide,go=smooth((this.t-s.from)/(s.to-s.from))*s.distance
   this.pos.addScaledVector(s.dir,go-this.travel);this.travel=go
  }
  if(m.beats)m.beats.forEach((b,i)=>{if(before<b&&this.t>=b)this.onBeat?.(m,i)})
  if(m.contact&&before<m.contact&&this.t>=m.contact)this.onContact?.(m)
  if(this.move===m&&this.t>=m.length&&!m.stay){const f=this.then;this.stop(.2);f?.()}
 }
 // want: {dir, speed, run, sneak}. face: optional yaw.
 locomote(dt,want,face,turn=.12){
  const moving=want.speed>0;this.intent=want.speed
  this.run+=(want.run-this.run)*follow(want.run>this.run?want.rise||.28:.12,dt)
  this.sneak+=(want.sneak-this.sneak)*follow(.1,dt)
  this.speed+=(want.speed-this.speed)*follow(moving?.11:.09,dt)
  if(!moving&&this.speed<.02)this.speed=0
  if(moving)this.dir.copy(want.dir)
  if(face!==undefined)this.goal=face
  else if(moving)this.goal=Math.atan2(this.dir.x,this.dir.z)
  this.look(dt,turn)
  if(face!==undefined)this.vel.copy(this.dir).multiplyScalar(this.speed)
  else{
   const heading=new V(Math.sin(this.yaw),0,Math.cos(this.yaw)).lerp(this.dir,.5)
   if(heading.lengthSq()<.01)heading.copy(this.dir)
   this.vel.copy(heading.normalize()).multiplyScalar(this.speed*(moving?Math.max(.25,Math.cos(wrap(this.goal-this.yaw))):1))
  }
  this.pos.addScaledVector(this.vel,dt)
 }
 // The head finds the new direction first and the body follows it.
 look(dt,turn=.12){
  ;[this.yaw,this.yawV]=spring(this.yaw,this.yawV,this.goal,turn,dt)
  ;[this.headYaw,this.headV]=spring(this.headYaw,this.headV,this.goal,Math.min(turn,.045),dt)
 }
 pose(dt){
  this.dt_=dt;if(dt>0&&this.move)this.seam(this.move);const c=this.clips,mv=Math.min(1,this.speed/(this.pace.walk*.8)),s=this.sneak,r=this.run,g=this.guard
  for(const k in this.act)this.act[k].weight=0
  if(this.move){
   const [name,t]=this.clipAt(this.move,this.t),a=this.act[name+'full']||this.act[name+'low']
   a.weight=1;a.time=this.move.loop?t%c[name].length:Math.min(t,c[name].length*.9999)
   if(!c[name].full){this.act[name+'high'].weight=1;this.act[name+'high'].time=a.time}
  }else{
   const set=(name,w,t,high=1)=>{const l=this.act[name+'low'],h=this.act[name+'high'];l.weight=w;h.weight=w*high;l.time=h.time=t%c[name].length}
   const cycle=k=>c[k].speed*c[k].length*this.size*(this.long_||1)
   const stride=THREE.MathUtils.lerp(THREE.MathUtils.lerp(cycle('Walk_Loop'),cycle('Jog_Fwd_Loop'),r),cycle('Crouch_Fwd_Loop'),s)
   if(mv<.01)this.phase=.12
   else this.phase=(this.phase+this.speed/(stride*Math.max(.45,mv))*dt*(this.backward?-1:1)+1)%1
   this.standing+=dt
   const at=k=>((this.phase+c[k].offset)%1)*c[k].length
   set('Idle_Loop',(1-mv)*(1-s)*(1-g),this.standing,1);set('Crouch_Idle_Loop',(1-mv)*s,this.standing,1-g)
   set('Walk_Loop',mv*(1-s)*(1-r),at('Walk_Loop'),1-g);set('Jog_Fwd_Loop',mv*(1-s)*r,at('Jog_Fwd_Loop'),1-g);set('Crouch_Fwd_Loop',mv*s,at('Crouch_Fwd_Loop'),1-g)
   set('Sword_Idle',(1-mv)*(1-s)*g,this.standing);this.act.Sword_Idlehigh.weight=g
  }
  // The mixer leaves bones alone while its own value stands still, so bends made below would pile up. Start each frame clean.
  // The same goes for a fade into
  // a pose that holds still (sitting): without this the first faded frame, still standing, stays for good.
  const clean=this.school||this.move?.keys||this.move?.rend||this.fade>0?this.clean||=new Map():this.clean=null;if(clean)for(const [b,c] of clean){b.quaternion.copy(c.q);b.position.copy(c.p)}
  this.mixer.update(0);if(clean)for(const k in this.bone){const b=this.bone[k],c=clean.get(b);if(c){c.q.copy(b.quaternion);c.p.copy(b.position)}else clean.set(b,{q:b.quaternion.clone(),p:b.position.clone()})}
  // Moves made of pictures (schools.js, techniques.js) are blended at the very end, whole picture with whole picture: a bend on top of a bend throws him about.
  let old=0;const late=!!(this.school||this.move?.keys);if(this.fade>0){this.fade-=dt;old=smooth(this.fade/this.fadeTime);if(!late)this.melt(old)}
  this.root.position.copy(this.pos);this.root.position.y+=(this.lift||0)+this.hopping()-(this.move?.rend?.05*this.size*this.rending():0);const K=this.move?.keys?this.keySpec():null;this.root.rotation.set(0,this.yaw+(this.spin||0)+(K?.spin||0)+(!this.move&&this.twirl_||0),0)
  this.root.rotateX(this.lean*.42+(this.move?0:.035*mv))
  this.bent?.(this.root)
  this.root.updateMatrixWorld(true)
  if(this.regal&&this.dead===undefined){const a=this.move?.attack;if(!this.move||a){this.rise('spine003',a?.1:.5);this.rise('head',a?.6:1)}}
  if(this.move?.rend)this.rend(this.rending())
  if(this.move?.reel){const t=this.t,k=smooth(Math.min(1,t/.25))*smooth(Math.min(1,(this.move.length-t)/.3));this.tip('spine001',.3*k);this.tip('spine003',(.22+.05*Math.sin(t*9))*k);this.tip('head',.2*k);this.twist('spine003',-.3*k)}
  if(this.move?.bow){const t=this.t/this.move.length,w=smooth(Math.min(1,t/.35))*smooth(Math.min(1,(1-t)/.3));this.tip('spine003',.8*w);this.tip('head',.25*w)}
  const lead=THREE.MathUtils.clamp(wrap(this.headYaw-this.yaw),-1.05,1.05)
  if(!this.move){this.twist('spine003',lead*.35);this.twist('head',lead*.65)}
  const m=this.move,up=m?m.stance?smooth(this.t/.4)*(1-smooth((this.t-m.stance+.06)/.14)):0:this.raised||0
  if(up>.01&&this.drawn)m?.tail?this.guardIn('tail',up):this.raise(up)
  if(K)this.keyForm(K)
  if(m?.poise)this.guardIn(m.poise,smooth(Math.min(1,this.t/(m.ease||.45))))
  this.form?.(dt,up,mv) // the stance the player wears (stances.js)
  // What the last pose had lowered or turned goes away with the rest of it, not all at once (or he pops up a foot high in one frame).
  {const r=this.root,sunk=this.pos.y+(this.lift||0)-(this.move?.rend?.05*this.size*this.rending():0)-r.position.y,d=this.fade>0?((this.sunkFrom||0)-sunk)*smooth(this.fade/this.fadeTime):0;let on=false
   if(late&&old>.001){this.melt(old);on=true}
   if(Math.abs(d)>.002){r.position.y-=d;on=true;this.sunk=sunk+d}else this.sunk=sunk
   this.turned=wrap((this.spin||0)+(K?.spin||0)+(!this.move&&this.twirl_||0));if(this.turnBack){const m=TURN*dt;this.turnBack=Math.abs(this.turnBack)<=m?0:this.turnBack-Math.sign(this.turnBack)*m;if(Math.abs(this.turnBack)>.004){r.quaternion.premultiply(new Q().setFromAxisAngle(UP,this.turnBack));on=true}}
   if(on)r.updateMatrixWorld(true)}
  // With a school (schools.js) a hand that is wanted somewhere else lets go of the handle.
  const wantGrip=this.school||this.move?.exact?(this.move?this.move.grip*(1-(K?K.free??(K.left?1:0):0)):g*(1-(this.free_||0))):this.move?this.move.grip:Math.max(up,g*(1-this.run*.6))
  this.hold+=(wantGrip-this.hold)*follow(.05,dt)
  if(this.drawn&&this.hold>.02&&!this.second)this.grip(this.hold)
  this.after?.()
 }
 // Sample the cut several times per frame so a fast blade leaves a round arc.
 sweep(dt){
  const m=this.move
  const s=this.school?this.step_??dt:dt
  if(m?.sweep&&(!this.hurry||this.school)&&this.t>m.sweep[0]&&this.t-s<m.sweep[1]){
   const keep=this.t,pos=this.pos.clone()
   for(let i=4;i>0;i--){
    this.t=keep-s*i/5;this.pos.lerpVectors(this.last||pos,pos,1-i/5)
    if(this.t>m.sweep[0]&&this.t<m.sweep[1]){this.pose(0);this.edge()}
   }
   this.t=keep;this.pos.copy(pos);this.pose(0)
   if(this.t<m.sweep[1])this.edge()
  }
  this.last=(this.last||new V()).copy(this.pos)
 }
 edge(){
  const q=this.frame('handR',new Q()),p=this.bone.handR.getWorldPosition(new V()),z=this.size
  this.trail.add(new V(-.085,-.01,.5).multiplyScalar(z).applyQuaternion(q).add(p),new V(-.085,.015,.95).multiplyScalar(z).applyQuaternion(q).add(p))
 }
 // Everyone moves through here, so walls, water and steep rock stop dashes and lunges too.
 settle(dt){
  if(this.away)return
  const w=Fighter.world;if(!w)return
  if(this.sure)w.sweep(this.sure,this.pos,.32*this.size)
  if(this.sure&&dt>0)this.jam(w,dt)
  const y=w.height(this.pos.x,this.pos.z);this.pos.y=this.sure?this.pos.y+(y-this.pos.y)*follow(.04,dt):y
  this.sure=(this.sure||new V()).copy(this.pos);for(const c of this.cloths)c.floor=y+.03
 }
 // Nobody walks in place. When a wall, a prop or a person holds someone back, the legs stop with the body,
 // and blockedFor tells whoever steers him to pick another way (village life, patrols).
 jam(w,dt){
  if(this.move||this.constructor.name==='Player'){this.blockedFor=0;return}
  const got=Math.hypot(this.pos.x-this.sure.x,this.pos.z-this.sure.z)/Math.max(dt,1e-4),want=this.intent||0
  if(want>.3&&got<Math.min(.35,want*.3))this.blockedFor=(this.blockedFor||0)+dt;else if(got>.3||want<.1)this.blockedFor=0
  if(this.blockedFor>.15){
   // Free again if a small step would bring him forward (between two rocks it only pushes him about), unless it is somebody else who stands there (against_, fight.js).
   const o=this.against_,by=!!o&&!(o.dead>0)&&o.dead!==true&&(o.pos.x-this.pos.x)*this.dir.x+(o.pos.z-this.pos.z)*this.dir.z>.35&&Math.hypot(o.pos.x-this.pos.x,o.pos.z-this.pos.z)<.6*(this.size+o.size)
   const t={x:this.pos.x+this.dir.x*.2,z:this.pos.z+this.dir.z*.2};w.sweep(this.pos,t,.32*this.size)
   if(!by&&(t.x-this.pos.x)*this.dir.x+(t.z-this.pos.z)*this.dir.z>.07){this.blockedFor=0;return}
   this.speed=Math.min(this.speed,got)
  }
 }
 animate(dt,wind,time){this.settle(dt);this.fx.uFloor.value=this.pos.y-(this.laid||0);this.fx.uTime.value=time;this.pose(dt);this.sweep(dt);this.drape(dt,wind,time);this.trail.update(dt)}
 // Change clothes without losing position or animation.
 redress(look){
  this.scene.remove(...this.props,...this.cloths.map(c=>c.mesh));for(const c of this.cloths)c.geometry.dispose();for(const c of this.coats)c.parent.remove(c)
  const drawn=this.drawn;this.cape=null;this.hangs=null;this.haunt=null;this.dress(this.root,look);this.draw(drawn);for(const c of this.cloths)c.first=true;this.trail.mesh.material.color.set(look.trail)
 }
 // Nothing of him is left, not even the shadow.
 hide(on){if(on===!!this.hid)return;this.hid=on&&[this.root,...this.props,...this.cloths.map(c=>c.mesh)].filter(o=>o.visible);if(on)for(const o of this.hid)o.visible=false;else for(const o of this.hid_||[])o.visible=true;this.hid_=this.hid}
 remove(){
  this.scene.remove(this.root,...this.props,...this.cloths.map(c=>c.mesh),this.trail.mesh)
  this.root.traverse(o=>o.skeleton?.dispose());for(const p of this.props)p.traverse(o=>o.geometry?.dispose())
  for(const c of this.cloths){c.geometry.dispose();c.mesh.traverse(o=>{if(o.isInstancedMesh){o.geometry.dispose();o.dispose()}})}
  this.trail.mesh.geometry.dispose()
 }
 dress(root,look){
  const z=this.size,{lite}=look;this.look_=look
  this.fx={gone:{value:0},veil:{value:0},flash:{value:0},hunt:{value:0},cut:{value:new THREE.Vector4(0,0,0,-1)},wcut:{value:new THREE.Vector4(0,0,0,-1)}}
  // Ghosts are drawn as broken rows of characters with nothing below the knees.
  const ghost=look.ghost,float=ghost===true?'{float low=smoothstep(.0,.75,vWorld.y-uFloor);if(hash(id+41.)>low*.85+.08||hash(id+floor(uTime*7.))<.12)discard;outgoingLight*=1.5;}':ghost?'{float h=vWorld.y-uFloor,low=smoothstep(.2,'+ghost.toFixed(2)+',h);if(hash(id+41.)>low*1.06||(low<.98&&hash(id+floor(uTime*9.))<.3*(1.-low)))discard;outgoingLight*=1.5;}':''
  this.fx.uFloor={value:0};this.fx.uTime={value:0}
  const glyphs=(m,o)=>surface(m,{...o,uniforms:this.fx,fragmentHead:ghost?'uniform float uFloor,uTime;':'',fragment:(o.fragment||'')+float})
  const std=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.85,side:THREE.DoubleSide,...o})
  const white=()=>glyphs(std(look.robe),{cell:[.02,.034],gap:.16})
  const dark=glyphs(std(look.body),{cell:[.016,.028],space:'rest',gap:.3})
  this.skins=[];this.coats=[]
  root.traverse(o=>{if(o.isSkinnedMesh)this.skins.push(o)})
  // The jacket is the torso pushed outward, cut at the waist and upper arms.
  const jacket=glyphs(std(look.robe),{cell:[.02,.034],space:'rest',gap:.16,
   vertex:'transformed+=normal*.028;',
   fragment:'if(vRest.y<.9||vRest.y>1.5||abs(vRest.x)>.36)discard;'})
  for(const m of this.skins){
   m.material=dark;m.castShadow=true;m.frustumCulled=false;m.boundingSphere=TALL
   const coat=new THREE.SkinnedMesh(m.geometry,jacket)
   coat.bind(m.skeleton,m.bindMatrix);coat.castShadow=true;coat.receiveShadow=true;coat.frustumCulled=false;coat.boundingSphere=TALL
   m.parent.add(coat);this.coats.push(coat)
  }
  const ring=(rx,rz,y)=>(u,v,o)=>o.set(Math.sin(u*2*Math.PI)*rx(v),y(v),Math.cos(u*2*Math.PI)*rz(v)).multiplyScalar(z)
  this.robe=new Cloth({cols:lite?22:34,rows:lite?10:15,passes:lite?3:5,material:white(),pinned:1,drag:.982,shape:.0035,
   rest:ring(v=>.165+.15*v**.8,v=>.135+.17*v**.8,v=>.08-.93*v)})
  this.sleeves=['L','R'].map(s=>{
   const a=this.restP['upper_arm'+s],b=this.restP['hand'+s]
   const axis=b.clone().sub(a),len=axis.length();axis.normalize()
   const side=new V().crossVectors(axis,new V(0,0,1)).normalize(),front=new V().crossVectors(side,axis)
   const cloth=new Cloth({cols:lite?10:14,rows:lite?6:9,passes:lite?3:5,material:white(),pinned:2,drag:.97,shape:.004,
    rest:(u,v,o)=>{
     const r=(.088+(look.sleeve?.16:.06)*v)*z,t=u*2*Math.PI
     return o.copy(axis).multiplyScalar(len*(v*.98*(look.sleeve||1)-.06)).addScaledVector(side,Math.cos(t)*r).addScaledVector(front,Math.sin(t)*r)
    }})
   cloth.bone='upper_arm'+s
   return cloth
  })
  const red=glyphs(std(look.accent),{cell:[.02,.034],gap:.3})
  this.scarf=new Cloth({cols:4,rows:14,closed:false,material:red,drag:.985,
   passes:lite?3:5,
   rest:(u,v,o)=>o.set(.04+(u-.5)*.13,.03-.95*v,-.13-.03*v).multiplyScalar(z)})
  this.cloths=[this.robe,...this.sleeves,this.scarf]
  if(look.cape){
   this.cape=new Cloth({cols:9,rows:13,closed:false,material:glyphs(std(look.cape),{cell:[.022,.037],gap:.2}),drag:.985,passes:4,rest:(u,v,o)=>o.set((u-.5)*(.5+.5*v),-.06-1.28*v,-.2-.16*v-.05*Math.cos((u-.5)*3)).multiplyScalar(z)})
   this.cloths.push(this.cape)
  }
  for(const c of this.cloths)this.scene.add(c.mesh)
  // Solid pieces are attached through a frame that keeps the model's rest axes.
  this.props=[]
  const prop=(bone,mesh,offset)=>{
   mesh.castShadow=true;const g=new THREE.Group();g.add(mesh);g.bone=bone;g.offset=new V(...offset).multiplyScalar(z);g.scale.setScalar(z)
   this.scene.add(g);this.props.push(g);return mesh
  }
  // The plain parts are the same for everybody: made once, and never thrown away (six men walking into view used to cost a picture).
  const profile=look.helmet?[[0,.16],[.05,.15],[.1,.11],[.125,.05],[.13,.01],[.2,-.05],[.205,-.065],[.12,-.01],[0,.02]]:[[.0,.15],[.05,.145],[.085,.125],[.1,.075],[.17,.052],[.3,.008],[.315,-.012],[.3,-.014],[.1,.04],[0,.05]]
  const hat=part('hat'+!!look.helmet,()=>{const g=new THREE.LatheGeometry(profile.map(([x,y])=>new THREE.Vector2(x,y)),40),hu=g.attributes.uv,hp=g.attributes.position
   for(let i=0;i<hu.count;i++)hu.setXY(i,hu.getX(i)*1.1,Math.hypot(hp.getX(i),hp.getZ(i))+hp.getY(i));return g})
  this.hat=prop('head',new THREE.Mesh(hat,glyphs(std(look.hat),{cell:[.0183,.03],gap:.16})),[0,.135,.01])
  const rim=new THREE.Mesh(part('rim'+!!look.helmet,()=>new THREE.TorusGeometry(look.helmet?.2:.31,.009,6,48)),glyphs(new THREE.MeshBasicMaterial({color:look.rim}),{cell:[.02,.02],gap:1}))
  rim.rotation.x=Math.PI/2;rim.position.y=look.helmet?-.055:-.005;this.hat.add(rim)
  const wrapMesh=prop('neck',new THREE.Mesh(part('wrap',()=>new THREE.TorusGeometry(.095,.05,10,24)),red),[0,.02,0]);wrapMesh.rotation.x=Math.PI/2-.12
  const sash=prop('hips',new THREE.Mesh(part('sash',()=>new THREE.CylinderGeometry(.175,.178,.085,28,1,true)),red),[0,.1,0]);sash.scale.z=.84
  const sheath=this.sheath=new THREE.Group()
  const tube=(r,l,col)=>new THREE.Mesh(part('tube '+r+' '+l,()=>new THREE.CylinderGeometry(r,r,l,10)),glyphs(std(col),{cell:[.06,.03],gap:.35}))
  if(look.unarmed)sheath.visible=false
  const body=tube(.02,.74,'#5c2a28');body.position.y=-.37
  const grip=tube(.018,.25,'#c9c6ba');grip.position.y=.15
  const guard=tube(.045,.012,'#c7a15a');guard.position.y=.015
  sheath.add(body,grip,guard);sheath.traverse(o=>o.castShadow=true);this.hilt=[grip,guard]
  sheath.rotation.set(1.02,0,-.14);prop('hips',sheath,[.2,.1,.1])
  // The drawn katana follows the right hand. Its blade runs along the hand's rest-pose +Z.
  const sword=this.sword=new THREE.Group(),edge=[]
  const shape=part('blade',()=>{const g=new THREE.PlaneGeometry(1,.034,12,1).rotateY(-Math.PI/2),sp=g.attributes.position
   for(let i=0;i<sp.count;i++){const a=sp.getZ(i)+.5;sp.setXYZ(i,0,sp.getY(i)*(a>.95?.35:1)+.045*a*a,.14+a*.78)}return g})
  const steel=new THREE.Mesh(shape,glyphs(new THREE.MeshBasicMaterial({color:look.steel,side:THREE.DoubleSide}),{cell:[.045,.04],gap:.6,exact:true,line:1.12}))
  const held=tube(.017,.27,'#c9c6ba');held.rotation.x=Math.PI/2
  const disk=tube(.044,.012,'#c7a15a');disk.rotation.x=Math.PI/2;disk.position.z=.135
  if(this.weapon==='spear'){
   for(const m of [steel,held,disk])m.visible=false
   const pole=tube(.017,2.1,'#6b5136');pole.rotation.x=Math.PI/2;pole.position.z=.45
   const tip=new THREE.Mesh(part('spear',()=>new THREE.ConeGeometry(.04,.34,4)),steel.material);tip.rotation.x=Math.PI/2;tip.position.z=1.65;tip.scale.z=.4
   const tuft=new THREE.Mesh(part('tuft',()=>new THREE.ConeGeometry(.06,.2,8)),red);tuft.rotation.x=-Math.PI/2;tuft.position.z=1.42;sword.add(pole,tip,tuft);sheath.visible=false
  }
  if(this.weapon==='knives'){steel.scale.setScalar(.36);steel.position.z=.06;held.scale.y=.5;disk.visible=false;sheath.visible=false}
  if(this.weapon==='none'){sheath.visible=false;sword.scale.setScalar(.0001)}
  if(look.bare){this.hat.visible=false}
  sword.add(steel,held,disk);this.blades=[steel]
  // A second face across the blade, so its color shows from every side.
  if(!lite&&this.weapon==='katana'){const g=part('blade across',()=>{const g=new THREE.PlaneGeometry(1,.03,12,1).rotateX(-Math.PI/2).rotateY(-Math.PI/2),q=g.attributes.position;for(let i=0;i<q.count;i++){const a=q.getZ(i)+.5;q.setXYZ(i,q.getX(i)*(a>.95?.2:1),.045*a*a,.14+a*.78)}return g}),m=new THREE.Mesh(g,steel.material);sword.add(m);this.blades.push(m)}
  this.extra?.(prop,glyphs,std,look);sword.traverse(o=>o.castShadow=true);prop('handR',sword,[-.085,-.03,0])
  this.drawn=false;this.draw(false)
 }
 // Turn a bone back toward upright, keeping the way it faces.
 rise(name,w){
  const b=this.bone[name],now=this.frame(name,new Q()),z=new V(0,0,1).applyQuaternion(now),up=new Q().setFromAxisAngle(UP,Math.atan2(z.x,z.z)),turn=now.clone().slerp(up,w).multiply(now.invert()),p=b.parent.getWorldQuaternion(new Q())
  b.quaternion.premultiply(p.clone().invert().multiply(turn).multiply(p));b.updateMatrixWorld(true)
 }
 // Bend a bone forward, the way someone bows.
 tip(name,a){
  const b=this.bone[name],now=b.getWorldQuaternion(new Q()),turn=new Q().setFromAxisAngle(new V(Math.cos(this.yaw),0,-Math.sin(this.yaw)),a),p=b.parent.getWorldQuaternion(new Q())
  b.quaternion.copy(p.invert().multiply(turn.multiply(now)));b.updateMatrixWorld(true)
 }
 twist(name,a){
  const b=this.bone[name],parent=b.parent.getWorldQuaternion(new Q()),turn=new Q().setFromAxisAngle(UP,a)
  b.quaternion.premultiply(parent.clone().invert().multiply(turn).multiply(parent));b.updateMatrixWorld(true)
 }
 // A move that leaves the ground: [from, to, how high].
 hopping(){const h=this.move?.hop;if(!h||!(this.t>h[0])||this.t>=h[1])return 0;const u=(this.t-h[0])/(h[1]-h[0]);return h[2]*4*u*(1-u)}
 // Two-bone reach for the left hand, so cuts and guard use both hands on the handle.
 grip(w){
  const B=this.bone,q=new Q(),S=new V(),E=new V(),H=new V(),T=new V()
  this.frame('handR',q);B.handR.getWorldPosition(T).add(new V(-.1,-.03,-.13).multiplyScalar(this.size).applyQuaternion(q))
  // Wrist sits beside the handle, opposite the knuckles.
  B.upper_armL.getWorldPosition(S);B.forearmL.getWorldPosition(E);B.handL.getWorldPosition(H)
  T.lerp(S,.1);T.lerpVectors(H,T,w)
  const a=S.distanceTo(E),b=E.distanceTo(H),reach=T.clone().sub(S),c=Math.min(reach.length(),(a+b)*.985);reach.normalize()
  const pole=E.clone().sub(S).addScaledVector(reach,-E.clone().sub(S).dot(reach));pole.y-=.06
  this.arm('L',S.clone().addScaledVector(reach,c),pole)
 }
 // Put a hand somewhere, with the elbow pointing along the pole.
 arm(side,target,pole){this.limb('upper_arm'+side,'forearm'+side,'hand'+side,target,pole)}
 leg(side,target,pole){const b=this.bone['foot'+side],q=b.getWorldQuaternion(new Q());this.limb('thigh'+side,'shin'+side,'foot'+side,target,pole);b.quaternion.copy(b.parent.getWorldQuaternion(new Q()).invert().multiply(q));b.updateMatrixWorld(true)}
 limb(up,low,end,target,pole){
  const B=this.bone,S=B[up].getWorldPosition(new V()),E=B[low].getWorldPosition(new V()),H=B[end].getWorldPosition(new V())
  const a=S.distanceTo(E),b=E.distanceTo(H),reach=target.clone().sub(S),c=Math.min(reach.length(),(a+b)*.985);reach.normalize()
  const out=pole.clone().addScaledVector(reach,-pole.dot(reach)).normalize(),x=(a*a-b*b+c*c)/(2*c),y=Math.sqrt(Math.max(0,a*a-x*x))
  const elbow=S.clone().addScaledVector(reach,x).addScaledVector(out,y),hand=S.clone().addScaledVector(reach,c)
  this.aim(up,E.sub(S),elbow.clone().sub(S))
  B[low].getWorldPosition(E);B[end].getWorldPosition(H)
  this.aim(low,H.sub(E),hand.sub(E))
 }
 // The high stance: hands beside the temple, blade level and pointing where he looks.
 raise(w){
  const B=this.bone,z=this.size,turn=new Q().setFromAxisAngle(UP,this.yaw),at=(x,y,d)=>new V(x,y,d).applyQuaternion(turn)
  // Upright, side-on, feet planted wide.
  if(this.speed<.2&&!this.lean_)for(const [s,x,d] of [['L',.2,.42],['R',-.24,-.4]]){const foot=B['foot'+s].getWorldPosition(new V()),y=foot.y;foot.lerp(this.pos.clone().add(at(x,0,d).multiplyScalar(z)).setY(y),w);this.leg(s,foot,at(s==='L'?.35:-.6,0,1))}
  this.rise('spine001',.8*w);this.rise('spine003',.85*w);this.twist('spine003',-.6*w);this.rise('head',.95*w);this.twist('head',.55*w)
  const T=B.head.getWorldPosition(new V()).add(at(-.2,.17,.08).multiplyScalar(z));T.lerpVectors(B.handR.getWorldPosition(new V()),T,w)
  this.arm('R',T,at(-.55,-.25,.8))
  const q=B.handR.getWorldQuaternion(new Q()).slerp(turn.multiply(new Q().setFromEuler(new THREE.Euler(-.06,0,-1.25))).multiply(this.restQ.handR),w)
  B.handR.quaternion.copy(B.handR.parent.getWorldQuaternion(new Q()).invert().multiply(q));B.handR.updateMatrixWorld(true)
 }
 // How deep he is in the long low cut: in fast, held, then up again.
 rending(){const m=this.move,t=this.t;return smooth(t/m.rend[0])*(1-smooth((t-m.rend[2])/(m.length-m.rend[2])))}
 // One hand, straight up: the blade goes flat round over his head and stops pointing out to the side (Jonathan, 2026-12-22:
 // "sword has to be over head"). Hand and steel end on one straight line, and the Rift opens along it, above him.
 // endA: where the steel stops, seen from where he faces (rift.js sets it so that it lies across the picture).
 rend(w){
  const B=this.bone,z=this.size,m=this.move,turn=new Q().setFromAxisAngle(UP,this.yaw),at=(x,y,d)=>new V(x,y,d).multiplyScalar(z).applyQuaternion(turn)
  const k=smooth((this.t-m.rend[0]*.6)/(m.rend[1]-m.rend[0]*.6)),mix=THREE.MathUtils.lerp,end=this.endA??1.9,tilt=this.cutTilt??.07
  for(const [s,x,d,px] of [['L',.26,.36,.4],['R',-.3,-.38,-.55]]){const foot=B['foot'+s].getWorldPosition(new V()),y=foot.y;foot.lerp(this.pos.clone().add(at(x,0,d)).setY(y),w);this.leg(s,foot,at(px,0,1))}
  this.rise('spine001',.85*w);this.rise('spine003',.8*w);this.twist('spine003',mix(.6,-.55,k)*w);this.rise('head',.7*w);this.twist('head',mix(-.15,.3,k)*w)
  const round=a=>new V(-Math.sin(a),tilt*Math.cos(a-end),Math.cos(a)).applyQuaternion(turn),a=mix(end-4.6,end,k),b=mix(end-3,end,k)
  const hand=this.pos.clone().add(at(-.06,1.97,.04)).addScaledVector(round(b),mix(.1,.2,k)*z);hand.lerpVectors(B.handR.getWorldPosition(new V()),hand,w)
  this.arm('R',hand,at(-.8,.1,.35))
  const dir=round(a).normalize(),back=round(a-Math.PI/2),side=back.clone().cross(dir).normalize();back.crossVectors(dir,side)
  const q=new Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(side,back,dir)).multiply(this.restQ.handR),now=B.handR.getWorldQuaternion(new Q()).slerp(q,w)
  B.handR.quaternion.copy(B.handR.parent.getWorldQuaternion(new Q()).invert().multiply(now));B.handR.updateMatrixWorld(true)
  // The other arm swings out low, for balance.
  const left=this.pos.clone().add(at(mix(.3,.55,k),mix(1.15,.95,k),mix(.3,-.12,k)));left.lerpVectors(B.handL.getWorldPosition(new V()),left,w);this.arm('L',left,at(.8,-.1,-.5))
 }
 // Where the steel is right now: its middle and the way it points.
 steelAt(){const q=this.frame('handR',new Q()),p=this.bone.handR.getWorldPosition(new V()),z=this.size;return {at:new V(-.085,-.01,.53).multiplyScalar(z).applyQuaternion(q).add(p),dir:new V(0,0,1).applyQuaternion(q).normalize()}}
 aim(name,from,to){
  const b=this.bone[name],turn=new Q().setFromUnitVectors(from.normalize(),to.normalize()),p=b.parent.getWorldQuaternion(new Q())
  b.quaternion.premultiply(p.clone().invert().multiply(turn).multiply(p));b.updateMatrixWorld(true)
 }
 frame(name,q){return this.bone[name].getWorldQuaternion(q).multiply(this.restQ[name].clone().invert())}
 drape(dt,wind,time){
  const q=new Q(),p=new V(),B=n=>this.bone[n].getWorldPosition(new V())
  for(const g of this.props){
   this.frame(g.bone,q);this.bone[g.bone].getWorldPosition(p);if(g.board&&this.boards)this.boards(g,q,dt)
   if(g.ground){g.position.copy(this.pos);g.position.y+=.05;g.visible=this.dead===undefined&&!this.dying_;continue}
   if(g.steady&&this.dead===undefined){const z=new V(0,0,1).applyQuaternion(q);q.slerp(new Q().setFromAxisAngle(UP,Math.hypot(z.x,z.z)>.2?Math.atan2(z.x,z.z):this.yaw),+g.steady)}
   if(g.upright)g.quaternion.identity();else g.quaternion.copy(q)
   g.position.copy(g.offset).applyQuaternion(q).add(p)
  }
  this.robe.face(this.yaw)
  this.robe.place(B('hips'),this.frame('hips',q))
  for(const s of this.sleeves)s.place(B(s.bone),this.frame(s.bone,q))
  this.scarf.place(B('neck'),this.frame('neck',q));this.cape?.place(B('neck'),this.frame('neck',q))
  for(const h of this.hangs||[])h.place(B(h.bone),this.frame(h.bone,q))
  // A light scarf would whip over the hat as the body straightens after a dash.
  this.scarf.calm=Math.max(0,(this.scarf.calm||0)-dt);this.scarf.drag=this.scarf.calm?.8:.985
  const far=this.film||clothEye.y<-900?0:clothEye.distanceTo(this.pos)
  // Beyond 40 m: one step every third frame; beyond 22 m every other frame; beyond 16 m one a frame. Close: two (smooth at 120 Hz).
  this.tick_=((this.tick_|0)+1)%6
  // Someone standing or kneeling still (no move or a held pose, hardly moving): one step every other frame, the cloth only sways (PERF: the opening square).
  // Not the player: his robe is always in front of the camera.
  const calm=(!this.move||this.move.stay)&&this.speed<.3&&this.vel.lengthSq()<.09&&this.constructor.name!=='Player'&&!this.film
  if(far>40?this.tick_%3!==0:(far>22||calm)&&this.tick_%2!==0){this.lag_=(this.lag_||0)+dt;return}
  // The body as capsules, only when the cloth steps.
  const cap=(a,b,r,sided)=>[...a,...b,r*this.size,sided],legs=[],arms=[]
  for(const s of 'LR'){
   const hip=B('thigh'+s),knee=B('shin'+s),foot=B('foot'+s),toe=B('toe'+s)
   // A leg that kicks comes out where the robe opens. Pushed along by the leg, the cloth only hid it.
   if((this.bareLeg||this.move?.bare)!==s)legs.push(cap(hip,knee,.1,true),cap(knee,foot,.075,true),cap(foot,toe,.06))
   arms.push([cap(B('upper_arm'+s),B('forearm'+s),.062),cap(B('forearm'+s),B('hand'+s),.05)])
  }
  const torso=cap(B('hips'),B('spine003'),.15),chest=cap(B('spine003'),B('neck'),.145)
  dt+=this.lag_||0;this.lag_=0
  // Others beyond 8 m: one step a frame (the 16-22 m rule brought closer; the player keeps two).
  const n=far>16||calm||far>8&&this.constructor.name!=='Player'?1:Math.max(1,Math.round(dt*(this.lite?90:120))),h=dt/n,air=this.vel.clone().multiplyScalar(.7)
  // When the step size changes, rescale the carried motion so the cloth keeps its speed instead of jumping.
  if(this.h_&&Math.abs(this.h_-h)>1e-6){const k=h/this.h_;for(const c of this.cloths)if(c.p&&c.q){const {p,q}=c;for(let i=0;i<p.length;i++)q[i]=p[i]-(p[i]-q[i])*k}}
  this.h_=h;this.n_=n
  // Metal hardly feels the wind and heavy cloth feels a little of it.
  const soft=wind.clone().multiplyScalar(.06),light=wind.clone().multiplyScalar(.22)
  const body=this.hangs?.length?[torso,chest,...legs.map(l=>l.slice(0,7))].map(c=>[...c.slice(0,6),c[6]*1.5]):null
  for(let i=0;i<n;i++){
   if(body)for(const c of this.hangs)c.step(h,c.tips||c.mid?soft:light,body,time,air)
   this.robe.step(h,wind,legs,time,air);this.sleeves.forEach((s,i)=>s.step(h,wind,[...arms[i],torso],time,air))
   this.scarf.step(h,wind,[torso,chest],time,this.still);this.cape?.step(h,wind,[...this.regal?[torso,chest].map(c=>[...c.slice(0,6),c[6]*1.45]):[torso,chest],...legs.map(l=>l.slice(0,7))],time,air)
  }
 }
 draw(on){this.drawn=on;this.sword.visible=on;for(const m of this.hilt)m.visible=!on}
 finish(){for(const c of this.cloths)c.update()}
}
