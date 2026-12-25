// The circle duel (Jonathan, 2026-12-24: "if you just attack etc, it blocks all and kills you fast. but if you play the boss… then suddenly there's a circle you can
// press… he has the sword over head ready to slash. press circle and you dash under him cutting him… the last cut severs his body").
// Three answers, and no other way through him:
//  △ for what comes from above.
//  ✕ for what comes from below. Not a dash: the sword goes round, point down, and turns it aside at the height of your knees.
//  ○ when his sword stands over his head: in under it, across his stomach, out behind him.
// He turns every other cut and pays you back for it at once. Answer enough of his and he raises the sword. The ring round the mark runs out in the moment it comes down.
// Who fights like this: the Headsman (headsman.js, five cuts) and one of the clans' men who comes after you on the road (clanduel.js, three).
import * as THREE from 'three'
import {move} from './fighter.js'
import {moves} from './player.js'
import {blows,parried,guard,hop} from './enemy.js'
import {S,CUT,teach,back} from './schools.js'
import {POSE,pose} from './stances.js'
import {blockTime,FAIR} from './fair.js'
import {kept} from './kept.js'
import * as sfx from './sfx.js'
const V=THREE.Vector3,PI=Math.PI,rnd=(a,b)=>a+(b-a)*Math.random(),pick=l=>l[Math.random()*l.length|0]
export const RING={
 // What he strings together, the more he has bled: h from above, m straight down, x from below, p the point at your belly.
 sets:[['h','hh','x','hx'],['hx','xh','hhx','hp'],['xxh','hxh','hhxx','pxh'],['hxhx','xhhxh','mxxh'],['hxxhxh','xhxhx','mhpxh']],
 need:[2,3,3,4,4],            // so many of his blows answered, and he raises it
 up:[1.35,1.2,1.05,.95,.85],  // how long it stands there before it starts to come down
 down:.42,                    // and how long it takes (you can still go under it)
 late:.09,                    // less than this and it has you
 fake:.3,                     // from the third part on: he raises it, and it comes from below
 first:.86,then:.6}           // how long you see a blow coming: the first of a string, the ones after it
// ---------------- his pictures ----------------
const LOW={
 r:[S([-.48,-.8,-.22],[-.62,-.42,-.66],{turn:-.95,lean:.34,drop:.15,lead:'L',len:.5}),S([-.02,-.72,.56],[.12,-.42,.9],{lean:.4,len:.62,drop:.21,turn:-.05}),S([.46,-.66,.14],[.92,-.2,-.25],{turn:.85,lean:.32,len:.6,drop:.19})],
 l:[S([.3,-.82,-.06],[.66,-.42,-.6],{turn:.9,lean:.34,drop:.15,len:.5}),S([-.1,-.72,.56],[-.1,-.42,.9],{lead:'L',lean:.4,len:.6,drop:.21}),S([-.66,-.62,.06],[-.94,-.18,-.24],{turn:-.75,lead:'L',lean:.32,len:.58,drop:.19})],
 p:[S([-.36,-.6,-.16],[.04,.0,1],{turn:-1,drop:.2,lead:'L',len:.52,lean:.1}),S([-.06,-.52,.66],[0,-.05,1],{turn:.35,lean:.36,len:.8,drop:.28}),S([-.06,-.55,.63],[0,-.09,1],{turn:.35,lean:.38,len:.8,drop:.29})]}
Object.assign(POSE,{
 // Both hands over his head, and nothing in front of him any more.
 ringhigh:S([-.05,.39,.05],[0,.84,-.54],{drop:-.01,lean:-.13,len:.42,wide:.26,lead:'L'}),
 ringlow:S([-.47,-.8,-.2],[-.5,-.44,-.74],{turn:-.8,lean:.2,drop:.12,lead:'L',len:.46})})
const HIGH=POSE.ringhigh
// It came down where you were. You were not there.
const hold=(o={})=>S([-.32,-.84,.3],[-.2,-.92,.3],{lean:.74,drop:.15,turn:-.1,len:.44,wide:.24,left:[.08,-.5,.3],...o})
export const WOUND=(rest,L=1.3)=>({...move([[L,'Sword_Idle',0,L]],{grip:1,fade:.04,sweep:[.06,.24]}),keys:[[0,HIGH],[.05,{...HIGH,lean:-.2}],[.18,S([-.06,-.5,.58],[0,-.24,1],{lean:.44,len:.7,wide:.3,drop:.24}),'in'],[.27,S([-.05,-.92,.44],[0,-.64,.76],{lean:.66,len:.72,wide:.3,drop:.28}),'out'],[.5,hold({side:.07}),'io'],[.74,hold({side:-.06,lean:.68}),'io'],[.98,hold({side:.04,lean:.6,drop:.12}),'io'],[L,rest,'io']]})
// ---------------- yours ----------------
const GUARD=S([-.16,-.42,.38],[-.03,.5,.86],{drop:.09,len:.34})
const turned=(a,b)=>({...move([[.54,'Sword_Idle',0,.54]],{free:.3,chain:.24,grip:1,fade:.04,sweep:[.03,.2]}),low:true,keys:[[0,a],[.045,a,'out'],[.19,b,'out'],[.32,{...b,drop:b.drop+.02}],[.54,GUARD,'io']]})
// The point looks at the ground, the flat of the blade takes it, and it goes out to the side.
const TURN={
 r:turned(S([.12,-.27,.42],[.24,-.95,.18],{turn:.36,drop:.17,lean:.05,len:.48}),S([.4,-.3,.28],[.84,-.46,.26],{turn:.66,drop:.2,lean:.1,len:.52})),
 l:turned(S([-.3,-.25,.4],[-.24,-.95,.18],{turn:-.36,drop:.17,lean:.05,len:.48,lead:'L'}),S([-.62,-.28,.24],[-.88,-.42,.2],{turn:-.7,drop:.2,lean:.1,len:.52,lead:'L'})),
 p:turned(S([-.02,-.22,.46],[.1,-.98,.14],{turn:.1,drop:.15,lean:.02,len:.46}),S([-.44,-.3,.36],[-.74,-.6,.3],{turn:-.5,drop:.18,lean:.08,len:.5}))}
// In under it. contact: when your blade is in the middle of him.
const DIVE={cut:.15,L:1.12},dive={...move([[DIVE.L,'Sword_Idle',0,DIVE.L]],{free:.78,chain:.78,grip:1,fade:.03,sweep:[.05,.34]}),pass:true,under:true,
 keys:[[0,S([.26,-.5,.04],[.46,-.08,-.88],{turn:.86,lean:.44,drop:.36,lead:'L',len:.62})],[.06,S([.28,-.42,.02],[.44,-.02,-.9],{turn:.95,lean:.52,drop:.5,lead:'L',len:.7}),'out'],[DIVE.cut,S([.0,-.08,.6],[.56,.06,.83],{turn:.12,lean:.52,len:.8,drop:.52}),'in'],
  [.27,S([-.44,-.04,.42],[-.84,.1,.5],{turn:-.52,lean:.48,len:.92,drop:.55,left:[.42,-.5,-.36]}),'out'],[.52,S([-.48,-.02,.36],[-.88,.12,.4],{turn:-.56,lean:.45,len:.92,drop:.54,left:[.43,-.52,-.38]})],[.84,S([-.42,-.42,.26],[-.6,-.1,.7],{turn:-.3,lean:.2,len:.5,drop:.24,left:[.3,-.6,-.1]}),'io'],[DIVE.L,GUARD,'io']]}
const blood='#d8261c'
// A blow from below. side: r, l, or p for the point at your belly.
export const lowCut=(e,w,side,o)=>{const [a,b,c]=LOW[side],q=w-.15,m=blows.cutA(w,{reach:3,next:.26,...o}),L=Math.max(m.length||0,w+.62),rest=POSE[e.school?.side]||GUARD;delete m.k
 return Object.assign(m,{cross:side,segments:[[L,'Sword_Idle',0,L]],length:L,grip:1,pair:!!e.school?.pair,fade:.1,sweep:side==='p'?null:[q,w+.12],keys:[[0,a],[q*.62,a,'out'],[q,{...a,turn:a.turn*1.08,lean:a.lean+.03}],[w,b,'in'],[w+.11,c,'out'],[w+.34,{...c,drop:c.drop+.02}],[L,rest,'io']]})}
// ✕ against it: the point goes down and round, and takes it at the height of your knees. False: nothing of his is coming from below, and the button is a dash as always.
export const able=P=>!(P.dead||P.grabbed||P.boat||P.move===moves.hurt&&P.t<.16||P.move===moves.execute||P.locked)
export function aside(fight,e){
 const P=fight.player,b=e.blow,d=e.pos.clone().sub(P.pos).setY(0);if(!e.attacking||!b?.cross||fight.clash||d.length()>6.5)return false
 if(!able(P))return true
 const win=fight.win(e),early=e.left>win+.06;if(early){if(P.stamina<1){fight.broke?.();return true}P.stamina=Math.max(0,P.stamina-1)}
 fight.answered(e,'Space');const s=Math.max(.06,Math.min(.1,e.left));e.hurry=Math.max(1,e.left/s);e.due_=s;d.lengthSq()<1e-4?d.set(0,0,1):d.normalize()
 P.ready();P.play(TURN[b.cross]);P.goal=Math.atan2(d.x,d.z);P.pressed=P.queued=null;P.safe=Math.max(P.safe,.24);e.turned_=true
 fight.clash={e,t:s,perfect:!early,sharp:!early&&e.left<=win*FAIR.sharp,tight:false,low:true,from:e.pos.clone(),to:P.pos.clone().addScaledVector(d,1.35*e.span).setY(e.pos.y)};return true}
// The movement alone: from where you stand, under his arms and out behind him. at(): your blade is in him. For him it is up to you what follows.
export function under(fight,e,at){
 const P=fight.player,d=e.pos.clone().sub(P.pos).setY(0),l=Math.max(.6,d.length()),z=e.size||1;d.normalize();const r=new V(d.z,0,-d.x)
 P.ready();P.pressed=P.queued=null;P.play(dive);P.goal=Math.atan2(d.x,d.z);P.yaw=P.goal;P.safe=Math.max(P.safe,1.15);P.lean=1;P.afterBlock=0
 const way=d.clone().multiplyScalar(l+1.7+.5*z).addScaledVector(r,-.42*z);P.freeze(way.clone(),7);P.reach(way.length(),way.clone().normalize(),.03,.31)
 sfx.play('dash',{at:P,volume:.8});sfx.play('swing_heavy',{at:P,delay:.06,volume:.8});fight.slow=Math.max(fight.slow,.24)
 fight.later(DIVE.cut,()=>{if(e.dead!==undefined)return
  const c=fight.chest(e);c.y=e.pos.y+1.04*z;fight.freeze=Math.max(fight.freeze,.1);fight.shake=Math.max(fight.shake,.15);fight.slow=Math.max(fight.slow,.34);e.fx.flash.value=1
  const fx=fight.effects,out=r.clone().multiplyScalar(-1).addScaledVector(d,.5).normalize();fx.slash(c,.04,{length:5.2,width:.075,color:'#ffece4',life:.3});fx.slash(c,.1,{length:3.2,width:.16,color:'#ff4a38',life:.38});fx.burst(c,{count:80,color:blood,speed:6.5,dir:out,up:.6,fall:2.4,life:.8,size:.1});fx.burst(c,{count:30,color:blood,speed:3,dir:d,up:1.4,fall:3,life:.9,size:.08})
  for(let i=0;i<46;i++)fx.blood?.one?.(c.clone(),out.clone().multiplyScalar(1+4*Math.random()).addScaledVector(d,(Math.random()-.2)*2.4).setY(.4+2.2*Math.random()),.012+.04*Math.random()**2)
  sfx.play('cut_deep',{at:e});sfx.play('blood',{at:e,delay:.05,volume:.8});at?.()})
 // Your knee and your heel in the dirt.
 fight.later(.33,()=>{for(let i=0;i<3;i++)fight.effects.burst(P.pos.clone().addScaledVector(d,-.3*i).setY(P.pos.y+.08),{count:12,color:'#8d8370',speed:1.6,up:.8,fall:.8,life:.6,size:.1})})
}
// What the Headsman leaves you (kept.js): the same way in, under any red blow that comes down on you. Not under his great attack, and not under what he throws.
export function wayUnder(fight,gore){
 const P=fight.player,far=e=>Math.hypot(e.pos.x-P.pos.x,e.pos.z-P.pos.z),open=e=>{const b=e.blow;return kept('lone')&&e.attacking&&!!b?.red&&!b.parry&&!b.ranged&&!b.summon&&!b.grabs&&!b.stay&&e.dead===undefined&&!e.fake&&!e.ally&&!e.foe&&!e.circle_&&!e.kneels&&!e.sig_&&!e.away_&&e.solid&&e.left<Math.max(.6,fight.redWin(e)+.1)&&e.left>.05&&far(e)<4.4+(e.cross_||b.run||b.rush?2.6:0)&&Math.abs(e.pos.y-P.pos.y)<1.6}
 fight.canUnder=e=>!(P.dead||P.grabbed||P.locked)&&open(e)
 fight.goUnder=()=>{if(P.dead||P.grabbed||P.boat||P.locked||P.move===moves.execute||fight.clash)return false
  const e=fight.enemies.filter(open).sort((a,b)=>far(a)-far(b))[0];if(!e)return false
  under(fight,e,()=>{const d=e.pos.clone().sub(P.pos).setY(0).normalize(),big=e.rank.boss||e.duel
   if(big){const c=Math.max(e.max*.05,2.4*fight.damage);e.pattern=null;if(e.hp<=c+1e-6){e.hp=0;e.die(d.negate(),false)}else{e.hp-=c;e.stun(1.2)}}
   else if(e.rank.captain){e.pattern=null;fight.wound(e,{contact:0,heavy:true,pierce:true,angle:0},{amount:e.max*.4});if(e.dead===undefined&&!e.kneels)e.stun(1.4)}
   else{fight.gore?.can(e)&&fight.gore.apart(e,'waist',P.pos,1.2);e.dead===undefined&&e.die(d.negate(),false)}});return true}}
// ---------------- the duel ----------------
// cuts: how many end it. left: how many of them are still to come (a won clash was one). hard: 0 to 1 (fair.js). n: how far you are (bounty.js level).
export function circle(e,fight,{school,cuts=5,left=cuts,hard=.5,n=0,haste=1,hold:[h0,h1]=[.6,1.1],hurt=[1,1.4],spite=2,sets=RING.sets,need=RING.need,up=RING.up,fake=RING.fake,fakeFrom=2,onCut,onRaise}={}){
 const P=fight.player,fx=fight.effects
 if(school)teach(e,school)
 e.circle_=true;e.kuso_=true;e.noCounter=true;e.duel=true;e.eager=true;e.upright=true;e.haste=haste;e.perfectWin=blockTime('samurai',hard);e.ring=2.2;e.rank={...e.rank,near:0};e.lame_=false
 e.form=(dt,up_,mv)=>pose(e,dt,up_,mv,e.stand_||'none')
 let mode='guard',t=0,T=rnd(h0,h1),well=left<cuts?1:0,lock=0,str='',pay=0,angry=0,faked=0,ring=0,cool=0,last_=''
 const far=()=>Math.hypot(e.pos.x-P.pos.x,e.pos.z-P.pos.z),away=()=>{const d=e.pos.clone().sub(P.pos).setY(0);return d.lengthSq()<1e-4?d.set(0,0,1):d.normalize()},part=()=>Math.min(sets.length-1,Math.round((cuts-left)*(sets.length-1)/Math.max(1,cuts-1)))
 const live=()=>e.aware&&e.dead===undefined&&!e.kneels&&!e.dying_&&!P.dead&&!e.held_by&&fight.enemies.includes(e),on=()=>live()&&!fight.truce&&!(P.hidden>0)
 const to=(m,s=0)=>{mode=m;t=0;T=s}
 // ---- his blows ----
 const low=(w,side,o)=>lowCut(e,w,side,o)
 const build=s=>{let side=1;return [...s].map((q,i)=>{const w=i?RING.then:RING.first,o={next:.24};side=-side
  return q==='x'?low(w,side<0?'r':'l',o):q==='p'?low(w+.08,'p',{...o,reach:3.4}):q==='m'?blows.over(w+.16,{...o,red:false,parry:false,big:true,reach:3}):side<0?blows.cutA(w,{...o,reach:3}):blows.cutB(w,{...o,reach:3})})}
 const strike=(s,o={})=>{str=s;last_=s;e.stand_=null;e.cross_=far()>2.4;e.begin(build(s).map(b=>Object.assign(b,o)));to('string')}
 const step=()=>{if(far()<3.2&&!e.move)back(e,away(),far(),hop)}
 const raise=()=>{faked=!faked&&cuts-left>=fakeFrom&&Math.random()<fake?1:0;e.pattern=null;e.rate=1;if(e.move)e.stop(.16);e.stand_='ringhigh';to('raise',faked?rnd(.4,.55):up[Math.min(up.length-1,cuts-left)]);ring=T+RING.down*FAIR.slow/haste;if(far()<2)e.reach?.(.6,away(),0,.2);sfx.play('sword_draw',{at:e,volume:.45,rate:.7});onRaise?.(!faked)}
 // What comes next when a string is over.
 const next=()=>{if(well>=need[Math.min(need.length-1,cuts-left)]){raise();return}e.stand_=null;to('guard',rnd(h0,h1)*(1-.07*(cuts-left)));step()}
 // ---- your three answers ----
 const can=()=>able(P)
 const win=()=>fight.win(e)
 // ✕. False: nothing of his is coming from below, and the button is a dash as always.
 const across=()=>on()&&aside(fight,e)
 const open_=()=>(mode==='raise'&&!faked&&t>.08||mode==='fall'&&e.attacking&&e.left>RING.late)&&far()<6.6
 // ○. False: he is not open, and the button means what it always means.
 const go=()=>{if(!on())return false
  if(!open_()){lock=.45;return false}
  if(lock>0||!can())return true
  fight.clash=null;e.answer=null
  // The last one: the picture takes over (lastcut.js, way 'under').
  if(left<=1){left=0;e.hp=.01;to('under',9);e.die(away(),true);return true}
  to('under',DIVE.cut+1.12);e.pattern=null;e.stand_=null;e.stop?.(.02);e.goal=Math.atan2(-away().x,-away().z);e.yaw=e.goal;e.play(WOUND(POSE[e.school?.side]||GUARD));under(fight,e,()=>lose());return true}
 const lose=()=>{left--;well=0;lock=0;e.hp=e.max*left/cuts;onCut?.(left,e)}
 const me=fight.circle={e,across,under:go,get mode(){return mode},get left(){return left},get part(){return part()},get faked(){return faked},raise,strike}
 // ---- the marks (fight.js ask) ----
 e.sigAsk_=()=>{if(!live())return undefined
  if(open_())return {key:'Q',kill:true,due:true,under:true,mark:1,left:Math.max(0,Math.min(1,1-(mode==='fall'?ring-(e.left-RING.late):t)/ring))}
  if(mode==='under'||mode==='raise'||mode==='fall')return null
  const b=e.blow;if(e.attacking&&b?.cross)return {key:'Space',due:e.left<=win()+.06};return undefined}
 // ---- what reaches him ----
 const struck=e.struck
 e.struck=function(d,from,o={}){
  if(!live())return struck.call(this,d,from,o)
  if(mode==='under')return 'passed'
  // His sword is up: cut at him now and it comes down on you.
  if(mode==='raise')T=Math.min(T,t+.02)
  else if(mode!=='fall'&&!this.attacking&&!(this.pattern&&this.beat<this.pattern.length-1)&&!(pay>0)){this.pattern=null;this.play(guard);pay=.15}
  return 'blocked'}
 e.stun=()=>{};e.strain=()=>{}
 // A blow of his that met your sword.
 e.deflected=from=>{
  const a=e.pos.clone().sub(from).setY(0).normalize(),more=e.pattern&&e.beat<e.pattern.length-1;if(!e.blow?.spite){well++;angry=0}
  if(more){e.play(parried,()=>e.follow()||0);e.reach(.3,a,0,.12);return false}
  e.pattern=null;e.rate=1;e.play(parried);e.reach(.45,a,0,.15);to('after',.12);return false}
 e.landed=()=>{well=Math.max(0,well-1);fx.burst(fight.chest(P),{count:20,color:blood,speed:4,life:.6})}
 e.damage=b=>(b?.spite?spite:b?.big?hurt[1]:hurt[0])*(.95+.04*n)
 // ---- his feet, while the sword waits ----
 e.pace_=()=>{const d=away(),f=far();if(mode==='raise')return {dir:d.negate(),speed:f>2.7?1.5:f>2.1?.6:0}
  if(mode==='guard'&&!e.move){const s=e.side;return {dir:new V(-d.z*s,0,d.x*s).addScaledVector(d,(3.9-f)*.55),speed:f>5.5?3:1.15}}return undefined}
 e.choose=()=>{}
 const body=()=>{if(e.dead!==undefined||P.dead||P.move?.pass||P.move===moves.execute)return;const r=1.25,dx=P.pos.x-e.pos.x,dz=P.pos.z-e.pos.z,d=Math.hypot(dx,dz);if(d<r&&d>1e-3){const k=(r-d)/d;P.pos.x+=dx*k;P.pos.z+=dz*k}}
 const update=e.update.bind(e)
 e.update=(dt,...a)=>{
  if(e.dead!==undefined||e.dying_||!fight.enemies.includes(e)){if(fight.circle===me)fight.circle=null;return update(dt,...a)}
  // What takes a tenth of him at once (the Rift) counts as one cut. Everything smaller he does not even notice.
  if(live()){const want=e.max*left/cuts;if(e.hp<want-e.max*.09&&mode!=='under'&&(cool-=dt)<=0){cool=2;left--;if(left<=0){left=0;e.die(away(),true);return}onCut?.(left,e)}e.hp=e.max*left/cuts;e.torment=0}
  e.wait=Math.max(e.wait,.6)
  if(!on()){if(live()&&mode!=='under'){if(mode!=='guard')to('guard',.7);e.stand_=null}return update(dt,...a)}
  t+=dt;lock-=dt
  // You cut at him. This is what he does with that, a little faster every time.
  if(pay>0&&(pay-=dt)<=0){pay=0;if(mode!=='raise'&&mode!=='fall'&&mode!=='under'&&!e.attacking){str='';e.pattern=null;e.stand_=null;e.cross_=far()>2.4;const w=Math.max(.34,.48-.035*angry++);e.begin([Object.assign(angry%2?blows.cutB(w,{big:true,reach:3.2,next:.2}):blows.cutA(w,{big:true,reach:3.2,next:.2}),{spite:true})]);to('string')}}
  if(mode==='guard'){if(!e.move){if(!str||t<.02){const l=sets[part()].filter(s=>s!==last_);str=pick(l.length?l:sets[part()])}
    e.stand_=/^[xp]/.test(str)?'ringlow':e.school?.side||null;if(far()<2.3&&t>.35)T=Math.min(T,t);if(t>=T&&far()<9)strike(str)}}
  else if(mode==='string'){if(!e.pattern&&!e.attacking&&!e.move){str='';next()}}
  else if(mode==='after'){if(t>=T){str='';next()}}
  else if(mode==='raise'){if(t>=T){e.stand_=null;if(faked){strike(pick(['x','p','x']));well=Math.max(well,need[Math.min(need.length-1,cuts-left)]-1)}
    else{e.cross_=far()>2.4;const b=blows.over(RING.down,{red:true,big:true,reach:3.2,next:.4});e.begin([b]);to('fall')}}}
  else if(mode==='fall'){if(!e.pattern&&!e.attacking){if(!e.move||t>1.1){well=Math.max(0,need[Math.min(need.length-1,cuts-left)]-2);str='';to('guard',rnd(h0,h1));step()}}}
  else if(mode==='under'&&t>=T){str='';to('guard',.75);step()}
  update(dt,...a);body()}
 // Somebody who is not there any more asks nothing of you (lastcut.js, clans.js stander).
 const remove=e.remove;e.remove=function(...a){if(fight.circle===me)fight.circle=null;return remove.apply(this,a)}
 return e}
