// Bounty hunters. One man, alone, on the road ahead of you. He stops, and you both take a stance.
// His blade lights up once. Press attack within a third of a second and you go through him: that is half his life, and he turns round
// (Jonathan, 2026-12-23). Too early or too late and steel meets steel, and he still has all of it. Either way it is a duel: he is a boss,
// only smaller, and he grows with every boss you have beaten (level).
// What he carried points to one of the islands (isles.js, letters.js).
import * as THREE from 'three'
import {state,save,give,changed} from './state.js'
import {blows,feint} from './enemy.js'
import {special,heaven} from './heaven.js'
import {tempo} from './tempo.js'
import {vanishing} from './vanish.js'
import {steps} from './steps.js'
import {duel as duelist} from './duel.js'
import {teach} from './schools.js'
import {move} from './fighter.js'
import {moves} from './player.js'
import {say as voice,speaking} from './voice.js'
import {danger} from './territories.js'
import {blockTime,dashTime} from './fair.js'
import {ISLE_LETTERS} from './isles.js'
import {arm,flames,greeting,look as dressed,ready,remark,sender,still,stout,word} from './senders.js'
import {gone,hunts,isClan,ring,rings} from './clanduel.js'
import * as sfx from './sfx.js'
const V=THREE.Vector3,{cutA,cutB,over,thrust}=blows,flat=v=>v.clone().setY(0),rnd=(a,b)=>a+(b-a)*Math.random(),pick=a=>a[Math.floor(Math.random()*a.length)]
export const BOUNTY={
 window:.32,         // seconds after the light in which attack kills him
 wait:[1.9,5.2],     // seconds of standing still before it
 first:420,every:[540,840],after:[280,460], // seconds of play before the first one, and between them
 meet:5.8,           // meters: where he stops
 greet:8.8,          // and where he says who he is. The two of you wait until he has said it, but not longer than this many seconds:
 hear:4.6
}
// Every boss you have beaten makes the next man on the road better: 0 at the start, 9 when the Shogun is dead.
export const level=()=>Math.min(9,(state.sins||0)+(state.flags.cursed2?1:0)+(state.flags.shogun==='dead'?1:0))
// You: the sword in its sheath, the hand on it, everything low (stances.js, iai). Him: a guard of his own, a different one each time.
const low=move([[900,'Idle_Loop',0,900]],{loop:true,stay:true,grip:0,fade:.35,poise:'iai',ease:.8})
const guards=['point','side','high','tail'].map(id=>move([[900,'Idle_Loop',0,900]],{loop:true,stay:true,grip:1,fade:.3,poise:id,ease:.7}))
// After the cut: low, the blade out behind you, and nobody moves.
const past=move([[2,'Idle_Loop',0,2]],{grip:1,fade:.1,poise:'tail',ease:.1})
// The same rush without a hit of its own: this scene decides who is cut, and nothing stops the picture twice.
const through={...moves.draw,contact:undefined}
// What each of them can do, from the first you meet to the last. He knows the first few for his level, and one of them is his own.
const ARTS=[()=>special.pass(1.35),()=>special.ring(1.15),()=>special.wave(1.05),()=>special.slam(1.05),()=>special.pass(1),()=>special.flurry(3,.4),()=>special.leap({low:.55,air:.75,up:4}),()=>special.waves(.95,.7),()=>special.flurry(4,.36),()=>special.charges(1,.8)]
const LOOKS=[
 {robe:'#35323c',body:'#17161a',accent:'#c7a45a',hat:'#4d4433',rim:'#ffd68a',steel:'#fff3d8',trail:'#ffd68a'},
 {robe:'#23383a',body:'#12191a',accent:'#7fc4b4',hat:'#26393a',rim:'#8fe6d2',steel:'#e2fff8',trail:'#8fe6d2'},
 {robe:'#43282c',body:'#1a1213',accent:'#d78a7a',hat:'#3c2628',rim:'#ff9d86',steel:'#ffe9e2',trail:'#ff9d86'},
 {robe:'#3a3a40',body:'#151518',accent:'#dfe3ea',hat:'#54565e',rim:'#ffffff',steel:'#ffffff',trail:'#ffffff'}
]
export function bounties(land){
 const {fight,player:P,effects:fx,hud,world,map}=land,E=land.encounters
 let on=null,duel=null
 // from: whose man he is (senders.js). Those who wait at one spot belong to nobody.
 const rank=(n,b,from)=>{const l=level(),k=1-.018*l;return {name:b?'Scarred Samurai':'Samurai',hp:Math.round((34+12*l+(b?3*b.scars:0))*stout(from).hp),stout:stout(from).stout,rest:[.55,1.1],pace:2.9,skilled:true,armored:true,captain:true,elite:true,
  patterns:[[cutA(.5*k,{next:.22}),cutB(.44*k,{next:.22}),cutA(.46*k)],[cutB(.52*k,{next:.3}),thrust(.68*k,{red:false,parry:true,reach:3.6})],[cutA(.48*k,{next:.2}),over(.72*k,{red:true,big:true})],[cutB(.5*k,{next:.75}),cutA(.44*k,{next:.22}),cutB(.46*k,{big:true})],[thrust(.8*k,{next:.25}),cutB(.48*k)]].slice(0,l<2?3:5),
  look:from?dressed(from,{scars:b?.scars||0}):{...LOOKS[(b?b.look:n)%LOOKS.length],scars:b?.scars||0,weapon:'katana',size:1.08,cape:n%2?'#1f1d22':undefined,lite:true}}}
 // ---- he comes ----
 // post: he does not come at all. He stands at a place of his own and lets you come (posts.js).
 const come=(x,z,{post,yaw=0}={})=>{
  if(on&&!duel&&!fight.enemies.includes(on.e))on=null
  if(on)return null
  if(x==null){
   const v=P.vel&&Math.hypot(P.vel.x,P.vel.z)>.5?Math.atan2(P.vel.x,P.vel.z):P.yaw
   for(const d of [24,20,28])for(const o of [0,.3,-.3,.6,-.6,1,-1]){const a=v+o,X=P.pos.x+Math.sin(a)*d,Z=P.pos.z+Math.cos(a)*d;if(x==null&&world.open(X,Z)&&E.ground(X,Z,5,2)&&Math.abs(world.height(X,Z)-P.pos.y)<2.5){x=X;z=Z}}
   if(x==null)return null}
  const F=state.flags,n=F.bounties||0,old=(state.scarred||=[]).findIndex(b=>b.at<=(state.played||0)),b=old>=0&&(land.scarred_||Math.random()<.65)?state.scarred.splice(old,1)[0]:null,from=land.sender_||(still(b?.from)?b.from:!post&&!b&&hunts(land)||sender()),e=fight.spawn(rank(n,b,from),x,z,{aware:false,danger:0});e.bounty=true;e.sent=from;e.back_=b;e.kind_=b?b.look:n;e.noCounter=true;e.draw(false);e.guard=0;if(isClan(from))e.take_=1/3
  e.damage=b=>(b?.big?1.35:1)*(.8+.045*level())+.2*danger(x,z)
  // What he carries: the next island you do not know about.
  const id=!land.apart&&ISLE_LETTERS.find(i=>!F['paper:'+i]&&!F['drop:'+i]);e.owner_={id:id?'(order) '+id:'bounty',key:'clear:bounty',members:[e],reward(){}}
  on={e,n,t:0,said:false,id,post}
  if(post){e.yaw=e.headYaw=e.goal=yaw;e.fadeIn=.9;watch(e)}else{walk(e);greet(e)}
  return e
 }
 const greet=e=>{hud.sin(e.back_?'He is back':'Samurai',e.sent?word(e.sent):'');land.glance(e.pos,1.6)}
 // He stands where he is, and turns to you when you are near enough to matter.
 const watch=e=>{e.patrol=function(dt){const d=flat(P.pos.clone().sub(this.pos)),near=d.length()<26;this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},near?Math.atan2(d.x,d.z):this.yaw,.12)}}
 // He walks up to you, sword in its sheath, and never hurries.
 // Round a rock, a fence or a bank if one stands between you (world.js detour): he used to walk against it and never arrive.
 const walk=e=>{e.patrol=function(dt){const d=flat(P.pos.clone().sub(this.pos)),l=d.length(),w=l>BOUNTY.meet?world.detour?.(this,P.pos,l):null;if(w)d.set(w.x-this.pos.x,0,w.z-this.pos.z);d.normalize();this.locomote(dt,{dir:d,speed:l>BOUNTY.meet?1.75:0,run:0,sneak:0},Math.atan2(d.x,d.z),.25)}}
 // A man who waits at one spot and is fought exactly like a hunter. No price, no scars, no next one: own() is called when he falls.
 const wait=(x,z,o)=>{
  if(on){if(on.e.aware||on.own||duel)return null;const i=fight.enemies.indexOf(on.e);if(i>=0){on.e.remove();fight.enemies.splice(i,1)}state.flags.bountyAt=(state.played||0)+120;on=null}
  const e=fight.spawn({...rank(0),captain:false,...o.rank,hp:o.exact||Math.round((o.rank?.hp||9)*1.3+1.4*level())},x,z,{aware:false,danger:0});e.bounty=e.waits_=true;e.noCounter=true;e.draw(false);e.guard=0;e.damage=()=>o.damage||.6;e.owner_={id:'waits',key:'clear:waits',members:[e],reward(){}}
  watch(e);land.lastcut?.arm(e,{quick:true});on={e,n:0,t:0,said:true,id:null,own:o.own};return e}
 // Which of them he is: the look he was given, or (a man who waits) the first.
 const kindOf=(e,n)=>Number.isInteger(e.kind_)?e.kind_:Number.isInteger(n)?n:0
 // ---- the two of you ----
 // Which side to look from: the one with the least standing between the lens and the two of you, now and after the cut.
 const sideOf=(yaw,mid,far)=>{let best=90,low=1e9;for(const q of [90,-90]){const a=yaw+q*Math.PI/180,c=new V(mid.x+Math.sin(a)*far,P.pos.y+2,mid.z+Math.cos(a)*far);let n=Math.max(0,world.height(c.x,c.z)-P.pos.y-1.2)*2
  for(const k of [-5,-2.9,0,2.9,5.4]){const to=new V(mid.x+Math.sin(yaw)*k,P.pos.y+1,mid.z+Math.cos(yaw)*k);if(land.cam?.occluded(c,to,land))n+=2;for(let i=1;i<9;i++)if(!world.open(c.x+(to.x-c.x)*i/10,c.z+(to.z-c.z)*i/10))n+=.4}
  if(n<low-.7){low=n;best=q}}return best}
 const start=o=>{
  const {e}=o,d=flat(e.pos.clone().sub(P.pos)).normalize(),yaw=Math.atan2(d.x,d.z)
  duel={...o,t:0,at:rnd(...BOUNTY.wait),lit:null,over:false,feint:o.n>0&&Math.random()<Math.min(.7,.25+.12*o.n)?rnd(.9,1.5):0,shake:0}
  P.release();P.poise(false);P.pressed=P.queued=null;P.draw(false);P.noDraw=true;P.locked=false;P.rooted=true;P.refuse=true;P.onRefuse=press;P.stop(.1);P.speed=0;P.goal=yaw;P.play(low)
  // His own stance, a different one each time.
  const mine=!o.boss&&e.sent?ready(e,land.stance_):null
  const guard=mine?move([[900,'Idle_Loop',0,900]],{loop:true,stay:true,grip:1,fade:.3,poise:mine,ease:.7}):o.boss?move([[900,'Idle_Loop',0,900]],{loop:true,stay:true,grip:o.boss.one?0:1,fade:.3,poise:o.boss.guard||'side',ease:.7}):guards[kindOf(e,o.n)%guards.length];if(e.school?.pair)guard.pair=true;duel.guard=guard;e.draw(true);e.goal=yaw+PI_;e.play(guard);e.patrol=function(dt){this.speed=0;this.goal=yaw+PI_;this.look(dt,.1);this.tick(dt)}
  // From the side, low, both of them in the picture and nothing else.
  const mid=P.pos.clone().lerp(e.pos,.5),f=()=>land.shot;land.shot={pitch:7,yaw:yaw*180/Math.PI+(o.boss?sideOf(yaw,mid,11):o.post?sideOf(yaw,mid,10.6):90),cut:!!o.cut,distance:10.6*(o.boss?1.12:1),ahead:[mid.x-P.pos.x,.45,mid.z-P.pos.z],at:new V(mid.x,P.pos.y+.45,mid.z),ease:.35,fog:[16,44]};duel.shot=f()
  document.body.classList.add('standoff');sfx.play('sword_draw',{at:e,volume:.6})
 }
 // Every boss opens like this too (Jonathan, 2026-12-23: "all boss fights starts with the cling duel"). Win it and a third of him is gone;
 // lose it and half of you is. o: {guard: how he stands, take, cost, done(won)}. Call it when he is a few steps from you.
 const clash=(e,o)=>{
  if(duel||P.dead||P.boat){o.done?.(false);return false}
  // Both of you to your marks: six metres apart, on the line you already stand on.
  const d=flat(e.pos.clone().sub(P.pos));if(d.lengthSq()<1e-3)d.set(0,0,-1);const gap=o.gap||5.8,mid=P.pos.clone().lerp(e.pos,.5);d.normalize()
  if(o.at)mid.set(o.at.x,0,o.at.z).lerp(P.pos.clone().lerp(e.pos,.5).setY(0),.35)
  // A step to the marks is not seen. More than a step is a cut in the film, never a man who jumps.
  const was=P.pos.clone(),his=e.pos.clone();e.stop?.(.1);P.pos.copy(mid).addScaledVector(d,-gap/2);e.pos.copy(mid).addScaledVector(d,gap/2);for(const q of [P,e]){q.pos.y=world.height(q.pos.x,q.pos.z);q.sure=null;q.lift=0;for(const c of q.cloths)c.first=true}
  e.speed=0;e.aware=false;e.wait=9;e.fixed=false;land.trail_=P.pos.clone();start({e,n:o.n??1,boss:o,t:0,said:true,cut:o.cut||was.distanceTo(P.pos)>.7||his.distanceTo(e.pos)>.9});return true}
 // The fight that follows is counted from what he has left, and after a won clash he does not wait: he comes round with the blade.
 const on_=(e,D,won)=>{D.boss.done?.(won);if(e.dead!==undefined)return;if(e.parts){if(!e.low)e.phase_=1;e.parts()}if(won){e.hot_=true;e.wait=.1}}
 const PI_=Math.PI,torn=move([[.34,'Hit_Chest',0,.33],[.7,'Idle_No_Loop',.1,.8]],{grip:0,fade:.04,reel:true})
 // The light: along his blade, and a point of it over him.
 const star=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'#ffffff');r.addColorStop(.12,'#ffffffcc');r.addColorStop(.4,'#ffffff22');r.addColorStop(1,'#ffffff00');g.fillStyle=r;g.fillRect(0,0,128,128);g.globalCompositeOperation='lighter';for(const [w,h] of [[128,3],[3,128]]){g.fillStyle='#ffffffdd';g.fillRect(64-w/2,64-h/2,w,h)}
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthTest:false,depthWrite:false,blending:THREE.AdditiveBlending}));s.visible=false;s.renderOrder=20;land.scene.add(s);return s})()
 const press=()=>{if(!duel||duel.over)return;const now=performance.now()/1000
  if(duel.lit!==null&&now-duel.lit<=BOUNTY.window*(state.sword==='Mumei'?1.5:1))win();else lose(duel.lit===null)}
 const release_=()=>{star.visible=false;P.refuse=P.rooted=P.noDraw=false;P.onRefuse=null;P.stop(.06);document.body.classList.remove('standoff')}
 const win=()=>{
  const {e}=duel,D=duel,B=!!D.boss;D.over=true;release_();D.won=true;D.shot.cut=false;e.measured_=!B
  // You go through him and past him. The picture goes to where the two of you meet and stays there, so the cut and the fall are both in it.
  {const d=flat(e.pos.clone().sub(P.pos)).normalize(),s=D.shot;s.at=e.pos.clone().addScaledVector(d,.35).setY(e.pos.y+.4);s.pull=B?.13:.09;s.distance=B?10.4:8.8}
  // One cut, through and past. Then nothing: both of you stand with your backs to each other. Then he bleeds, and he turns round.
  const d=flat(e.pos.clone().sub(P.pos)),l=d.length();d.normalize();P.ready();P.play(B?through:moves.draw);P.goal=Math.atan2(d.x,d.z);P.safe=5;P.reach(l+2.2,d,0,.16);P.lean=1;P.freeze(d.clone().multiplyScalar(l*.8),4)
  e.patrol=function(dt){this.speed=0;this.look(dt,.12);this.tick(dt)};e.wait=99
  fight.later(.1,()=>{if(e.dead!==undefined)return;const at=fight.chest(e);fight.slow=B?.22:.6;fight.shake=.12;fight.freeze=B?.05:.14;fx.slash(at,.15,{length:9,width:.16,color:'#ffffff',life:.35});sfx.play('cut_deep',{at:e})})
  // Against a boss nothing ever stands still (Jonathan, 2026-12-23: "after cling it kinda stops"): the cut runs out into a slide, you turn on your
  // heel in it, he bleeds meanwhile, and he is already coming round. On the road the two of you do stand there: that one he loves.
  if(B){fight.later(.17,()=>{if(P.move===through)P.reach(1.2,d,P.t,P.t+.42)});fight.later(.4,()=>{if(P.move===through)P.goal=Math.atan2(e.pos.x-P.pos.x,e.pos.z-P.pos.z)})}
  else fight.later(.3,()=>{if(e.dead!==undefined)return;P.ready();P.play(past)})
  fight.later(B?.34:1.15,()=>{e.measured_=false;if(e.dead!==undefined)return;const at=fight.chest(e);e.hp=Math.max(.5,e.hp-(D.boss?Math.min(e.max*(D.boss.take??.325),e.hp*.5):e.max*(e.take_||.5)));if(!D.boss)e.hoop?.lose(land);e.fx.flash.value=1;e.play(torn);if(B)e.reach(.8,d.clone().negate(),0,.3);fx.burst(at,{count:80,color:'#ff3b2e',speed:5.5,up:.8,dir:d});fx.slash(at,.9,{length:3,width:.14,color:'#ff6a50',life:.3});sfx.play('blood',{at:e});hud.boss(e,D.boss?.s)})
  fight.later(B?.68:2.1,()=>{if(P.move===past)P.stop(.2);P.safe=B?.65:.8;if(!B||P.move===through||!P.move)P.goal=Math.atan2(e.pos.x-P.pos.x,e.pos.z-P.pos.z);end();if(e.dead===undefined)B?on_(e,D,true):stand(e)})
 }
 // Too early, or too late: the blades meet in the middle and nobody is cut.
 const lose=early=>{
  const {e}=duel,D=duel;duel.over=true;D.shot.cut=false;release_();const mid=P.pos.clone().lerp(e.pos,.5).setY(P.pos.y+1.25),d=flat(e.pos.clone().sub(P.pos)).normalize()
  const cut=D.boss?through:moves.draw;P.ready();P.play(cut);P.goal=Math.atan2(d.x,d.z);P.safe=1.1;P.reach(1.9,d,0,.12);e.play(cut);e.reach(1.9,d.clone().negate(),0,.12)
  fight.later(.13,()=>{fx.burst(mid,{count:70,color:'#ffe9c4',speed:8});for(const a of [.7,-.8])fx.slash(mid,a,{length:3.4,width:.1,color:'#ffffff',life:.25});fight.shake=.24;fight.freeze=D.boss?.06:.14;sfx.play('clash',{at:P})
   // Against a boss it is not a draw: his blade slides off yours and finds you.
   if(D.boss&&!P.dead){const at=fight.chest(P);P.hp=Math.max(.5,P.hp-P.maxHp*(D.boss.cost??.5));P.fx?.flash&&(P.fx.flash.value=1);hud.pain?.();fight.shake=.36;fx.burst(at,{count:70,color:'#ff2f22',speed:5.5,up:.9,dir:d.clone().negate()});fx.slash(at,-.7,{length:3.4,width:.14,color:'#ff4a38',life:.35});sfx.play('blood',{at:P});P.ready();P.play(moves.hurt);P.reach(1.1,d.clone().negate(),0,.24)}})
  fight.later(D.boss?.6:.75,()=>{end();if(e.dead!==undefined)return;if(D.boss){P.safe=Math.max(P.safe,.7);on_(e,D,false)}else stand(e)})
 }
 const stand=e=>{delete e.patrol;if(e.move)e.stop(.15);e.draw(true);e.aware=true;e.wait=.5;e.alarm=1;hud.boss(e)
  if(e.armed_)return
  e.armed_=true;if(isClan(e.sent)){ring(e,fight,level());return}
  if(!e.style_)e.sent?ready(e,land.stance_):teach(e,['River','Wind','Mountain','Snake'][kindOf(e,on?.n)%4]);const l=level();heaven(e,fight);if(l>2)vanishing(e,fight,{ash:e.rank.look.body,pale:e.rank.look.trail,ring:e.rank.look.trail,first:14-l*.5,gap:[20,28],away:[1,2]});if(l>7)steps(e,fight,{first:16,gap:[24,32]})
  // His own art first, then the others he knows. The scars taught him one more each.
  const own=kindOf(e)%Math.min(ARTS.length,l+2),know=ARTS.slice(0,l+1+(e.back_?.scars||0)),every=l<2?3:2;let k=0;know.unshift(ARTS[own])
  e.choose=()=>{k++;if(e.due?.())return e.vanish(Math.random()<.3);if(e.walks?.())return e.stalk(l>8?2:1);if(k%every===0)return e.begin(know[(k/every-1)%know.length]());e.begin()}
  // He goes for you, and he takes your cuts on his blade: one lands, then he blocks until he has struck himself. Every boss you have beaten makes the next one better at both
  // (Jonathan, 2026-12-24: "check that the samurais attack more so you have to block more and not just spam until dead").
  const breath={haste:1.05+.028*l,strings:l<3?[2,3]:[3,4],tired:.88-.035*l,hold:[Math.max(.2,.5-.035*l),Math.max(.5,1-.055*l)]};tempo(e,fight,{...breath,rows:l<1?2:1,turns:l<1?3:9,firm:l>0,bite:l<1?.5:Math.max(.28,.42-.015*l)});e.answers_=l>3
  e.worn_=.15;e.perfectWin=blockTime('samurai',l/9);e.redLead=dashTime('samurai',l/9);e.guardRate=.4;duelist(e,fight,{opening:false,phases:l>1,segs:l<4?3:4,allow:l<2?4:3});e.phase_=e.hp>e.max*2/3?1:e.hp>e.max/3?2:3
  if(e.sent)arm(e,fight,l,breath)}
 const end=()=>{if(land.shot===duel?.shot)land.shot=null;duel=null;star.visible=false}
 // When the Shogun is dead the land belongs to nobody, and more of them come.
 // One who stood at a place of his own does not count against those on the road: they only keep a few minutes apart.
 const later=()=>on?.post?Math.max(state.flags.bountyAt||0,(state.played||0)+240):(state.played||0)+rnd(...(state.flags.shogun==='dead'?BOUNTY.after:BOUNTY.every))
 // ---- his death ----
 const kill=fight.onKill;fight.onKill=e=>{kill?.(e);if(!e.bounty)return;if(e.waits_){const o=on;if(o?.e===e){on=null;o.own?.(e)}return}const F=state.flags;F.bounties=(F.bounties||0)+1;F.bountyAt=later();const c=30+10*F.bounties;state.coins+=c;hud.float('+'+c+' coins');if(!on?.id&&give('Star Iron'))hud.float('Star Iron');on=null
  // Cut down is not always dead. Only an execution is sure.
  if(isClan(e.sent))gone(e)
  else if(!(fight.doomed===e&&P.move===moves.execute)&&Math.random()<.35)scar(e);changed();save()}
 const scar=(e,more=0)=>{(state.scarred||=[]).push({look:e.kind_||0,from:e.sent,scars:Math.min(3,(e.back_?.scars||0)+1+more),at:(state.played||0)+rnd(600,1300)});while(state.scarred.length>4)state.scarred.shift()}
 const spared=(e,shamed)=>{const F=state.flags;F.bounties=(F.bounties||0)+1;F.bountyAt=later();on=null;if(!shamed||Math.random()<.7)scar(e,shamed?1:0);else (state.brokenMen||=[]).push({name:'The samurai',color:'#5a4a2a',at:0})
  if(e.owner_?.id?.startsWith('(order)'))land.paper?.(e.owner_.id.slice(8),'He drops what he carried and goes.')}
 land.bounty={clash,sideOf,come,wait,spared,scar,get on(){return on},get duel(){return duel},press,BOUNTY}
 flames(land);rings(land)
 let look=3
 land.systems.push(dt=>{
  {const q=hud.foe;if(q?.bounty&&(q.dead!==undefined||q.kneels||P.dead||!q.aware||!fight.enemies.includes(q)||q.pos.distanceTo(P.pos)>45))hud.boss(null)}
  if(duel&&(P.dead||duel.e.dead!==undefined&&!duel.over)){release_();end()}
  if(duel&&!duel.over){
   const D=duel,e=D.e,now=performance.now()/1000;D.t+=dt;if(D.t>.1)D.shot.cut=false;P.calmFor=0;P.vel?.set(0,0,0);if(P.move!==low)P.play(low);P.hp=Math.max(P.hp,.1);D.shot.distance=Math.max(8.6,11-D.t*.55)*(D.boss?1.14:1);if(Math.random()<dt*9){const m=P.pos.clone().lerp(e.pos,Math.random());fx.burst(m.setY(m.y+rnd(.1,1.8)).add(new V(rnd(-2,2),0,rnd(-2,2))),{count:1,color:'#8f8672',speed:.3,dir:new V(3,0,1),up:.1,fall:.05,life:1.8,size:.1})}
   // Somebody else walks into it: no more standing still.
   if(fight.hostile.some(q=>q!==e&&q.pos.distanceTo(P.pos)<9)){lose(true);return}
   if(D.feint&&D.t>D.feint&&!D.faked&&D.at-D.t>.9){D.faked=true;e.play(feint);fight.later(.55,()=>{if(duel===D&&!D.over)e.play(D.guard)})}
   if(D.lit===null&&D.t>=D.at){D.lit=now;sfx.play('deflect',{at:e,volume:.8,rate:1.25});const s=e.steelAt();fx.slash(s.at,1.3,{length:2.6,width:.09,color:'#ffffff',life:.3})}
   if(D.lit!==null){const k=(now-D.lit)/BOUNTY.window;star.visible=true;const s=e.steelAt();star.position.copy(s.at);star.scale.setScalar(3.4*(1-.55*k));star.material.opacity=1-.35*k;if(k>1)lose(false)}
   return}
  if(on){
   const {e}=on;if(duel?.boss)return;if(e.dead!==undefined||!fight.enemies.includes(e)){on=null;return}
   // He is dying in his own picture (lastcut.js): nothing wakes him.
   if(e.dying_)return
   const d=e.pos.distanceTo(P.pos);if(d>75&&!e.aware){const i=fight.enemies.indexOf(e);e.remove();fight.enemies.splice(i,1);if(!on.own&&!on.post)state.flags.bountyAt=(state.played||0)+120;on=null;return}
   if(on.post&&!on.seen&&d<25&&!e.aware){on.seen=true;greet(e)}
   if(e.aware){if(!e.armed_)stand(e)
    // In the middle of it, once: he has bled, and there is a breath between two of his strings. And when he is on his knees.
    on.fought=(on.fought||0)+dt;if(!e.waits_&&!on.mid&&on.fought>5&&e.hp<e.max*.6&&!e.kneels&&!e.attacking&&!e.sig_&&!speaking()){on.mid=true;const id=remark(e,'mid');if(id)voice(id)}
    if(e.kneels&&!on.last&&!e.waits_){on.last=true;const id=remark(e,'last');if(id)land.timers.push({t:.7,r:()=>{if(e.dead===undefined&&e.kneels)voice(id)}})}
    return}
   if(e.hp<e.max-.01){e.aware=true;return}
   // He says it to your face, and he does not draw before he has said it.
   if(!on.said&&d<BOUNTY.greet){on.said=true;const id=greeting(e);if(id){const q=on;q.talks=BOUNTY.hear;voice(id).then(()=>{q.talks=Math.min(q.talks,.25)})}}
   if(on.talks>0)on.talks-=dt
   // He has stopped, and so have you, or you have walked up to him.
   // (Men who are busy with somebody else far down the road do not count: he would stand before you and nothing would happen.)
   if(d<BOUNTY.meet+.5&&!land.busy&&!land.chat&&!P.boat&&!P.dead&&!P.move&&!land.shot&&!(on.talks>0)&&!fight.hostile.some(q=>q!==e&&q.pos.distanceTo(P.pos)<24)&&e.dead===undefined){if((on.t+=dt)>.35)start(on)}else on.t=0
   return}
  if((look-=dt)>0)return;look=3
  const F=state.flags;if(!F.prologue||land.quiet||land.apart||land.busy||land.staged||land.ambushing||P.dead||P.boat||hud.foe||land.shot)return
  if(F.bountyAt===undefined){F.bountyAt=(state.played||0)+BOUNTY.first;return}
  if((state.played||0)<F.bountyAt||fight.near(P.pos,40)||fight.alive.some(q=>q.pos.distanceTo(P.pos)<30)||map.where(P.pos.x,P.pos.z)||map.villageAt?.(P.pos.x,P.pos.z))return
  if(!come())F.bountyAt=(state.played||0)+25
 })
}
