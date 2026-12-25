// Every boss has one great attack that belongs to him alone (Jonathan, 2026-12-23: "i couldnt see any special attacks", "some things you must dash away from").
// It comes a few seconds into the fight, again at the start of every new part, and now and then after that. The night goes darker, he makes room,
// his sword takes light, and then it comes in beats. No light or blue light: block (F). Red light: dash. Each part of the fight adds a beat.
// When it is over he stands open: that is the pay for living through it. Nothing is drawn on the ground.
//  Genzō   the toll       money out of the ground, thrown a row at a time; the rest goes into the blade (red)
//  Isamu   the burning    both blades on fire, a storm of cuts, then a wall of flame (red)
//  Ren     the likeness   he steps out of himself, and all of him crosses you, one after another (the last one red)
//  Daigo   the ground     he comes down like a house and the ground runs away from him in a ring (red, every time)
//  Sōen    the dark       no light, no sound, one glint, one line (the last one red)
//  Ayame   the lanterns   a ring of lights; she cuts them out one by one and each cut comes at you (the last one red)
//  First    the dead       their swords stand up behind him in a fan and come one by one; the rest go into his own (red)
//  Masanori the sign      he writes it into the air: man, great, heaven, one stroke more in each part. Then every stroke comes as a cut (the last one red), and he comes behind it
import * as THREE from 'three'
import {Enemy,blows,parried} from './enemy.js'
import {Fighter} from './fighter.js'
import {special,RED} from './heaven.js'
import {moves} from './player.js'
import {S,CUT,teach} from './schools.js'
import {POSE,pose} from './stances.js'
import * as sfx from './sfx.js'
import {chain} from './chain.js'
import {crescent,firewall,Coins,Quake,lantern,Sign,Streaks,Blades} from './bigfx.js'
const V=THREE.Vector3,PI=Math.PI,TAU=PI*2,rnd=(a,b)=>a+(b-a)*Math.random(),ease=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)}
// A block counts this long before it lands, a dash this long, and a slip through a red one opens this early.
// (BLOCK, DASH and SLIP in signature() below: .52, .5 and .62 for the kindest of them.)
// The whole attack runs this much slower than it was made (Jonathan, 2026-12-24: more time to see it coming).
const PACE=.9
// ---- pictures (schools.js S: hand and blade from the head, x his left, y up, d forward) ----
const big={wide:.42,len:.6},W=(a,b,o)=>S(a,b,{wide:.42,len:.54,...o})
export const PIC={
 // Genzō: his empty hand comes up, and the money comes with it.
 ask0:S([-.3,-.2,.2],[-.05,.5,-.88],{drop:.24,turn:-.1,lean:.22,len:.36,left:[.3,-.86,.4]}),
 ask1:S([-.3,-.15,.16],[-.05,.5,-.88],{drop:.03,turn:-.25,lean:-.08,len:.36,left:[.46,-.08,.5]}),
 pay:S([-.22,.4,.0],[-.05,.8,-.6],{drop:.16,turn:-.4,lean:-.12,lead:'L',len:.5,left:[.3,-.3,.42]}),
 // Isamu: both blades across his chest, then thrown wide.
 cross:W([.05,-.3,.42],[.7,.6,.35],{drop:.32,lean:.42,left:[-.05,-.2,.46]}),
 wings:W([-.62,.16,.05],[-.55,.83,.05],{drop:.16,lean:-.14,left:[.62,.16,.05]}),
 over:W([-.2,.44,-.04],[-.05,.7,-.7],{drop:.1,lean:-.2,left:[.2,.44,-.04]}),
 // Ren: the blade before his face like a mirror, then he pulls himself apart.
 mirror:S([-.05,-.3,.42],[0,1,.05],{drop:.05,len:.22,wide:.14}),
 apart:S([-.52,-.16,.18],[-.8,.5,.3],{drop:.22,turn:-.15,lean:-.04,len:.42,wide:.3,left:[.52,-.16,.18]}),
 // Daigo: the iron comes up slowly. It has never come up fast.
 drag:S([-.44,-.88,-.28],[-.2,-.42,-.95],{drop:.36,turn:-1,lean:.5,lead:'L',...big}),
 heave:S([-.48,-.24,-.06],[-.55,.55,-.6],{drop:.26,turn:-.6,lean:.12,lead:'L',...big}),
 aloft:S([-.1,.45,-.06],[0,.3,-1],{drop:.05,turn:-.1,lean:-.26,wide:.42,len:.44}),
 sink:S([-.4,-.68,-.1],[-.3,-.2,-.9],{drop:.33,lean:.55,wide:.42,len:.5,turn:-.3}),
 // Ayame: on the air between two lights.
 sail:S([-.6,-.06,-.18],[-.88,.3,-.36],{drop:.03,lean:.16,wide:.09,len:.54,left:[.6,.02,.1]}),
 // The First Shogun: the point in the ground, both hands on the end of it. He does not have to move.
 stand:S([-.05,-.52,.4],[.0,-1,.1],{drop:.03,turn:-.04,lean:.04,len:.2,wide:.2}),
 pull:S([-.4,-.3,-.06],[-.4,.35,-.85],{drop:.2,turn:-.7,lean:.04,lead:'L',len:.56,wide:.26}),
 // Masanori: one hand behind his back, the point up in front of him like a brush. Then the same point at you.
 brush:S([-.2,-.26,.4],[.1,.78,.6],{drop:.03,turn:-.14,lean:-.05,len:.24,wide:.12,left:[.14,-.58,-.24]}),
 point:S([-.3,-.24,.46],[.06,.02,1],{drop:.05,turn:-.3,lean:-.02,len:.36,wide:.12,left:[.14,-.58,-.24]})}
// ---- one great attack: the bookkeeping they all share ----
// o: for the men a Sin sends after you (senders.js). They know a small part of what their master can do: small (one beat of it, the slowest one),
// soft (how much of the darkness is his: 0 none, 1 all), make (a kit of his own instead), first and gap (seconds), quiet (no close-up of his eyes).
// pace: how fast it runs. tight: 0 to 1, how much of the time to answer is gone (the later a Sin comes, the less he leaves you). chain: every other one is a string instead (chain.js).
export function signature(e,name,fight,o={}){
 const o_=o,make=o.make||GREAT[name],soft=o.soft??1,sky=v=>1-(1-v)*soft;if(!make||e.signature)return e
 const P=fight.player,fx=fight.effects,H=(x,z)=>Fighter.world?.height(x,z)??e.pos.y,box=new THREE.Group(),air=[];fight.scene.add(box)
 const TIME=o.pace??PACE,hard=o.tight||0,BLOCK=.52-.18*hard,DASH=.5-.09*hard,SLIP=DASH+.12
 let w=null,clock=0,next=rnd(...(o.first||[4.5,6])),part=1,dim=null,was=9,now=0,wind=null,night=0
 const far=()=>Math.hypot(P.pos.x-e.pos.x,P.pos.z-e.pos.z),to=()=>{const d=new V(P.pos.x-e.pos.x,0,P.pos.z-e.pos.z);return d.lengthSq()<1e-4?d.set(0,0,1):d.normalize()},angle=()=>Math.atan2(e.pos.x-P.pos.x,e.pos.z-P.pos.z),chest=(q=P,y=1.2)=>q.pos.clone().setY(q.pos.y+y*(q.size||1))
 // Open ground inside his ring, without a hole in it (halves.js, Daigo's stage).
 const good=(x,z)=>{const A=e.arena,W=Fighter.world;return (!A||Math.hypot(x-A.x,z-A.z)<A.r-.2)&&(!W||W.open(x,z)&&Math.abs(H(x,z)-P.pos.y)<1.3)&&!e.pits_?.some(q=>q.state>0&&Math.abs(x-q.x)<1.7&&Math.abs(z-q.z)<1.7)}
 // A spot this far from you in this direction, or the closest thing to it.
 const spot=(a,r,min=3.2)=>{for(let q=r;q>=min;q-=.35){const x=P.pos.x+Math.sin(a)*q,z=P.pos.z+Math.cos(a)*q;if(good(x,z))return new V(x,H(x,z),z)}return null}
 const near=(a,r,min)=>{for(const o of [0,.3,-.3,.6,-.6,1,-1,1.5,-1.5,2.1,-2.1,2.8]){const p=spot(a+o,r,min);if(p)return p}return e.pos.clone()}
 // n places round you with air between them, starting beside him. What stands between you and the eye stands closer, or it is outside the picture.
 const round=(n,r,min)=>{const eye=fight.cam?.yaw??9,l=[],a0=angle(),turn=Math.random()<.5?1:-1;for(let i=0;i<24;i++){const a=i/24*TAU,p=spot(a,Math.cos(a-eye)>.45?Math.min(r,3.6):r,min);if(p)l.push({a,p})}
  const out=[],taken=[e.pos],gap=q=>Math.min(...taken.map(t=>t.distanceTo(q.p)));while(out.length<n&&l.length){l.sort((x,y)=>gap(y)-gap(x));const g=l.shift();out.push(g);taken.push(g.p)}
  while(out.length<n){const a=a0+turn*TAU/(n+1)*(out.length+1);out.push({a,p:near(a,r,min)})}
  return out.sort((x,y)=>(((x.a-a0)*turn+TAU*2)%TAU)-(((y.a-a0)*turn+TAU*2)%TAU))}
 // ---- what he does with his body ----
 const act=(keys,o={})=>{const L=keys[keys.length-1][0];e.pattern=null;e.rate=TIME;e.hurry=0;e.play({segments:[[L,'Sword_Idle',0,L]],length:L,keys,fade:.1,stay:true,grip:e.school?.one||keys.some(q=>q[1].left)?0:1,pair:!!e.school?.pair,sweep:null,...o});return L}
 // One cut that is only a picture: [drawn back, landing, spent] over t seconds.
 const swing=(pics,t,o={})=>{const [a,b,c]=pics,q=Math.min(.16,t*.4),sp=a.spin||0;return act([[0,a],[t-q,{...a,spin:0}],[t,{...b,spin:-sp},Math.abs(sp)>1?'io':'in'],[t+.11,{...c,spin:-sp},'out'],[t+.5,{...c,spin:-sp}]].map((k,i)=>i?k:[0,{...a,spin:0}]),{sweep:[t-q,t+.12],...o})}
 function*wait(t,each){while(t>0){const dt=yield;t-=dt;each?.(dt)}}
 // Real cuts (they are blocked, parried and dashed like all his others). Goes on as soon as the last one has landed.
 function*blowsOf(list,{each,tail=.3}={}){
  w.walk=null;e.rate=1;e.hurry=0;e.begin(list);yield
  for(;;){const b=e.blow,last=!e.pattern||e.beat>=e.pattern.length-1;if(last&&(!e.move||(b?e.t>b.contact+tail:e.t>.2)))break;const dt=yield;each?.(dt)}
  e.pattern=null}
 // From where he is to there, on foot or through the air.
 function*travel(p,T,{up=0,keys,o,curve=ease,each}={}){
  const from=e.pos.clone();if(keys)act(keys,{...(up?{air_:T,up_:up}:{}),...o});let t=0
  while(t<T){const dt=yield;t+=dt;const q=curve(Math.min(1,t/T));e.pos.x=from.x+(p.x-from.x)*q;e.pos.z=from.z+(p.z-from.z)*q;e.sure=null;each?.(dt,t/T)}}
 function*room(d){if(far()>d-.7)return;const p=near(angle(),d,far()+.4);if(p.distanceTo(e.pos)<.5)return;const g=POSE[e.school?.side];yield*travel(p,.4,{up:.45,keys:g&&[[0,g],[.12,{...g,drop:(g.drop||0)+.14}],[.4,g]]})}
 // And not so far away that you would have to look for him.
 function*come(d){if(far()>d)yield*stalk(1.7,4.8,d-.4)}
 // Walk at him or round him while he holds a guard. For t seconds, or until near enough.
 function*stalk(t,speed,till=0,stand){e.stand_=stand||e.school?.side||'side';if(e.move)e.stop(.12);w.walk=()=>({dir:to(),speed:far()>Math.max(till,2)?speed:0});while(t>0&&far()>till)t-=yield;w.walk=null}
 // Letters stream out of the night into his steel.
 const gather=(dt,color,n=1,r=2.6)=>{if(Math.random()>dt*60*n)return;const s=e.steelAt(),a=rnd(0,TAU),b=rnd(-.5,1.1),p=s.at.clone().add(new V(Math.sin(a)*r,b*r*.7,Math.cos(a)*r));fx.burst(p,{count:1,color,speed:.1,dir:s.at.clone().sub(p).multiplyScalar(26),up:0,fall:0,life:.42,size:.13});if(Math.random()<.5)fx.burst(s.at.clone().addScaledVector(s.dir,rnd(-.4,.45)*e.size),{count:1,color,speed:.5,up:.4,fall:-.2,life:.4,size:.12})}
 // ---- what is in the air ----
 const eta=s=>{const v=Math.hypot(s.v.x,s.v.z)||1e-3,dx=s.v.x/v,dz=s.v.z/v,x=P.pos.x-s.p.x,z=P.pos.z-s.p.z,along=x*dx+z*dz;return Math.abs(x*dz-z*dx)>s.wide||along<-.7?9:(along-s.front)/v}
 const shoot=s=>{Object.assign(s,{t:0,eta:9,life:1.6,wide:.95,front:.55,...s});s.eta=s.when?s.when():eta(s);if(s.red&&w?.early&&w.early===w.soon)s.past=true;air.push(s);return s}
 // Thrown at you from p: it bends a little after you, so walking is no answer.
 const throwAt=(p,speed,o)=>shoot({p:p.clone(),v:chest().sub(p).setY(0).normalize().multiplyScalar(speed),home:1.5,...o})
 const wound=s=>{if(fight.immune)return;fight.hurt(e,Math.min(e.damage(s.big?{big:true}:{})*(s.k??1),P.maxHp*.5))}
 // Met with the blade. In the last moment it costs him more.
 const answer=s=>{
  const d=s.v?new V(-s.v.x,0,-s.v.z).normalize():to().negate(),at=chest().addScaledVector(d,.65),tight=P.guarded<.22
  P.goal=Math.atan2(d.x,d.z);sfx.parry(at,tight);fx.burst(at,{count:tight?44:26,color:'#9fe6ff',speed:7,size:.1,dir:d});fx.slash(at,rnd(.1,.6),{length:tight?2.8:1.8,color:'#bdefff',life:.18});if(tight)fx.slash(at,rnd(1.6,2),{length:1.6,color:'#bdefff',life:.18})
  P.gain();P.afterBlock=1.6;P.reach(.18,d.negate(),P.t,P.t+.1);e.strain?.(tight?.25:.1);fight.freeze=Math.max(fight.freeze,tight?.07:.045);fight.shake=Math.max(fight.shake,.09);if(tight)fight.slow=Math.max(fight.slow,.2);w&&(w.met=(w.met||0)+1);s.met?.()}
 // Out of the way of a red one: time slows, and it costs him.
 const slip=s=>{
  s.past=true;P.gain();e.strain?.(.2);const l=Math.max(0,s.eta),k=.35,q=fight.slow=Math.max(fight.slow,.32);P.safe=Math.max(P.safe,(l<=q*k?l/k:q+l-q*k)+.14);fx.burst(chest(),{count:26,color:RED,speed:3,life:.5,size:.12})}
 const fly=dt=>{
  const dash=P.dashedAt<was-1e-6&&P.dashedAt<.1;was=P.dashedAt
  // His own red blow: a dash in time carries you past it, however slow the world runs meanwhile.
  if(w&&dash&&e.attacking&&e.blow?.red&&e.left>0&&e.left<SLIP&&w.slipped!==e.blow){w.slipped=e.blow;slip({eta:e.left})}
  // You were already on your way when it left his hand: that counts.
  if(w&&dash&&w.soon?.red&&w.early!==w.soon&&w.soon.at-w.t>0&&(w.soon.at-w.t)/TIME<SLIP&&!e.attacking){w.early=w.soon;slip({eta:(w.soon.at-w.t)/TIME})}
  for(const s of air){s.t+=dt
   if(!s.when){if(s.home&&!s.done&&s.eta<9){const q=chest().sub(s.p).setY(0).normalize(),v=s.v.length(),m=Math.min(1,s.home*dt*6);s.v.divideScalar(v).lerp(q,m).normalize().multiplyScalar(v)}s.p.addScaledVector(s.v,dt)}
   if(!s.done){s.eta=s.when?s.when():eta(s)
    if(dash&&s.red&&!s.past&&s.eta<SLIP)slip(s)
    if(s.eta<=0&&!P.dead){s.done=true
     // Out of its way once is out of its way.
     if(s.red){if(s.past);else if(P.safe>0||P.dashedAt<DASH)slip(s);else{wound(s);s.hit?.()}}
     else if(fight.guarding(BLOCK))answer(s);else if(P.safe>0)P.gain();else{wound(s);s.hit?.()}}}
   s.draw?.(dt,s)}
  for(let i=air.length-1;i>=0;i--)if(air[i].t>air[i].life||air[i].gone){air[i].off?.();air.splice(i,1)}}
 // The mark over whoever is next. who: a likeness instead of himself.
 e.sigAsk_=()=>{
  if(!w&&!air.length)return undefined
  if(w?.chain)return w.chain.ask()
  e.askAt_=null;let b=null;for(const s of air)if(!s.done&&!s.past&&s.eta<9&&s.eta>-.05&&(!b||s.eta<b.eta))b=s
  if(!b&&w?.soon&&w.soon.at>w.t&&w.early!==w.soon)b={red:w.soon.red,eta:(w.soon.at-w.t)/TIME,who:w.soon.who}
  if(!b)return e.attacking?w?.slipped===e.blow?null:undefined:null
  if(b.eta>1.3)return null
  if(b.who)e.askAt_=b.who
  return b.red?{key:'Space',red:true,due:b.eta<DASH-.02}:{key:'F',due:b.eta<BLOCK-.08}}
 // ---- the tools each of them works with ----
 const k={e,P,fx,fight,box,H,far,to,angle,chest,good,spot,near,round,act,swing,wait,blows:blowsOf,travel,room,come,stalk,gather,shoot,throwAt,air,rnd,
  // v: how much of the sky is left. shut: how far everything goes black that does not shine by itself.
  light:(v,shut=0,fast=4.5)=>{w.light=sky(v);w.shut=shut*soft;w.fast=fast},small:!!o.small,soon:(red,t,who)=>{w.soon={red,at:w.t+t,who}},tint:c=>e.trail.mesh.material.color.set(c),ink:e.rank.look.trail||'#ffffff',parried,pace:TIME,get w(){return w},get time(){return now},get wind(){return wind}}
 const kit=make(k),string=o.chain?chain(k,o.chain):null;let turn_=0
 fight.warm?.(box)
 const quit=()=>{if(!w)return;const o=w;w=null;e.stand_=null;e.twirl_=0;e.askAt_=null;if(e.move&&(e.move.stay||e.move.keys&&!e.move.attack))e.stop(.18);if(o.gone){e.fx.gone.value=0;o.gone=false}k.tint(k.ink);sfx.burn(0);if(o.hush)sfx.still(false);(o.chain||kit).clear?.();for(const s of air)if(!s.done||s.when)s.gone=true;next=clock+rnd(...(o.gap||[8,11]))}
 const start=n=>{if(w)quit();e.pattern=null;e.counter_=0;e.stand_=null;e.hot_=false;w={t:0,ph:e.phase_,light:sky(.4),shut:.2*soft,fast:4.5,k:o.small?1:n||Math.min(3,Math.max(1,e.phase_||1))};w.chain=string&&(n==='chain'||n===undefined&&++turn_%2===0)?string:null;if(w.chain)w.k=Math.min(3,Math.max(1,e.phase_||1));w.run=(w.chain||kit).run(w.k);if(!o.quiet)fight.onGreat?.(e);return true}
 // Not later than the next time he may choose.
 e.sigSoon_=()=>{next=Math.min(next,clock)}
 // For tests: this one, now. n: as if in that part of the fight.
 e.signature=start;Object.defineProperty(e,'sig_',{get:()=>!!w});Object.defineProperty(e,'sigAir_',{get:()=>air});e.sigLog_=()=>w&&{t:w.t,k:w.k,soon:w.soon,met:w.met||0}
 // Something bigger than this has happened: he is dead or broken, you are, or somebody takes him out of the fight.
 const over=()=>P.dead||e.dead!==undefined||!e.aware||e.kneels||e.held_by||e.away_||e.opened||e.phase_!==w.ph||P.hidden>0||P.move===moves.execute&&fight.doomed===e
 const lights=dt=>{const W=Fighter.world;night+=((w?w.shut:0)-night)*Math.min(1,dt*(w?w.fast:3.2));if(!w&&night<.01)night=0;fight.night=night;if(!W)return
  if(w){dim??=W.flood??1;W.flood=w.light;W.flood_=(W.flood_??1)+(w.light-(W.flood_??1))*Math.min(1,dt*w.fast)}
  else if(dim!==null){W.flood=dim;W.flood_+=(dim-W.flood_)*Math.min(1,dt*3.2);if(Math.abs(dim-W.flood_)<.03)dim=null}}
 const update=e.update.bind(e),choose=e.choose?.bind(e)||(()=>e.begin()),struck=e.struck,stun=e.stun,strain=e.strain,deflected=e.deflected,damage=e.damage,remove=e.remove.bind(e),pace=e.pace_,edge=e.edge
 e.pace_=dt=>w?w.walk?.(dt)||{dir:e.dir,speed:0}:pace?.(dt)
 // (Not while you are still held or cannot be hurt, after the picture between two parts: it begins when your hands are your own again.)
 e.choose=(p,f)=>{if(w)return;if(clock>=next&&far()<10&&!e.trick_?.()&&!(P.hidden>0)&&!P.dead&&!(Math.abs(e.twirl_||0)>.3&&Math.abs(e.twirl_)<TAU-.3)){if(P.locked||P.safe>.5){e.wait=Math.max(e.wait||0,.12);return}return start()}choose(p,f)}
 e.update=(dt,p,time,wi,...a)=>{now=time;wind=wi
  if(w){
   if(over())quit()
   else{e.counter_=0;e.wait=Math.max(e.wait,1);w.t+=dt*TIME;if(!w.still&&!e.attacking){const d=to();e.goal=Math.atan2(d.x,d.z)}
    for(const o of fight.hostile)if(o!==e&&!o.attacking)o.wait=Math.max(o.wait,.7)
    if(w.run.next(dt*TIME).done){const c=w.chain;quit();e.stun(c?c.rest:2.2-.7*hard)}}}
  else if(e.aware&&e.dead===undefined&&!P.dead){clock+=dt;if((e.phase_||1)!==part){part=e.phase_||1;if(!o.small)next=Math.min(next,clock)}}
  update(dt,p,time,wi,...a);fly(dt);kit.draw?.(dt);lights(dt)}
 // Your sword counts all the time, at half its worth or less (o.worth), and it does not stop him.
 e.struck=function(d,from,o={}){if(!w||o.lethal)return struck.call(this,d,from,o);if(w.gone)return 'passed';return struck.call(this,d*(o_.worth??.5),from,{...o,pierce:true})}
 // Only a broken guard ends it early.
 e.stun=(t,long)=>{if(w){if(!long)return;quit()}return stun.call(e,t,long)}
 e.strain=n=>strain?.call(e,w?n*.4:n)
 // A cut of his that you met: the next one comes all the same.
 e.deflected=function(from){
  if(!w)return deflected.call(this,from)
  w.met=(w.met||0)+1;if(w.chain)return w.chain.met(from);if(this.pattern&&this.beat<this.pattern.length-1)return Enemy.prototype.deflected.call(this,from)
  this.pattern=null;this.rate=1;this.play(parried);this.reach(.3,this.pos.clone().sub(from).setY(0).normalize(),0,.12);return false}
 // Whoever is caught by one of these is likely to be caught by the next one too. So each hurts less than the one before: it takes a lot, never everything.
 e.damage=b=>damage.call(e,b)*(b?.weak||1)*(w?Math.max(.3,1-.22*(w.hit_=(w.hit_??-1)+1)):1)
 e.edge=function(){edge.call(this);kit.edge?.(this)}
 const landed=e.landed;e.landed=function(){landed?.call(this);w?.chain?.hurt()}
 e.remove=()=>{quit();fight.night=night=0;if(dim!==null&&Fighter.world){Fighter.world.flood=dim;dim=null}for(const s of air)s.off?.();air.length=0;kit.gone?.();fight.scene.remove(box);box.traverse(o=>{o.geometry?.dispose();for(const m of [o.material].flat())m?.dispose?.();if(o.isInstancedMesh)o.dispose()});remove()}
 return e
}
export const front=(e,r,y=1.2)=>new V(e.pos.x+Math.sin(e.yaw)*r,e.pos.y+y,e.pos.z+Math.cos(e.yaw)*r)
// ================= the seven =================
const GREAT={
 // The toll. What people paid him lies under this field, and it comes when he asks.
 Greed(k){
  const {e,fx,box,P}=k,coins=new Coins(28),palm={left:[.42,-.4,.42]};box.add(coins.m)
  return {
   *run(n){
    const N=k.small?1:[2,3,4][n-1],gap=[.62,.52,.44][n-1]
    yield*k.come(6.6);yield*k.room(5.4);k.light(.32,.4)
    k.act([[0,PIC.ask0],[.3,PIC.ask0],[1,PIC.ask1,'io'],[1.5,PIC.ask1]],{grip:0});yield*k.wait(.28)
    coins.rise(e,k.small?14:28,k.H);for(const c of coins.l)c.k=c.i<N*4?c.i>>2:9
    sfx.play('coins',{at:e,volume:1.3,rate:.72});sfx.play('coins',{at:e,volume:.9,rate:.86,delay:.45});yield*k.wait(1.05,dt=>k.gather(dt,'#ffd45a',.5))
    for(let i=0;i<N;i++){
     const row=()=>coins.line(i,front(e,1.3,1.55),new V(Math.cos(e.yaw),0,-Math.sin(e.yaw)))
     k.soon(false,.4+(k.far()-1.8)/15);k.swing([CUT.flat(palm),CUT.flatL({left:[.4,-.4,-.1]}),CUT.kesa(palm),CUT.back({left:[.4,-.4,-.1]})][i%4],.4)
     yield*k.wait(.4,row)
     sfx.play('swing_heavy',{at:e});sfx.play('coins',{at:e,volume:1.1,rate:1.15});k.fight.shake=Math.max(k.fight.shake,.05)
     const from=front(e,1.3,1.5),s=k.throwAt(from,15,{k:.8,draw(dt,s){for(const c of coins.l)if(c.k===i&&c.is==='shot'){c.v.copy(s.v);c.p.y+=(P.pos.y+1.25-c.p.y)*Math.min(1,dt*6)}},met(){coins.gone(i,fx);fx.burst(k.chest(),{count:34,color:'#ffd45a',speed:7,up:3,life:.7,size:.13})},hit(){coins.gone(i,fx)}});coins.fire(i,from.clone().add(s.v),15);for(const c of coins.l)if(c.k===i)c.v.copy(s.v)
     yield*k.wait(gap)
    }
    // Whatever is left goes into the steel. Red: nobody blocks that.
    k.light(.22,.55);k.act([[0,PIC.pay],[.75,PIC.pay]],{grip:0});k.tint(RED);coins.into(()=>e.steelAt().at);sfx.play('coins',{at:e,volume:1,rate:.6});k.soon(true,1.45)
    yield*k.wait(.62,dt=>{k.gather(dt,'#ffd45a',.9);k.gather(dt,RED,.7,1.4)})
    yield*k.blows(special.charge(.9,{run:9,stick:0,big:true}),{each:dt=>{const s=e.steelAt();fx.burst(s.at.addScaledVector(s.dir,k.rnd(-.4,.5)),{count:1,color:Math.random()<.4?'#ffd45a':RED,speed:.6,up:.4,fall:0,life:.45,size:.14})}})
    yield*k.wait(.12)},
   draw(dt){coins.update(dt,e,fx)},
   clear(){coins.gone(undefined,fx)}}
 },
 // The burning. He buried thirty-one people and then he set fire to everything he had left: two swords.
 Wrath(k){
  const {e,fx,box,P}=k,walls=[firewall(),firewall()];for(const q of walls)box.add(q.m);let burn=0,hot=1
  const tips=()=>{const s=e.steelAt(),z=e.size,l=[s.at.clone().addScaledVector(s.dir,.42*z),s.at.clone().addScaledVector(s.dir,-.05*z)],b=e.second?.children.find(o=>o.type==='Group')||e.second?.children[0];if(b){b.updateWorldMatrix(true,false);l.push(new V(0,0,.95).applyMatrix4(b.matrixWorld),new V(0,0,.5).applyMatrix4(b.matrixWorld))}return l}
  const wall=i=>{const q=walls[i%2],d=k.to(),p=e.pos.clone().addScaledVector(d,1.3);q.m.visible=true;q.u.rise.value=0;sfx.play('boss_wave',{at:e,rate:.72,volume:1.1});sfx.play('slam',{at:e,volume:.7});k.fight.shake=.24;fx.burst(p.clone().setY(p.y+.3),{count:70,color:'#ff7a2a',speed:6,up:5,fall:4,life:.8,size:.15})
   k.shoot({p,v:d.multiplyScalar(10.5),red:true,big:true,k:.85,wide:3.1,front:.5,life:1.75,draw(dt,s){const m=q.m;m.position.set(s.p.x,k.H(s.p.x,s.p.z)-.05,s.p.z);m.rotation.y=Math.atan2(s.v.x,s.v.z);q.u.now.value+=dt;q.u.rise.value+=((s.t>s.life-.3?0:1)-q.u.rise.value)*Math.min(1,dt*9);for(let j=0;j<3;j++){const a=k.rnd(-2.9,2.9),x=s.p.x+Math.cos(m.rotation.y)*a,z=s.p.z-Math.sin(m.rotation.y)*a;fx.burst(new V(x,s.p.y+k.rnd(.1,2.8),z),{count:1,color:j?'#ff5a1c':'#ffd08a',speed:.8,up:2.6,fall:-1.4,life:.7,size:.16})}},off(){q.m.visible=false}})}
  return {
   *run(n){
    const M=[5,7,9][n-1],W=[1,1,2][n-1]
    k.light(.4,.35);k.act([[0,PIC.cross],[.4,{...PIC.cross,drop:.36}],[.62,PIC.wings,'out'],[1.2,{...PIC.wings,lean:-.18}]],{grip:0});yield*k.wait(.42)
    burn=1;hot=1.5;sfx.play('boss_charge',{at:e,rate:.8,volume:.8});for(const p of tips())fx.burst(p,{count:26,color:'#ff7a2a',speed:3.5,up:3,fall:-1,life:.7,size:.15});yield*k.wait(.62);hot=1
    // At you, and then all of it at once: three and three and three.
    yield*k.stalk(1.3,5.2,3,'wrathside')
    const list=Array.from({length:M},(_,i)=>({...(i%2?blows.cutB:blows.cutA)(i%3?.33:i?.42:.46,{next:i%3===2?.36:.12}),weak:.6}));Object.assign(list[M-1],{next:undefined});yield*k.blows(list,{tail:.22})
    // Away from you, up, and everything that burns comes down.
    const p=k.near(k.angle(),6,4.2);sfx.play('boss_leap',{at:e,volume:.7});yield*k.travel(p,.52,{up:1.35,keys:[[0,PIC.cross],[.12,PIC.sink],[.34,PIC.over,'out'],[.52,{...PIC.over,drop:.3}]],o:{grip:0}})
    for(let i=0;i<W;i++){
     const t=i?.44:.62;k.soon(true,t+(k.far()-1.8)/10.5);k.light(.28,.5);hot=2.2;k.act([[0,PIC.over],[t-.14,{...PIC.over,lean:-.26}],[t,CUT.cleave(big)[1],'in'],[t+.12,CUT.cleave(big)[2],'out'],[t+.6,CUT.cleave(big)[2]]],{sweep:[t-.14,t+.12],grip:0})
     yield*k.wait(Math.max(.05,t-.5));k.fight.glint(e,'red');yield*k.wait(Math.min(.5,t));wall(i);hot=.8;yield*k.wait(i<W-1?.24:.5)}
    k.light(.6,.1);burn=0;const a=e.pos.clone();fx.burst(a.setY(a.y+.6),{count:30,color:'#6b6660',speed:1.2,up:2.4,fall:-1.6,life:1.5,size:.16});yield*k.wait(.2)},
   draw(dt){sfx.burn(burn&&k.w?.8*Math.min(1.2,hot):0);if(burn&&k.w)for(const p of tips())fx.flame(p,dt,{color:'#ff5a1c',core:'#ffd890',size:.62*hot,rate:34*Math.min(1.6,hot)})},
   clear(){burn=0}}
 },
 // The likeness. He never knew which of him was him.
 Envy(k){
  const {e,fx,fight,P}=k,men=[];let on=[]
  // Bodies are made one at a time, long before he needs them.
  const more=()=>{const g=new Enemy(fight.scene,fight.kit,{...e.rank,look:{...e.rank.look,ghost:true,lite:true,cape:undefined}});teach(g,e.schoolName);g.fake=true;g.form=(dt,up,mv)=>pose(g,dt,up,mv,g.stand_||'none');g.at(e.pos.x,e.pos.z,0);g.trail.mesh.material.color.set(k.ink);const l=[g.root,...g.props,...g.cloths.map(c=>c.mesh),g.trail.mesh];fight.warm?.({traverse:f=>l.forEach(o=>o.traverse(f)),traverseVisible:f=>l.forEach(o=>o.traverseVisible(f))});g.hide(true);men.push(g)}
  const face=(g,q)=>Math.atan2(q.x-g.pos.x,q.z-g.pos.z),puff=g=>{fx.burst(k.chest(g),{count:46,color:k.ink,speed:3,fall:-1,life:.9,spread:.8,size:.13});g.hide(true);g.on=false}
  const cross=(g,T)=>{// Low, then through you, then nothing but letters.
   const go=T-.16;k.soon(false,T,g);g.play({segments:[[T+.5,'Sword_Idle',0,T+.5]],length:T+.5,keys:[[0,POSE.envypoint],[go*.5,POSE.envytail],[go,{...POSE.envytail,drop:.31,lean:.46}],[go+.06,CUT.flatL()[0],'in'],[T,CUT.flatL()[1],'in'],[T+.1,CUT.flatL()[2],'out'],[T+.5,CUT.flatL()[2]]],fade:.1,stay:true,grip:1,sweep:[go,T+.14]});g.run_={t:0,go,T}
   fight.later(Math.max(.02,T-.5),()=>{if(g.on&&k.w)fight.glint(g,'blue')})}
  return {
   *run(n){
    const N=k.small?1:[3,4,5][n-1],T=[.86,.76,.68][n-1];while(men.length<N){more();yield}
    yield*k.come(6.2)
    k.light(.24,.45);k.act([[0,PIC.mirror],[.55,PIC.mirror],[.95,PIC.apart,'io'],[1.7,PIC.apart]]);yield*k.room(4.8);if(!e.move?.keys||e.move.air_)k.act([[0,PIC.mirror],[.4,PIC.mirror],[.75,PIC.apart,'io'],[1.7,PIC.apart]]);yield*k.wait(.42,dt=>k.gather(dt,k.ink,.8))
    // Out of him, to both sides, until they stand all round you.
    sfx.play('vanish',{at:e,volume:.8,rate:.8});on=[];const at=k.round(N,4.7,3)
    for(let i=0;i<N;i++){const g=men[i],{a,p:to}=at[i];g.at(e.pos.x,e.pos.z,e.yaw);g.hide(false);g.fx.gone.value=.9;g.stand_='envyside';g.move=null;g.run_=null;g.on=true;g.slip_={from:e.pos.clone(),to,t:-.07*i,a};on.push(g);fx.burst(k.chest(e),{count:20,color:k.ink,speed:3,fall:-.5,life:.6,spread:.6});yield*k.wait(.06)}
    yield*k.wait(.72)
    // Not in order. Look for the light.
    const list=[...on];while(list.length){const g=list.splice(Math.floor(Math.random()*list.length),1)[0];cross(g,T);yield*k.wait(T+.05)}
    // And then the one who bleeds.
    k.light(.2,.6);k.tint(RED);k.act([[0,PIC.mirror],[.5,PIC.mirror]],{grip:1});k.soon(true,1.25);yield*k.wait(.42,dt=>k.gather(dt,RED,1.1));yield*k.blows(special.charge(.86,{run:9,stick:0,big:true}));yield*k.wait(.1)},
   draw(dt){
    if(!men.length&&e.aware&&e.dead===undefined||men.length&&men.length<(k.small?1:5)&&e.aware&&!k.w)more()
    for(const g of men)if(!g.on)g.trail.update(dt)
    for(const g of on){if(!g.on)continue
     g.fx.gone.value+=((g.run_?.18:.3)-g.fx.gone.value)*Math.min(1,dt*6)
     const s=g.slip_,r=g.run_
     if(r){r.t+=dt
      if(r.t<r.go){const q=face(g,P.pos);g.goal=q;r.d=new V(Math.sin(q),0,Math.cos(q));r.from=g.pos.clone();r.L=Math.hypot(P.pos.x-g.pos.x,P.pos.z-g.pos.z)+2.6;r.v=(r.L)/.2}
      else{if(!r.shot){sfx.play('boss_charge',{at:g,volume:.7,rate:1.25});r.shot=k.shoot({p:g.pos.clone(),v:r.d.clone().multiplyScalar(r.v),who:g,k:.8,front:.9,wide:1,life:.6})}
       const u=Math.min(1,(r.t-r.go)/.2);g.pos.copy(r.from).addScaledVector(r.d,r.L*u);g.sure=null;fx.burst(k.chest(g,k.rnd(.3,1.5)),{count:1,color:k.ink,speed:.5,up:.2,fall:0,life:.6,size:.13});if(u>=1&&r.t>r.T+.12){puff(g);continue}}
      g.speed=0;g.look(dt,.05);g.tick(dt)}
     else if(s){s.t+=dt;const u=ease(s.t/.6);if(u<1||!s.there){g.pos.x=s.from.x+(s.to.x-s.from.x)*u;g.pos.z=s.from.z+(s.to.z-s.from.z)*u;g.sure=null;s.there=u>=1;g.speed=0;g.goal=face(g,P.pos);g.look(dt,.08)}
      else{const q=face(g,P.pos);g.stand_='envytail';g.locomote(dt,{dir:new V(Math.cos(q),0,-Math.sin(q)),speed:.55,run:0,sneak:0},q,.12)}}
     g.animate(dt,k.wind,k.time)}},
   clear(){for(const g of on)if(g.on)puff(g);on=[]},
   gone(){for(const g of men)g.remove();men.length=0}}
 },
 // The ground. He weighs what nine villages ate.
 Gluttony(k){
  const {e,fx,fight,box,P}=k,quake=new Quake(3,46);box.add(quake.m)
  return {
   *run(n){
    const J=k.small?1:[2,3,3][n-1],V_=k.small?7.6:[8.2,8.6,9.2][n-1]
    k.light(.5,.25);k.act([[0,PIC.drag],[.35,PIC.drag],[.8,PIC.heave,'in'],[1.1,PIC.aloft,'out'],[1.5,PIC.aloft]]);sfx.play('boss_quake',{at:e,volume:.45,rate:.75})
    yield*k.wait(1.2,dt=>{fight.shake=Math.max(fight.shake,.025);if(Math.random()<dt*40){const a=k.rnd(0,TAU),r=k.rnd(.4,2.4);fx.burst(new V(e.pos.x+Math.sin(a)*r,e.pos.y+.1,e.pos.z+Math.cos(a)*r),{count:1,color:'#cbb48c',speed:.5,up:2.2,fall:1.6,life:.8,size:.14})}})
    for(let j=0;j<J;j++){
     k.act([[0,PIC.aloft],[.22,PIC.sink,'io'],[.3,PIC.sink]]);yield*k.wait(j?.24:.3)
     const p=k.near(k.angle()+k.rnd(-.5,.5),4,3.1),T=.82;sfx.play('boss_leap',{at:e});fx.burst(e.pos.clone().setY(e.pos.y+.2),{count:40,color:'#cbb48c',speed:4.5,up:3,life:.7,size:.14});fight.shake=Math.max(fight.shake,.1)
     k.soon(true,T+(Math.hypot(p.x-P.pos.x,p.z-P.pos.z)-1.2)/V_)
     const C=CUT.cleave(big);yield*k.travel(p,T,{up:2.7+.2*j,curve:u=>Math.min(1,u*1.08),keys:[[0,PIC.sink],[.2,PIC.aloft,'out'],[T-.15,{...PIC.aloft,lean:-.32},'io'],[T,C[1],'in'],[T+.1,C[2],'out'],[T+.7,C[2]]],o:{sweep:[T-.16,T+.1]},each:(dt,u)=>{if(u>.35&&u<.4)fight.glint(e,'red')}})
     // Down.
     sfx.play('boss_land',{at:e});sfx.play('boss_quake',{at:e,volume:.8});fight.shake=.42;fight.freeze=Math.max(fight.freeze,.05);const at=e.pos.clone();fx.burst(at.clone().setY(at.y+.3),{count:90,color:'#cbb48c',speed:7,up:5,fall:9,life:.9,size:.15});const q=quake.go(at,{speed:V_,far:10})
     if(k.far()<1.9&&!(P.safe>0)&&!fight.immune)fight.hurt(e,Math.min(e.damage({big:true})*.8,P.maxHp*.5))
     k.shoot({p:at,red:true,k:.85,big:true,life:10/V_,when:()=>{const d=Math.hypot(P.pos.x-at.x,P.pos.z-at.z)-q.r;return d<-.8?9:(d-.45)/V_}})
     yield*k.wait(j<J-1?.5:.55)}
    // The iron does not come out again.
    k.light(.8,0);const C=CUT.cleave(big)[2];k.act([[0,C],[.22,{...C,lean:.5}],[.4,C],[.6,{...C,lean:.48}]]);yield*k.wait(.3)},
   draw(dt){quake.update(dt,fx,k.H)},
   clear(){}}
 },
 // The dark. He looked away once and has practised it since.
 Sloth(k){
  const {e,fx,fight,box,P}=k,lines=new Streaks(5);box.add(lines.m);let dark=false,out=0
  return {
   *run(n){
    const N=k.small?1:[2,3,4][n-1],rest=[[.55,1.1],[.5,1.15,.35],[.45,1,.3,.75]][n-1]
    yield*k.room(5);k.act([[0,POSE.slothside],[1.4,{...POSE.slothside,lean:.08}]]);sfx.play('sword_sheathe',{at:e,volume:1.2});dark=true;k.light(.02,1,3.4);yield*k.wait(.55);k.w.hush=true;sfx.still(true);k.w.gone=true;yield*k.wait(.6)
    for(let i=0;i<=N;i++){
     const red=i===N;if(i)yield*k.wait(rest[(i-1)%rest.length]);const a=k.angle()+(i?(Math.random()<.5?-1:1)*k.rnd(1,2.4):.8),p=k.near(a,5.6,3.8);e.pos.x=p.x;e.pos.z=p.z;e.sure=null;for(const c of e.cloths)c.first=true;{const d=k.to();e.yaw=e.headYaw=e.goal=Math.atan2(d.x,d.z)}
     // One breath of light on the hilt, and the wind comes back with it.
     k.w.gone=false;k.act([[0,POSE.slothpoint],[.3,POSE.slothpoint]]);e.fade=e.turnBack=0;e.from_=null;e.key_=POSE.slothpoint;const hilt=front(e,.34,.86*e.size),h=()=>hilt.clone();sfx.still(false);sfx.play('sword_draw',{at:e,rate:red?1.3:1.9,volume:1,clean:true});for(const z of [0,PI/2,PI/4,-PI/4])fx.slash(h(),z,{length:z%(PI/2)?1:2.6,width:.05,color:red?RED:'#e9dcff',life:.42});fx.burst(h(),{count:16,color:red?RED:k.ink,speed:1.6,up:.2,fall:0,life:.6,size:.15})
     if(red)k.tint(RED)
     const from=e.pos.clone();let drawn=false
     yield*k.blows(red?special.charge(.72,{run:11,stick:0,big:true}):special.pass(.62,{run:11,stick:0,big:false}),{tail:.1,each(){if(!drawn&&e.pos.distanceTo(from)>2){drawn=true;const d=e.pos.clone().sub(from).setY(0).normalize(),a=from.clone().setY(from.y+1.45),b=a.clone().addScaledVector(d,13);a.addScaledVector(d,-2.5);lines.go(a,b,red?'#ff6a5a':'#ffffff')}}})
     if(red){dark=false;break}
     yield*k.wait(.1);k.w.gone=true;sfx.still(true)}
    k.w.hush=false;sfx.still(false);k.light(.9,0,6);yield*k.wait(.12)},
   draw(dt){lines.update(dt);const w=k.w;if(w){const want=w.gone?1:0;out+=(want-out)*Math.min(1,dt*(want?9:26));e.fx.gone.value=out;if(dark&&!e.attacking){e.sword.visible=false;for(const m of e.hilt)m.visible=true}}else if(out>.01){out=0;e.fx.gone.value=0}},
   clear(){dark=false;out=0;e.fx.gone.value=0;e.sword.visible=true;for(const m of e.hilt)m.visible=false}}
 },
 // The lanterns. She was asked to be quick, and she put out every light first.
 Lust(k){
  const {e,fx,fight,box,P}=k,L=Array.from({length:5},()=>lantern()),arcs=[crescent('#9fd0ff'),crescent('#9fd0ff'),crescent('#9fd0ff')];for(const l of L)box.add(l.m);for(const a of arcs)box.add(a);let na=0,mine=[]
  const lit=l=>{l.want=1;l.on=0;l.m.visible=true;l.skin.color.set('#ffb25e');fx.burst(l.at.clone(),{count:12,color:'#ffcf8a',speed:1,up:.8,fall:-.4,life:.7,size:.12})}
  const cut=l=>{l.want=0;l.on=0;l.m.visible=false;fx.burst(l.at.clone(),{count:46,color:'#ffcf8a',speed:4,up:1.5,fall:5,life:.8,size:.14});fx.slash(l.at.clone(),k.rnd(-.6,.6),{length:3.2,width:.07,color:'#ffffff',life:.26})}
  return {
   *run(n){
    const N=k.small?2:[3,4,5][n-1],T=[.4,.36,.32][n-1];k.light(.3,.55);k.act([[0,POSE.lusthigh],[.5,POSE.lusthigh],[1.4,{...POSE.lusthigh,spin:TAU},'io']],{grip:0})
    // All round you, one after another.
    const at=k.round(N,5.2,3.2),dir=Math.random()<.5?1:-1;mine=[];for(let i=0;i<N;i++){const p=at[i].p,l=L[i];l.at.copy(p).setY(p.y+1.75);l.t=k.rnd(0,6);l.m.position.copy(l.at);lit(l);sfx.play('appear',{at:l.at,volume:.35,rate:1.5});mine.push(l);yield*k.wait(.2)}
    yield*k.wait(.25)
    for(let i=0;i<N;i++){
     const l=mine[i],red=i===N-1,o=l.at.clone().sub(P.pos).setY(0).normalize(),p=l.at.clone().addScaledVector(o,.55);if(!k.good(p.x,p.z))p.copy(l.at).addScaledVector(o,-.2);p.y=k.H(p.x,p.z)
     if(red){// The last one does not go out. It turns.
      l.skin.color.set('#ff3a26');k.light(.2,.7);k.soon(true,T+1.3);fx.burst(l.at.clone(),{count:30,color:RED,speed:2,up:1,fall:-.5,life:.8,size:.14})}
     yield*k.travel(p,T,{up:.3,keys:[[0,PIC.sail],[T,{...PIC.sail,spin:TAU*dir},'io']],o:{grip:0},each:()=>fx.burst(k.chest(e,k.rnd(.2,1.3)),{count:1,color:k.ink,speed:.4,up:.3,fall:0,life:.6,size:.11})})
     if(red)break
     const t=.3;k.soon(false,t+(k.far()-1)/12.5);k.swing(CUT[['kesa','flatL','rise','back'][i%4]]({left:[.6,-.2,-.05]}),t,{grip:0});yield*k.wait(t)
     cut(l);sfx.play('boss_wave',{at:e,volume:.8,rate:1.1});const m=arcs[na++%3],from=l.at.clone().setY(l.at.y-.35);m.visible=true;m.material.opacity=1
     k.throwAt(from,12.5,{k:.8,front:.5,wide:1.5,life:1.05,draw(dt,s){m.position.set(s.p.x,m.position.y,s.p.z);m.position.y=s.t<.02?from.y:m.position.y+(P.pos.y+1.15-m.position.y)*Math.min(1,dt*7);m.rotation.set(0,Math.atan2(s.v.x,s.v.z),0);m.rotateZ([1.05,-.95,.7,-1.2][i%4]);m.material.opacity=Math.min(1,(s.life-s.t)*4);if(Math.random()<dt*50)fx.burst(s.p.clone().setY(m.position.y),{count:1,color:k.ink,speed:1,up:.2,fall:1,life:.4,size:.11})},met(){m.visible=false;this.gone=true;fx.burst(k.chest(),{count:26,color:k.ink,speed:7,life:.5})},hit(){m.visible=false;this.gone=true},off(){m.visible=false}})
     yield*k.wait([.34,.28,.22][n-1])}
    // The red light goes into the blade, and she comes with it.
    const l=mine[N-1];k.tint(RED);k.act([[0,POSE.lusthigh],[.55,POSE.lusthigh]],{grip:0});yield*k.wait(.42,dt=>{k.gather(dt,RED,1.1,1.8);if(Math.random()<dt*30)fx.burst(l.at.clone(),{count:1,color:RED,speed:.2,dir:e.steelAt().at.sub(l.at).multiplyScalar(4),up:0,fall:0,life:.6,size:.15})});cut(l)
    yield*k.blows(special.charge(.86,{run:10,stick:0,big:true}));yield*k.wait(.1)},
   draw(dt){for(const l of L)if(l.m.visible){l.t+=dt;l.on+=(l.want-l.on)*Math.min(1,dt*7);l.m.scale.setScalar(Math.max(.001,l.on)*1.25);l.m.position.y=l.at.y+.07*Math.sin(l.t*1.7);l.m.rotation.z=.07*Math.sin(l.t*1.3);if(Math.random()<dt*5)fx.burst(l.m.position.clone(),{count:1,color:'#ffb25e',speed:.3,up:.7,fall:-.5,life:1.1,size:.09,spread:.3})}},
   clear(){for(const l of L)if(l.m.visible)cut(l);mine=[]}}
 },
 // The sign. A man; a great man; heaven. He writes it into the air between you, and he is so sure of it that he lets you read it first.
 // (Until 2026-12-24 his blade grew as long as a house. Jonathan: "i dont like the longer sword. make it something else.")
 Pride(k){
  const {e,fx,fight,box,P}=k,sign=new Sign(k.small?['人']:['人','大','天'],k.small?1.3:1.8),free={left:[.14,-.58,-.24]},pale='#dce9ff';box.add(sign.m)
  const eye=()=>fight.cam?.yaw??Math.atan2(k.to().x,k.to().z)
  return {
   *run(n){
    const T=[.42,.38,.34][n-1],W=[.42,.38,.34][n-1],G=[.92,.84,.76][n-1]
    yield*k.come(6.6);yield*k.room(5.6);k.light(.2,.6);k.tint(pale)
    k.act([[0,PIC.brush],[.5,{...PIC.brush,lean:-.08}],[.9,PIC.brush]]);sfx.play('sword_draw',{at:e,rate:.8,volume:1.1});yield*k.wait(.46,dt=>k.gather(dt,pale,.9,2.2))
    const y=eye(),at=e.pos.clone().add(new V(Math.sin(y),0,Math.cos(y)).multiplyScalar(1.15));at.y=e.pos.y+(k.small?1.8:2.3)
    const N=sign.begin(k.small?'人':['人','大','天'][n-1],at,eye())
    // Each stroke is a cut: he makes it in the air, and it stays there.
    for(let i=0;i<N;i++){const red=i===N-1;k.tint(red?RED:pale);k.swing(CUT[sign.s[i].way](free),T);yield*k.wait(T-.14)
     sign.draw(i,red?RED:pale,.17);sfx.play('swing_heavy',{at:e,volume:.75,rate:1.12+.05*i});yield*k.wait(i<N-1?.24:.2)}
    // You have read it. The point goes through the middle of it, and it comes the way he wrote it.
    k.light(.13,.72);k.act([[0,PIC.brush],[.3,PIC.point,'io'],[.36+N*(G+.3)+1,PIC.point]]);yield*k.wait(.46)
    for(let i=0;i<N;i++){
     const red=i===N-1,q=sign.l[i],v=red?15:13.5,go=red?.66:W;sign.wake(i);k.soon(red,go+Math.max(.05,(Math.hypot(q.m.position.x-P.pos.x,q.m.position.z-P.pos.z)-.6)/v));if(red)fight.glint(e,'red')
     yield*k.wait(go);sign.fly(i);sfx.play('boss_wave',{at:e,volume:red?.95:.75,rate:red?.9:1.15});fight.shake=Math.max(fight.shake,red?.12:.05)
     k.throwAt(q.m.position,v,{red,big:red,k:red?1:.8,front:.6,wide:red?1.7:1.4,life:red?1.05:.9,draw(dt,s){const m=q.m;if(q.is!=='shot')return;m.position.x=s.p.x;m.position.z=s.p.z;m.position.y+=(P.pos.y+1.2-m.position.y)*Math.min(1,dt*9);m.updateMatrixWorld();if(Math.random()<dt*70)fx.burst(sign.spot(q,Math.random()),{count:1,color:red?RED:pale,speed:.4,up:.1,fall:.8,life:.5,size:.12});if(s.t>s.life-.3)sign.fade(i)},
      met(){sign.gone(i,fx)},hit(){fx.slash(k.chest(),q.g.turn,{length:3.2,width:.14,color:red?RED:'#ff8a7a',life:.3});sign.gone(i,fx)},off(){sign.fade(i)}})
     yield*k.wait(red?.34:G-W)}
    // Behind the last stroke comes the one who wrote it.
    if(!k.small){k.tint(k.ink);yield*k.blows(special.pass([.66,.6,.54][n-1],{run:10,stick:0,big:false}))}
    yield*k.wait(.12)},
   draw(dt){sign.update(dt,k.w?eye():undefined,fx)},
   clear(){sign.gone(undefined,fx)}}
 },
 // The dead. Every man who ever fell for him left him his sword.
 First(k){
  const {e,fx,fight,box,P}=k,dead=new Blades(10);box.add(dead.m)
  return {
   *run(n){
    const N=k.small?2:[4,5,6][n-1],gap=[.86,.74,.62][n-1],T=.4
    yield*k.come(6.2);yield*k.room(5);k.light(.2,.6);k.act([[0,PIC.stand],[.34,{...PIC.stand,drop:.1,lean:.14},'in'],[.6,PIC.stand],[1.4,PIC.stand]]);yield*k.wait(.32);sfx.play('slam',{at:e,volume:.55,rate:.8});fight.shake=Math.max(fight.shake,.12);fx.burst(e.pos.clone().setY(e.pos.y+.1),{count:40,color:'#cfd9de',speed:4,up:.6,fall:1,life:.8,size:.12})
    dead.up(e,k.small?5:N+4,k.H);sfx.play('boss_rain',{at:e,volume:.6,rate:.75});sfx.play('sword_draw',{at:e,volume:.9,rate:.55,delay:.35});yield*k.wait(1.15)
    k.act([[0,PIC.stand],[N*gap+1,PIC.stand]])
    for(let i=0;i<N;i++){const b=dead.pick();if(!b)break;dead.aim(b)
     const tip=()=>b.p.clone().addScaledVector(new V(0,0,1).applyQuaternion(b.q),1.4),fly=()=>Math.max(.05,(Math.hypot(b.p.x-P.pos.x,b.p.z-P.pos.z)-1.9)/18);k.soon(false,T+fly())
     yield*k.wait(.12);fx.burst(tip(),{count:14,color:'#a9dcff',speed:1.4,up:.2,fall:0,life:.4,size:.15});for(const z of [.79,-.79])fx.slash(tip(),z,{length:1.2,width:.05,color:'#a9dcff',life:.26});sfx.play('sword_draw',{at:b.p,rate:1.7,volume:.8});yield*k.wait(T-.12)
     sfx.play('swing_heavy',{at:b.p,rate:1.3});k.throwAt(b.p,18,{k:.7,front:1.55,wide:1,life:1.1,home:3,draw(dt,s){if(b.is==='shot'){b.v.copy(s.v);b.v.y=(P.pos.y+1.15-b.p.y)*7;s.p.x=b.p.x;s.p.z=b.p.z}},met(){dead.gone(b,fx)},hit(){dead.gone(b,fx)}});dead.fire(b,k.air[k.air.length-1].v)
     yield*k.wait(gap-T)}
    // The rest of them go home.
    yield*k.wait(.3);k.light(.16,.75);k.tint(RED);k.act([[0,PIC.stand],[.42,PIC.pull,'io'],[1,PIC.pull]]);dead.into(()=>e.steelAt().at);k.soon(true,1.4);sfx.play('sword_draw',{at:e,rate:.7,volume:1.2});yield*k.wait(.6,dt=>k.gather(dt,RED,1.2,1.8))
    yield*k.blows(special.charge(.8,{run:10,stick:0,big:true}),{each:()=>{const s=e.steelAt();fx.burst(s.at.addScaledVector(s.dir,k.rnd(-.4,.5)),{count:1,color:Math.random()<.4?'#ffffff':RED,speed:.6,up:.4,fall:0,life:.45,size:.14})}})
    yield*k.wait(.1)},
   draw(dt){dead.update(dt,e,fx,P.pos.clone().setY(P.pos.y+1.15))},
   clear(){dead.gone(undefined,fx)}}
 }
}
export const GREATS=Object.keys(GREAT)
