import * as THREE from 'three'
import {Fighter,move,follow,wrap} from './fighter.js'
import {sense} from './stealth.js'
import {has,armorHas} from './state.js'
import {ARMY} from './army.js'
import {perceive,spot,beat,join,gate,calm,lose,search} from './awareness.js'
import {EARLY,ease,wary} from './early.js'
import {FAIR} from './fair.js'
const V=THREE.Vector3
const common={rim:'#8d8676',steel:'#d7dde0',trail:'#ff8c70',lite:true}
// One blow: clip segments, when it lands and who it reaches.
// red: cannot be blocked. reach: meters. lane: half width of a straight thrust. next: when the following blow may start.
export const blow=(segments,window,o={})=>{const last=segments[segments.length-1];if(o.next)segments=[...segments,[o.next,last[1],last[3],last[3]]];return ({...move(segments,{contact:window,sweep:[window-.15,window+.12],fade:.12,attack:true}),window,reach:2.2,...o})}
const chopSlow=(w,o)=>{const k=w/.82;return blow([[.36*k,'Sword_Attack',.05,.278],[.29*k,'Sword_Attack',.278,.3],[.17*k,'Sword_Attack',.3,.47],[.16,'Sword_Attack',.47,.62],[.6,'Sword_Attack',.7,1.45]],w,{k:'over',...o})}
const cutA=(w,o)=>blow([[w*.69,'Sword_Regular_A',0,.13],[w*.31,'Sword_Regular_A',.13,.25],[.14,'Sword_Regular_A',.25,.433],[.65,'Sword_Regular_A_Rec',.1,.95]],w,{k:'a',...o})
const cutB=(w,o)=>blow([[w*.69,'Sword_Regular_B',0,.14],[w*.31,'Sword_Regular_B',.14,.29],[.16,'Sword_Regular_B',.29,.5],[.65,'Sword_Regular_B_Rec',.2,.98]],w,{k:'b',...o})
const over=(w,o)=>blow([[w*.5,'Sword_Regular_C',.25,.545],[w*.28,'Sword_Regular_C',.545,.56],[w*.22,'Sword_Regular_C',.56,.7],[.3,'Sword_Regular_C',.7,1.0],[.8,'Sword_Regular_C',1.1,1.95]],w,{k:'over',...o})
const thrust=(w,o)=>blow([[w*.35,'Sword_Dash_RM',0,.142],[w*.5,'Sword_Dash_RM',.142,.15],[w*.15,'Sword_Dash_RM',.15,.4],[.25,'Sword_Dash_RM',.4,.6],[.55,'Sword_Dash_RM',.9,1.53]],w,{k:'thrust',grip:.6,red:true,reach:4,lane:.75,sweep:null,...o})
const throwKnife=w=>blow([[w*.6,'OverhandThrow',0,.2],[w*.4,'OverhandThrow',.2,.34],[.2,'OverhandThrow',.34,.6],[.45,'OverhandThrow',.9,1.33]],w,{grip:0,ranged:true,reach:13,sweep:null})
const grab=w=>blow([[w*.55,'Zombie_Scratch',.1,.5],[w*.2,'Zombie_Scratch',.5,.54],[w*.25,'Zombie_Scratch',.54,.75],[.3,'Zombie_Scratch',.75,1.05],[.7,'Zombie_Scratch',1.05,1.79]],w,{grip:0,red:true,grabs:true,reach:1.9,sweep:null})
// Spear work. poke: a short straight jab that can be blocked. sweep: the shaft swung wide and low, red, dash out of the circle.
const poke=(w,o)=>blow([[w*.4,'Sword_Dash_RM',0,.142],[w*.45,'Sword_Dash_RM',.142,.15],[w*.15,'Sword_Dash_RM',.15,.4],[.18,'Sword_Dash_RM',.4,.6],[.4,'Sword_Dash_RM',.9,1.3]],w,{grip:.6,reach:3.3,lane:.6,sweep:null,rush:3.5,spear:'poke',...o})
const sweep=(w,o)=>blow([[w*.72,'Sword_Regular_B',0,.14],[w*.28,'Sword_Regular_B',.14,.29],[.18,'Sword_Regular_B',.29,.5],[.7,'Sword_Regular_B_Rec',.2,.98]],w,{grip:.6,red:true,still:true,reach:2.7,spear:'sweep',...o})
// A guarded hop back to keep the point between you and him.
export const hop=move([[.1,'Sword_Block',0,.112],[.28,'Sword_Block',.112,.5],[.12,'Sword_Block',.65,.8]],{grip:.6,fade:.06,hop:true})
export const blows={chopSlow,cutA,cutB,over,thrust,throwKnife,grab,poke,sweep}
// Which spear move fits the distance. long: from reach. double: two pokes. sweep: when you are too close. hop: step back, then thrust.
// Tells (fight.js glint): blue = parry only (F at the last moment), red = dodge only, yellow = dodge or lose the sword. No colour: block.
// The long thrust is blue: hold F early and the point goes past the guard. The sweep is red.
const spearman={long:[thrust(.95,{spear:'long',red:false,parry:true})],double:[poke(.7,{next:.24}),poke(.52)],sweep:[sweep(1)],after:[thrust(.85,{spear:'long',red:false,parry:true})]}
const guardSpear={long:[thrust(.78,{spear:'long',red:false,parry:true})],double:[poke(.56,{next:.18}),poke(.42)],sweep:[sweep(.82)],after:[thrust(.72,{spear:'long',red:false,parry:true})],more:[[poke(.55,{next:.2}),sweep(.8)],[thrust(.82,{next:.35,spear:'long',red:false,parry:true}),thrust(.62,{spear:'long'})]]}
const dark={...common,rim:'#59605c',hat:'#3a3a36'}
// Captain strings: ~0.5 s from contact to contact.
const CAP={three:[cutA(.5,{next:.16}),cutB(.34,{next:.16}),cutA(.34)],red:[cutA(.5,{next:.16}),cutB(.34,{next:.2}),over(.62,{red:true,big:true})],blue:[cutB(.5,{next:.16}),cutA(.34,{next:.2}),thrust(.6,{red:false,parry:true,reach:3.6})]}
// Every soldier of the Shogun wears the same colors (army.js). How much armor shows his rank.
const army={...common,robe:ARMY.robe,body:ARMY.body,accent:ARMY.accent,hat:ARMY.hat,rim:ARMY.rim,steel:ARMY.steel,trail:ARMY.trail,set:'Army'}
// Spirits are a sick pale green, never white.
const wraith={robe:'#8fb08f',body:'#5f7c62',accent:'#b3cfa9',hat:'#82a385',rim:'#c2dcb8',steel:'#cfeec6',trail:'#a9e0a0'}
// A pattern is a list of blows. Deflecting one leads into the next. Deflecting the last leaves them open.
export const ranks=[
 {name:'Recruit',hp:2,rest:[1.1,2.2],pace:1.9,patterns:[[chopSlow(.82)]],look:{...army,robe:'#3d3f46',army:'recruit'}},
 {name:'Duelist',hp:3,rest:[.9,1.7],pace:2.3,skilled:true,patterns:[[cutA(.55)],[cutA(.55)],[cutA(.55,{next:.3}),thrust(.66,{red:false,parry:true,reach:3.4})]],look:{...army,army:'light'}},
 {name:'Heavy',hp:5,rest:[1.3,2.2],pace:1.6,skilled:true,armored:true,patterns:[[over(.69)],[over(.69)],[over(.86,{red:true,disarm:true,big:true})]],look:{...army,army:'heavy',size:1.2}},
 {name:'Spearman',hp:3,rest:[1.2,2.3],pace:2,far:3.4,near:4.6,spear:spearman,patterns:[spearman.long,spearman.double,spearman.sweep],look:{...army,army:'light',weapon:'spear'}},
 {name:'Knife Thrower',hp:1,rest:[1.4,2.6],pace:2.4,far:7.5,near:12,shy:true,patterns:[[throwKnife(.6)]],look:{...army,army:'light',weapon:'knives',size:.96}},
 // A captain is quick and strings three cuts with short gaps: F F F in rhythm, or dash out after the first. The last cut may be red (dash) or blue (parry late).
 {name:'Captain',hp:6,rest:[.8,1.4],pace:2.7,skilled:true,armored:true,captain:true,calls:true,patterns:[CAP.three,CAP.red,CAP.blue,[over(.62)],CAP.three],look:{...army,army:'captain',size:1.15,banner:'#a3271f'}},
 {name:'Hollow Guard',hp:2,rest:[1.2,2.2],pace:1.5,ghost:true,blinks:true,patterns:[[cutA(.7)]],look:{...common,...wraith,helmet:true,ghost:true}},
 {name:'Hollow Captain',hp:7,rest:[1.4,2.1],pace:1.6,ghost:true,blinks:true,splits:true,captain:true,skilled:true,patterns:[[cutA(.66)],[cutB(.62),cutA(.5)]],look:{...common,...wraith,robe:'#a1c19e',accent:'#c6e0ba',rim:'#d2ecc6',steel:'#dcf6d2',trail:'#bdeeb2',helmet:true,ghost:true,size:1.28,crest:'#c9e8b9'}},
 {name:'Drowned',hp:3,rest:[.8,1.8],pace:1.1,creeps:true,wet:true,patterns:[[grab(.85)]],look:{...common,robe:'#2c3f3d',body:'#1a2624',accent:'#45604a',hat:'#22302c',rim:'#3d574f',weapon:'none',bare:true,drips:true}},
 {name:'Masked',hp:2,rest:[1.6,2.4],pace:1.9,echoes:true,patterns:[[cutA(.78)]],look:{...common,robe:'#7f9a80',body:'#3e4a3f',accent:'#8a2f2a',hat:'#3e4a3f',rim:'#9fbb9a',steel:'#c4dcbc',mask:'#b9d2ae',bare:true}},
 {name:'Puppet',hp:4,rest:[.9,1.6],pace:1.7,jerks:true,armored:true,skilled:true,slowTurn:.7,patterns:[[cutA(.9)],[over(.95)]],look:{...common,robe:'#5f5a3a',body:'#77744a',accent:'#b5322e',hat:'#4a4630',rim:'#b5322e',mask:'#b4bd90',bare:true,cords:true}},
 {name:'Mourner',hp:1,rest:[9,9],pace:1.2,far:9,shy:true,wails:true,patterns:[],look:{...common,robe:'#a3c09f',body:'#62785f',accent:'#9fbb98',hat:'#9fbb98',rim:'#bcd6b4',weapon:'none',veil:'#b2cea9'}},
 {name:'Hatamoto',hp:5,rest:[.8,1.5],pace:2.5,skilled:true,armored:true,elite:true,patterns:[[cutA(.5,{next:.2}),cutB(.36,{next:.2}),cutA(.34,{next:.2}),cutB(.5,{red:true,big:true})],[cutB(.5,{next:.28}),cutA(.46,{next:.5}),over(.62)],[thrust(.78,{next:.3,red:false,parry:true}),cutB(.5)]],look:{...army,army:'elite',size:1.05}},
 {name:'Hunter',hp:4,rest:[.9,1.6],pace:2.6,skilled:true,elite:true,patterns:[[cutA(.54,{next:.3}),cutB(.5)],[cutB(.54)],[thrust(.85)]],look:{...common,robe:'#4f4740',body:'#211d1a',accent:'#8a6a3c',hat:'#2c2824',rim:'#5a4630',trail:'#ffb27a',set:'Hunter'}},
 {name:'Hunter Knives',hp:3,rest:[1.3,2.2],pace:2.6,far:6.5,near:12,shy:true,elite:true,patterns:[[throwKnife(.55)]],look:{...common,robe:'#4f4740',body:'#211d1a',accent:'#8a6a3c',hat:'#2c2824',rim:'#5a4630',weapon:'knives',set:'Hunter'}},
 {name:'Hatamoto Spear',hp:4,rest:[.9,1.7],pace:2.3,skilled:true,elite:true,far:3.4,near:4.8,spear:guardSpear,patterns:[guardSpear.long,guardSpear.double,guardSpear.sweep,...guardSpear.more],look:{...army,army:'elite',weapon:'spear',size:1.05}}
]
export const kind=Object.fromEntries(ranks.map((r,i)=>[r.name,i]))
const hurt=move([[.4,'Hit_Chest',0,.33]],{grip:.3,fade:.03})
export const bow=(t=1.5,answer)=>({...move([[t,'Idle_Loop',0,t]],{grip:0,fade:.2}),bow:true,answer})
export const guard=move([[.06,'Sword_Block',0,.112],[.22,'Sword_Block',.112,.5],[.25,'Sword_Block',.65,1.1]],{fade:.04})
// A feint: he jerks the blade up and steps in, then stops. Not a blow.
export const feint=move([[.1,'Sword_Block',0,.112],[.16,'Sword_Block',.112,.32],[.2,'Sword_Block',.65,.95]],{grip:.6,fade:.05,feint:true})
export const parried=move([[.16,'Hit_Chest',0,.2]],{grip:.5,fade:.03})
const open=move([[.3,'Hit_Chest',0,.33],[.85,'Crouch_Idle_Loop',0,.85]],{grip:.4,fade:.04,open:true})
const longOpen=move([[.3,'Hit_Chest',0,.33],[1.35,'Crouch_Idle_Loop',0,1.35]],{grip:.4,fade:.04,open:true})
// A swordsman who has lost his balance: on his feet, blade low. Bosses never crouch (tempo.js: upright).
const reel=move([[.3,'Hit_Chest',0,.33],[.85,'Idle_No_Loop',.1,.95]],{grip:0,fade:.05,open:true,reel:true})
export const blind=move([[.3,'Hit_Head',0,.3],[1.7,'Idle_No_Loop',0,1.7]],{grip:0,fade:.06,open:true})
const fall=move([[1.35,'Death01',.15,2.39]],{stay:true,grip:0,fade:.08})
export const thrown=move([[.7,'Hit_Knockback',.03,.83]],{stay:true,grip:0,fade:.05})
export const pinned=move([[9,'Hit_Chest',.2,.24]],{stay:true,grip:0,fade:.05})
const rise=move([[1.5,'LayToIdle',0,1.53]],{grip:0,fade:.01})

// Pieces that make a fighter recognizable from far away.
export function trim(prop,glyphs,std,look){
 const mat=(c,cell=[.03,.05],gap=.4)=>glyphs(std(c),{cell,gap,space:'rest'}),mesh=(g,m)=>new THREE.Mesh(g,m)
 if(look.crest){
  const s=new THREE.Shape();s.moveTo(0,-.02);s.quadraticCurveTo(.26,.06,.3,.34);s.quadraticCurveTo(.16,.12,0,.1);s.quadraticCurveTo(-.16,.12,-.3,.34);s.quadraticCurveTo(-.26,.06,0,-.02)
  const c=mesh(new THREE.ShapeGeometry(s),glyphs(new THREE.MeshBasicMaterial({color:look.crest,side:THREE.DoubleSide}),{cell:[.03,.05],gap:.55,space:'rest'}));c.position.set(0,.06,.13);this.hat.add(c)
 }
 // A captain carries a banner on his back, so he reads from far off.
 if(look.banner){const g=prop('spine003',mesh(new THREE.CylinderGeometry(.013,.013,1.55,5),mat('#2a211b')),[0,.62,-.2]),f=mesh(new THREE.BoxGeometry(.32,.62,.025),glyphs(new THREE.MeshBasicMaterial({color:look.banner}),{cell:[.03,.05],gap:.3,space:'rest'}));f.position.set(.17,.42,0);g.add(f);const mon=mesh(new THREE.BoxGeometry(.14,.14,.045),glyphs(new THREE.MeshBasicMaterial({color:'#e9e1cc'}),{cell:[.02,.03],gap:.3,space:'rest'}));mon.position.set(.17,.5,0);g.add(mon);g.parent.steady=1}
 if(look.mask){
  const g=new THREE.SphereGeometry(.125,14,10,0,Math.PI*2,0,Math.PI*.52).rotateX(Math.PI/2);const m=prop('head',mesh(g,glyphs(new THREE.MeshBasicMaterial({color:look.mask,side:THREE.DoubleSide}),{cell:[.03,.04],gap:.7,space:'rest'})),[0,.08,.06])
  for(const x of [-.045,.045]){const e=mesh(new THREE.BoxGeometry(.045,.012,.02),new THREE.MeshBasicMaterial({color:'#080808'}));e.position.set(x,.03,.115);m.add(e)}
  const hair=prop('head',mesh(new THREE.SphereGeometry(.135,14,10),mat('#1b1a19')),[0,.1,-.02]);hair.scale.y=1.05
 }else if(look.bare){const h=prop('head',mesh(new THREE.SphereGeometry(.13,14,10),mat(look.hair||'#201d1b')),[0,.11,-.015]);const k=mesh(new THREE.SphereGeometry(.05,8,6),h.material);k.position.set(0,.13,-.06);h.add(k)}
 // Old cuts, healed badly: across the chest, then the face, then the arm.
 if(look.scars)for(let i=0;i<look.scars;i++){const m=mesh(new THREE.BoxGeometry([.42,.17,.05][i],.022,.02),new THREE.MeshBasicMaterial({color:'#ff7a66'}));m.rotation.z=[.75,-.9,.3][i];prop(['spine003','head','spine003'][i],m,[[0,.04,.175],[.02,.07,.14],[-.1,-.1,.17]][i])}
 if(look.veil)for(let i=0;i<10;i++){const a=i/10*6.283,m=mesh(new THREE.PlaneGeometry(.17,.42),mat(look.veil===true?'#f0eee6':look.veil,[.02,.034],.2));m.material.side=THREE.DoubleSide;m.position.set(Math.sin(a)*.28,-.2,Math.cos(a)*.28);m.rotation.y=a;this.hat.add(m)}
 if(look.drips)for(let i=0;i<9;i++){const m=mesh(new THREE.ConeGeometry(.03,.5+.3*Math.random(),4),mat(i%2?'#42614a':'#1a2a28'));m.rotation.x=Math.PI;prop(i<5?'spine003':'head',m,[(Math.random()-.5)*.35,i<5?-.1:-.05,(Math.random()-.5)*.3])}
 if(look.cords)for(const b of ['handL','handR','head','footL','footR']){const m=mesh(new THREE.CylinderGeometry(.008,.008,5,4),new THREE.MeshBasicMaterial({color:'#c8352f'}));m.position.y=2.5;const p=prop(b,m,[0,0,0]);m.parent.upright=true}
}
Fighter.prototype.extra=trim

export class Enemy extends Fighter{
 static fall=fall
 constructor(scene,kit,rank){
  const r=typeof rank==='number'?ranks[rank]:rank.look?rank:{...ranks[rank.kind],...rank.over}
  super(scene,kit,r.look)
  this.rank=r;this.hp=this.max=r.hp;this.level=r.level??rank;this.name=r.name;this.side_='foe'
  this.draw(true);this.guard=r.creeps||r.wails?0:1;this.wait=.6+Math.random();this.side=Math.random()<.5?-1:1;this.ring=(r.far||2.7)+Math.random()*1.1;this.gone=0;this.fadeIn=0
  this.aware=true;this.rate=1;this.calm=0;this.mode=r.ghost?'mist':''
 }
 // How far blows carry. A Sin looks larger than it reaches.
 get span(){return this.rank.span||this.size}
 get blow(){return this.move?.attack?this.move:null}
 get attacking(){return !!this.blow&&this.t<this.blow.contact&&!this.fake}
 // Seconds until the blow lands (9 while there is none). A rush lands when he reaches you, not when he has run past you (heaven.js early_).
 get left(){const b=this.blow;return b?(b.contact-this.t-(b.run?this.early_||0:0))/this.rate:9}
 get window(){return this.blow.window/this.rate}
 get opened(){return !!this.move?.open}
 get solid(){return !(this.lift>.8)&&(!this.rank.ghost||this.mode!=='mist'||this.opened||!!this.blow||this.move===hurt)}
 begin(pattern){
  const list=this.rank.patterns;this.pattern=pattern||list[Math.floor(Math.random()*list.length)];this.beat=0
  if(this.rank.blinks&&!this.fake&&!this.mid){this.mode='blink';this.blinkT=0;return}
  this.swing()
 }
 swing(){
  const b=this.pattern[this.beat]
  // A bow in the middle of a string is not a blow. Cutting into it is answered.
  if(b.bow){this.rate=1;this.mode='';this.play(b,()=>this.follow());return}
  this.play(b);this.hurry=0;this.struckYet=false;this.mode='';this.took_=0;this.soft_=0
  // Skills and Fear give the player more time to read the blow.
  let k=1;if(has('Between Blows'))k+=this.beat?.16:.08;if(has('Still Point'))k+=.08;if(armorHas('Fear'))k+=.06;if(this.slowed)k*=1.2
  // The first hours are slower (early.js).
  k*=1+EARLY.slow*ease(this)
  // Whoever is fought like a duel gives you more time to see it coming (fair.js).
  if(this.eager)k*=FAIR.slow
  this.rate=(this.haste||1)/k
 }
 // A string goes on whether its last blow was blocked or missed.
 // Spear men choose by distance and step back when you are inside the point.
 choose(p){
  const S=this.rank.spear;if(!S||this.fake)return this.begin()
  const d=this.pos.distanceTo(p.pos),pick=a=>a[Math.floor(Math.random()*a.length)]
  if(d<2.3&&!(this.hopped>0)&&Math.random()<.6){const away=this.pos.clone().sub(p.pos).setY(0).normalize();this.hopped=2.5;this.pattern=null;this.rate=1;this.mode='';this.play(hop,()=>{if(this.dead===undefined&&!this.move)this.begin(S.after)});this.reach(1.7,away,0,.34);return}
  this.begin(d<2.9?pick([S.sweep,S.sweep,S.double]):pick([S.long,S.double,...(S.more||[])]))
 }
 follow(){if(this.pattern&&++this.beat<this.pattern.length&&this.dead===undefined){this.swing();return true}this.pattern=null;return false}
 struck(damage,from,{lethal,heavy,pierce,holy,third}={}){
  const away=this.pos.clone().sub(from).setY(0).normalize(),r=this.rank
  if(!this.solid&&(!holy||this.lift>.8))return 'passed'
  if(this.move?.bow&&this.move.answer&&this.aware&&!lethal){this.pattern=[this.move.answer];this.beat=0;this.swing();this.scorned?.();return 'blocked'}
  const behind=away.x*Math.sin(this.yaw)+away.z*Math.cos(this.yaw)>.35
  if(r.jerks&&behind)lethal=true
  // soft_: his string has just come to nothing. That is the moment to cut (fight.js meet).
  // turn_: a duelist takes this one on the blade, also in the middle of a blow of his own (tempo.js).
  // (A soldier who has just been cut gets his blade up again after a moment: you cannot keep him from it by cutting on and on.)
  const opened=!this.turn_&&(this.opened||this.move===hurt&&(this.duel||this.t<.2)||this.soft_>0||(!!this.blow&&!r.boss))
  if(r.boss&&lethal){lethal=false;damage=Math.max(damage,2)}
  if(!lethal&&!pierce&&!opened&&!this.slowed&&(!heavy||r.boss)&&this.aware&&(this.turn_||r.skilled&&(!r.armored||r.boss)||wary(this))){
   if(!this.blow&&!(this.eager&&(this.move===guard||this.move?.like===guard))){this.rate=1;this.play(guard)}this.reach?.(.25,away,0,.15);this.wait=Math.min(this.wait,this.eager?0:r.captain?.1:.35);return 'blocked'}
  if(r.armored&&!r.boss&&!opened&&!pierce&&!lethal&&!heavy&&!third)damage*=.5
  this.took_=(this.took_||0)+1;this.hp=lethal?0:this.hp-damage;this.fx.flash.value=.9;this.aware=true;this.search_=this.trail_=null
  if(this.hp<=0.01){this.spine_=behind;this.die(away,heavy);this.spine_=false;return 'killed'}
  if((!r.armored||this.move?.open)&&!r.boss){if(!this.move?.open){this.play(hurt);this.pattern=null;this.wait=Math.max(this.wait,.5)}if(!this.slide||this.move===hurt)this.reach(.35,away,this.t,this.t+.15)}
  return 'hit'
 }
 die(away=new V(Math.sin(this.yaw),0,Math.cos(this.yaw)).negate(),heavy){
  this.hp=0;this.dead=0;this.broken=!!heavy;this.pattern=null;this.rate=1;this.mode=''
  // Cut down from behind he does not turn round for it: he goes on the way he was going (falls.js onward).
  if(!(this.spine_&&this.onward?.(away,heavy))){this.play(heavy?thrown:fall);this.goal=Math.atan2(-away.x,-away.z);this.reach(heavy?1.6:.5,away,0,.35)}
  this.onDeath?.(this)
 }
 stun(seconds=1.15){this.pattern=null;this.rate=1.15/seconds;this.mode='';this.play(this.upright?reel:has('Iron Wrist')?longOpen:open)}
 deflected(from){
  const away=this.pos.clone().sub(from).setY(0).normalize()
  if(this.pattern&&this.beat<this.pattern.length-1){this.play(parried,()=>this.follow()||0);this.reach(.3,away,0,.12);return false}
  this.pattern=null;this.rate=this.rank.openRate||1;this.play(this.upright?reel:has('Iron Wrist')?longOpen:open);this.reach(.6,away,0,.2);this.wait=.4;return true
 }
 update(dt,player,time,wind,fight){
  this.fx.flash.value*=1-follow(.05,dt)
  if(this.haunt&&!this.hush_&&this.dead===undefined&&fight){this.haunt(dt,fight.effects,time);for(const [g,v,x] of this.turning)g.rotation[x]+=v*dt}
  const target=this.aimAt||(this.foe&&this.foe.dead===undefined&&!this.foe.remove_?this.foe:player),r=this.rank
  const to=target.pos.clone().sub(this.pos).setY(0),far=to.length();to.normalize()
  // Round a bank too steep to climb, or a house, instead of pressing into it (world.js detour). Only on his way to somebody: whoever swings, stares or flees looks where he must.
  this.way_=this.dead===undefined&&this.aware&&!this.move&&!this.spot_&&!(this.fleeing>0)&&Fighter.world?.detour?.(this,target.pos,far)||null;if(this.way_)to.set(this.way_.x-this.pos.x,0,this.way_.z-this.pos.z).normalize()
  const face=Math.atan2(to.x,to.z),turn=r.slowTurn
  this.backward=false;if(this.hopped>0)this.hopped-=dt;if(this.soft_>0)this.soft_-=dt;if(this.slowed)this.slowed=Math.max(0,this.slowed-dt)
  if(this.dead!==undefined){
   this.dead+=dt;this.tick(dt);this.look(dt,.1)
   // Ghosts burst at once. Water takes the drowned. People stay a while.
   const [a,b]=r.ghost?[.02,.35]:r.wet?[.5,.8]:[this.keep||4,1.2]
   this.gone=Math.max(0,(this.dead-a)/b);this.fx.gone.value=Math.max(this.gone,r.ghost?.2:0)
  }else if(this.mode==='blink'){
   // Vanish, then return behind the player.
   this.blinkT+=dt;const p=this.blinkT;this.speed=0
   if(p<.35)this.fx.gone.value=p/.35
   else if(!this.mid){this.mid=true;const a=player.yaw+(this.spot??0)+Math.PI+(Math.random()-.5)*.5;this.pos.set(player.pos.x+Math.sin(a)*2.3,player.pos.y,player.pos.z+Math.cos(a)*2.3);this.yaw=this.headYaw=this.goal=Math.atan2(player.pos.x-this.pos.x,player.pos.z-this.pos.z);this.sure=null;for(const c of this.cloths)c.first=true;fight?.puff(this,10)}
   else{this.fx.gone.value=Math.max(0,1-(p-.35)/.25);if(p>.6){this.mid=false;if(this.pattern)this.swing();else this.mode=r.ghost?'mist':''}}
   this.look(dt,.05)
  }else if(this.spot_&&beat(this,dt,player,fight,face,time)){
   // The beat after he sees you (awareness.js): he stands and stares.
  }else if(this.move){
   this.speed=0;this.vel.set(0,0,0)
   const b=this.blow;if(this.move.bow)this.goal=face
   if(b&&this.t<b.contact){
    const left=this.left
    if(left>(b.lock||(b.red?.2:.14)))this.goal=face
    const want=far-(b.ranged?0:b.lane?2.4:1.45)*this.span
    if(!b.ranged&&!b.still&&left>.03&&want>0){// Out of his guard he crosses the ground between you in one leap, at the end of the wind-up.
    const s=Math.min(want,(this.cross_&&!b.rush&&this.beat===0?left<.3?Math.max(7,want/Math.max(.04,left-.05)):1:b.rush||(left<.25?6.5:this.eager?4:2.6))*dt);this.pos.addScaledVector(b.lane&&left<.2?new V(Math.sin(this.goal),0,Math.cos(this.goal)):to,s);this.vel.copy(to).multiplyScalar(s/dt)}
   }
   this.look(dt,turn||.08)
   let k=(this.hurry||1)*this.rate
   // Hurried to meet your blade (fight.js block): straight to where the cut begins, and then all of the cut.
   // (There is no time for a whole turn then: the same cut without it.)
   if(this.due_>0&&b&&this.t<b.contact){if(b.plain){this.turnBack=(this.turnBack||0)+(this.turned||0);b.keys=b.plain;b.plain=null;b.sweep=[b.contact-.15,b.contact+.12]}const c=Math.min(b.contact-.04,b.sweep?.[0]??b.contact-.14);if(this.t<c)this.t=c;k=(b.contact-this.t)/Math.max(dt,this.due_);this.due_-=dt}else this.due_=0
   // Puppets freeze partway through, then drop the rest of the swing at once.
   if(r.jerks&&b&&this.t<b.contact&&!this.hurry){const q=this.t/b.contact;k*=q>.3&&q<.5?.35:1.15}
   const was=this.move;this.tick(dt*k)
   if(b&&this.move===b&&this.t>b.contact+(b.next??.28)&&this.pattern&&this.beat<this.pattern.length-1)this.follow()
   else if(!this.move&&was===b){this.pattern=null;if(!this.duel)this.soft_=.45;if(r.ghost)this.mode='mist'}
   if(!this.attacking&&!this.hurry_)this.hurry=0
   if(!this.move&&r.ghost)this.mode='mist'
  }else if(this.fleeing>0){
   // Broken by an execution: he keeps running and is never seen again. For the camp he counts as beaten.
   if(this.routed){this.fleeing=1;this.routed+=dt;const left=this.routed>3&&far>22||this.routed>9;this.fx.gone.value=Math.max(this.fx.gone.value,left?1:0);if(left){this.dead=99;this.gone=1;fight.onRout?.(this)}}
   else this.fleeing-=dt;this.locomote(dt,{dir:to.clone().negate(),speed:this.pace.run*.9,run:1,sneak:0},undefined,.16)
  }else if(!this.aware){
   if(this.awareSeen_)calm(this);this.time_=time
   // A fight going near him: he joins at once (awareness.js). Scripted watchers (their own patrol) are left alone.
   if(this.search_){if(!search(this,dt,player,far,fight,time,Fighter.world,sense,has)&&!this.aware)this.patrol(dt,player,far,fight)}
   else if(!join(this,dt,player,fight,time,this.patrol===Enemy.prototype.patrol))this.patrol(dt,player,far,fight)
  }else if(target===player&&lose(this,dt,player,far,fight)){
   // You got away from him (awareness.js).
  }else if(gate(this,dt,player,fight,face,target,time)){
   // Turning to a fight he just joined, or not yet in the frame (awareness.js).
  }else{
   // While you decide about a man on his knees, or finish somebody, he stands and watches (truce.js).
   const halt=!!fight?.truce;this.wait-=dt*(this.calm>0||halt?0:1);this.calm-=dt
   const dir=new V(),gap=this.way_?Math.max(.4,far-this.ring):far-this.ring
   if(gap>.35)dir.copy(to)
   else{dir.set(to.z*this.side,0,-to.x*this.side).addScaledVector(to,gap*1.2);if(gap<-.5)this.backward=true}
   dir.normalize()
   const gone=player.dead||player.hidden>0
   const stalk=r.boss&&r.sin&&r.sin!=='Wrath'
   // A man with a school walks its way while he holds his guard (schools.js).
   const step=!gone&&!halt&&this.pace_?.(dt);if(step)dir.copy(step.dir)
   const speed=step?step.speed:gone||halt||this.still_?0:stalk||this.eager?(gap>.35?(this.eager&&this.wait<.35?this.pace.run*.85:r.pace*(gap>4?1.5:1)):.55):r.shy&&gap<-2?this.pace.run*.55:gap>.35?(gap>4&&!r.creeps?this.pace.run*.8:r.pace):.55
   this.locomote(dt,{dir,speed,run:(stalk||step)&&!(this.eager&&this.wait<.35)?0:speed>1.5?Math.min(1,(speed-1.2)/3):0,sneak:r.creeps?.6:0},face,turn||.16)
   if(r.ghost)this.mode='mist'
  }
  if(r.ghost&&this.dead===undefined&&this.mode!=='blink'){const want=this.solid?0:.42;this.fx.gone.value+=(want-this.fx.gone.value)*follow(.08,dt)}
  else if(!r.ghost&&this.dead===undefined&&this.fadeIn>0){this.fadeIn-=dt;this.fx.gone.value=Math.max(0,this.fadeIn)}
  // Two steps of animation per shown pose make wood look like wood.
  if(r.jerks&&this.dead===undefined){this.acc=(this.acc||0)+dt;if(this.acc<.085&&!this.blow){this.settle(dt);return}const d=this.blow?dt:this.acc;this.acc=0;this.animate(Math.min(d,.1),wind,time)}
  else this.animate(dt,wind,time)
 }
 // Walk between posts until something is seen or heard.
 patrol(dt,player,far,fight){
  const d=player.pos.clone().sub(this.pos).setY(0).normalize()
  // Sight cone and range, a clear look, being in the frame, and the stealth modifiers: awareness.js.
  this.alarm=perceive(this,dt,player,far,fight,this.time_,Fighter.world,sense,has)
  // Seen: the beat first (awareness.js), then the fight.
  if(this.alarm>=1){spot(this,fight,player);return}
  const posts=this.posts||[this.home||(this.home=this.pos.clone())];this.post=(this.post||0)%posts.length
  // A corner of his round (routines.js) is walked past without a stop.
  if(posts[this.post].pass&&Math.hypot(posts[this.post].x-this.pos.x,posts[this.post].z-this.pos.z)<.8)this.post=(this.post+1)%posts.length
  const lure=fight.lure&&fight.lure.pos.distanceTo(this.pos)<14?fight.lure.pos:null,goal=(lure||posts[this.post]).clone().sub(this.pos).setY(0),D=goal.length()-(this.blockedFor>.1?.6:0) // (somebody stands on his spot: near enough)
  // A post he cannot reach (a wall, a cart, a friend in the way): give up on it instead of walking in place.
  if(this.blockedFor>1&&!lure&&this.alarm<.25){this.blockedFor=0;if(posts.length<2)(this.home=this.pos.clone());else{this.post++;this.rest_=1+Math.random()*2}}
  if(this.alarm>.25||D<.5||this.rest_>0){
   if(D<.5&&!(this.rest_>0)&&this.alarm<.25){this.rest_=2+Math.random()*3;this.post++}
   this.rest_-=dt;this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},this.alarm>.25?Math.atan2(d.x,d.z):this.facing,.25)
  }else this.locomote(dt,{dir:goal.normalize(),speed:1.25,run:0,sneak:0},undefined,.25)
 }
 // Rise out of the ground or water.
 emerge(){this.play(rise);this.fadeIn=1;this.fx.gone.value=1}
}
