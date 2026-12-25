// The free camera: mouse first, like most third-person games. The mouse turns the view around the player at all
// times while playing (pointer lock); W A S D walk relative to it; when the mouse rests and you walk, it eases back
// behind you. Scenes can still borrow the camera with land.shot (game.js blends the two).
import * as THREE from 'three'
import {follow,wrap,clothEye} from './fighter.js'
import {first,any,boxOf} from './rays.js'
import {cutaway,glade,day,lensRoom,lensTurn,lensSide} from './ascii.js'
const V=THREE.Vector3,D=Math.PI/180,clamp=THREE.MathUtils.clamp

// fov: degrees, free camera. shotFov: the lens staged shots were framed with. distance: meters from the look point.
// pitch: degrees above the horizon (low/high: the mouse limits). lift: look point above the feet. ahead: the look
// point moves this far ahead of the player, so more of the way in front shows. center: the grass field and shadows
// are centered this far ahead. delay: seconds of a resting mouse before the camera starts following.
// turn: radians a second the follow swings at most (walking sideways). sens: radians per mouse count at the middle sensitivity.
// High behind the shoulder, between a shoulder view and a bird's-eye look (fov 50, 12.5 m, 17°); the same height and distance in fights as everywhere else. Never steeper than 40° unless the mouse asks.
export const CAM={fov:50,shotFov:30,distance:12.5,pitch:17,steep:40,low:2,high:62,lift:1.6,ahead:1.5,center:10,delay:.6,turn:.45,fightTurn:.8,sens:.0024}

// The same camera on a controller. In a fight nobody's thumb rests on the right stick, so whatever the view does by itself has to be little, slow and
// never against you (Jonathan, 2026-12-23, on a real DualSense: "not that smooth or goes back to fast. or wrong way etc. and sometimes just spins around").
export const PADCAM={
 yaw:2.35,pitch:1.15,   // radians a second with the right stick all the way over
 more:.3,after:.3,      // and this much faster when it stays there longer than that many seconds
  rise:.055,fall:.065,   // seconds in which the view takes up the stick's speed, and loses it again
 wait:1.7,ease:1.2,     // seconds after you let go of it before the view does anything by itself, and how softly that begins
 soft:.3,               // everything it does by itself starts and ends over this many seconds
 turn:.42,              // radians a second at most behind you when you walk sideways
 one:1,many:2,          // how far to the side a man may stand from straight ahead before it turns after him: a duel, more than one
 slow:.72,crowd:.45,    // radians a second for that at most
 lost:1.25,             // unless he is off the screen
 beside:.4,             // in a duel your back does not cover him
 glance:1.15}           // to somebody it wants to show you

// Settings, kept with the other options in localStorage (options.js shows them).
const num=(k,d)=>{const v=parseFloat(localStorage.getItem(k));return Number.isFinite(v)?v:d}
const cache={sens:num('mouse.sens',.5),invert:localStorage.getItem('mouse.invert')==='1',follow:localStorage.getItem('cam.follow')!=='0'}
export const look={
 get sens(){return cache.sens},set sens(v){cache.sens=v;localStorage.setItem('mouse.sens',v)},
 get invert(){return cache.invert},set invert(v){cache.invert=!!v;localStorage.setItem('mouse.invert',v?'1':'0')},
 get follow(){return cache.follow},set follow(v){cache.follow=!!v;localStorage.setItem('cam.follow',v?'1':'0')}
}
const css=document.createElement('style');css.textContent='body.looking canvas{cursor:none}';document.head.append(css)

// From v toward w with weight: it starts softly, arrives softly and never overshoots. o keeps its speed between pictures; t: about how many seconds it takes.
const glide=(o,k,v,w,t,dt)=>{if(!(dt>0))return v;const q=2/t,x=q*dt,e=1/(1+x+.48*x*x+.235*x*x*x),c=v-w,s=((o[k]||0)+q*c)*dt;o[k]=((o[k]||0)-q*s)*e;const n=w+(c+s)*e;if((c<0)===(n>w)){o[k]=0;return w}return n}
const A=new V(),B=new V(),C=new V(),F=new V(),G=new V(),H=new V(),R1=new V(),R2=new V(),RD=new V(),DOWN=new V(0,-1,0)
export class Cam{
 constructor(canvas){
  this.canvas=canvas;this.yaw=0;this.pitch=CAM.pitch;this.fov_=CAM.fov;this.near_=1;this.idle=9;this.lift=0;this.war=0;this.inside=0;this.roofT=0;this.roofs=[false,false,false,false,false];this.under=false;this.want=false;this.locked=false;this.lost=0;this.failed=0
  this.frame=new V();this.rc=new THREE.Raycaster();this.hits=[1,1,1];this.lifts=[0,0,0];this.arm=1;this.ray=0;this.solidsAt=-9;this.meshes=[]
  addEventListener('mousemove',e=>this.mouse(e))
  document.addEventListener('pointerlockchange',()=>{const on=document.pointerLockElement===canvas;if(this.locked&&!on&&!this.leaving){this.lost=performance.now();this.soft=false;this.onLost?.()}if(this.locked&&!on&&this.leaving)this.soft=true;this.locked=on;this.leaving=false;this.asking=false})
  document.addEventListener('pointerlockerror',()=>{this.failed=performance.now();this.asking=false;this.soft=false})
 }
 // Without pointer lock (it can fail, or a test window has none) plain mouse movement turns the view too.
 mouse(e){
  if(!this.want||(!this.locked&&document.pointerLockElement))return
  const x=e.movementX||0,y=e.movementY||0;if(!x&&!y)return
  if(Math.abs(x)>500||Math.abs(y)>500)return
  this.turn(x,y)
 }
 // The right stick: radians a second it asks for (pad.js, every frame, also when it rests). The view has some weight: it takes the speed up and
 // loses it softly, and comes to rest at the top and bottom instead of hitting them.
 padLook(yaw,pitch,dt){
  const to=(v,w)=>{const n=v+(w-v)*follow(Math.abs(w)>=Math.abs(v)&&v*w>=0?PADCAM.rise:PADCAM.fall,dt);return !w&&Math.abs(n)<.004?0:n}
  this.vy=to(this.vy||0,yaw);this.vp=to(this.vp||0,pitch);if(yaw||pitch)this.idle=0
  if(this.vy)this.yaw=wrap(this.yaw-this.vy*dt)
  if(this.vp){const room=this.vp>0?CAM.high-this.pitch:this.pitch-CAM.low;this.pitch=clamp(this.pitch+this.vp*Math.min(1,Math.max(.12,room/7))*dt/D,CAM.low,CAM.high)}
 }
 padStop(){this.vy=this.vp=0}
 // From where the left stick counts: from what you see. But when the view was taken from you (a glance, a scene) while you were pushing the stick, you go on
 // the way you were going until you let go of it or push it somewhere else.
 way(x,y){if(this.keep!=null&&Math.abs(wrap(Math.atan2(x,y)-this.keepAt))>.6)this.keep=null;return this.keep??this.yaw}
 // (free: the view as it was before a scene took it. While one runs, yaw is the scene's own: prologue.js.)
 hold(stick){if(this.pad&&stick?.tilt>0&&this.keep==null){this.keep=this.free??this.yaw;this.keepAt=Math.atan2(stick.x,stick.y)}}
 turn(x,y){const k=CAM.sens*2**((look.sens-.5)*3);this.yaw=wrap(this.yaw-x*k);this.pitch=clamp(this.pitch+(look.invert?-y:y)*k/D*.85,CAM.low,CAM.high);this.idle=0}
 // Lock the pointer while playing, let it go in menus, talks, maps and scenes.
 sync(want){
  this.want=want;document.body.classList.toggle('looking',want)
  if(!want){if(this.locked&&!this.leaving){this.leaving=true;document.exitPointerLock()}return}
  // After a scene, a talk or a letter let the pointer go (we did, not the player), it is taken back at once: no click needed,
  // so the view turns with the mouse the moment the scene ends (round 3: the camera stayed put after the rescue).
  if(!this.locked&&!this.asking&&!this.pad&&(navigator.userActivation?.isActive||this.soft)&&performance.now()-this.failed>1200&&performance.now()-this.lost>700)this.ask()
 }
 get trying(){return this.want&&!this.pad&&!this.locked&&performance.now()-this.failed>1200}
 ask(){
  if(!this.canvas.requestPointerLock||this.locked)return;this.asking=true
  try{const r=this.canvas.requestPointerLock();if(r?.then)r.catch(()=>{this.failed=performance.now();this.asking=false});else setTimeout(()=>this.asking=false,400)}catch{this.failed=performance.now();this.asking=false}
 }
 duel_(){return this.duel||0}
 // Straight behind someone who faces yaw.
 behind(yaw){this.keep=null;this.av=this.vy=this.vp=0;this.mark=null;this.yaw=wrap(yaw+Math.PI);this.pitch=CAM.pitch;this.lift=0;this.war=0;this.frame.set(0,0,0);this.hits.fill(1);this.lifts.fill(0);this.arm=1;this.idle=9;this.snap=2;this.solidsAt=-9}
 // Where the camera looks, flat, as a vector of the given length.
 forward(n=1){return new V(-Math.sin(this.yaw)*n,0,-Math.cos(this.yaw)*n)}
 // The grass field, water and shadows sit a little ahead, where the camera looks.
 center(focus,k=0){return A.copy(focus).addScaledVector(F.set(-Math.sin(this.yaw),0,-Math.cos(this.yaw)),CAM.center*(1-k)).clone()}
 shade(world,at){const m=world.moon;m.target.position.copy(at);m.position.copy(at).add(B.set(-11,21,8))}
 // view: {fov,near}: another lens for a while, and how much nearer (land.view; the First Shogun's second life).
 update(dt,{player,fight,world,land,focus,away,moving,pitch=CAM.pitch,view,shot,h,going,stick}){
  {const k=follow(.9,dt);this.fov_+=((view?.fov||CAM.fov)-this.fov_)*k;this.near_+=((view?.near||1)-this.near_)*k}
  this.idle+=dt;this.landRef=land;this.playerRef=player?.pos
  // Daylight for the glyph shader, the same curve as world.daylight.
  if(world){const t=world.day??.35,up=world.up??clamp(.5-.62*Math.cos(t*6.283)+.12,0,1);day.value+=(clamp(up/.75,0,1)-day.value)*follow(.5,dt)}
  // Under a roof: a closer, cut-away interior view. One short ray up a frame, over the head and 1.2 m around it;
  // under a roof means the head and at least three of the four around (an eave over the shoulder is not a room).
  const snap=this.snap>0&&land;if(snap)this.snap--
  for(let k=0;k<(snap?5:(this.tick=(this.tick|0)+1)%2);k++){const i=++this.roofT%5,q=i*Math.PI/2,P=player.pos;this.roofs[i]=this.roofed(i?{x:P.x+Math.cos(q)*1.2,y:P.y,z:P.z+Math.sin(q)*1.2}:P,land)}
  // Or the head is under a roof and the player stands inside a house's walls (a bed against a wall).
  {let home=false;if(land&&this.roofs[0])for(const l of land.live.values())for(const h of l.b?.houses||[])if(h.has(player.pos)){home=true;break}
   this.under=this.roofs[0]&&(home||this.roofs.filter(Boolean).length>=4)}
  this.inside=snap?(this.under?1:0):this.inside+((this.under?1:0)-this.inside)*follow(.3,dt);const P0=player.pos;cutaway.value.set(P0.x,P0.y+2.25,P0.z,this.inside>.3?7.5:0)
  {const U=land?.lens?.last?.uniforms;if(U&&(U.kill.value.x>.02||U.neg.value>0))glade.value.copy(U.stand.value);else glade.value.w=0}
  // When a scene gives the camera back, the free view starts from the side the scene looked from: no swing back.
  const eyes=this.eyes;this.eyes=null
  if(shot){if(!this.inShot)this.hold(stick);this.inShot=true;this.av=0;return}
  if(this.inShot&&h){this.inShot=false;this.yaw=wrap(h.yaw*D)}
  if(this.keep!=null){
   if(!stick?.tilt){if((this.keepT=(this.keepT||0)+dt)>.12)this.keep=null}else this.keepT=0
   // You turn the view yourself: then it is your way again, without a jolt.
   if(this.keep!=null){const q=wrap(this.yaw-this.keep);if(Math.abs(q)<.05&&!eyes)this.keep=null;else if(this.idle<.05)this.keep=wrap(this.keep+clamp(q,-3.2*dt,3.2*dt))}}
  // Without the mouse (menus, talks, a loaded game before the first click) the camera still keeps clear of walls; it just doesn't turn by itself.
  const P=player.pos
  // In a fight the view drifts toward the people you fight, a little, and keeps them on screen.
  const near=fight.hostile.filter(e=>e.pos.distanceTo(P)<14);A.set(0,0,0)
  if(near.length){for(const e of near)A.add(e.pos);A.multiplyScalar(1/near.length).sub(P).setY(0);const l=A.length();if(l>.01)A.multiplyScalar(Math.min(2.2+this.duel_(),l*(.35+.1*this.duel_()))/l)}
  this.frame.lerp(A,follow(.7,dt));this.war+=((near.length?1:0)-this.war)*follow(.8,dt);{const f=land?.hud?.foe,on=f&&f.dead===undefined&&near.includes(f)&&near.length<3;this.duel=(this.duel||0)+((on?1:0)-(this.duel||0))*follow(.9,dt)}
  // Running away from the man nearest to you: the view stays with you and does not turn back to him, or "forward" would lead you into him again.
  {const e=near.length?fight.nearest(P):null;let c=0;if(e&&moving&&going){const x=e.pos.x-P.x,z=e.pos.z-P.z;c=(going.x*x+going.z*z)/(Math.hypot(x,z)||1)/(Math.hypot(going.x,going.z)||1)}
   this.flee=clamp((this.flee||0)+(c<-.3?dt/.35:c>.1?-dt/.3:-dt/.9),0,1)}
  const off=this.flee>.5
  if(this.pad){if(this.want)this.calm(dt,{player,fight,near:off?[]:near,moving,pitch,away,eyes});else this.av=0}
  else if(look.follow&&this.want){
   const foe=!off&&near.length&&fight.nearest(P)
   if(foe&&this.idle>.6){
    // Never straight behind you onto him: the camera keeps a little to one side (over the shoulder), so your body never hides the man you fight.
    const d=wrap(Math.atan2(P.x-foe.pos.x,P.z-foe.pos.z)-this.yaw),side=d<0?-1:1,x=d-side*Math.min(.85,Math.max(.62,Math.abs(d)))
    this.yaw=wrap(this.yaw+x*follow(CAM.fightTurn*.45,dt))
   }else if(!foe&&moving&&this.idle>CAM.delay){
    const d=wrap(player.yaw+Math.PI-this.yaw),w=clamp((Math.PI*.85-Math.abs(d))/(Math.PI*.35),0,1),fast=Math.min(1,(this.idle-CAM.delay)/1.2)
    this.yaw=wrap(this.yaw+Math.sin(d)*w*fast*CAM.turn*(.75+.25*(player.run||0))*dt)
    if(this.idle>2.5)this.pitch+=(pitch-this.pitch)*follow(2.5,dt)
   }
  }
  this.free=this.yaw
  // Rise over hills; come in closer in front of buildings (a spring arm) instead of going through them or over them.
  this.eye(focus,away,A,B,this.pitch,true);let need=0,arm=0,L=B.distanceTo(P)
  // Three lines from the player's body, the middle and a little to each side. The arm only shortens for
  // something that blocks all three (a wall, a roof), not for a post or a lantern: the dither thins those.
  this.ray=(this.ray+1)%12;const ri=this.ray%4===0?this.ray/4:-1
  for(let i=0;i<3;i++){
   const s=[0,-.8,.8][i];C.set(P.x+Math.cos(this.yaw)*s,P.y+.5,P.z-Math.sin(this.yaw)*s)
   const c=this.clearance(C,B,world,P,land,this.under);need=Math.max(need,c.need)
   // The buildings themselves, one ray every fourth frame (a ray costs up to a millisecond in a village).
   if(i===ri||snap){C.y-=.25;const b=this.under?{t:1,lift:0}:this.blocked(C,B,land);this.hits[i]=b.t;this.lifts[i]=b.lift}
   arm=Math.max(arm,Math.min(c.t,this.hits[i]))
  }
  const short=MIN_ARM/Math.max(L,MIN_ARM)
  // Room around the lens: a wall, a post or a roof just in front of or beside the lens brings the arm in until the camera
  // stands clear of it, at the same height (third-person games do this). Checked with the building rays, every fourth frame.
  // The lens-room search stops at 60% of the arm: closer than that at this height the view turns top-down; the glyph shader clears the rest.
  if(ri>=0||snap){this.room=1;R1.copy(P);R1.y=B.y;const least=Math.max(short,.8);for(let f=1;f>=least-1e-3;f-=.06){R2.copy(R1).lerp(B,f);if(this.roomy(R2,P,land)){this.room=f;break}this.room=Math.max(least,f-.06)}}
  // Outdoors at this height the arm never comes in past 60%: a closer lens looks straight down. A wall or roof still in the
  // way is cut out by the glyph shader along the lens-to-player line instead (the bird's-eye cutaway).
  const floor=this.under?short:Math.max(short,.8),want=clamp(Math.min((arm*L-.7)/Math.max(L,1),this.room??1),floor,1)
  // (With a controller the view turns slowly and evenly, and a lens that jumps in past every post shows. It glides in, and stays there until the way has been
  // free for a moment. What is in the way meanwhile is cut out by the glyph shader.)
  if(this.pad&&!snap){this.clear=want>this.arm+.01?(this.clear||0)+dt:0;const to=want>this.arm&&this.clear<.5?this.arm:want;this.arm=clamp(glide(this,'armV',this.arm,to,to<this.arm?.24:1.1,dt),floor,1)}
  else{this.armV=0;this.arm=snap?want:this.arm+(want-this.arm)*follow(want<this.arm?.06:.6,dt)}
  // Only when even the shortest arm is inside the wall, rise a little over it.
  if(arm*L-.7<MIN_ARM)need=Math.max(need,...this.lifts.map((l,i)=>this.hits[i]*L-.7<MIN_ARM?Math.min(l,4):0))
  // Never steeper than CAM.steep from the look point because of lift; past that the arm comes in instead.
  {const q=this.pitch*D,d=away*this.arm,cap=Math.max(0,d*Math.cos(q)*Math.tan(Math.max(CAM.steep,this.pitch)*D)-d*Math.sin(q));need=Math.min(need,cap)}
  // The lens never lifts (QA r4: over the toll booth roof in the Genzō duel, 5.25 -> 7.8 m; Karasawa 9 m). Its height above the
  // feet is fixed (place()); a roof or wall in the way brings the arm in, and the glyph shader cuts what is still in the way.
  this.lift=0
 }
 // What the view does by itself while a controller is in your hands. Everything goes through one soft speed (av), so nothing starts or stops with a jerk.
 calm(dt,{player,fight,near,moving,pitch,away,eyes}){
  const P=player.pos,S=PADCAM,far=e=>Math.hypot(e.pos.x-P.x,e.pos.z-P.z);let u=0
  // Where p stands: b from straight ahead of you (-pi to pi), q from the middle of the picture, seen from the lens.
  const at=p=>{const x=p.x-P.x,z=p.z-P.z,r=Math.hypot(x,z),b=wrap(Math.atan2(x,z)-this.yaw-Math.PI),l=away*this.arm*Math.cos(this.pitch*D);return {r,b,q:Math.atan2(r*Math.sin(b),l+r*Math.cos(b))}}
  // The man it keeps in the picture: the one it has, until somebody else has been much nearer for a while.
  let e=near.includes(this.mark)?this.mark:null;const n=near.reduce((a,b)=>!a||far(b)<far(a)?b:a,null)
  if(!e){e=n;this.swap=0;this.side=0}else if(n!==e&&far(n)<far(e)*.55){if((this.swap=(this.swap||0)+dt)>.9){e=n;this.swap=0;this.side=0}}else this.swap=0
  this.mark=e;const mine=clamp((this.idle-S.wait)/S.ease,0,1)
  if(player.dead||fight.truce)u=0
  else if(eyes){const s=at(eyes);if(this.idle>.5&&Math.abs(s.q)>.32)u=clamp(s.b*1.3,-S.glance,S.glance)}
  else if(!look.follow)u=0
  else if(e){
   const s=at(e.pos),one=near.length<2||near.length<3&&this.duel>.5;let b=s.b
   // Off the screen, or as good as: then it may be a little quicker.
   this.out=Math.abs(s.q)>.54?(this.out||0)+dt:0;const gone=this.out>.2,wide=gone?.9:one?S.one:S.many
   // He walks round behind you: it goes on the way it was turning instead of changing its mind.
   if(this.side&&Math.sign(b)!==this.side&&Math.abs(b)>2.3)b+=this.side*Math.PI*2
   const way=Math.sign(b)||1,m=Math.abs(b);let x=0;if(m>wide){x=b-way*wide;this.side=way}else{this.side=0;if(one&&s.r<6&&m<S.beside)x=(m-S.beside)*(this.by=m>.06||!this.by?way:this.by)*.6}
   u=clamp(x*.8,-1,1)*(gone?S.lost:one?S.slow:S.crowd)*mine
  }else if(moving){
   // Walking: slowly round behind you, never when you come toward the lens.
   const d=wrap(player.yaw+Math.PI-this.yaw),w=clamp((2.4-Math.abs(d))/.9,0,1);u=Math.sin(d)*w*S.turn*(.75+.25*(player.run||0))*mine
   if(this.idle>3.5)this.pitch+=(pitch-this.pitch)*follow(3.5,dt)
  }
  if(this.idle<.05)u=0
  this.av=(this.av||0)+(u-(this.av||0))*follow(this.idle<.05?.08:S.soft,dt);if(!u&&Math.abs(this.av)<.002)this.av=0
  if(this.av)this.yaw=wrap(this.yaw+this.av*dt)
 }
 // The look point and the camera, for the free view. a, c receive them.
 eye(focus,away,a,c,p=this.pitch,full=false){
  p+=(Math.max(p,28)-p)*this.inside;{const d=(this.duel||0)*(1-this.inside);p-=d*Math.max(0,Math.min(9,p-15));away*=1-.12*d}away*=1-.35*this.inside;if(!full)away*=this.arm
  // On a short arm the look point comes back to the player, so the player stays in the middle of the frame.
  const arm=full?1:this.arm,s=clamp((arm-.3)/.6,0,1)*(1-this.inside)
  a.copy(focus).add(this.frame).addScaledVector(F.set(-Math.sin(this.yaw),0,-Math.cos(this.yaw)),CAM.ahead*s);a.y=focus.y+CAM.lift*(.55+.45*s)
  const q=p*D;c.set(Math.sin(this.yaw)*Math.cos(q),Math.sin(q),Math.cos(this.yaw)*Math.cos(q)).multiplyScalar(away).add(a)
 }
 solids(land){if(performance.now()-this.solidsAt>500){this.solidsAt=performance.now();this.meshes=[];this.boxes=[];for(const l of land.live.values())l.b?.group?.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&o.visible){this.meshes.push(o);this.boxes.push(boxOf(o))}});this.mine=new Set(this.meshes)}return this.meshes}
 // Is there room for the lens at p, looking at the player P? Nothing within 1.5 m around it, and nothing in the lower
 // foreground or at the frame edges within 3.5-4 m (where a wall or a gate post would fill the frame).
 roomy(p,P,land){
  if(!land||!this.solids(land).length)return true
  // Buildings, plus the props around the player (gates, fences, walls in their own groups), gathered twice a second.
  if(performance.now()-(this.propsAt||-1e9)>500){this.propsAt=performance.now();this.props=[];const sc=land.scene,bb=new THREE.Box3(),sz=new V()
   for(const g of sc.children){if(g.isLight||g.isCamera)continue;g.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||!o.visible||o.frustumCulled===false||this.mine.has(o))return
    // Fences and gates are often instanced: their box covers every copy.
    if(o.isInstancedMesh){if(!o.boundingBox)o.computeBoundingBox();bb.copy(o.boundingBox).applyMatrix4(o.matrixWorld)}else{if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();bb.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)}bb.getSize(sz)
    // A post, a lantern or a mast is thin: it never pulls the lens in (it stood over you, looking straight down).
    if(sz.y<1.2||Math.max(sz.x,sz.z)<1.3||sz.x>40||sz.z>40||bb.distanceToPoint(P)>16)return;if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();this.props.push([o,bb.clone()])})}}
  const near=[];for(let i=0;i<this.meshes.length;i++){const m=this.meshes[i];if(!(Array.isArray(m.material)?m.material[0]:m.material)?.userData?.leafy&&this.boxes[i].distanceToPoint(p)<4)near.push(m)}
  // Props (gates, walls) count only straight ahead; at the frame edges the glyph shader just leaves them out.
  // A low prop (a fence, a hedge) whose top is a metre or more under the lens doesn't pull the arm in.
  const ahead=near.slice();for(const [o,bb] of this.props)if(bb.max.y>p.y-1&&bb.distanceToPoint(p)<4)ahead.push(o)
  if(!ahead.length)return true
  const r=this.rc,yaw=Math.atan2(P.x-p.x,P.z-p.z);r.near=0
  for(const [a,dy,far] of [[0,-.25,3.5],[.2,-.2,3.5],[-.2,-.2,3.5],[.45,-.15,2],[-.45,-.15,2],[.75,-.1,1.5],[-.75,-.1,1.5],[1.57,0,1.5],[-1.57,0,1.5],[3.14,0,1.5],[0,1,1.5]]){
   RD.set(Math.sin(yaw+a),dy,Math.cos(yaw+a)).normalize();r.set(p,RD);r.far=far
   // Walls, posts and roofs count; the ground well below the lens does not.
   if(any(near,p,RD,0,far,(t,ny)=>p.y+RD.y*t>p.y-2.5||Math.abs(ny)<.7))return false
   if(ahead.length>near.length&&Math.abs(a)<.5&&r.intersectObjects(ahead.slice(near.length),false).some(h=>h.point.y>p.y-2.5||!h.face||Math.abs(H.copy(h.face.normal).transformDirection(h.object.matrixWorld).y)<.7))return false
  }
  return true
 }
 // Turn, from behind the player, toward a point (a glance at a Sin or a place).
 face(b,P,dt,stick){if(this.pad){if(!this.facing)this.hold(stick);this.facing=true;this.eyes=b;return}const y=Math.atan2(P.x-b.x,P.z-b.z);if(Math.hypot(P.x-b.x,P.z-b.z)>1.5){this.yaw=wrap(this.yaw+wrap(y-this.yaw)*follow(.35,dt));this.idle=0}}
 // Is a building between the camera and this point? (For the diamonds over heads.)
 occluded(from,to,land){
  if(!land||!this.solids(land).length)return false
  const d=G.copy(to).sub(from),L=d.length();if(L<1)return false
  return any(this.meshes,from,d.multiplyScalar(1/L),.5,L-.6)
 }
 roofed(P,land){
  if(!land||!this.solids(land).length)return false
  return any(this.meshes,H.set(P.x,P.y+1.8,P.z),G.set(0,1,0),0,5)
 }
 blocked(a,c,land){
  // Nothing to hit: the arm stays out (a bare 0 here made hits[] undefined and the camera NaN).
  if(!land)return {t:1,lift:0}
  this.solids(land)
  if(!this.meshes.length)return {t:1,lift:0}
  const d=G.copy(c).sub(a),L=d.length();d.multiplyScalar(1/L)
  const hit=first(this.meshes,a,d,.6,L);if(hit===null)return {t:1,lift:0}
  const hy=a.y+d.y*hit,t=hit/L;if(t<.04)return {t:1,lift:0}
  const top=first(this.meshes,H.set(a.x+d.x*hit,hy+9,a.z+d.z*hit),DOWN,0,9.5),y=top!==null?hy+9-top:hy,line=a.y+(c.y-a.y)*t
  return {t,lift:Math.min(14,Math.max(0,(y+.7-line)/Math.max(t,.12)))}
 }
 // Indoors (under) only the ground counts: the roof and walls are cut away instead.
 clearance(a,c,world,P,land,under){
  if(!world)return {need:0,t:1};let need=0,tb=1;const n=16,homes=[]
  // Roofs: the inside of every house nearby, except the one the player stands in.
  let own=null
  if(land&&!under)for(const l of land.live.values())for(const h of l.b?.houses||[])if(!h.has(P))homes.push(h);else own=h
  for(let i=3;i<=n;i++){
   const t=i/n,x=a.x+(c.x-a.x)*t,z=a.z+(c.z-a.z)*t,y=a.y+(c.y-a.y)*t,g=world.height(x,z);let top=g+.9,wall=0
   if(!under)for(const s of world.solids.get(Math.floor(x/8)+','+Math.floor(z/8))||[]){
    if(s.r!==undefined)continue
    if(in_(s,x,z)&&!in_(s,P.x,P.z)&&!own?.has({x,z})){const h=tall(s);if(h>=3)wall=Math.max(wall,g+h);else top=Math.max(top,g+h)}
   }
   if(wall<g+4.8)for(const h of homes)if(h.has({x,z})){wall=g+4.8;break}
   if(wall>y&&t<tb)tb=(i-1)/n
   need=Math.max(need,(top-y)/t)
  }
  return {need:Math.min(14,need),t:tb}
 }
 // Put the camera. h: the borrowed shot ({k, pitch, yaw, distance, ahead}), k 0 free, 1 the shot.
 place(camera,{focus,h,away,tilt=0,map,dt=.01}){
  const k=h.k,mix=THREE.MathUtils.lerp
  const fov=mix(this.fov_,CAM.shotFov,k);if(Math.abs(camera.fov-fov)>1e-4){camera.fov=fov;camera.updateProjectionMatrix()}
  this.eye(focus,away,A,C,this.pitch+tilt)
  // A short arm comes in level: the lens keeps its height above the feet, only the distance changes (not indoors, not the map).
  // The free view's lens stands at one fixed height above the feet: the full-arm height at this pitch and CAM.distance (5.25 m at the default; indoors too),
  // whatever the arm, a roof, a slope or water does (the feet sink when wading, the lens goes with them). Not in the map/wide tilt.
  if(Math.abs(tilt)<1){const keep=this.inside;this.inside=0;this.eye(focus,CAM.distance*this.near_,G,H,this.pitch,true);this.inside=keep;const feet=this.playerRef?this.playerRef.y:focus.y;C.y=H.y-focus.y+feet}
  const R0=this.playerRef||focus,fx=C.x-R0.x,fy=C.y,fz=C.z-R0.z
  if(k>0){
   // The shot the way scenes have always framed it: from the look point, 0.8 above the focus.
   const p=h.pitch*D,y=h.yaw*D;B.copy(focus).add(F.set(...h.ahead));B.y+=.8
   F.set(Math.sin(y)*Math.cos(p),Math.sin(p),Math.cos(y)*Math.cos(p)).multiplyScalar(h.distance).add(B)
   if(k>=1){A.copy(B);C.copy(F)}
   else{
    // Swing around the look point, not straight through it.
    const r0=C.clone().sub(A),r1=F.clone().sub(B),y0=Math.atan2(r0.x,r0.z),y1=Math.atan2(r1.x,r1.z),yy=y0+wrap(y1-y0)*k
    const p0=Math.atan2(r0.y,Math.hypot(r0.x,r0.z)),p1=Math.atan2(r1.y,Math.hypot(r1.x,r1.z)),pp=mix(p0,p1,k),d=mix(r0.length(),r1.length(),k)
    A.lerp(B,k);C.set(Math.sin(yy)*Math.cos(pp),Math.sin(pp),Math.cos(yy)*Math.cos(pp)).multiplyScalar(d).add(A)
   }
  }
  // Keep the lens off the ground: the ground under it and a step around it, so a slope never cuts the near plane.
  // A scene that says so (shot.low) may look from down in the grass.
  const near=k>.5&&this.landRef?.shot?.low,floor=(x,z)=>{if(near)return map.height(x,z)+.4;let g=map.height(x,z)+1.5;for(let i=0;i<6;i++){const q=i*1.047;g=Math.max(g,map.height(x+Math.cos(q)*1.3,z+Math.sin(q)*1.3)+1.1)}return g}
  // A hillside behind the player: the arm comes in at the same height (never lifts), down to 2 m; the slope between is thinned out by the
  // ground shader (hill). Comes in at once, goes back out slowly. Only past that does the lens rise off the ground.
  if(Math.abs(tilt)<1&&k<1){const P=this.playerRef||focus,reach=(x,y,z)=>{let s=1;for(let i=0;i<24&&floor(P.x+x*s,P.z+z*s)>y;i++)s=Math.max(2/Math.max(2,Math.hypot(x,z)),s-.04);return s},give=(was,s)=>was==null?s:s<was?this.pad&&k===0?was+(s-was)*follow(.13,dt):s:was+(s-was)*follow(this.pad?.45:.16,dt)
   // hs is worked out for the free view itself, also while a scene has the lens: a low shot that let go left the arm at 2 m, and the lens dived past your shoulder.
   this.hs=give(this.hs,reach(fx,fy,fz));let q=this.hs
   if(k>0){
    // A staged close shot (shot.keep) holds its own distance; any other comes in for a hill as well. When the scene lets go, what it had fades out.
    const sh=this.landRef?.shot,ox=C.x-P.x,oz=C.z-P.z;if(sh)this.hq=sh.keep?1:give(this.hq,reach(ox,C.y,oz))
    q=mix(this.hs,this.hq??1,Math.min(1,k*1.6));C.x=P.x+ox*q;C.z=P.z+oz*q}
   else{this.hq=null;C.x=P.x+fx*q;C.z=P.z+fz*q}}
  const g=floor(C.x,C.z)
  camera.position.copy(C);camera.position.y=Math.max(C.y,g);camera.lookAt(A);clothEye.copy(camera.position)
  // The lens inside a house the player is not in, or that house standing between lens and player (the player in its doorway,
  // the house behind): its walls and roof are not drawn above the feet, so they never fill the frame (Kurohama). A house beyond the player is never cut.
  lensRoom.value.set(0,0,0,0);lensSide.value.set(0,0,0);const land=this.landRef,P=this.playerRef
  if(land&&P)for(const l of land.live.values())for(const h of l.b?.houses||[]){const r=h.rect;if(Math.abs(C.x-r.x)>12||Math.abs(C.z-r.z)>12)continue
   // The player inside it (a doorway, an inn, a temple): only the walls on the lens's side go.
   if(h.has(P)){const dx=C.x-P.x,dz=C.z-P.z,l=Math.hypot(dx,dz)||1;lensRoom.value.set(r.x,r.z,r.hx+.05,r.hz+.05);lensTurn.value=r.a;lensSide.value.set(dx/l,dz/l,1);break}
   const R={x:r.x,z:r.z,hx:r.hx+.3,hz:r.hz+.3,a:r.a};let hit=false
   // the lens inside it, or the house standing between the lens and the player (never one beyond the player)
   for(let i=0;i<=10&&!hit;i++){const t=i/10*.92;hit=in_(R,C.x+(P.x-C.x)*t,C.z+(P.z-C.z)*t)}
   if(hit){lensRoom.value.set(r.x,r.z,r.hx+.05,r.hz+.05);lensTurn.value=r.a;break}}
 }
}
const MIN_ARM=3.2
const in_=(s,x,z)=>{const dx=x-s.x,dz=z-s.z,c=Math.cos(s.a||0),q=Math.sin(s.a||0);return Math.abs(dx*c-dz*q)<s.hx&&Math.abs(dx*q+dz*c)<s.hz}
// How high a solid footprint stands, roughly: house walls (thin and long) with their eaves, small props, big blocks.
const tall=s=>{const lo=Math.min(s.hx,s.hz),hi=Math.max(s.hx,s.hz);return lo<.35?hi>1.2?3.6:1.4:hi<1.3?1.5:5}
