// The string (Jonathan, 2026-12-24: "I REALLY LIKED THAT SPACE F Q stuff on the fights. maybe some of the sin fights should be like that only slightly harder … maybe like some
// sequences of that. not always, but could be like a special power they do once in a while").
// Every other great attack of a Sin (signature.js) is this instead of his own, never the first one, and never the first Sin. It goes dark, nothing is to be heard, and then his blows come one
// after another and every one of them wants another button:
//  △ (F) from above, ✕ (SPACE) from below, the way the men with the ring fight (circle.js). Answer them and his sword goes up over his head: ○ (Q), in under it, out behind him.
// It is the deepest cut you can give a Sin. Let one through and the sword does not go up: he ends it with a red one.
import {blows} from './enemy.js'
import {FAIR} from './fair.js'
import {POSE} from './stances.js'
import {S} from './schools.js'
import {RING,WOUND,lowCut,aside,under,able} from './circle.js'
import {state} from './state.js'
import {name as key} from './keys.js'
import * as sfx from './sfx.js'
const rnd=(a,b)=>a+(b-a)*Math.random(),pick=l=>l[Math.random()*l.length|0],GUARD=S([-.16,-.42,.38],[-.03,.5,.86],{drop:.09,len:.34})
// sets: for each of the three parts of the fight, the strings he picks one from. A string is a list of rounds; every round ends with the sword over his head.
//  h from above, m straight down and heavy, x from below, p the point at your belly, a space: he waits, and you do not know how long.
// first, beat: seconds you have to read a blow, the first of a round and the ones after it. up: how long the sword stays up. fake: how often it goes up and comes from below instead.
// miss: so many may get through and he still opens. worth: the part of his health that one cut takes.
export const CHAINS={
 // Isamu. One gate, two leaves: always the same side twice.
 Wrath:{sets:[[['hhx'],['xxh'],['hxx']],[['hhxx'],['xxhh'],['hxxh']],[['hhxxh'],['xxhhx'],['hhxhh']]],first:.9,beat:.62,up:[1.3,1.2,1.1],fake:[0,0,0],miss:1,worth:.1},
 // Ren. The second half is the first one in the mirror.
 Envy:{sets:[[['hxxh'],['xhhx']],[['hhxxhh'],['xhxxhx']],[['hxhhxh'],['xhxxhx'],['xxhhxx']]],first:.86,beat:.59,up:[1.2,1.1,1],fake:[0,0,0],miss:1,worth:.1},
 // Daigo. From the sky, and the ground knows it.
 Gluttony:{sets:[[['mxm'],['xmm']],[['mxmx'],['xmxm']],[['mxmmx'],['xmmxm']]],first:.95,beat:.64,up:[1.15,1.05,.95],fake:[0,0,.2],miss:1,worth:.1},
 // Sōen. Still water: nothing, nothing, and then it is already there.
 Sloth:{sets:[[['x h x'],['h x h']],[['x hx h'],['h xh x']],[['x h xh x'],['hx x hh']]],first:.8,beat:.54,wait:[.3,1.15],up:[1.1,1,.9],fake:[0,.2,.3],miss:0,worth:.1},
 // Ayame. She does not stop turning, and after the first round there is a second one.
 Lust:{sets:[[['xhxh'],['hxhx']],[['xhxh','hxx'],['hxhx','xhh']],[['xhxhx','hxhh'],['hxhxh','xxhx']]],first:.8,beat:.54,up:[1.05,.95,.85],fake:[0,.2,.3],miss:0,worth:.07},
 // Masanori. All of theirs, one after the other.
 Pride:{sets:[[['hhxx','mxm'],['hxxh','xmx']],[['xhhx','x hxh'],['hhxxh','h xhx']],[['hxhhxx','x hxh x'],['xxhhxh','h xmx h']]],first:.76,beat:.5,wait:[.25,.9],up:[1,.9,.8],fake:[.15,.3,.4],miss:0,worth:.07}}
export function chain(k,name){
 const C=CHAINS[name];if(!C)return null
 const {e,P,fight}=k;let mode='',t=0,ring=1,through=0,faked=false,lock=0,said=false
 const away=()=>k.to().negate(),low=q=>q==='x'||q==='p'
 // A blow takes this many seconds, however fast he is: how fast this goes is written up there. (Skills that slow his tells still do.)
 const s=t=>t*(e.haste||1)/FAIR.slow
 const build=(str,first)=>{let side=Math.random()<.5?1:-1;return [...str].map((q,i)=>{const w=s(i||!first?C.beat:C.first),o={next:.2,reach:3};side=-side
  return q==='x'?lowCut(e,w,side<0?'r':'l',o):q==='p'?lowCut(e,w+.06,'p',{...o,reach:3.4}):q==='m'?blows.over(w+.1,{...o,red:false,parry:false,big:true}):side<0?blows.cutA(w,o):blows.cutB(w,o)})}
 const hold=q=>{e.stand_=low(q)?'ringlow':e.school?.high||'ringhigh'}
 // One round of it.
 function*round(str,first){
  through=0;const parts=str.split(' ')
  for(let i=0;i<parts.length;i++){const l=parts[i]
   // Before each one he stands still for a moment, and how he stands says where it comes from.
   mode='wait';hold(l[0]);k.w.walk=()=>({dir:k.to(),speed:k.far()>3?1.6:0});yield*k.wait(i?rnd(...C.wait):first?.62:.3);k.w.walk=null;if(!first&&!i&&k.far()<1.9)e.reach?.(.6,away(),0,.16)
   mode='string';e.cross_=k.far()>2.4;yield*k.blows(build(l,!i),{tail:.12})}}
 // His sword goes up. The ring round the mark runs out in the moment it comes down.
 function*raise(part){
  const up=C.up[part-1];faked=!faked&&Math.random()<C.fake[part-1]
  const lift=()=>{e.pattern=null;e.rate=1;if(e.move)e.stop(.14);e.stand_='ringhigh';if(k.far()<2)e.reach?.(.6,away(),0,.2);sfx.play('sword_draw',{at:e,volume:.5,rate:.7});k.w.walk=()=>({dir:k.to(),speed:k.far()>2.7?1.5:k.far()>2.1?.6:0})}
  if(faked){mode='raise';t=0;lift();yield*k.wait(rnd(.34,.5));k.w.walk=null;e.stand_=null;mode='string';through=0;yield*k.blows(build(pick(['x','p'])),{tail:.12});if(through>C.miss)return false;faked=false}
  mode='raise';t=0;lift();const fall=RING.down*FAIR.slow/(e.haste||1);ring=up+fall
  while(mode==='raise'&&t<up)t+=(yield)/k.pace
  k.w.walk=null
  if(mode==='raise'){mode='fall';e.stand_=null;e.cross_=k.far()>2.4;e.begin([blows.over(RING.down,{red:true,big:true,reach:3.2,next:.4})]);yield;while(mode==='fall'&&(e.attacking||e.move&&e.t<1.1))yield}
  if(mode!=='under')return null
  // He folds up over it. He has not fallen yet.
  yield*k.wait(1.15);e.wounded_=false;return true}
 const me={rest:.7,
  *run(part){
   const c=pick(C.sets[part-1].filter(l=>l!==me.last)),flags=state.flags;me.last=c;me.rest=.7;mode='wait';through=0;faked=false
   fight.circle={e,across:()=>(mode==='string')&&aside(fight,e),under:go};e.chained_=true
   // The first two times you are told what this is.
   if((flags.strings||0)<2&&fight.land_?.trial){flags.strings=(flags.strings||0)+1;said=true;fight.land_.trial('Answer every blow, then '+key('finish'),key('block')+' blocks high, '+key('dash')+' blocks low.')}
   k.light(.3,.6);k.w.hush=true;sfx.still(true);yield*k.come(6.4);yield*k.room(4.6)
   sfx.play('sword_sheathe',{at:e,volume:.7,rate:.7})
   for(let i=0;i<c.length;i++){
    yield*round(c[i],!i);if(k.w)k.w.hush=false;sfx.still(false)
    if(through>C.miss){yield*spite();return}
    const r=yield*raise(part);if(r===false){yield*spite();return}
    if(r===null)return
    me.rest=1.7}},
  // The mark over his head.
  ask(){
   if(open())return {key:'Q',kill:true,due:true,under:true,mark:1,left:Math.max(0,Math.min(1,1-(mode==='fall'?ring-(e.left-RING.late):t)/ring))}
   if(mode==='under'||mode==='raise'||mode==='fall')return null
   if(e.attacking&&e.blow?.cross)return {key:'Space',due:e.left<=fight.win(e)+.06}
   return undefined},
  // A blow of his that met your sword: the next one is already on its way.
  met(from){const a=e.pos.clone().sub(from).setY(0).normalize(),more=e.pattern&&e.beat<e.pattern.length-1
   if(more){e.play(k.parried,()=>e.follow()||0);e.reach(.3,a,0,.12);return false}
   e.pattern=null;e.rate=1;e.play(k.parried);e.reach(.4,a,0,.14);return false},
  hurt(){through++},
  clear(){mode='';e.chained_=false;e.wounded_=false;e.stand_=null;if(fight.circle?.e===e)fight.circle=null;if(said){said=false;fight.land_?.trial?.('')}}}
 // One got through: he does not stop to look at it.
 function*spite(){mode='string';me.rest=.5;k.tint('#ff3b2e');k.soon(true,.7);yield*k.wait(.14);e.cross_=k.far()>2.4;yield*k.blows([blows.over(s(.92),{red:true,big:true,reach:3})],{tail:.2});k.tint(k.ink)}
 const open=()=>(mode==='raise'&&!faked&&t>.08||mode==='fall'&&e.attacking&&e.left>RING.late)&&k.far()<6.6
 // ○. False: he is not open, and the button means what it always means.
 function go(){
  if(!open()){lock=performance.now()+320;return false}
  if(performance.now()<lock||!able(P))return true
  fight.clash=null;e.answer=null;mode='under';e.wounded_=true;e.pattern=null;e.stand_=null;e.stop?.(.02);const d=k.to();e.goal=e.yaw=Math.atan2(d.x,d.z);e.play(WOUND(POSE[e.school?.side]||GUARD))
  under(fight,e,()=>{if(e.dead!==undefined)return;const c=e.max*C.worth;if(e.hp<=c+1e-6){e.wounded_=false;e.hp=0;e.die(away(),true)}else{e.hp-=c;e.strain?.(.12)}});return true}
 return me}
