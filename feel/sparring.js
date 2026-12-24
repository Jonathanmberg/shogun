// Practice with wooden swords. Nobody dies of it (Jonathan, 2026-12-24: "old guy you can do like a mimic bossfight with wooden swords just to earn
// skillpoints. same with the flame girl").
// The old man fights the way a Sin fights: the one you hunt now, or one you have already killed. Beat a way of fighting once and he has nothing more to say about it.
// The Lady fights the way you fight. She burns, and out of the fire you step yourself, with your clothes, your stance and your arts. Seven flames stand round
// her: they are her life. Each one that goes out changes how she strikes.
// While it lasts no magic works, nothing bleeds, Q rests and steel sounds like wood (state.js practice, sfx.js wooden, effects.js dry).
import * as THREE from 'three'
import {glyphs} from './ascii.js'
import {state,has,changed,save,grantPoint,practice,FIRST} from './state.js'
import {magics} from './data.js'
import {RITES} from './heads.js'
import {sins,ORDER,rankOf,rouse,tuning,sets} from './sins.js'
import {look as mine} from './player.js'
import {quarry} from './missions.js'
import {special} from './heaven.js'
import {blows} from './enemy.js'
import {lone} from './lone.js'
import {mantle} from './mantle.js'
import {bladeLight} from './bladelight.js'
import {current,POSE} from './stances.js'
import './schools.js'
import {STEP,FOCUS,DOUBLE,RED} from './forms.js'
import {still} from './kneel.js'
import {say as voice,voiced} from './voice.js'
import * as sfx from './sfx.js'
const V=THREE.Vector3,Q=THREE.Quaternion,PI=Math.PI,F=()=>state.flags,flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),rnd=(a,b)=>a+(b-a)*Math.random()
export const WOOD={
 man:.6,          // how much of a Sin's life the old man has
 bite:.75,        // and of the harm his blows do
 fire:[17,4.4],   // her life: this much, and this much for every flame she burns with
 least:3,         // flames she burns with before you have as many magics
 take:.16,cost:.25, // the first blow, both swords at once (bounty.js clash): what it takes from him, what from you
 far:24,          // walk this far away and it is over, and nothing happened
 way:2,           // skill points the first time you beat a way of fighting
 her:3,flameMore:1, // the first time you beat her, and for every flame more than ever before
 again:1,rest:600 // after that, at most this often (seconds)
}
const NTH=['first','second','third','fourth','fifth','sixth','seventh']
// ---------------- the wooden sword ----------------
// One piece of oak: a handle, a line where the guard would be, and a blade with a back and a slow curve. It lies along +z like the steel ones (fighter.js).
let oak=null
export function timber(size=1){
 if(!oak){
  const P=[];for(let i=0;i<=12;i++){const a=i/12;P.push(new V(0,.045*Math.max(0,a*1.14-.14)**2,-.17+1.12*a))}
  const tube=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),26,.021,8),p=tube.attributes.position
  // Thicker from back to edge than from side to side, and thinner toward the point.
  for(let i=0;i<p.count;i++){const z=p.getZ(i),a=Math.max(0,(z-.1)/.85),c=.045*a*a,k=1-.32*a;p.setX(i,p.getX(i)*.72*k);p.setY(i,c+(p.getY(i)-c)*1.12*k)}
  tube.computeVertexNormals()
  const m=c=>glyphs(new THREE.MeshStandardMaterial({color:c,roughness:.72,emissive:new THREE.Color(c).multiplyScalar(.16)}),{cell:[.021,.034],space:'rest',gap:.42})
  oak={tube,tip:new THREE.SphereGeometry(.0145,8,6).translate(0,.045,.95),end:new THREE.SphereGeometry(.019,8,6).translate(0,0,-.17),ring:new THREE.TorusGeometry(.019,.006,5,12).scale(.8,1.2,1).translate(0,.001,.105),wood:m('#c08a52'),dark:m('#5f3f22')}}
 const g=new THREE.Group();for(const [q,w] of [[oak.tube,oak.wood],[oak.tip,oak.wood],[oak.end,oak.wood],[oak.ring,oak.dark]]){const o=new THREE.Mesh(q,w);o.castShadow=true;g.add(o)}
 g.scale.setScalar(size);return g}
// In his hand instead of the steel, and in his belt when it is not in his hand.
export function wooden(f,on,size=1){
 const s=f.sword,was=s?.userData.wood
 if(on){
  if(!s||was)return
  const light=new Set(f.lit_?.g||[]),hid=s.children.filter(o=>o.visible&&!light.has(o)),rest=f.sheath.children.filter(o=>o.visible),blade=timber(size),belt=timber(size),scale=s.scale.x
  for(const o of [...hid,...rest])o.visible=false
  if(scale<.01)s.scale.setScalar(1);belt.rotation.x=PI/2;belt.visible=!f.drawn;s.add(blade);f.sheath.add(belt)
  s.userData.wood={blade,belt,hid,rest,scale,hilt:f.hilt};f.hilt=[belt]
 }else if(was){for(const o of [...was.hid,...was.rest])o.visible=true;was.blade.removeFromParent();was.belt.removeFromParent();s.scale.setScalar(was.scale<.01?was.scale:s.scale.x);f.hilt=was.hilt;delete s.userData.wood;for(const m of f.hilt)m.visible=!f.drawn}
}
// The seven colours, burning: the same hue as the magic, but as strong as fire is.
const HOT={};export const flameOf=n=>HOT[n]||=(()=>{const c=new THREE.Color(magics[n].color),h=c.getHSL({}),s=Math.min(1,h.s*1.4+.42),of=l=>'#'+new THREE.Color().setHSL(h.h,s,l).getHexString();return {color:of(.42),core:of(.62)}})()
// ---------------- what each of her flames does to her blade ----------------
const KIND={
 Death:()=>[blows.over(1.05,{red:true,big:true,stick:1.1})],
 Fear:()=>special.ring(1.15,3.4),
 Darkness:e=>{e.vanish(Math.random()<.3);return null},
 Possession:()=>special.charges(1,.72),
 Torment:()=>special.pass(1.2),
 Curse:()=>special.wave(.95),
 Blood:()=>special.flurry(4,.38)}
// Your own arts, against you.
const {cutA,cutB,over}=blows,MINE={
 [DOUBLE]:()=>[cutA(.56,{next:.2}),cutA(.34,{next:.5}),cutB(.54,{next:.2}),cutB(.34)],
 [STEP]:()=>special.pass(.95),
 [FOCUS]:()=>[cutA(.5,{next:.22}),cutB(.36,{next:.22}),cutA(.34,{next:.22}),cutB(.4,{big:true})]}
const SCHOOL={normal:'River',sun:'Sun',moon:'Moon',ox:'Ox'}
// You, burning.
const burning=()=>({...mine,...sets[state.armor],robe:'#4a170c',body:'#1d0b07',accent:'#ff8a3a',hat:'#2f1009',rim:'#ffb060',steel:'#ffd9a0',trail:'#ffb060',first:state.sword===FIRST,
 also(K,f){const G=K.steady('spine003',[0,.1,-.2]),cloak=mantle(f,G,{fire:'hot',n:11,size:.85}),was=f.haunt;f.cloak_=cloak;f.haunt=(dt,fx,t)=>{was?.(dt,fx,t);cloak.update(dt,fx,f.blaze_??.8);bladeLight(f,f.flame_&&f.drawn?{color:f.flame_,power:.95}:null,dt,fx)}}})

// Her great attack: every flame that still burns leaves its stone and comes at you, one after the other. Meet them with the blade. The last thing that comes is she.
const FIRE=stones=>k=>{
 const {e,P,fx,fight}=k;let l=[];const back=()=>{for(const b of l)b.f.away=false;l=[];e.blaze_=.8},ease=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)}
 return {
  *run(){
   const up=POSE[e.school.high],side=POSE[e.school.side];back()
   yield*k.come(7);yield*k.room(5);k.light(.34,.34);e.blaze_=1.5;k.act([[0,side],[.42,up,'io'],[9,up]]);sfx.play('boss_charge',{at:e,volume:.5,rate:.8})
   l=stones().map(f=>({f,p:f.m.position.clone(),c:flameOf(f.n)}));for(const b of l)b.f.away=true
   let t=0;const burn=dt=>{for(const b of l)if(!b.s)fx.flame(b.p,dt,{...b.c,size:1.3,rate:36})}
   yield*k.wait(1.05,dt=>{t+=dt;for(const b of l)b.p.y=b.f.m.position.y+1.15*ease(t);burn(dt);k.gather(dt,'#ffb060',.6)})
   const gap=Math.max(.46,.66-.03*l.length)
   for(const [i,b] of l.entries()){
    const d=Math.hypot(P.pos.x-b.p.x,P.pos.z-b.p.z),v=Math.max(8.5,(d-.6)/.74),off=()=>{fx.burst(k.chest(),{count:40,color:b.c.color,speed:6,up:2,fall:-.2,life:.7,size:.13});fx.burst(k.chest(),{count:14,color:b.c.core,speed:3,up:2,fall:-.2,life:.5,size:.11})}
    if(i)k.act([[0,up],[.12,side,'in'],[.34,up,'io'],[9,up]]);sfx.play('soot_hum',{at:b.p.clone(),volume:.55,rate:1.5+.06*i})
    b.s=k.throwAt(b.p,v,{k:.7,home:3,life:d/v+.7,draw(dt,s){s.p.y+=(P.pos.y+1.2-s.p.y)*Math.min(1,dt*5);if(!s.done)fx.flame(s.p.clone(),dt,{...b.c,size:1.3,rate:80})},met:off,hit:off})
    yield*k.wait(gap,burn)}
   yield*k.wait(.42,burn)
   // Through the smoke.
   k.light(.26,.5);k.tint(RED);k.soon(true,1.4);k.act([[0,up],[.55,side,'io'],[2,side]]);yield*k.wait(.55,dt=>{k.gather(dt,'#ffb060',.9);k.gather(dt,RED,.6,1.4)})
   yield*k.blows(special.charge(.9,{run:9,stick:0,big:true}),{each:dt=>{fx.flame(e.pos.clone().setY(e.pos.y+.5+Math.random()),dt,{size:1.5,rate:60})}})
   yield*k.wait(.12)},
  clear:back,gone:back}}

// The fight that this belonged to is over: whatever was still to come does not happen (a saved game that is loaded in the middle of it).
const GONE={}
export function sparring(land){
 const {fight,player:P,effects:fx,hud,scene}=land,kit=()=>land.knees.kit
 let on=null,fly=null
 const still_=async p=>{const q=on;await p;if(on!==q)throw GONE},wait=t=>still_(land.after_(t)),speak=(who,text)=>still_(voiced(text,who)?voice({who,text}):null)
 const safe=f=>async(...a)=>{try{return await f(...a)}catch(e){if(e!==GONE)throw e}}
 const pose=(f,keys,marks,done)=>{const a=kit().act(f,keys,marks,done);on?.acts.add(a);return a}
 const toward=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z)
 // From the side, both of you in the picture.
 const film=(a,b,{far=6.2,pitch=6,up=.5,...o}={})=>{const mid=a.clone().lerp(b,.5),yaw=toward(a,b),s=land.shot={pitch,yaw:yaw*180/PI+land.bounty.sideOf(yaw,mid,far),distance:far,at:new V(mid.x,P.pos.y+up,mid.z),ahead:0,fog:[16,44],cut:true,ease:.35,...o};land.timers.push({t:.1,r:()=>{s.cut=false}});if(on)on.shot=s;return s}
 // ---- a wooden sword through the air, from his hand into yours ----
 const toss=(from,T,then)=>{const m=timber();from.sword.getWorldPosition(m.position);from.sword.getWorldQuaternion(m.quaternion);scene.add(m);fly={m,p:m.position.clone(),q:m.quaternion.clone(),t:0,T,then};sfx.play('swish',{at:from,volume:.7,rate:.8})}
 const flying=dt=>{if(!fly)return;const o=fly;o.t+=dt;const u=Math.min(1,o.t/o.T),to=P.sword.getWorldPosition(new V()),q=P.sword.getWorldQuaternion(new Q()),side=to.clone().sub(o.p).setY(0).normalize().cross(new V(0,1,0))
  o.m.position.lerpVectors(o.p,to,u);o.m.position.y+=2.6*u*(1-u);o.m.quaternion.copy(o.q).slerp(q,u).premultiply(new Q().setFromAxisAngle(side,-u*PI*2));if(u>=1){scene.remove(o.m);fly=null;o.then?.()}}
 // ---- it begins and it ends ----
 const start=o=>{
  on={acts:new Set(),fatal:fight.onFatal,trail:P.trail.mesh.material.color.clone(),e:null,over:false,shot:null,...o}
  practice.on=true;fx.dry=true;sfx.wooden(true);P.hp=P.maxHp;P.stamina=P.maxStamina;P.trail.mesh.material.color.set('#e2cba0')
  fight.onFatal=e=>{if(!on)return false;finish(false);return true}
  return on}
 // Everything as it was, whatever happened.
 const back=()=>{
  const q=on;if(!q)return;on=null;for(const a of q.acts)a.off();if(fly){scene.remove(fly.m);fly=null}
  practice.on=false;fx.dry=false;sfx.wooden(false);fight.onFatal=q.fatal;wooden(P,false);P.trail.mesh.material.color.copy(q.trail);P.hp=P.maxHp;P.row=0;P.crit=false;P.safe=Math.max(P.safe||0,.6);P.stop(.2);P.draw(false);P.calmFor=9
  const e=q.e;if(e){if(hud.foe===e)hud.boss(null);const i=fight.enemies.indexOf(e);if(i>=0){wooden(e,false);e.remove();fight.enemies.splice(i,1)}}
  if(land.shot===q.shot)land.shot=null;q.home?.()}
 // Both swords, one light, and then the fight (bounty.js).
 const meet=()=>{
  const q=on,e=q?.e;if(!e)return
  e.hide(false);e.draw(true);q.before?.()
  const go=()=>{if(on!==q||q.over)return;delete e.patrol;e.stop?.(.15);e.aware=true;e.fixed=false;e.wait=.6;e.stand_=null;hud.boss(e,q.title);land.trail_=P.pos.clone()}
  land.bounty.clash(e,{s:q.title,guard:e.school?.clash,one:e.school?.one,at:q.A,cut:true,n:q.n,gap:6.2,take:q.take,cost:WOOD.cost,done:go})}
 // Nobody falls: the last blow ends it, his or yours.
 const finish=won=>{
  const q=on;if(!q||q.over)return;q.over=true;q.won=won;const {e}=q
  e.hp=Math.max(e.hp,.5);P.hp=Math.max(P.hp,.5);e.aware=false;e.pattern=null;e.counter_=0;e.stand_=null;e.twirl_=0;fight.clash=null;fight.soon=[];hud.boss(null)
  e.patrol=function(dt){this.speed=0;this.look(dt,.1);this.tick(dt)};P.release?.();P.poise?.(false);P.pressed=P.queued=null;P.safe=9
  fight.freeze=.12;fight.slow=Math.max(fight.slow,.5);fight.shake=.16
  // Not in the middle of another scene.
  const end=()=>land.run(safe(async t=>{if(on!==q)return;await q.end(t,won);await still_(t.fade(1));back();await land.after_(.25);await t.fade(0);if(won)q.prize?.();changed();save()}))
  land.busy?land.timers.push({f:()=>!land.busy,r:end}):end()}
 const quit=()=>{if(!on||on.over)return;back()}
 // ---- the two last pictures ----
 const DOWN={down:.98,fr:[-.15,.075,-.45],tr:1.25,fl:[.17,.09,.27]}
 // You have him: the wood flies out of his hand and he goes down on one knee. Then he gets up and bows.
 const beaten=async(e,line)=>{
  const d=e.pos.clone().sub(P.pos).setY(0).normalize();if(flat(e.pos,P.pos)<1.9){e.pos.copy(P.pos).addScaledVector(d,1.9);e.sure=null}
  film(P.pos,e.pos,{far:5.6});e.goal=toward(e.pos,P.pos);P.goal=toward(P.pos,e.pos);e.play(still);P.stop(.35)
  pose(e,[{t:.1,hard:true,lean:-.28,turn:-.45,side:.12,bow:-.3,hr:[-.52,1.2,.15],wr:1,down:.05},{t:.42,lean:.15,turn:-.1,hr:[-.44,.7,.2],wl:.5},{t:.78,hard:true,...DOWN,lean:.36,side:-.12,bow:.42,hl:[.12,.52,.3],wl:1,hr:[-.36,.4,.16],br:.7},{t:1.1,lean:.24,side:-.06,bow:.2,br:1},{t:2.5,lean:.2,bow:-.05,br:.7},
   {t:3.3,down:.02,fr:[-.13,.09,-.05],tr:0,fl:[.12,.09,.05],lean:.06,side:0,bow:0,wl:0,wr:0,br:.2},{t:3.95,lean:.55,bow:.3,hl:[.17,.74,.16],hr:[-.17,.74,.16],wl:.9,wr:.9,br:0},{t:4.7,lean:.55,bow:.3},{t:5.3,lean:0,bow:0,wl:0,wr:0}],
   [[.1,()=>{kit().drop(e);e.draw?.(true);sfx.play('block_perfect',{at:e,force:true})}],[.78,()=>{sfx.play('thump',{at:e,volume:.5});kit().dust(e,[-.1,0,-.2],14)}]])
  await wait(1.5);await Promise.all([line?speak(...line):0,wait(2.2)])
  // You bow too.
  P.play(still);pose(P,[{t:.5,lean:.45,bow:.25,hl:[.17,.76,.14],hr:[-.17,.76,.14],wl:.9,wr:.5},{t:1.1,lean:.45,bow:.25},{t:1.6,lean:0,bow:0,wl:0,wr:0,held:0}]);await wait(1.5)}
 // He has you: you are on your knee and the wood stands still before your neck.
 const lost=async(e,line)=>{
  const d=e.pos.clone().sub(P.pos).setY(0);if(d.lengthSq()<1e-3)d.set(0,0,1);d.normalize();e.stop?.(.1);e.pos.copy(P.pos).addScaledVector(d,1.45*Math.max(.86,e.size));e.sure=null;e.lift=0;for(const c of e.cloths)c.first=true
  film(P.pos,e.pos,{far:5,up:.4});e.goal=e.yaw=toward(e.pos,P.pos);P.goal=toward(P.pos,e.pos);e.hide(false);e.play(still);P.play(still);const z=1/e.size
  pose(P,[{t:.12,lean:-.2,down:.15,bow:-.2},{t:.42,hard:true,...DOWN,lean:.2,bow:.1,hr:[-.34,.34,.2],wr:1,hl:[.16,.5,.3],wl:1,br:.8},{t:.8,lean:.04,bow:-.3,br:1},{t:3.1,lean:.04,bow:-.3,br:.6}],[[.42,()=>{sfx.play('thump',{at:P,volume:.6});kit().dust(P,[-.1,0,-.2],14)}]])
  pose(e,[{t:.2,bh:[-.5,1.2,-.2],bd:[-.7,.5,-.4],bb:[.4,.8,0],wb:1,lean:-.05,turn:-.5,fl:[.16,.09,.3],fr:[-.18,.09,-.3]},{t:.42,hard:true,bh:[-.12,1.02*z*.98,.42],bd:[.06,.03,1],bb:[0,1,0],lean:.16,turn:.08,two:0,down:.08},{t:2.5,bh:[-.12,1.0*z*.98,.4]},{t:3.1,bh:[-.34,.72,.2],bd:[-.12,-.55,.8],lean:0,turn:0,fl:[.12,.09,.05],fr:[-.13,.09,-.05],down:0},{t:9,wb:1}],[[.32,()=>sfx.play('swing_heavy',{at:e,volume:.9})]])
  await wait(1.25);await Promise.all([line?speak(...line):0,wait(1.9)])}
 // At most a point in ten minutes for what you can already do.
 const again=why=>{const t=state.played||0;if(t-(F().woodAt??-1e9)<WOOD.rest)return;F().woodAt=t;grantPoint(WOOD.again,why)}

 // ================= the old man =================
 // h: {man, staff, extras, stuck: the two swords in the ground beside him, A: the ground you fight on}
 const offers=()=>{const hunt=quarry(),l=ORDER.map((s,i)=>{const open=!!F()['sin:'+s]||s===hunt,done=F()['wood:'+s];return {sin:s,text:s,head:i?'':'He fights like',done,...(open?{small:done?'beaten':WOOD.way+' skill points'}:{off:true,why:'This can be unlocked after you kill the '+NTH[i-1]+' Sin.'})}})
  l.push({text:'Nothing',back:true});const at=l.findIndex(o=>o.sin&&!o.off&&!o.done);l[at>=0?at:Math.max(0,l.findIndex(o=>!o.off))].at=true;return l}
 const old=safe(async(t,h)=>{
  const l=offers(),o=l[await t.ask('','',l)];if(!o?.sin||on)return
  const s=sins.find(q=>q.sin===o.sin),{man,A}=h,met=F().masterMet;F().masterMet=true
  const e=fight.spawn({...rankOf(s),name:'The old man',sin:undefined,hp:Math.max(8,Math.round(tuning(s).hp*WOOD.man)),span:1.02,look:h.look},A.x+3,A.z,{aware:false,danger:0,yaw:-PI/2})
  e.arena=A;e.ringless_=true;e.air_=s.sin;e.kuso_=true;h.extras(e,{beard:true})
  // The one who fights with two.
  if(s.sin==='Wrath'){const g=new THREE.Group(),m=timber(.86);m.rotation.x=.06;g.add(m);g.bone='handL';g.offset=new V(.085,-.03,0).multiplyScalar(e.size);g.scale.setScalar(e.size);scene.add(g);e.props.push(g);e.second=g}
  wooden(e,true,1.16);rouse(e,s,fight,{quiet:true});const T=tuning(s);e.damage=b=>(b?.big?1.5:.9)*T.dmg*WOOD.bite
  e.hide(true);e.patrol=function(dt){this.tick(dt)}
  const q=start({e,A,title:{name:'The old man',title:s.sin},n:ORDER.indexOf(s.sin),take:WOOD.take,
   home(){man.hide(false);man.at(...h.seat);man.home=man.pos.clone();man.face0=h.face;man.work='Sitting_Idle_Loop';h.staff.visible=true;for(const m of h.stuck)m.visible=true},
   before(){man.hide(true);h.stuck[1].visible=false},
   async end(t,won){if(!won)return lost(e,['The old man','Not yet.']);const all=ORDER.every(n=>n===s.sin||F()['wood:'+n]);await beaten(e,['The old man',all?'I have nothing left. Go.':'Enough. Come back when it has healed.'])},
   prize(){if(F()['wood:'+s.sin])return again('');F()['wood:'+s.sin]=true;grantPoint(WOOD.way,'You have beaten the way '+s.sin+' fights.')}})
  e.die=()=>finish(true)
  // He gets up, pulls a wooden sword out of the ground and throws it to you.
  const M=man.pos.clone(),d=new V(A.x-M.x,0,A.z-M.z).normalize(),at=M.clone().addScaledVector(d,3.2);land.go?land.go(at.x,at.z,toward(at,M)):P.at(at.x,at.z,toward(at,M));P.draw(false);P.calmFor=9;P.play(still);man.work='Idle_Loop';man.stop(.35);man.lift=0;h.staff.visible=false;man.face0=man.goal=toward(M,at);film(P.pos,man.pos,{far:5.4})
  await wait(met?.55:.8);if(!met)await speak('The old man','Watch once.')
  pose(man,[{t:.34,hr:[-.5,1.0,.3],wr:1,lean:.16,turn:-.12,look:-.3,bow:.15},{t:.46,hr:[-.5,1.02,.3]},{t:.85,hr:[-.4,1.05,-.3],lean:-.06,turn:-.45,look:0,bow:0},{t:1.08,hard:true,hr:[-.1,1.34,.5],turn:.25,lean:.18},{t:1.6,hr:[-.3,.85,.15],turn:0,lean:0},{t:2,wr:0,held:0}],
   [[.4,()=>{h.stuck[0].visible=false;wooden(man,true);man.draw(true);sfx.play('thump',{at:man,volume:.3,rate:1.5})}],[1.08,()=>{toss(man,.46,()=>{wooden(P,true);P.draw(true);sfx.play('wood',{at:P,volume:.8})});wooden(man,false);man.draw(false)}]])
  pose(P,[{t:1.2,hr:[-.26,.98,.32],wr:1},{t:1.54,hard:true,hr:[-.3,1.24,.46],lean:-.07},{t:1.9,hr:[-.36,.92,.26],lean:.02},{t:2.3,wr:0,held:0}])
  await wait(2.35)
  for(const a of q.acts)a.off();q.acts.clear();P.stop(.1);land.timers.push({f:()=>!land.busy,r:()=>{if(on===q)meet()}})})

 // ================= the Lady of Seven Flames =================
 // h: {her, extras, stuck: the wooden sword before her, flames: [{n: magic, m: its light, on}], A}
 const lady=safe(async(t,h)=>{
  if(on)return
  const {her,A,flames}=h,N=Math.max(WOOD.least,state.rites.length),mineN=RITES.map(r=>r.m).filter(m=>state.rites.includes(m)),order=[...mineN,...RITES.map(r=>r.m).filter(m=>!mineN.includes(m))].slice(0,N)
  const hp=WOOD.fire[0]+WOOD.fire[1]*N,id=current(),arts=[DOUBLE,STEP,FOCUS].filter(has),met=F().ladyMet;F().ladyMet=true
  const e=fight.spawn({name:'The Lady',hp,rest:[.5,1],pace:2.8,boss:true,skilled:true,armored:true,span:1.05,far:2.9,near:5.2,openRate:1.1,look:burning(),patterns:[[cutA(.6)],[cutA(.62,{next:.34}),cutB(.54)],[over(.92,{next:.4}),cutB(.56)],[cutB(.6,{next:.3}),cutA(.5,{next:.34}),cutB(.56)]]},her.pos.x,her.pos.z,{aware:false,danger:0,yaw:0})
  e.arena=A;e.air_='Flames';let left=N,k=0;const hue=()=>flameOf(order[Math.max(0,left-1)]).core
  lone(e,fight,{school:SCHOOL[id]||'River',n:0,hard:.25+.09*(N-WOOD.least),haste:1.04+.018*(state.sins||0),strings:N>4?[2,3]:[1,2],tired:.92-.05*(N-WOOD.least),hold:[.5,1.1],rows:3,bite:.6,guard:.3,segs:5,allow:4,hurt:[.75,1.1],phases:false,great:FIRE(()=>order.map(n=>flames.find(f=>f.n===n)).filter(f=>f.on)),first:[6.5,8],gap:[17,22],quiet:true,
   leave:{ash:'#5a2b18',pale:'#ffb060',ring:'#ff8a3a',first:1e9,gap:[1e9,1e9],away:[1,1.8]},
   choose:i=>{if(i%4===2){const l=KIND[order[left-1]](e);if(l)e.begin(l);return true}if(arts.length&&i%5===4){e.begin(MINE[arts[k++%arts.length]]());return true}return false}})
  wooden(e,true);e.flame_=hue();e.hide(true);e.patrol=function(dt){this.tick(dt)}
  const burn=n=>flames.forEach(f=>{const i=order.indexOf(f.n),was=f.on;f.on=i>=0&&i<n;if(was&&!f.on){fx.burst(f.m.position.clone(),{count:30,color:'#8f969b',speed:.5,up:1.5,fall:-.5,life:1.9,size:.14});fx.burst(f.m.position.clone(),{count:20,color:flameOf(f.n).color,speed:2.4,up:1.4,fall:-.3,life:.7})}})
  const q=start({e,A,title:{name:'The Lady',title:'You'},n:3,take:1/N,
   home(){her.hide(false);her.at(...h.seat);her.home=her.pos.clone();her.face0=h.face;her.work='Sitting_Idle_Loop';h.stuck.visible=true;flames.forEach(f=>{f.on=undefined})},
   before(){her.hide(true)},
   // Her life is counted in flames.
   tick(){if(q.over)return;const n=Math.max(0,Math.ceil(e.hp/e.max*N-1e-6));if(n<left){left=Math.max(1,n);burn(n);if(n>0){e.flame_=hue();e.blaze_=1.5;land.timers.push({t:.5,r:()=>{e.blaze_=.8}});sfx.play('soot_hum',{at:e,volume:.5,rate:1.5});fx.burst(fight.chest(e),{count:60,color:hue(),speed:4,up:1.4,fall:-.6,life:1,size:.12});if(!e.attacking&&!e.sig_)e.wait=Math.max(e.wait,.8)}}},
   async end(t,won){
    if(!won)return lost(e,['The Lady','You are not ready yet.'])
    // The fire goes out of her, and it was never you.
    burn(0);film(P.pos,e.pos,{far:5.6});P.goal=toward(P.pos,e.pos);P.stop(.3);e.play(still);pose(e,[{t:.12,hard:true,lean:-.25,bow:-.3,turn:-.3,hr:[-.5,1.15,.2],wr:1},{t:.7,lean:.1,bow:.1,turn:0,down:.12},{t:1.1,lean:.02,bow:-.1,down:0}],[[.1,()=>{kit().drop(e);sfx.play('block_perfect',{at:e,force:true})}]])
    e.blaze_=1.7;e.flame_=null;await wait(.85);for(let i=0;i<6;i++){fx.burst(fight.chest(e).setY(e.pos.y+.3+.3*i),{count:26,color:i%2?'#ffb060':'#ff6a1c',speed:1.4,up:1.8,fall:-.9,life:1.2,size:.13,spread:.5});await wait(.05)}
    sfx.play('vanish',{at:e,volume:.7,rate:.8});e.hide(true);her.hide(false);her.at(e.pos.x,e.pos.z,e.goal);her.home=her.pos.clone();her.face0=e.goal;her.work='Idle_Loop';her.stop(0)
    await wait(.7);const all=N>=RITES.length;await Promise.all([speak('The Lady',all?'All seven burn. I have nothing left to give you.':'You know its name. Now finish it.'),wait(1.6)])
    P.play(still);pose(P,[{t:.5,lean:.45,bow:.25,hl:[.17,.76,.14],hr:[-.17,.76,.14],wl:.9,wr:.5},{t:1.1,lean:.45,bow:.25},{t:1.6,lean:0,bow:0,wl:0,wr:0,held:0}]);await wait(1.5)},
   prize(){const best=F()['wood:her']||0;if(N<=best)return again('');F()['wood:her']=N;grantPoint(best?(N-best)*WOOD.flameMore:WOOD.her,best?N+' flames now.':'You have beaten yourself.')}})
  e.die=()=>finish(true)
  // She gets up. You pull the wooden sword out of the ground. She burns, and it is you who steps out of the fire.
  const at=new V(h.stuck.position.x+.1,0,h.stuck.position.z+.62);at.y=land.world.height(at.x,at.z);land.go?land.go(at.x,at.z,toward(at,her.pos)):P.at(at.x,at.z,toward(at,her.pos));P.draw(false);P.calmFor=9;P.play(still);her.work='Idle_Loop';her.stop(.4);her.lift=0;her.face0=her.goal=toward(her.pos,at);film(P.pos,her.pos,{far:5});flames.forEach(f=>{f.on=false})
  await wait(.5);pose(P,[{t:.42,lean:.3,down:.08,bow:.15,hr:[-.1,.86,.56],wr:1},{t:.72,hard:true,hr:[-.1,.84,.56]},{t:1.1,hr:[-.3,1.2,.36],lean:-.04,down:0},{t:1.6,wr:0,held:0,lean:0}],[[.72,()=>{h.stuck.visible=false;wooden(P,true);P.draw(true);sfx.play('thump',{at:P,volume:.3,rate:1.5})}]])
  await wait(1);if(!met)await speak('The Lady','You want to be stronger. Good. One flame at a time.')
  for(let i=0;i<N;i++){flames.forEach(f=>{if(order.indexOf(f.n)===i){f.on=true;fx.burst(f.m.position.clone(),{count:24,color:flameOf(f.n).color,speed:1.6,up:1.8,fall:-.4,life:.9})}});sfx.play('soot_hum',{at:her,volume:.25+.05*i,rate:1.1+.1*i});await wait(.13)}
  q.lit=.05;await wait(1.15)
  fx.burst(her.pos.clone().setY(her.pos.y+1),{count:120,color:'#ff8a3a',speed:3.6,up:2,fall:-.8,life:1.1,size:.14,spread:.6});sfx.play('appear',{at:her,volume:.7,rate:.8});q.lit=0;her.hide(true);e.at(her.pos.x,her.pos.z,toward(her.pos,P.pos));e.hide(false);e.fx.gone.value=1;e.fadeIn=.8;e.blaze_=1.4;e.draw(true);e.play(still)
  await wait(1.5);e.blaze_=.8
  for(const a of q.acts)a.off();q.acts.clear();P.stop(.1);land.timers.push({f:()=>!land.busy,r:()=>{if(on===q)meet()}})})

 land.systems.push(dt=>{
  flying(dt);const q=on;if(!q)return
  // Other clothes from the menu in the middle of it: the wood stays in your hand.
  if(q.held&&!P.sword.userData.wood)wooden(P,true);if(P.sword.userData.wood)q.held=true
  // The fire climbs up her before she is somebody else.
  if(q.lit){q.lit=Math.min(1,q.lit+dt*.95);const b=q.her||(q.her=land.people.find(p=>p.name==='the Lady of Seven Flames'));if(b){const n=Math.ceil(dt*60*q.lit*2);for(let i=0;i<n;i++)fx.flame(new V(b.pos.x+rnd(-.26,.26),b.pos.y+rnd(.05,1.5*q.lit),b.pos.z+rnd(-.26,.26)),dt,{size:.7+.6*q.lit,rate:26})}}
  q.tick?.(dt);if(!q.over&&!land.busy&&(P.dead||P.boat||flat(P.pos,q.A)>WOOD.far||!fight.enemies.includes(q.e)))quit()})
 return land.sparring={get on(){return on},old,lady,quit,back,offers,WOOD}
}
