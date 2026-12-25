// The man on his knees, staged by hand: how he goes down, the blade at his throat, where he points, the boot, how he gets away,
// the cut that ends him, and the topknot. No canned clip does this, so every pose is set here joint by joint (hands, feet, spine,
// head, blade) and played over a standing clip. x: to his own left, y: up from the ground, z: the way he faces. Meters, seconds.
import * as THREE from 'three'
import {move,wrap,smooth} from './fighter.js'
import * as sfx from './sfx.js'
const V=THREE.Vector3,Q=THREE.Quaternion,UP=new V(0,1,0),flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const still=move([[900,'Idle_Loop',0,900]],{loop:true,stay:true,grip:0,fade:.16,open:true})
const creep=move([[1.1,'Crouch_Fwd_Loop',0,1.1]],{loop:true,stay:true,grip:0,fade:.12})
const slump=move([[.5,'Death01',.52,.95],[.42,'Death01',.95,1.3],[.3,'Death01',1.3,1.6],[900,'Death01',1.6,1.61]],{stay:true,grip:0,fade:.3,open:true})
const poised=move([[900,'Sword_Idle',0,900]],{loop:true,stay:true,grip:0,fade:.2})
// down: 0 standing, 1 on both knees. fl fr: ankles. tl tr: toes turned under. lean side turn: the trunk. bow look: the head, on its own.
// hl hr: hands, wl wr: how much they are held there. el er: where the elbows point. bh bd bb: sword hand, the way the blade points, its back; wb: weight.
// kn: where the knees point. ld lb: a second sword in the left hand, the way it points and its back.
// two: left hand on the handle. legs: how much the feet are held. sh: trembling. br: breath. tip: all of him, forward over his hips. go: how far they travel.
const REST={down:0,fl:[.12,.09,.06],fr:[-.13,.09,-.06],tl:0,tr:0,lean:0,side:0,turn:0,bow:0,look:0,hl:[.3,.82,.12],hr:[-.3,.82,.12],wl:0,wr:0,el:[.7,-.5,-.4],er:[-.7,-.5,-.4],
 bh:[-.3,.9,.3],bd:[0,-.4,.9],bb:[0,1,0],wb:0,two:0,legs:1,sh:0,br:0,held:1,tip:0,go:0,kn:[.16,-.15,1],ld:[0,0,1],lb:[0,1,0]}
const mix=(a,b,k)=>a+(b-a)*k
// One curve through all the keys, so a body flows from pose to pose. A key marked hard is an impact: everything stops dead on it.
function sample(keys,t){
 let i=0;while(i<keys.length-1&&t>=keys[i+1].t)i++
 const a=keys[i],b=keys[i+1],out={};if(!b)return a
 const h=b.t-a.t,u=Math.max(0,Math.min(1,(t-a.t)/h)),p=keys[i-1],n=keys[i+2],u2=u*u,u3=u2*u,h00=2*u3-3*u2+1,h10=u3-2*u2+u,h01=3*u2-2*u3,h11=u3-u2
 const one=(k,j)=>{const g=o=>j===undefined?o[k]:o[k][j],A=g(a),B=g(b)
  // A value that turns round at a key has no speed there: nothing swings past its pose.
  const slope=(q,c,d)=>{if(!q||!d||c.hard)return 0;const s1=(g(c)-g(q))/(c.t-q.t),s2=(g(d)-g(c))/(d.t-c.t);return s1*s2<=0?0:2*s1*s2/(s1+s2)}
  return h00*A+h10*h*slope(p,a,b)+h01*B+h11*h*slope(a,b,n)}
 for(const k in REST)out[k]=Array.isArray(REST[k])?REST[k].map((_,j)=>one(k,j)):one(k);return out
}
const fill=(from,keys)=>{let last={...REST,...from,t:0};const l=[last];for(const k of keys)l.push(last={...last,hard:false,...k});return l}
const snap=f=>{const m=new Map();for(const k in f.bone)m.set(k,{q:f.bone[k].quaternion.clone(),p:f.bone[k].position.clone()});return m}

export function knees(land){
 const {fight,player:P,effects:fx,world,scene}=land,cast=new Map(),loose=[]
 // ---- one body, driven by keys ----
 const drive=f=>{let a=cast.get(f);if(a)return a
  const own={pose:Object.hasOwn(f,'pose')?f.pose:null,animate:Object.hasOwn(f,'animate')?f.animate:null},pose=f.pose,animate=f.animate
  a={f,t:0,keys:fill({},[]),now:{...REST},marks:[],after:null,raw:null,held:1,clock:Math.random()*9,own}
  f.animate=function(dt,...r){step(a,dt);return animate.call(this,dt,...r)}
  // Bends would pile up on bones the clip leaves alone: every frame starts from the clip's own pose.
  f.pose=function(dt){const lag=a.ft===undefined?0:a.ft-this.t,now=a.now,yaw=this.yaw,mid=lag>1e-4&&lag<.05
   // fighter.js sweep asks for the moments between two pictures, so that a fast blade leaves a round arc.
   if(mid){a.now=sample(a.keys,a.t-lag);if(a.way)this.yaw=a.way(a.t-lag)}
   if(a.raw)for(const [k,b] of a.raw){this.bone[k].quaternion.copy(b.q);this.bone[k].position.copy(b.p)}pose.call(this,dt);a.raw=snap(this);apply(a)
   if(mid){a.now=now;this.yaw=yaw}}
  a.off=()=>{for(const k of ['pose','animate'])if(own[k])f[k]=own[k];else delete f[k];f.lift=0;cast.delete(f)}
  cast.set(f,a);return a}
 const act=(f,keys,marks=[],done)=>{const a=drive(f);a.keys=fill(a.now,keys);a.t=0;a.stay=null;a.marks=marks.map(([t,r])=>({t,r}));a.done=done;return a}
 const step=(a,dt)=>{
  // Killed some other way: he falls like anyone.
  if(a.f!==P&&a.f.dead!==undefined&&!a.corpse){a.off();return}
  a.t+=dt;a.clock+=dt;a.ft=a.f.t;
  // Something keeps him in this pose for now (stay.f). He still breathes.
  if(a.stay&&a.t>=a.stay.t){if(a.stay.f())a.t=a.stay.t;else a.stay=null}
  for(const m of a.marks)if(!m.gone&&a.t>=m.t){m.gone=true;m.r()}
  // What just happened was his end, and that has its own picture (lastcut.js): these hands are done.
  if(cast.get(a.f)!==a)return
  const n=a.now=sample(a.keys,a.t),f=a.f,z=f.size,B=f.restP;a.drop||=(B.hipsL??B['hips']).y-B['thighL'].distanceTo(B['shinL'])-.075*z
  f.lift=-n.down*a.drop*n.held
  // The blow turns him while he goes down (falls.js).
  if(a.twist){const w=a.twist;f.yaw=f.goal=f.headYaw=w.y+w.by*smooth((a.t-w.t0)/(w.t1-w.t0));f.yawV=f.headV=0}
  if(a.done&&a.t>=a.keys.at(-1).t){const d=a.done;a.done=null;d()}}
 const bend=(f,name,axis,ang)=>{if(Math.abs(ang)<1e-4)return;const b=f.bone[name],now=b.getWorldQuaternion(new Q()),turn=new Q().setFromAxisAngle(axis,ang),p=b.parent.getWorldQuaternion(new Q());b.quaternion.copy(p.invert().multiply(turn.multiply(now)));b.updateMatrixWorld(true)}
 const apply=a=>{
  const {f}=a,n=a.now,z=f.size,B=f.bone,w=n.held;if(w<.002)return;const R=new Q().setFromAxisAngle(UP,f.yaw),loc=(p)=>new V(...p).applyQuaternion(R),at=p=>loc(p).multiplyScalar(z).add(f.pos)
  const T=a.clock,shake=(s,k=1)=>n.sh*k*(Math.sin(T*31+s*7)+.6*Math.sin(T*47+s*3))*.006,breath=n.br*Math.sin(T*(3.4+n.br*1.6)),X=loc([1,0,0]),Z=loc([0,0,1])
  // Trunk: two joints share the bend. The head answers for itself.
  bend(f,'spine001',X,(n.lean*.55+breath*.03)*w);bend(f,'spine003',X,(n.lean*.45+breath*.045+shake(1))*w);bend(f,'spine001',Z,-n.side*.5*w);bend(f,'spine003',Z,-n.side*.5*w)
  f.twist('spine001',n.turn*.4*w);f.twist('spine003',n.turn*.6*w)
  f.rise('head',.88*w*(1-Math.min(1,Math.abs(n.tip)/1.1)));f.twist('head',(n.look-n.turn*.2)*w);{const h=f.frame('head',new Q());bend(f,'head',new V(1,0,0).applyQuaternion(h).setY(0).normalize(),(n.bow+shake(2,1.6)-breath*.03)*w)}
  // Feet. On his knees the toes are turned under.
  const L=n.legs*w;if(L>.01)for(const [s,p,t] of [['L',n.fl,n.tl],['R',n.fr,n.tr]]){const foot=B['foot'+s].getWorldPosition(new V()),to=at(p);foot.lerp(to,L);f.leg(s,foot,loc([s==='L'?n.kn[0]:-n.kn[0],n.kn[1],n.kn[2]]));bend(f,'foot'+s,X,t*L)}
  // Hands.
  for(const [s,h,k,e,i] of [['L',n.hl,n.wl,n.el,3],['R',n.hr,n.wr,n.er,4]]){const W=k*w;if(W<.01)continue;const to=(s==='L'?a.left:a.right)?.()||at(h);to.x+=shake(i);to.y+=shake(i+2)+breath*.008*z;f.arm(s,B['hand'+s].getWorldPosition(new V()).lerp(to,W),loc(e))}
  if(n.wb*w>.01){
   // The sword hand: where it is, which way the steel points and where its back lies.
   let hand=at(n.bh),d=loc(n.bd).normalize(),b=loc(n.bb);const k=n.wb*w;if(a.throat>0&&a.aim){const q=a.aim(),m=smooth(a.throat);hand.lerp(q.hand,m);d.lerp(q.d,m).normalize();b.lerp(q.b,m)}
   hand.y+=breath*.006;f.arm('R',B.handR.getWorldPosition(new V()).lerp(hand,k),loc(n.er));const side=b.clone().cross(d).normalize();b=d.clone().cross(side)
   const q=new Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(side,b,d)).multiply(f.restQ.handR),now=B.handR.getWorldQuaternion(new Q()).slerp(q,k);B.handR.quaternion.copy(B.handR.parent.getWorldQuaternion(new Q()).invert().multiply(now));B.handR.updateMatrixWorld(true)
   if(n.two>.02)f.grip(n.two*w)}
  // His sword in your other hand.
  if(a.second){const d=loc(n.ld).normalize(),b0=loc(n.lb),side=b0.cross(d).normalize(),b=d.clone().cross(side),m=a.second;m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(side,b,d));m.position.copy(B.handL.getWorldPosition(new V())).add(new V(.085,-.03,0).multiplyScalar(z).applyQuaternion(m.quaternion))}
 }
 const neck=e=>e.bone.neck.getWorldPosition(new V()),ground=(x,z)=>world.height(x,z)
 const dust=(f,p,n=16)=>{const at=new V(...p).applyAxisAngle(UP,f.yaw).add(f.pos);at.y=ground(at.x,at.z)+.06;fx.burst(at,{count:n,color:'#6f6858',speed:1.5,up:.35,fall:1.2,size:.09,life:.7})}
 // ---- the sword leaves his hand and is only a thing on the ground ----
 const drop=e=>{const g=e.props.find(p=>p.bone==='handR');if(!g||!g.visible||e.weapon==='none')return;const c=g.clone();c.traverse(o=>o.castShadow=true);scene.add(c);g.visible=false;e.empty_=true
  const side=new V(-1,0,.25).applyAxisAngle(UP,e.yaw);loose.push({c,e,v:side.multiplyScalar(.75).setY(.5),w:new V(Math.random()*3-1.5,2.4,-4.5),age:0,hits:0})}
 // He has it in his hand again, and none lies on the ground.
 const rearm=e=>{for(let i=loose.length;i--;)if(loose[i].e===e){scene.remove(loose[i].c);loose.splice(i,1)}if(e.empty_){const g=e.props.find(p=>p.bone==='handR');if(g)g.visible=true;e.empty_=false}}
 const fall=(o,dt)=>{o.age+=dt;const c=o.c;if(o.age>40||o.age>8&&!fight.enemies.includes(o.e)&&flat(c.position,P.pos)>14){scene.remove(c);return false}
  // (woken_: a sword that does not stay lying there. hungry.js)
  if(o.rest)return o.e.woken_?o.e.woken_(c):true
  o.v.y-=9.8*dt;c.position.addScaledVector(o.v,dt);const l=o.w.length();if(l>.01)c.quaternion.premultiply(new Q().setFromAxisAngle(o.w.clone().normalize(),l*dt))
  const y=ground(c.position.x,c.position.z)+.045;if(o.hits||c.position.y<=y){
   if(c.position.y<=y){c.position.y=y;if(!o.hits)sfx.play('sword_drop',{at:c.position,volume:.8});o.hits++;o.v.y=Math.abs(o.v.y)*.28;o.v.x*=.45;o.v.z*=.45;o.w.multiplyScalar(.35)}
   // It lies down flat, whichever way it was going.
   const d=new V(0,0,1).applyQuaternion(c.quaternion).setY(0).normalize(),lie=new Q().setFromUnitVectors(new V(0,0,1),d).multiply(new Q().setFromAxisAngle(new V(0,0,1),Math.PI/2));c.quaternion.slerp(lie,1-Math.exp(-dt*11));if(o.hits>3)o.rest=true}
  return true}
 // ---- the camera stays where it is (Jonathan, 2026-12-22: "its too close. camera can stay the same"). near() only says which side is free. ----
 const near=(e,{side,far=4.7,pitch=5,out=1.15,cut=false,g=Math.atan2(e.pos.x-P.pos.x,e.pos.z-P.pos.z)}={})=>{const mid=e.pos.clone().add(P.pos).multiplyScalar(.5),D=180/Math.PI
  // His sword side, where the blade shows, unless something stands in the way.
  const free=s=>{const y=g+Math.PI+s*out;let n=0;for(let i=1;i<=6;i++){const x=mid.x+Math.sin(y)*far*i/6,z=mid.z+Math.cos(y)*far*i/6;if(!world.open(x,z))n+=2;n+=Math.max(0,ground(x,z)-mid.y-.5);for(const o of fight.alive)if(o!==e&&Math.hypot(o.pos.x-x,o.pos.z-z)<.9)n++}return n}
  return side||(free(1)<=free(-1)+2.5?1:-1)}
 const free=()=>{P.locked=false;P.paired_=false;document.body.classList.remove('close')}
 // The two of them, and everyone else stands back.
 const hold=(e,s)=>{P.release();P.poise(false);P.pressed=P.queued=null;P.draw(true);P.locked=true;P.safe=Math.max(P.safe||0,s+.4);P.play(poised);P.paired_=e.paired_=true;document.body.classList.add('close')
  for(const o of fight.alive)if(o!==e&&!o.kneels&&flat(o.pos,P.pos)<14){if(o.attacking)o.stop?.(.3);o.pattern=null;o.wait=Math.max(o.wait||0,s+Math.random()*.6)}}
 const stand=(e,d,to=.42)=>{const v=new V(e.pos.x-P.pos.x,0,e.pos.z-P.pos.z),l=v.length();v.normalize();P.goal=Math.atan2(v.x,v.z);P.reach(l-d,v,0,to);return v}

 // ================= he goes down =================
 const DOWN={down:1,fl:[.15,.075,-.42],fr:[-.15,.075,-.45],tl:1.25,tr:1.25}
 const fallen=(e,done)=>{
  e.play(still);const z=e.size,side=new V(P.pos.x-e.pos.x,0,P.pos.z-e.pos.z);e.goal=Math.atan2(side.x,side.z);e.staged_=true
  // Not into a log or a wall: he comes down where there is room.
  {const q={x:e.pos.x,z:e.pos.z};world.push(q,.6*z);const d=new V(q.x-e.pos.x,0,q.z-e.pos.z),l=d.length();if(l>.03)e.reach(Math.min(l,1),d.normalize(),0,.55)}
  act(e,[
   // The blow turns him. A step back that does not hold him.
   {t:.09,hard:true,lean:-.3,turn:-.5,side:.16,bow:-.35,look:.2,down:.04,hr:[-.5,1.12,.2],wr:.8,hl:[.42,1.05,.2],wl:.7},
   {t:.34,lean:.2,turn:-.15,side:-.06,bow:.25,look:0,down:.2,fr:[-.17,.09,-.4],hl:[.02,1.0,.17],wl:1,hr:[-.44,.74,.16],wr:1},
   // One knee.
   {t:.6,hard:true,down:.98,fr:[-.15,.075,-.45],tr:1.25,fl:[.17,.09,.27],lean:.34,side:-.14,bow:.4,hl:[.03,.68,.19],hr:[-.46,.4,.14]},
   {t:.76,down:.9,lean:.2,side:-.08,bow:.1},
   // The other.
   {t:1.02,hard:true,...DOWN,lean:.42,side:.07,bow:.45,hl:[.04,.62,.2],hr:[-.38,.36,.3]},
   // He would have gone all the way. A hand stops him.
   {t:1.32,lean:.86,side:-.1,bow:.62,hl:[.05,.5,.24],hr:[-.27,.07,.5],br:.4},
   {t:1.75,lean:.8,bow:.5,br:1},
   // Then he looks up at you.
   {t:2.35,lean:.26,side:-.05,bow:-.16,look:.05,hl:[.05,.63,.19],hr:[-.24,.5,.17],er:[-.8,-.1,-.5],br:1,sh:.35},
  ],[[.02,()=>{fx.burst(fight.chest(e),{count:30,color:'#d8261c',speed:3.2,up:.5});fight.freeze=Math.max(fight.freeze||0,.09)}],[.26,()=>drop(e)],
   [.6,()=>{dust(e,[-.15,0,0]);sfx.play('body_fall',{at:e,volume:.4,rate:1.25});fight.shake=Math.max(fight.shake||0,.05)}],[1.02,()=>{dust(e,[.15,0,0],22);sfx.play('body_fall',{at:e,volume:.55,rate:1.05})}],[1.32,()=>dust(e,[-.27,0,.5],9)]],done)
 }
 // His neck, and the steel lying against it: the edge toward him, the point past his shoulder.
 const throat=(e,s=.56)=>()=>{const R=new Q().setFromAxisAngle(UP,P.yaw),d=new V(.2,.07,.97).normalize().applyQuaternion(R),b=new V(-.97,.05,.2).normalize().applyQuaternion(R),N=neck(e).add(new V(0,.035*e.size,0))
  return {hand:N.addScaledVector(b,.095*e.size).addScaledVector(d,-s).add(new V(0,.0,0)),d,b}}
 // ================= he talks =================
 // at: where the thing he knows about is. told: called when he points. done: when he is on his feet and running.
 const talk=(e,{at,told,done})=>{
  const S=3.95;hold(e,S);stand(e,.84*(.5+.5*e.size));near(e);const a=drive(P);a.aim=throat(e);a.throat=0;a.left=()=>neck(e).add(new V(.05,-.13*e.size,-.09).applyAxisAngle(UP,P.yaw))
  const g=()=>wrap(Math.atan2(at.x-e.pos.x,at.z-e.pos.z)-e.yaw)
  land.systems.unshift(a.slide=dt=>{a.throat=Math.max(0,Math.min(1,(a.throat||0)+dt*(a.cut?3.6:0)))})
  act(P,[
   {t:.2,fl:[.17,.2,.2],down:.05,lean:.1,wb:1,bh:[-.42,.92,.2],bd:[-.35,-.45,.8],bb:[-.2,.9,.4],bow:.25},
   {t:.42,hard:true,fl:[.2,.09,.34],fr:[-.2,.09,-.34],down:.2,lean:.2,bow:.4},
   {t:.78,down:.3,lean:.3,turn:-.1,bow:.2,wl:1,el:[.8,-.2,.1],bh:[-.3,1.02,.28],bd:[.2,.07,.97],bb:[-.97,.05,.2]},
   {t:1.25,down:.36,lean:.42,bow:.14},
   {t:2.1,down:.34,lean:.38,bow:.16},
   // Where he points, you look.
   {t:2.5,lean:.36,down:.26,look:0,bow:.1,wl:.9},
   {t:2.82,lean:.1,down:.1,wl:0,look:0,bow:.2,bh:[-.46,1.0,.12],bd:[-.55,-.3,.75],bb:[-.3,.9,.2],fr:[-.16,.34,-.02],tr:.35},
   // The boot.
   {t:2.98,down:.08,lean:-.2,fr:[-.09,.78,.36],tr:-.5},
   {t:3.07,hard:true,lean:-.34,side:.08,fr:[-.03,.72,.84],tr:-.75,bow:.35},
   {t:3.34,lean:0,fr:[-.13,.3,.42],tr:0,down:.12},
   {t:3.56,hard:true,lean:.12,side:0,fr:[-.16,.09,.3],fl:[.18,.09,-.1],down:.12},
   {t:S,down:.02,lean:0,fr:[-.14,.09,.1],bow:0,look:0,wb:0,held:0},
  ],[[.42,()=>{a.cut=1;sfx.play('step_dirt',{at:P,volume:.6})}],[.62,()=>sfx.play('sword_draw',{at:P,volume:.35})],[2.0,()=>{const k=Math.max(-1,Math.min(1,wrap(Math.atan2(at.x-P.pos.x,at.z-P.pos.z)-P.yaw)));for(const q of a.keys)if(q.t>=2.4&&q.t<3)q.look=k}],
   [2.62,()=>a.cut=-1],[3.07,()=>{sfx.play('punch',{at:e,volume:.8});dust(e,[0,0,.1],10);fight.shake=Math.max(fight.shake||0,.09);fight.freeze=.05}],[3.5,free]],()=>{land.systems=land.systems.filter(q=>q!==a.slide);a.off();P.stop(.25)})
  // Him.
  const b=drive(e);act(e,[
   {t:.3,lean:.12,bow:-.12,br:.6,sh:.6},
   {t:.62,hard:true,lean:-.1,bow:-.42,look:.1,hl:[.36,.86,.3],wl:1,hr:[-.36,.86,.3],wr:1,el:[.8,-.7,-.1],er:[-.8,-.7,-.1],sh:1.6},
   {t:.95,lean:-.2,bow:-.6,look:.06,hl:[.34,1.0,.24],hr:[-.34,1.0,.24],sh:2},
   {t:1.35,lean:-.16,bow:-.52,look:-.1},{t:1.62,look:.12},{t:1.86,bow:-.45,look:0},
  ],[[1.86,()=>{
   // The arm nearer to it goes up. He does not take his eyes off you until he has to.
   const k=g(),h=Math.max(-2.1,Math.min(2.1,k)),R=h<0,to=[Math.sin(h)*.62+(R?-.16:.16),1.12,Math.cos(h)*.62],p=R?{hr:to,er:[-.4,-1,-.2]}:{hl:to,el:[.4,-1,-.2]},rest=R?{hl:[.2,.78,.26]}:{hr:[-.2,.78,.26]}
   act(e,[{t:.34,...p,...rest,turn:Math.max(-.6,Math.min(.6,h*.4)),lean:-.06,bow:-.28,look:h*.3,sh:1.5},{t:.52,look:Math.max(-1,Math.min(1,h*.7)),bow:-.12},{t:.92,look:Math.max(-1,Math.min(1,h*.6)),bow:-.2},{t:1.2,look:0,turn:h*.12,lean:.02,bow:-.25}],
    [[.4,()=>told?.()],[1.2,()=>{
     // The boot puts him on his back. He goes backward on his hands, turns over, and runs.
     const v=e.pos.clone().sub(P.pos).setY(0).normalize();e.play(still);e.reach(1.0,v,0,.42)
     act(e,[
      {t:.12,hard:true,lean:-.55,bow:.5,turn:0,look:0,down:1.3,hl:[.5,.75,.3],hr:[-.5,.78,.3],fl:[.2,.12,.1],fr:[-.2,.12,.0],tl:.2,tr:.2,sh:0},
      {t:.34,hard:true,down:1.86,lean:-.62,bow:.25,fl:[.24,.1,.6],fr:[-.24,.2,.5],tl:-.25,tr:-.25,hl:[.4,.07,-.42],hr:[-.42,.07,-.36],el:[.7,.2,-1],er:[-.7,.2,-1]},
      {t:.56,down:1.72,fl:[.23,.1,.32],fr:[-.24,.09,.62],hr:[-.42,.12,-.6],lean:-.5,bow:.3,br:1},
      {t:.76,down:1.78,fl:[.24,.09,.6],fr:[-.22,.1,.34],hl:[.42,.12,-.62],hr:[-.42,.07,-.4]},
     ],[[.3,()=>{dust(e,[0,0,-.2],34);sfx.play('body_fall',{at:e,volume:.7})}],[.44,()=>{e.reach(.55,v,e.t,e.t+.34)}]],()=>flee(e,done))}]])}]])
 }
 // Up off the ground, a hand down once, and gone. He looks back.
 const flee=(e,done)=>{const v=e.pos.clone().sub(P.pos).setY(0).normalize(),s=Math.random()<.5?1:-1;e.held_by=true;e.goal=Math.atan2(v.x,v.z);if(e.move!==still)e.play(still)
  act(e,[
   {t:.3,down:1.05,lean:.95,bow:-.2,turn:0,side:0,look:0,fl:[.16,.1,.18],fr:[-.16,.08,-.5],tl:0,tr:1.2,hl:[.26,.07,.55],hr:[-.3,.12,.42],wl:1,wr:1,el:[.8,-.2,-.4],er:[-.8,-.2,-.4],sh:0,br:.5},
   {t:.52,down:.6,lean:.9,fr:[-.15,.16,.32],tr:0,fl:[.15,.09,-.32],tl:.7,hr:[-.3,.3,.4]},
  ],[[.3,()=>dust(e,[.2,0,.5],10)]],()=>{
   e.staged_=e.held_by=false;e.stop(.16);done?.();e.empty_&&e.hilt?.forEach(h=>h.visible=false)
   act(e,[{t:.16,down:.12,lean:.66,legs:0,wl:0,wr:0,bow:-.15,tl:0,tr:0},{t:.55,down:0,lean:.42,side:.1*s},{t:.95,lean:.26,side:-.06*s,look:0},{t:1.35,lean:.2,turn:.5*s,look:1.1*s},{t:1.8,turn:.45*s,look:1.0*s},{t:2.3,lean:.06,turn:0,look:0,side:0,held:1},{t:2.6,lean:0,br:0,held:0}],[],()=>cast.get(e)?.off())})}
 // ================= he dies there =================
 // One thrust through the chest (Jonathan, 2026-12-22: "a simple driving through his chest. but you can kinda see it is an execution").
 // In, out of his back, held, pulled free. You step a little round him first, so it is seen from the side and not behind your own back.
 const pierce=(e,{low=false,down=false,hit,out,last}={})=>{
  // last: 'head' or 'split'. The point comes out of him, and then the edge ends it.
  const G=low?.12:.5,S=down?1.45:(last?3.95:1.85)+G,z=e.size,D=(down?1.12:.92)*(.5+.5*z),y=(low?.84:1.2)*z,k=low?1:0;hold(e,S);const c=P.pos.clone().sub(e.pos).setY(0),d0=c.length(),from=Math.atan2(c.x,c.z);let sweep=0,t=0
  {const cam=land.camera?.position;if(cam){const v=Math.atan2(e.pos.x-cam.x,e.pos.z-cam.z),a=wrap(v+Math.PI/2-from),b=wrap(v-Math.PI/2-from);sweep=Math.max(-1,Math.min(1,Math.abs(a)<Math.abs(b)?a:b));if(!world.open(e.pos.x+Math.sin(from+sweep)*D,e.pos.z+Math.cos(from+sweep)*D))sweep=0}}
  const go=dt=>{t+=dt;const u=smooth(Math.min(1,t/.3)),an=from+sweep*u,d=mix(d0,D,u);P.pos.x=e.pos.x+Math.sin(an)*d;P.pos.z=e.pos.z+Math.cos(an)*d;P.goal=Math.atan2(-Math.sin(an),-Math.cos(an));e.goal=an;if(t>=.34||P.dead)land.systems=land.systems.filter(q=>q!==go)};land.systems.unshift(go)
  const r=new V(-Math.sin(from+sweep),0,-Math.cos(from+sweep)),chest=()=>new V(e.pos.x,e.pos.y+y,e.pos.z),blood=e.rank.ghost||e.rank.spirit?'#bfe6f2':'#e0382c'
  e.pattern=null;e.mode='';e.staged_=true;e.slide=null;e.play(still)
  const meet=()=>{const at=e.pos.clone().add(P.pos).multiplyScalar(.5);at.y+=1.45*z;sfx.play('clash',{at:e,volume:1.1});fight.freeze=.05;fight.shake=.08;fx.burst(at,{count:26,color:'#ffe2a8',speed:5,up:.4,fall:6,size:.06})}
  const swung=[{t:.17,wb:1,bh:[-.16,1.86,.02],bd:[.05,.5,-.85],bb:[0,-.85,-.5],er:[-1,.1,.2],lean:-.12,down:.06,fl:[.16,.13,.3],fr:[-.16,.09,-.22]},{t:.35,hard:true,bh:[-.02,1.42,.5],bd:[-.55,.55,.62],bb:[0,.6,.8],lean:.22,down:.12,fl:[.16,.09,.34],bow:.1},
    // His sword is thrown wide and he goes back on his heels.
    {t:.52,hard:true,bh:[-.68,1.36,-.02],bd:[-.75,.55,-.35],bb:[-.4,.6,.5],lean:-.2,side:-.16,turn:-.55,bow:-.2,down:.06,hl:[.5,1.2,.24],wl:.9,fl:[.17,.09,.12],fr:[-.2,.09,-.4]},{t:.86,bh:[-.62,1.1,.12],lean:-.1,turn:-.35,hl:[.22,1.2,.4]}]
  // A standing man swings at you first. You beat it aside, and it is open for the length of a step.
  const parried=low?[]:[{t:.2,wb:1,two:0,bh:[-.3,1.12*z,.34],bd:[.5,.7,.35],bb:[0,.4,.9],er:[-.8,-.3,-.3],lean:.02,down:.1,turn:-.15,fl:[.16,.09,.22],fr:[-.18,.09,-.24]},
   {t:.36,hard:true,bh:[-.02,1.42*z,.5],bd:[.75,.5,.3],bb:[0,.5,.85],turn:.3,lean:.1,down:.14},{t:.43,hard:true,bh:[.08,1.36*z,.46],bd:[.9,.25,.3],turn:.42,down:.16}]
  if(down){
   act(P,[...parried,{t:.58,bh:[-.4,1.18*z,-.2],bd:[-.2,.75,.6],bb:[0,.6,-.8],turn:-.6,lean:.02,down:.18,fl:[.16,.12,.3],fr:[-.18,.09,-.3],hl:[.2,1.2,.35],wl:.6},
    {t:.68,hard:true,bh:[-.03,1.38*z,.62],bd:[-.35,.55,-.75],bb:[0,-.8,-.6],turn:.4,lean:.34,down:.24,fl:[.18,.09,.46],fr:[-.2,.09,-.5],tr:.7},{t:.84,hard:true,bh:[-.05,1.32*z,.56],lean:.3},
    {t:1.15,wl:0,tr:0,bh:[-.4,1.0,.4],bd:[.1,.1,1],bb:[0,1,0],turn:-.1,lean:.06,down:.1},{t:S,held:0,wb:0,down:0,lean:0,turn:0}],
    [[.18,()=>sfx.play('swing_light',{at:e,volume:.6})],[.35,()=>meet()],[.6,()=>sfx.play('swing_light',{at:P,volume:.5})],
     [.67,()=>{if(!e.spares_?.())return;fight.freeze=.09;fight.shake=.12;sfx.play('stab_in',{at:e,volume:.5});fx.burst(fight.chest(e),{count:30,color:'#ff6a50',speed:5,dir:r});e.staged_=false;e.die(r.clone(),true)}],[1.25,free]],()=>{cast.get(P)?.off();P.stop(.2)})
   act(e,swung.map(q=>({...q})));return}
  // Up in front of you, and the blood off it, to your right. Then it hangs at your side.
  const OFF=turn=>[...turn?[{t:2.93,two:.4,bh:[-.06,.98,.5],bd:[.3,.12,.94],bb:[0,1,0],turn:.2,lean:.1,down:.14}]:[],{t:3.08,two:0,bh:[-.33,1.14,.38],bd:[-.12,.92,.36],bb:[0,.36,-.92],turn:0,lean:.02,down:.05,tr:0,bow:0},{t:3.2,bh:[-.36,1.18,.32],bd:[-.2,.95,.2],bb:[0,.2,-.95],turn:.1},{t:3.32,hard:true,bh:[-.62,.82,.16],bd:[-.8,-.5,.32],bb:[-.5,.8,.2],turn:-.42,lean:.06,down:.07},{t:3.62,bh:[-.56,.82,.14],bd:[-.62,-.62,.46],bb:[-.3,.8,.5],turn:-.3,lean:.03},{t:3.95,held:0,wb:0,down:0,lean:0,turn:0,bow:0}]
  let red=false
  const a=act(P,[...parried,...[
   {t:.18,wb:1,two:0,bh:[-.4,y-.12,-.22],bd:[.1,.02,1],bb:[0,1,0],er:[-.8,.1,-.8],turn:-.5,lean:.06,down:.14+.12*k,fl:[.16,.1,.34],fr:[-.18,.09,-.32],hl:[.12,y+.12,.5],wl:.8},
   {t:.36,bh:[-.38,y-.06,-.5],turn:-.75,down:.2+.12*k,lean:.02},
   {t:.45,hard:true,bh:[-.06,y,.4],bd:[.03,-.06*k,1],turn:.32,lean:.36+.12*k,down:.3+.12*k,fl:[.18,.09,.5],fr:[-.2,.09,-.58],tr:.8,wl:1},
   {t:.62,hard:true,bh:[-.05,y+.05,.5],bd:[.03,.1,1],lean:.32+.12*k,down:.24+.12*k},{t:1.0,bh:[-.05,y+.02,.48],lean:.36+.12*k},
   {t:1.12,hard:true,wl:.2,bh:[-.42,y-.06,-.36],bd:[.05,.04,1],turn:-.6,lean:.02,down:.16,tr:0},
   ...!last?[{t:1.36,wl:0,bh:[-.46,1.05,.25],bd:[-.4,.35,.8],turn:-.1,down:.08},{t:1.46,hard:true,bh:[-.58,.8,.16],bd:[-.8,-.5,.35]},{t:1.85,held:0,wb:0,down:0,lean:0,turn:0}]
   // His neck: the blade goes far back over the right shoulder, waits, and comes through flat.
   :last==='head'?[{t:1.42,wl:0,two:.6,bh:[-.5,1.2,-.05],bd:[-.5,.6,-.4],bb:[-.5,-.4,-.6],turn:-.6,down:.08,fl:[.17,.09,.36],fr:[-.24,.09,-.4]},
    {t:1.72,two:1,bh:[-.46,1.5,-.2],bd:[-.45,.62,-.64],bb:[-.6,-.6,-.2],turn:-.95,lean:-.05,down:.1,bow:.2,look:.35},{t:2.0,bh:[-.48,1.53,-.24],turn:-1.02,lean:-.08,down:.12},
    {t:2.11,hard:true,bh:[-.1,1.12*z,.6],bd:[.2,.04,.98],bb:[-.98,0,.2],turn:.12,lean:.3,down:.3,look:0,fl:[.17,.09,.5],fr:[-.24,.09,-.52],tr:.6},{t:2.17,hard:true,bh:[.04,1.14*z,.66],bd:[.42,.12,.9],bb:[-.9,0,.42],turn:.34,lean:.36,down:.34},{t:2.29,bh:[.12,1.15*z,.64],bd:[.52,.15,.84],bb:[-.84,0,.52],turn:.42,lean:.37,down:.35},
    {t:2.5,bh:[.4,1.08*z,.36],bd:[.95,.06,.0],bb:[-.1,0,.99],turn:.8,lean:.24,down:.28},{t:2.72,bh:[.42,1.06*z,.28],bd:[.96,.06,-.28],bb:[.28,0,.96],turn:.8,lean:.2,down:.24},...OFF(.85)]
   // The whole of him: straight up over your head, and straight down.
   :[{t:1.42,wl:0,two:.6,bh:[-.34,1.35,.12],bd:[-.1,.8,.4],bb:[0,-.4,.8],turn:-.2,down:.05,fl:[.17,.09,.36],fr:[-.24,.09,-.4]},
    {t:1.74,two:1,bh:[-.07,1.94,-.02],bd:[0,.45,-.89],bb:[0,-.89,-.45],turn:0,lean:-.16,down:0,bow:.3},{t:2.02,bh:[-.07,1.97,-.08],lean:-.2,bd:[0,.32,-.95],bb:[0,-.95,-.32]},
    {t:2.12,hard:true,bh:[-.05,1.38*z,.6],bd:[0,.35,.94],bb:[0,.94,-.35],lean:.3,down:.2},{t:2.19,hard:true,bh:[-.05,.6,.62],bd:[0,-.5,.86],bb:[0,.86,.5],lean:.62,down:.42,tr:.6},
    {t:2.76,bh:[-.05,.62,.6],lean:.56,down:.4},...OFF(0)]].map(q=>({...q,t:q.t+G}))
  ],[...low?[]:[[.18,()=>sfx.play('swing_light',{at:e,volume:.6})],[.35,meet]],...[[.05,()=>sfx.play('step_dirt',{at:P,volume:.5})],[.38,()=>sfx.play('swing_heavy',{at:P,volume:.55})],
   [.44,()=>{sfx.play('stab_in',{at:e});fight.freeze=.1;fight.shake=.12;e.fx.flash.value=.6;hit?.();fx.burst(chest().addScaledVector(r,.3*z),{count:46,color:blood,speed:4.2,up:.5,dir:r,fall:4.5,size:.1});drop(e)}],
   [.62,()=>{sfx.play('stab_in',{at:e,volume:.35});fx.burst(chest().addScaledVector(r,.35*z),{count:16,color:blood,speed:2,up:.2,dir:r,fall:5,size:.09})}],
   [1.1,()=>{a.left=null;sfx.play('stab_out',{at:e,volume:.6});fx.burst(chest().addScaledVector(r,-.25*z),{count:44,color:blood,speed:3.4,up:.6,dir:r.clone().negate(),fall:4.5,size:.1});fight.shake=Math.max(fight.shake||0,.08);if(last)P.reach(last==='head'?-.12:-.05,r,P.t,P.t+.3);else out?.(r)}],
   // As the sword goes up you are seen from the side, and the colour runs out (lastcut.js).
   ...last?[[1.3,()=>sfx.play('step_dirt',{at:P,volume:.5})],[1.4,()=>{red=!!land.lastcut?.side(e)}],[2.0,()=>{red?land.lastcut.say('swing_heavy',{volume:.8}):sfx.play('swing_heavy',{at:P,volume:.8})}],[2.13,()=>{const at=chest(),way=last==='head'?new V(r.z,0,-r.x):r;if(last==='head')at.y=neck(e).y;fight.shake=.16
    // The two of you are black and everything else is red (lastcut.js; from his clip, 2026-12-23).
    if(!land.lastcut?.brief(e,{at,dir:way,how:last,seconds:red&&(e.bounty||e.rival||e.sworn_)?land.lastcut.LAST.kneel+.5:0})){fight.freeze=.15;fight.slow=Math.max(fight.slow||0,.45);fx.slash(at,last==='head'?.04:1.5,{length:4.4,width:.12,color:'#fff1ea',life:.3});fx.burst(at,{count:70,color:blood,speed:5.5,up:.9,dir:way,fall:4,size:.11})}
    red?land.lastcut.say('cut_deep',{volume:1}):sfx.play('cut_deep',{at:e});out?.(r)}],[3.27,()=>{land.lastcut&&!e.rank.ghost&&!e.rank.spirit?land.lastcut.shake(r,new V(r.z,0,-r.x)):sfx.play('swing_light',{at:P,volume:.4})}],[3.66,free]]:[[1.42,()=>sfx.play('swing_light',{at:P,volume:.4})],[1.62,free]]].map(([t,f])=>[t+G,f])],()=>{cast.get(P)?.off();P.stop(.2)})
  // Your other hand holds him on it by the shoulder.
  a.left=()=>e.bone.upper_armL?e.bone.upper_armL.getWorldPosition(new V()):neck(e).add(new V(0,-.1*z,0))
  const base=low?DOWN:{down:0}
  // On his knees he sees it coming: up off his heels, a hand out in front of him, away from it.
  const before=low?[{t:.2,...base,lean:-.2,bow:-.4,hl:[.1,1.02,.46],hr:[-.3,.62,.3],wl:1,wr:.9,sh:1.2,br:1},{t:.42,...base,down:.93,lean:-.3,side:.12,bow:-.5,hl:[.06,1.06,.42],sh:1.6}]
   :swung
  act(e,[...before,...[{t:.46,hard:true,...base,wb:0,side:0,turn:0,down:low?1:.16,lean:.5,bow:.55,hl:[.12,y*.96/z,.26],hr:[-.12,y*.92/z,.26],wl:1,wr:1,sh:1.4},
   {t:.63,hard:true,...base,down:low?.96:.05,lean:.12,bow:-.5},{t:.8,...base,down:low?1:.3,lean:.36,bow:.2,look:.3,sh:1.2},{t:1.0,...base,down:low?1:.46,lean:.34,bow:.55,look:0,sh:.6},{t:1.1,...base,down:low?1:.5,lean:.16,bow:.2},
   // He is still alive. He knows what the raised sword is.
   ...last?[{t:1.3,hard:true,...base,lean:.5,bow:.5,hl:[.06,.6,.24],hr:[-.1,.56,.26],sh:1.2,br:1},{t:1.75,...base,lean:.3,bow:-.12,sh:1},{t:2.05,...base,lean:.4,bow:last==='head'?.5:.1,sh:1.4}]:[]].map(q=>({...q,t:q.t+G}))])
 }
 // Then you take the sword back out of his stomach and swing it: his head, or the whole of him (Jonathan, 2026-12-22). turns: never the same twice in a row for long.
 let turns=Math.random()<.5?1:0
 const kill=(e,{onCut}={})=>{const last=fight.gore.can(e)?land.cutAs_||(turns++%2?'head':'split'):null;return pierce(e,{low:true,last,hit:onCut,out:r=>{
  fight.doomed=e;const b=drive(e);b.corpse=true;e.final=true;e.kneels=false;e.die(r.clone(),false);sfx.execute(e,last||'stab');fight.doomed=null
  if(last){
   if(last==='head'){fight.gore.apart(e,'head',P.pos,2.2)
    // What is left kneels a moment longer, and then lies down.
    e.slide=null;e.play(still);e.goal=e.yaw;act(e,[{t:.12,hard:true,...DOWN,lean:.12,side:.08,hl:[.12,.62,.2],hr:[-.14,.6,.2],sh:.8},{t:.75,...DOWN,lean:-.02,side:-.05,sh:.3},{t:1.05,...DOWN,lean:-.2,sh:0}],[[.98,()=>e.play(slump)]],()=>act(e,[{t:.25,held:.6,down:.7,wl:.3,wr:.3},{t:.6,held:0,wl:0,wr:0,legs:0,down:.3}],[[.75,()=>{dust(e,[0,0,-.5],24);sfx.play('body_fall',{at:e,volume:.7})}]]))
   }else{fight.gore.apart(e,'split',P.pos,2.2);e.slide=null;e.play(slump);e.goal=e.yaw;act(e,[{t:.3,held:.8,...DOWN,lean:-.05},{t:.9,held:0,wl:0,wr:0,legs:0,down:.3}],[[.95,()=>{dust(e,[0,0,-.4],30);sfx.play('body_fall',{at:e,volume:.8})}]])}
   return}
  // He goes over backwards off his knees.
  e.slide=null;e.play(slump);e.goal=e.yaw;act(e,[{t:.2,held:.6,lean:-.1,bow:-.2,down:.7,wl:.3,wr:.3,sh:0},{t:.5,held:0,wl:0,wr:0,legs:0,down:.3}],[[.9,()=>{dust(e,[0,0,-.5],24);sfx.play('body_fall',{at:e,volume:.7})}]])}})}
 // ================= the last thing he does =================
 // For somebody worth a duel (lastcut.js). He is on his feet with one hand on what you did to him. The knees go, the sword slips out of his hand,
 // he stays up on his knees for one breath, and then he lies down on his face. fallen: called when nothing holds him up any more.
 // stay: as long as this says true he does not fall (he is still talking).
 const tips=e=>{const hy=()=>(e.restP.hipsL??e.restP.hips).y,z=e.size;e.bent=r=>{const a=cast.get(e);if(!a)return;const n=a.now,k=n.held;if(Math.abs(n.tip)<1e-3&&Math.abs(n.go)<1e-3)return;const Y=new Q().setFromAxisAngle(UP,e.yaw),h=new V(0,hy(),0);r.position.add(new V(0,h.y,n.go*z*k).applyQuaternion(Y));r.rotateX(n.tip*k);r.position.sub(h.applyQuaternion(r.quaternion))}}
 // How far down he is when he lies.
 const flatOut=e=>{const z=e.size,h=(e.restP.hipsL??e.restP.hips).y;return (h-.15*z)/Math.max(.1,h-e.restP.thighL.distanceTo(e.restP.shinL)-.075*z)}
 // rate: how much quicker than the slow end of a duel. on: he goes on from the pose he is in.
 const sink=(e,{fallen:gone,done,pair,stay,rate=1,on=false}={})=>{const q_=1/rate
  const a=drive(e),z=e.size;if(!on)a.now={...REST,held:0,lean:.2,bow:.1,fl:[.15,.09,.14],fr:[-.16,.09,-.18],hl:pair?[.34,.8,.1]:[.07,1.0,.19],wl:1,hr:[-.36,.82,.1],wr:1,wb:1,bh:[-.36,.82,.1],bd:[-.2,-.86,.42],bb:[0,.42,.86]}
  e.slide=null;e.play({...still,fade:.3})
  tips(e)
  const thud=(x,n,v,q)=>()=>{dust(e,x,n);sfx.play('body_fall',{at:e,volume:v,rate:q});fight.shake=Math.max(fight.shake||0,v*.09)}
  act(e,[
   {t:.24,held:1,down:.1,lean:.26,bow:.24,side:.05},
   {t:.48,down:.46,lean:.08,side:-.07,bow:-.06,fr:[-.16,.1,-.36],tr:.6,wb:.4,bh:[-.4,.6,.1]},
   {t:.68,hard:true,down:.98,fr:[-.15,.075,-.45],tr:1.25,fl:[.17,.09,.24],lean:.3,side:-.1,bow:.4,wb:0,hr:[-.4,.4,.14],hl:pair?[.38,.42,.12]:[.05,.62,.19]},
   {t:.82,down:.92,lean:.2,bow:.2},
   {t:1.0,hard:true,...DOWN,lean:.36,side:.06,bow:.45},
   {t:1.45,hard:!!stay,lean:.12,side:-.02,bow:stay?-.08:.02,hr:[-.36,.32,.16],br:stay?.9:0,sh:stay?.25:0},
   {t:1.95,lean:.16,side:.05,bow:.34,wl:.7,br:0,sh:0},
   {t:2.3,down:1.02,lean:.34,tip:.3,go:.06,bow:.5,side:.05,wl:.5,wr:.5},
   {t:2.6,hard:true,down:flatOut(e),lean:.05,tip:1.5,go:.44,bow:-.05,look:.0,side:0,wl:1,wr:1,hl:[.44,.07,.62],hr:[-.5,.07,.98],el:[1,.2,-.2],er:[-1,.2,-.2],tl:1.35,tr:1.35},
   {t:2.72,tip:1.44},{t:2.86,hard:true,tip:1.5}
  ].map(q=>({...q,t:q.t*q_})),[[.34,()=>drop(e)],[.68,thud([-.15,0,0],14,.34,1.25)],[1.0,thud([.15,0,0],20,.5,1.08)],
   [1.98,()=>{a.corpse=true;e.final=true;gone?.();e.slide=null;e.play({...still,fade:0});e.fade=0;e.goal=e.yaw}],
   [2.6,()=>{thud([0,0,.7],34,.85,.95)();const c=new V(Math.sin(e.yaw),0,Math.cos(e.yaw)).multiplyScalar(.75*z).add(e.pos);if(!e.rank.ghost&&!e.rank.spirit&&!e.rank.jerks)fx.pool(c.x,ground(c.x,c.z),c.z,.8*z)}]].map(([t,f])=>[t*q_,f]),done)
  if(stay)a.stay={t:1.45*q_,f:stay}
  return a}
 // ---- nobody touches you while you decide, or while you do it (Jonathan, 2026-12-22) ----
 // The others stand back with their blades up. Cut at one of them and that is over for three seconds.
 let broken=0;const deciding=()=>!P.dead&&(cast.has(P)||broken<=0&&!!land.mercy?.nearest?.())
 land.systems.push(dt=>{if(broken>0)broken-=dt;if(P.move?.contact!==undefined&&!cast.has(P)&&P.move.sweep&&fight.alive.some(o=>!o.kneels&&!o.ally&&o.aware&&flat(o.pos,P.pos)<3.2))broken=3
  const on=land.knees.truce=deciding();if(!on)return
  for(const o of fight.alive){if(o.kneels||o.ally||o.foe||o.held_by||o.rank.boss||flat(o.pos,P.pos)>24)continue;if(o.attacking){o.stop?.(.25);o.pattern=null}o.wait=Math.max(o.wait||0,.8+Math.random()*.5)
   const d=flat(o.pos,P.pos);if(o.aware&&!o.move&&d<3.4&&d>.1){const v=new V(o.pos.x-P.pos.x,0,o.pos.z-P.pos.z).multiplyScalar(dt*1.3/d),q={x:o.pos.x+v.x,z:o.pos.z+v.z};if(world.open(q.x,q.z)){o.pos.x=q.x;o.pos.z=q.z}}}
  for(const s of fight.shots)if(s.from==='foe')s.life=0})
 for(const k of ['strike','hurt']){const was=fight[k];fight[k]=function(e,...a){if(land.knees.truce&&!e?.foe&&!e?.rank?.boss)return;return was.call(this,e,...a)}}
 // Q on a captain: the same start, but the hilt instead of the point. It puts him on his knees, and then it waits for you (mercy.js).
 // Only a captain who has less than half left, or who has had the blade in him once. The first time he takes it through the chest,
 // loses half of what he has, and tears himself off it (Jonathan, 2026-12-22).
 fight.staging=()=>cast.has(P)
 fight.topple=e=>{if(cast.has(P))return true;if(e.ran_||e.hp<=e.max*.5+1e-6){e.byQ_=true;pierce(e,{down:true});return true}
  e.ran_=true;pierce(e,{hit:()=>{e.hp=Math.max(.5,Math.min(e.max*.5,e.hp-e.max*.5))},out:r=>{if(e.dead!==undefined)return;cast.get(e)?.off();e.staged_=e.held_by=false;e.stop(.18);e.aware=true;e.alarm=1;e.draw?.(true);e.wait=1.5;e.reach?.(1.3,r,0,.32);sfx.play('punch',{at:e,volume:.4})}});return true}
 // Q on a man who still stands (fight.js execute).
 fight.pierce=e=>{pierce(e,{out:()=>{e.staged_=false;fight.doomed=e;fight.finishExecution()}});return true}
 // ================= he never saw you =================
 // Round behind him, low. A hand over his mouth, the blade through his back, and you let him down so nobody hears it.
 // The way round him, low, until you stand at his back. W: how long that takes. tail: how long the rest of it is.
 const sneak=(e,tail)=>{e.asleep_=true;
  const z=e.size,yaw=e.yaw,r=new V(Math.sin(yaw),0,Math.cos(yaw)),c=P.pos.clone().sub(e.pos).setY(0),d0=c.length(),D=.56*(.5+.5*z),from=Math.atan2(c.x,c.z),sweep=wrap(yaw+Math.PI-from)
  const W=Math.max(.34,Math.min(1.15,.2+Math.abs(sweep)*.26+d0*.1)),S=W+tail;let t=0
  hold(e,S);P.hidden=Math.max(P.hidden||0,S+.3);P.play(creep);e.pattern=null;e.goal=yaw;e.staged_=true;if(!e.move)e.play(still)
  // The way there bends round him, at arm's length until he is in front of you.
  const go=dt=>{t+=dt;const u=Math.min(1,t/W),k=smooth(u),an=from+sweep*Math.min(1,smooth(Math.min(1,u/.86))),wide=Math.max(d0<1?d0:1,.8),d=k<.7?mix(d0,wide,k/.7):mix(wide,D,(k-.7)/.3),x=e.pos.x+Math.sin(an)*d,z=e.pos.z+Math.cos(an)*d
   if(u<.8){const vx=x-P.pos.x,vz=z-P.pos.z;if(Math.hypot(vx,vz)>.004)P.goal=Math.atan2(vx,vz)}else P.goal=yaw
   P.pos.x=x;P.pos.z=z;e.goal=yaw;if(u>=1){P.goal=yaw;land.systems=land.systems.filter(q=>q!==go)}}
  land.systems.unshift(go)
  const steps=[[W*.35,()=>sfx.play('step_dirt',{at:P,volume:.22})],[W*.75,()=>sfx.play('step_dirt',{at:P,volume:.22})],[Math.max(.04,W-.13),()=>P.play(poised)]].sort((p,q)=>p[0]-q[0])
  return {z,yaw,r,W,S,D,steps}}
 const shadow=e=>{e.hushed_=!(e.rank.captain&&e.spares_);const captain=!!(e.rank.captain&&e.spares_),{z,yaw,r,W,S,steps}=sneak(e,captain?1.5:3.1)
  const a=drive(P),mouth=()=>{const h=e.bone.head.getWorldPosition(new V());return h.add(new V(r.x*.13*z,.045*z,r.z*.13*z))},nape=()=>neck(e).add(new V(-r.x*.07,-.05*z,-r.z*.07));a.left=mouth
  a.now={...REST,held:0};const y=1.1*z,quiet=n=>{fight.freeze=Math.max(fight.freeze||0,n)}
  const grab=[
   {t:Math.max(.06,W-.12),held:0,wb:.4,bh:[-.4,.8,-.2],bd:[-.1,-.2,1],down:.3,lean:.4},
   {t:W+.1,hard:true,held:1,down:.12,lean:.16,fl:[.17,.09,.2],fr:[-.2,.09,-.3],tr:.35,wl:1,el:[1,.1,-.2],wb:1,bh:[-.46,y-.2,-.36],bd:[-.5,-.3,.8],bb:[0,1,0],er:[-.8,.1,-.8],turn:-.2,bow:.05}]
  // Him: the hand is on his mouth before he knows it.
  const b=drive(e);b.now={...REST,held:0}
  const caught=[{t:Math.max(.02,W-.02),held:0},{t:W+.11,hard:true,held:1,lean:-.16,bow:-.4,hl:[.13,1.32,.2],hr:[-.13,1.3,.22],wl:.9,wr:.9,el:[.9,-.3,.2],er:[-.9,-.3,.2],fl:[.15,.09,.14],fr:[-.14,.09,-.08],sh:.8},{t:W+.32,lean:-.2,bow:-.46,side:.05,sh:1.2}]
  if(captain){
   // A captain does not die of it (Jonathan: "stealth only takes half health"). He tears himself loose with half of it gone, and turns on you.
   // Was half all he had left, he goes to his knees, and you choose.
   const loose_=()=>{const last=e.hp<=0;b.off();e.staged_=false;P.reach(-1.15,r,P.t,P.t+.36);sfx.play('stab_out',{at:e,volume:.45});sfx.play('punch',{at:P,volume:.5});fight.shake=Math.max(fight.shake||0,.1)
    fx.burst(fight.chest(e).addScaledVector(r,-.2*z),{count:34,color:'#c4241a',speed:2,up:.2,dir:r.clone().negate(),fall:5,size:.09});P.hidden=0;P.safe=Math.min(P.safe,.75);e.spot_=null
    if(last){e.aware=true;e.alarm=1;e.die(r.clone(),true);return}
    e.stop(.18);fight.alert(e);e.aware=true;e.alarm=1;e.draw?.(true);e.wait=1.25}
   act(P,[...grab,{t:W+.34,turn:-.62,bh:[-.36,y-.05,-.64],bd:[.1,.1,1],lean:.08,down:.14},{t:W+.43,hard:true,turn:.26,bh:[-.13,y,.13],bd:[.13,.07,1],lean:.26,down:.2,fr:[-.2,.09,-.42],tr:.6},{t:W+.72,turn:.2,lean:.22},
     // The elbow. You go back with the blade still in your hand.
     {t:W+.86,hard:true,turn:-.4,wl:.2,lean:-.28,bow:-.2,bh:[-.46,1.05,-.1],bd:[-.2,.3,.95],fl:[.17,.16,.36]},{t:W+1.1,wl:0,turn:-.1,lean:.16,bow:0,down:.2,fl:[.2,.09,.3],bh:[-.4,.98,.2],bd:[.1,.25,.95]},{t:S-.1,held:0,wb:0,down:0,lean:0,turn:0}],
    [...steps,[W+.06,()=>sfx.play('bandage',{at:e,volume:.4})],
     [W+.42,()=>{e.hp-=e.max/2;if(e.hp<.05)e.hp=0;e.fx.flash.value=.7;sfx.play('stab_in',{at:e,volume:.6});quiet(.1);fight.shake=Math.max(fight.shake||0,.06);fx.burst(fight.chest(e).addScaledVector(r,.25*z),{count:34,color:'#e0382c',speed:2.4,up:.25,dir:r,fall:4.5,size:.09})}],
     [W+.84,loose_],[W+1.15,free]],()=>{a.off();P.stop(.2)})
   act(e,[...caught,{t:W+.43,hard:true,lean:-.32,bow:-.58,hl:[.34,1.16,.42],hr:[-.36,1.1,.44],sh:2.2},{t:W+.7,lean:.24,bow:.2,turn:.2,sh:1.4},{t:W+.84,hard:true,lean:-.1,turn:-.7,bow:0,hl:[.42,1.15,-.12],hr:[-.4,1.05,.3],sh:0}]);return}
  act(P,[...grab,
   {t:W+.34,turn:-.62,bh:[-.36,y-.05,-.64],bd:[.1,.1,1],lean:.08,down:.14},
   {t:W+.43,hard:true,turn:.26,bh:[-.13,y,.13],bd:[.13,.07,1],lean:.26,down:.2,fr:[-.2,.09,-.42],tr:.6},
   {t:W+.72,turn:.2,bb:[.5,.85,0],lean:.22},{t:W+1.05,bh:[-.13,y-.12,.12],down:.34,lean:.3,bow:.12},
   // Out, and he comes down against your arm.
   {t:W+1.17,hard:true,turn:-.6,bh:[-.34,y-.2,-.62],bb:[0,1,0],bd:[.06,.04,1],lean:.2},{t:W+1.36,turn:-.35,bh:[-.52,y-.3,-.3],bd:[-.7,-.4,.6]},
   {t:W+1.6,turn:-.1,lean:.5,down:.4,wl:1,el:[1,-.2,0],bh:[-.56,.85,-.02],bd:[-.75,-.25,.6],bow:.2,fr:[-.2,.09,-.4]},
   {t:W+2.05,lean:.98,down:.86,fl:[.2,.09,.3],fr:[-.18,.075,-.42],tr:1.1,bow:.25,bh:[-.62,.5,.05],bd:[-.85,-.05,.5]},{t:W+2.25,wl:.85,lean:1.0},
   {t:W+2.5,wl:0,lean:.3,down:.6,bh:[-.5,.8,.2],bd:[-.55,.25,.8],turn:-.1},{t:W+2.6,hard:true,bh:[-.6,.66,.1],bd:[-.8,-.45,.4]},{t:W+2.8,lean:.3,down:.5},{t:S,held:0,wb:0,lean:0,down:0,turn:0,bow:0}],
   [...steps,[W+.06,()=>sfx.play('bandage',{at:e,volume:.4})],
    [W+.42,()=>{sfx.play('stab_in',{at:e,volume:.55});quiet(.1);fight.shake=Math.max(fight.shake||0,.05);const C=fight.chest(e);fx.burst(C.clone().addScaledVector(r,.25*z),{count:34,color:e.rank.wet?'#4d7a66':e.rank.jerks?'#b98a55':'#e0382c',speed:2.4,up:.25,dir:r,fall:4.5,size:.09})}],
    [W+1.16,()=>{sfx.play('stab_out',{at:e,volume:.4});const C=fight.chest(e);fx.burst(C.addScaledVector(r,-.2*z),{count:40,color:e.rank.wet?'#4d7a66':e.rank.jerks?'#b98a55':'#c4241a',speed:1.7,up:.15,dir:r.clone().negate(),fall:5.5,size:.09})
     drive(e).corpse=true;e.final=e.hushed_=true;fight.doomed=e;e.keep=(e.keep||4)+2;e.die(r.clone(),false);fight.after();fight.doomed=null;e.slide=null;e.play(slump);e.goal=yaw;a.left=nape;P.reach(-.74,r,P.t+.12,P.t+.95)
     // Back against your arm, and down, all the way to the ground.
     act(e,[{t:.26,held:.7,down:.35,lean:-.06,bow:.15,wl:.3,wr:.3,sh:.2},{t:.55,held:0,wl:0,wr:0,legs:0,down:.3}],[[.3,()=>dust(e,[0,0,0],8)],[.92,()=>{dust(e,[0,0,-.5],12);sfx.play('body_fall',{at:e,volume:.26})}]])}],
    [W+2.55,()=>sfx.play('swing_light',{at:P,volume:.25})],[W+2.7,free]],()=>{a.off();P.stop(.2)})
  act(e,[...caught,
   {t:W+.43,hard:true,lean:-.32,bow:-.58,hl:[.34,1.16,.42],hr:[-.36,1.1,.44],tl:.55,tr:.55,sh:2.2},
   {t:W+.74,lean:-.22,bow:-.45,hl:[.07,1.1*z,.27],hr:[-.07,1.02*z,.29],tl:.2,tr:.2,sh:1.6,down:.06},
   {t:W+1.12,lean:-.12,bow:-.2,down:.3,wl:.6,wr:.6,sh:.5,fr:[-.15,.09,-.22]}],[[W+.55,()=>drop(e)]])
 }
 // ================= he lives with it =================
 // A fist in his hair, the blade through the knot, and his face in the dirt.
 const shame=(e,{onCut,done}={})=>{
  const S=2.9;hold(e,S);stand(e,.74*(.5+.5*e.size));near(e,{pitch:6,far:4.6});const a=drive(P),top=()=>e.bone.head.getWorldPosition(new V()).add(new V(0,.2*e.size,0));a.left=()=>top().add(new V(-Math.sin(P.yaw)*.05,0,-Math.cos(P.yaw)*.05))
  act(P,[
   {t:.2,fl:[.17,.2,.2],lean:.1,wb:1,bh:[-.45,.95,.2],bd:[-.5,-.3,.8],bb:[-.2,.9,.4],bow:.3},{t:.4,hard:true,fl:[.2,.09,.34],fr:[-.2,.09,-.34],down:.16,lean:.2,bow:.45},
   {t:.75,wl:1,el:[.9,.1,0],lean:.36,down:.22,bh:[-.62,1.28,.3],bd:[-.5,.1,.86],bb:[0,1,0]},{t:1.1,bh:[-.66,1.32,.2],turn:-.3,lean:.32},
   {t:1.22,hard:true,bh:[.12,1.3,.42],bd:[.85,.04,.5],bb:[0,1,0],turn:.32,lean:.4},{t:1.4,bh:[.16,1.26,.36],wl:1},
   // Down with him.
   {t:1.75,hard:true,lean:.86,down:.6,bow:.3,turn:.1,bh:[-.4,.95,.1],bd:[-.5,-.2,.8]},{t:2.15,lean:.84,down:.6},{t:2.5,wl:0,lean:.1,down:.08,turn:0,fl:[.16,.09,.1]},{t:S,wb:0,held:0,lean:0,down:0,bow:0}
  ],[[.4,()=>sfx.play('step_dirt',{at:P,volume:.6})],[1.14,()=>sfx.play('swing_light',{at:P})],[1.2,()=>{const at=top();fx.slash(at,0,{length:1.8,width:.05,color:'#ffffff',life:.24});fx.burst(at,{count:26,color:'#23201d',speed:1.6,up:.7,fall:3,size:.08,life:1.2});fight.freeze=.05;onCut?.()}],
   [1.75,()=>{dust(e,[0,0,.6],24);sfx.play('body_fall',{at:e,volume:.6})}],[2.4,free]],()=>{cast.get(P)?.off();P.stop(.25)})
  act(e,[{t:.6,bow:-.3,lean:.1,sh:.8},{t:.85,hard:true,bow:.25,lean:.24,hl:[.24,.62,.2],hr:[-.24,.6,.2],wl:1,wr:1,sh:1.2},{t:1.3,bow:.3},{t:1.75,hard:true,lean:1.3,down:1.18,bow:.95,hl:[.34,.07,.62],hr:[-.34,.07,.6],el:[.9,.1,-.3],er:[-.9,.1,-.3],sh:.6},{t:2.9,lean:1.24,bow:.9,br:.9,sh:1.2}],[],()=>flee(e,done))
 }
 const last=land.systems;last.push(dt=>{for(let i=loose.length;i--;)if(!fall(loose[i],dt))loose.splice(i,1)
  for(const [f,a] of cast)if(f!==P&&(f.person?!land.people.includes(f):!fight.enemies.includes(f)||f.gone>=1))a.off()
  // Something else took hold of one of them (a scene, a death): let go of the camera.
  if(P.dead&&cast.has(P)){cast.get(P).off();free()}})
 land.knees={fall:fallen,sink,talk,kill,shame,shadow,rearm,flee:(e,done)=>{e.kneels=false;flee(e,done)},drive,cast,still,get busy(){return cast.has(P)},
  // For the other ways to end a man (finishers.js).
  kit:{act,hold,free,dust,drop,neck,ground,tips,flatOut,poised,slump,creep,DOWN,REST,scene,pierce,sneak,sample,fill,apply}}
}
