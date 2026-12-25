// Combat arts: five of them, learned out in the world, never bought. Three go on 1, 2 and 3 (the Arts page in the menu).
// The skill tree is always on: Shoulder Break, Chiburi and Straw Man below happen by themselves once you have them.
// Items live in the pouch: the mouse wheel picks one, X uses it. Q stays the big moment, R the sword magic.
// The plan behind this is controls-plan.md at the project root.
import * as THREE from 'three'
import {moves} from './player.js'
import * as sfx from './sfx.js'
import {blind} from './enemy.js'
import {state,has,count,changed,save,practice} from './state.js'
import {items} from './data.js'
import {FORMS,STEP,RED,begin,glow,lookedAt,deathStep,canStep} from './forms.js'
import {EYE,openEye,eye as sharingan} from './sharingan.js'
import {ARTS,RIFT,RIFT_REST,EYENAME,owned} from './arts.js'
import {is as keyIs,name as keyName} from './keys.js'

// ---- tuning ----
export const TECH={
 slots:3,          // keys 1, 2, 3
 near:12,          // the loadout cannot change with an enemy this close (the same rule as gear)
 guard:.3,         // seconds after Multikill that digit keys are swallowed, so they never fire a slot
 queue:.3,         // a press during another move waits this long for it to end
 'Shoulder Break':{rest:6,touch:1.75,stun:1.6,push:.9},   // seconds between two; meters from a dashing shoulder; seconds he stays open; meters he is driven back
 Chiburi:{rest:10,range:7,late:.22},                        // seconds between two; meters; seconds after the kill. The blindness lasts 2 s (enemy.js blind).
 'Straw Man':{rest:60,lasts:9,notice:.4,range:14,hide:2.5}  // seconds between two; seconds the hat stays; how far he is into noticing you; meters; seconds you are lost to him
}
Object.assign(TECH,FORMS,{[EYENAME]:{cooldown:EYE.cooldown},[RIFT]:{cooldown:RIFT_REST}})
const short={[EYENAME]:'Sharingan',[RIFT]:'Rift',...Object.fromEntries(Object.entries(FORMS).map(([n,q])=>[n,q.short]))}
const V=THREE.Vector3,flat=v=>v.clone().setY(0)

// ---- what the skills do by themselves ----
const solidFoe=e=>e.dead===undefined&&e.solid&&!e.ally&&!e.fake&&!e.unseen_&&!(e.lift>.8)

// The man a dashing shoulder runs into, or null. Works on the fight it is given, so the skill page can use it too.
export function shoulderTarget(F){
 const p=F.player,T=TECH['Shoulder Break'];if(!(p.dashing>0||p.dashedAt<.22))return null
 return F.enemies.find(e=>{if(!solidFoe(e)||e.rank.boss||e.rank.ghost||e.rank.spirit||e.move?.open||e.kneels)return false;// A dash is over in a frame or two: he counts if he stood anywhere along it.
  const q=flat(e.pos.clone().sub(p.dashFrom||p.pos)),went=flat(p.pos.clone().sub(p.dashFrom||p.pos)).dot(p.dir),along=q.dot(p.dir);return along>.2&&along<went+T.touch&&q.addScaledVector(p.dir,-along).length()<1.05*(e.size||1)})||null
}
export function shoulder(F,e){
 const p=F.player,T=TECH['Shoulder Break'],d=p.dir.clone().setY(0).normalize()
 const at=F.chest(e).addScaledVector(d,-.3);F.effects.burst(at,{count:16,color:'#d6cfbd',speed:2.6,dir:d,life:.45,size:.09});F.effects.burst(e.pos.clone().setY(e.pos.y+.08),{count:14,color:'#8a8474',speed:1.6,up:.4,life:.7,size:.12,spread:.5})
 F.shake=Math.max(F.shake,.12);F.freeze=Math.max(F.freeze,.07);sfx.play('punch',{at:e,volume:.8})
 if(!e.aware)F.alert(e)
 if(F.clash?.e===e)F.clash=null
 e.stun(T.stun);e.reach(T.push*(e.rank.armored?.7:1),d,0,.22);e.wait=Math.max(e.wait||0,.6);F.onShoulder?.(e)
}
// Who the blood would reach, or null: the nearest man who is up and facing you.
export function flickTarget(F,not){
 const p=F.player,T=TECH.Chiburi
 return F.hostile.filter(e=>e!==not&&solidFoe(e)&&!e.rank.boss&&!e.rank.ghost&&!e.rank.spirit&&!e.move?.open&&flat(e.pos.clone().sub(p.pos)).length()<T.range).sort((a,b)=>a.pos.distanceTo(p.pos)-b.pos.distanceTo(p.pos))[0]||null
}
export function chiburi(F,e){
 const p=F.player;if(!e||e.dead!==undefined)return
 const from=p.steelAt?p.steelAt().at:F.chest(p),to=F.chest(e).add(new V(0,.25*e.size,0)),d=to.clone().sub(from),far=d.length();d.normalize()
 // A fan of drops, dark and fast, then a few that fall short on the ground between you.
 F.effects.burst(from,{count:22,color:'#8e1a16',speed:far/.16,dir:d,spread:.12,life:.2,size:.07,fall:.4})
 F.effects.burst(from.clone().addScaledVector(d,far*.4),{count:8,color:'#5e110e',speed:2,dir:d,life:.6,size:.06,fall:2.2})
 F.later(Math.min(.2,far/45),()=>{
  if(e.dead!==undefined||e.kneels)return;F.effects.burst(to,{count:12,color:'#8e1a16',speed:1.2,life:.5,size:.07,fall:1.4})
  if(F.clash?.e===e)F.clash=null
  e.pattern=null;e.mode='';e.rate=1;e.play(blind);e.wait=Math.max(e.wait||0,.4);F.onFlick?.(e)
 })
}

const CSS=`#quick{align-items:flex-end}#quick .tq{transition:opacity .4s}#quick.calm .tq{opacity:.28}#quick .tq.off{opacity:.38}#quick .tq.live{opacity:1;box-shadow:inset 0 0 0 1px ${RED}}#quick .tq{position:relative}
#quick .tq em{display:block;font-style:normal;font-size:9px;letter-spacing:2px;color:var(--dim);height:9px;line-height:9px}#quick .tq.wait::after{content:'';position:absolute;left:0;bottom:0;height:1px;width:var(--cd);border-bottom:1px dotted var(--ink)}
#quick .tq.empty span{color:var(--dim)}#quick .tq:not(.empty):not(.off) span,#quick .tq:not(.empty):not(.off) b{color:#ff4030}#quick.calm .tq:not(.empty):not(.off){opacity:.75}#quick .pouch s{text-decoration:none;color:var(--dim);display:none}#quick .pouch.open s{display:inline}
`

export class Techniques{
 // free(): the player may act (no menu, no scene, not dead, not talking).
 constructor({fight,player,effects,land,hud,scene,multi,free}){
  Object.assign(this,{fight,player,effects,land,hud,scene,multi,free,cool:{},after:0,wait:null,shown:0,step:0,last:0,box:null})
  const s=document.createElement('style');s.textContent=CSS;document.head.append(s)
  // Chiburi: a kill, and his blood is in the next man's eyes.
  const killed=fight.onKill;fight.onKill=e=>{killed?.(e);const r=e.rank,T=TECH.Chiburi;if(!has('Chiburi')||this.cool.Chiburi>0||r.ghost||r.spirit||r.jerks||e.fake)return
   this.cool.Chiburi=T.rest;fight.later(T.late,()=>{const o=flickTarget(fight,e);if(o)chiburi(fight,o);else this.cool.Chiburi=0})}
  fight.deathClick=()=>this.strike()
  addEventListener('wheel',e=>this.wheel(e),{passive:true})
 }
 get slots(){if(!Array.isArray(state.slots))state.slots=Array(TECH.slots).fill(null);return state.slots}
 key_(i){return keyName('tech'+(i+1))}
 // ---- the loadout ----
 learned(){return ARTS.filter(owned)}
 // Can the loadout change right now? '' when it can, else why not.
 locked(){return this.fight.near(this.player.pos,TECH.near)?'Not while they are watching you.':''}
 assign(name,i){
  if(!ARTS.includes(name)||!owned(name)||i<0||i>=TECH.slots)return false;if(this.locked())return false
  const s=this.slots,was=s.indexOf(name);if(was===i){s[i]=null}else{if(was>=0)s[was]=s[i];s[i]=name}changed();save();return true
 }
 // An art you have just learned goes in the first empty slot by itself, once. The Rift takes the third if all are full.
 settle(){
  const s=this.slots;s.length=TECH.slots;for(let i=0;i<s.length;i++)if(!s[i]||!ARTS.includes(s[i])||!owned(s[i]))s[i]=null
  for(const n of this.learned()){if(state.flags['slot:'+n])continue;state.flags['slot:'+n]=true;if(s.includes(n))continue;let i=s.indexOf(null);if(i<0){if(n!==RIFT)continue;i=TECH.slots-1}s[i]=n;this.hud.toast(n+' is on '+this.key_(i)+'.',true)}
 }
 // The key the Rift is on now, or null.
 get riftKey(){const i=this.slots.indexOf(RIFT);return i<0?null:'tech'+(i+1)}
 // ---- using them ----
 can(name,quiet){
  const p=this.player,F=this.fight
  if(name===RIFT)return practice.on?(quiet?false:'Not with a wooden sword.'):this.cool[name]>0?(quiet?false:'Not yet.'):p.tearKey?(quiet?false:''):''
  if(name===EYENAME)return practice.on?(quiet?false:'Not with a wooden sword.'):sharingan.on||this.cool[name]>0?(quiet?false:'Your eyes are still bleeding.'):''
  if(FORMS[name])return this.cool[name]>0?(quiet?false:'Not yet.'):''
  return quiet?false:''
 }
 busy(){const p=this.player,m=p.move;return p.dead||p.grabbed||p.locked||p.rooted||p.boat||m===moves.execute||m===moves.silent||(m&&m!==moves.block&&p.t<(m.chain??m.free??m.length))}
 // A digit key. True: the key was taken.
 key(ev){
  // Slots follow the keymap (keys.js): tech1, tech2, tech3.
  const i=['tech1','tech2','tech3'].findIndex(a=>keyIs(ev.code||'',a));if(i<0||i>=TECH.slots)return false
  if(this.multi?.on||this.after>0)return true
  this.fire(i);return true
 }
 fire(i,queued){
  const name=this.slots[i];if(name===STEP&&this.hunting){this.letGo();return true}
  if(!name){if(!queued&&this.learned().length)this.say('Nothing on '+this.key_(i)+'. Choose in Arts.');return false}
  // (Without a sword there is no art.)
  if(this.player.fists||this.free&&!this.free())return false
  if(this.busy()){if(!queued)this.wait={i,t:TECH.queue};return false}
  const why=this.can(name);if(why){if(!queued)this.say(why);return false}
  const F=this.fight
  let ok=false
  if(name===RIFT)return this.raise()
  if(name===STEP)return this.hunt()
  if(name===EYENAME)ok=openEye(F)
  else if(FORMS[name])ok=begin(F,name)
  if(!ok)return false
  const c=TECH[name];if(c.cooldown)this.cool[name]=c.cooldown
  this.used=name;this.wait=null;this.onUse?.(name);return true
 }
 // The Rift: one press. The blade goes up, and when it is up it cuts by itself (player.js update). It only rests once it was cut (rift.js onRift).
 raise(){const p=this.player;if(p.tearKey||p.fists)return false;this.wait=null;p.tearKey=true;p.poise(true,this.fight);this.used=RIFT;this.onUse?.(RIFT);return true}
 // Death Step: the key starts the aiming, a click ends it. With nobody red a click is only a cut.
 hunt(){this.wait=null;this.hunting=true;this.prey=null;sfx.play('sword_draw',{at:this.player,rate:.7,volume:.7});this.player.ready();this.draw();return true}
 letGo(){this.hunting=false;if(this.prey)this.prey.fx.hunt.value=0;this.prey=null;this.draw()}
 strike(){
  const e=this.prey,F=this.fight;if(!this.hunting||!e||!canStep(e)||this.busy()||this.free&&!this.free())return false
  if(!deathStep(F,e)){this.say('No room to stand there.');return true}
  this.letGo();this.cool[STEP]=TECH[STEP].cooldown;this.used=STEP;this.onUse?.(STEP);return true
 }
 aimHunt(real){
  const p=this.player;if(!this.hunting)return
  if(p.dead||p.boat||p.locked||!this.slots.includes(STEP))return this.letGo()
  const e=this.view?lookedAt(this.fight,this.view(),this.clock=(this.clock||0)+real,this.prey):null
  if(e!==this.prey){if(this.prey)this.prey.fx.hunt.value=0;this.prey=e;if(e)sfx.play('sword_draw',{at:p,rate:1.9,volume:.35})}
  if(e)e.fx.hunt.value=.82+.18*Math.sin(this.clock*9)
 }
 straw(at){
  const P=this.player,F=this.fight,T=TECH['Straw Man'];if(F.lure)return false
  P.hat.visible=false;F.lure={pos:P.pos.clone()};const m=P.hat.clone();m.visible=true;m.position.copy(P.pos).add(new V(0,.95,0));m.scale.setScalar(1);this.scene.add(m)
  P.hidden=Math.max(P.hidden||0,T.hide);if(at)at.alarm=0;F.effects.burst(P.pos.clone().setY(P.pos.y+.5),{count:14,color:'#8a8474',speed:1,up:.4,life:.7,size:.12})
  setTimeout(()=>{this.scene.remove(m);F.lure=null;P.hat.visible=true},T.lasts*1000);return true
 }
 // The skills that work on their own.
 always(){
  const F=this.fight,p=this.player;if(p.dead||p.boat||this.free&&!this.free())return
  if((p.dashing>0||p.dashedAt<.22)&&has('Shoulder Break')&&!(this.cool['Shoulder Break']>0)){const e=shoulderTarget(F);if(e){this.cool['Shoulder Break']=TECH['Shoulder Break'].rest;shoulder(F,e)}}
  if(p.sneak>.5&&has('Straw Man')&&!(this.cool['Straw Man']>0)&&!F.lure){const T=TECH['Straw Man'],e=F.alive.find(e=>!e.aware&&!e.rank.boss&&!e.rank.ghost&&!e.fake&&!e.ally&&(e.alarm||0)>T.notice&&e.pos.distanceTo(p.pos)<T.range);if(e&&this.straw(e))this.cool['Straw Man']=T.rest}
 }
 say(t){const n=performance.now();if(n-this.last<900&&t===this.said)return;this.last=n;this.said=t;this.hud.toast(t,true)}
 // ---- the pouch ----
 // Food first: it is what you reach for in a fight.
 pouch(){const l=Object.keys(items).filter(n=>items[n].use&&count(n)),i=l.indexOf('Rice Ball');if(i>0)l.unshift(...l.splice(i,1));return l}
 // What you picked stays picked for a while. In a fight, hurt, it is the food again.
 get item(){const l=this.pouch();if(!l.length)return null;const p=this.player;if(!l.includes(state.pouch)||l[0]==='Rice Ball'&&p.hp<p.maxHp&&performance.now()-(this.turned||-1e9)>9000&&this.fight.near(p.pos,12))state.pouch=l[0];return state.pouch}
 wheel(e){
  if(this.free&&!this.free())return;const l=this.pouch();if(l.length<2)return
  this.step+=e.deltaY;const n=performance.now();if(Math.abs(this.step)<40||n-this.turned<110)return
  const d=Math.sign(this.step);this.step=0;this.turned=n;state.pouch=l[(l.indexOf(this.item)+d+l.length)%l.length];this.shown=1.4;this.draw()
 }
 useItem(){const n=this.item;if(!n)return this.say('The pouch is empty.'),false;const ok=this.land.use(n);if(ok)this.draw();return ok}
 // ---- every frame ----
 update(real){
  const F=this.fight,p=this.player;this.after-=real;this.shown-=real;for(const k in this.cool)this.cool[k]-=real
  if(this.multi?.on)this.after=TECH.guard
  if(this.wait){this.wait.t-=real;if(this.wait.t<=0)this.wait=null;else if(!this.busy())this.fire(this.wait.i,true)}
  this.always();this.aimHunt(real);glow(F,real)
  this.hudFrame()
 }
 // ---- the small strip, bottom right ----
 draw(){
  const q=document.querySelector('#quick');if(!q)return;this.box=q;const s=this.slots,any=this.learned().length,E=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e}
  const kids=[];if(any)s.forEach((n,i)=>{const d=E('div','tq'+(n?'':' empty'));d.dataset.name=n||'';d.append(E('b','',keyName('tech'+(i+1))),E('span','',n?short[n]:'—'),E('em'));kids.push(d)})
  const it=this.item;if(it){const l=this.pouch(),k=l.indexOf(it),word=n=>n.split(' ').pop(),d=E('div','pouch'+(this.shown>0?' open':''));const sp=E('span');if(l.length>1)sp.append(E('s','',word(l[(k-1+l.length)%l.length])+' ‹ '));sp.append(word(it)+' '+count(it));if(l.length>1)sp.append(E('s','',' › '+word(l[(k+1)%l.length])));d.append(E('b','',keyName('item')),sp);kids.push(d)}
  q.replaceChildren(...kids);this.hudFrame()
 }
 hudFrame(){
  const q=this.box;if(!q)return;const F=this.fight,p=this.player
  q.classList.toggle('calm',!F.near(p.pos,16)&&!F.lure)
  for(const d of q.querySelectorAll('.tq')){const n=d.dataset.name;if(!n)continue;const c=TECH[n].cooldown,left=this.cool[n]||0;d.classList.toggle('off',left>0);d.classList.toggle('live',n===STEP&&!!this.hunting||n==='Battle Focus'&&F.focus>0||n==='Double Strike'&&F.double>0);d.classList.toggle('wait',left>0);if(c)d.style.setProperty('--cd',Math.max(0,100*(1-left/c))+'%')}
  const po=q.querySelector('.pouch');if(po)po.classList.toggle('open',this.shown>0)
 }
 // The Arts page puts one on a key.
 pick(menu,name,i){if(this.locked()){menu.land.hud.toast(this.locked(),true);return false}const ok=this.assign(name,i);if(ok)menu.draw();return ok}
}
