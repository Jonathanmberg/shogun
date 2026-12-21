// Techniques: the things you choose to do, on 1, 2 and 3. Picked in the Skills page from what you have learned.
// Items live in the pouch: the mouse wheel picks one, X uses it. Q stays the big moment, R the sword magic.
// The plan behind this is controls-plan.md at the project root.
import * as THREE from 'three'
import {move} from './fighter.js'
import {moves} from './player.js'
import {blind} from './enemy.js'
import {state,has,count,changed,save} from './state.js'
import {items} from './data.js'
import {FORMS,form,formCan,hook as formHook,tick as formTick} from './forms.js'
import {NAME as EYENAME,EYE,openEye,eye as sharingan} from './sharingan.js'
import {is as keyIs,name as keyName} from './keys.js'

// ---- tuning ----
export const TECH={
 slots:3,          // keys 1, 2, 3
 near:12,          // the loadout cannot change with an enemy this close (the same rule as gear)
 guard:.3,         // seconds after Multikill that digit keys are swallowed, so they never fire a slot
 queue:.3,         // a press during another move waits this long for it to end
 'Shoulder Break':{cost:1,reach:2.8,stun:1.6,push:.9,boss:.3},   // Resolve; meters; seconds he stays open; meters he is driven back; seconds a boss is checked
 Chiburi:{cost:1,wet:3,range:7,boss:.35},                         // Resolve; seconds the blade stays wet after a kill; meters; seconds a boss flinches. The blindness lasts 2 s (enemy.js blind).
 'Straw Man':{cooldown:9}                                          // seconds the hat stays and the technique rests
}
// Every technique, in the order the HUD names them. Anything here that you have learned can go in a slot.
export const TECHNIQUES=['Shoulder Break','Chiburi','Straw Man',...Object.keys(FORMS),EYENAME]
Object.assign(TECH,FORMS,{[EYENAME]:{cooldown:EYE.cooldown}})
const short={'Shoulder Break':'Shoulder','Chiburi':'Chiburi','Straw Man':'Straw Man',[EYENAME]:'Sharingan',...Object.fromEntries(Object.entries(FORMS).map(([n,q])=>[n,q.short]))}
const V=THREE.Vector3,flat=v=>v.clone().setY(0)

// ---- the moves ----
// Step in and drive the shoulder into him. No blade, so the fight's own cut code never sees it (sweep null, act on contact).
const shove=move([[.1,'Shield_Dash_RM',0,.22],[.14,'Shield_Dash_RM',.22,.5],[.45,'Shield_Dash_RM',.5,1.05]],{contact:.19,free:.48,chain:.42,sweep:null,grip:.6,fade:.05,angle:0,act:F=>shoulderHits(F)})
// One hard flick of the wrist that throws the blood off the blade.
const flick=move([[.07,'Sword_Regular_A',0,.13],[.12,'Sword_Regular_A',.13,.34],[.36,'Sword_Regular_A_Rec',.1,.9]],{contact:.12,free:.3,chain:.3,sweep:null,grip:1,fade:.04,angle:-.5,act:F=>flung(F)})
export const techMoves={shove,flick}
const solidFoe=e=>e.dead===undefined&&e.solid&&!e.ally&&!e.fake&&!e.unseen_&&!(e.lift>.8)

// Who Shoulder Break would hit, or null. Works on the fight and player it is given, so the skill page can use it too.
export function shoulderTarget(F,aim){
 const p=F.player,T=TECH['Shoulder Break'],{target:e}=F.aim(p,aim||new V(Math.sin(p.yaw),0,Math.cos(p.yaw)),T.reach+.6)
 return e&&solidFoe(e)&&!e.rank.ghost&&!e.rank.spirit&&flat(e.pos.clone().sub(p.pos)).length()<T.reach+.6?e:null
}
export function shoulder(F,aim){
 const p=F.player,e=shoulderTarget(F,aim);if(!e)return false
 const d=flat(e.pos.clone().sub(p.pos)),far=d.length();d.normalize()
 p.ready();p.play(shove);p.techTarget=e;p.goal=Math.atan2(d.x,d.z);p.pressed=p.queued=null;p.combo=0;p.safe=Math.max(p.safe,.25)
 p.reach(Math.max(0,far-.75*e.size),d,0,shove.contact);return true
}
function shoulderHits(F){
 const p=F.player,e=p.techTarget,T=TECH['Shoulder Break'];p.techTarget=null;if(!e||e.dead!==undefined)return
 const d=flat(e.pos.clone().sub(p.pos));if(d.length()>1.9*e.size)return;d.normalize()
 const at=F.chest(e).addScaledVector(d,-.3);F.effects.burst(at,{count:16,color:'#d6cfbd',speed:2.6,dir:d,life:.45,size:.09});F.effects.burst(e.pos.clone().setY(e.pos.y+.08),{count:14,color:'#8a8474',speed:1.6,up:.4,life:.7,size:.12,spread:.5})
 F.shake=Math.max(F.shake,.12);F.freeze=Math.max(F.freeze,.07)
 if(!e.aware)F.alert(e)
 if(e.rank.boss){e.pattern=null;e.stop?.(.1);e.wait=Math.max(e.wait||0,T.boss+.3);e.reach?.(.35,d,0,.15);return}
 if(F.clash?.e===e)F.clash=null
 e.stun(T.stun);e.reach(T.push*(e.rank.armored?.7:1),d,0,.22);e.wait=Math.max(e.wait||0,.6);F.onShoulder?.(e)
}

// Who Chiburi would blind, or null: someone who can see you, close enough, and the blade still wet.
export function flickTarget(F,aim){
 const p=F.player,T=TECH.Chiburi;if(!(F.wet>0))return null
 const ok=e=>solidFoe(e)&&e.aware&&!e.rank.ghost&&!e.rank.spirit&&!e.move?.open&&flat(e.pos.clone().sub(p.pos)).length()<T.range
 const {target}=F.aim(p,aim||new V(Math.sin(p.yaw),0,Math.cos(p.yaw)),T.range);if(target&&ok(target))return target
 return F.hostile.filter(ok).sort((a,b)=>a.pos.distanceTo(p.pos)-b.pos.distanceTo(p.pos))[0]||null
}
export function chiburi(F,aim){
 const p=F.player,e=flickTarget(F,aim);if(!e)return false
 const d=flat(e.pos.clone().sub(p.pos)).normalize();p.ready();p.play(flick);p.techTarget=e;p.goal=Math.atan2(d.x,d.z);p.pressed=p.queued=null;p.combo=0;F.wet=0;return true
}
function flung(F){
 const p=F.player,e=p.techTarget,T=TECH.Chiburi;p.techTarget=null;if(!e||e.dead!==undefined)return
 const from=p.steelAt?p.steelAt().at:F.chest(p),to=F.chest(e).add(new V(0,.25*e.size,0)),d=to.clone().sub(from),far=d.length();d.normalize()
 // A fan of drops, dark and fast, then a few that fall short on the ground between you.
 F.effects.burst(from,{count:22,color:'#8e1a16',speed:far/.16,dir:d,spread:.12,life:.2,size:.07,fall:.4})
 F.effects.burst(from.clone().addScaledVector(d,far*.4),{count:8,color:'#5e110e',speed:2,dir:d,life:.6,size:.06,fall:2.2})
 F.later(Math.min(.2,far/45),()=>{
  if(e.dead!==undefined)return;F.effects.burst(to,{count:12,color:'#8e1a16',speed:1.2,life:.5,size:.07,fall:1.4})
  if(e.rank.boss){e.pattern=null;e.stop?.(.1);e.wait=Math.max(e.wait||0,T.boss);return}
  if(F.clash?.e===e)F.clash=null
  e.pattern=null;e.mode='';e.rate=1;e.play(blind);e.wait=Math.max(e.wait||0,.4);F.onFlick?.(e)
 })
}

const CSS=`#quick{align-items:flex-end}#quick .tq{transition:opacity .4s}#quick.calm .tq{opacity:.28}#quick .tq.off{opacity:.38}#quick .tq{position:relative}
#quick .tq em{display:block;font-style:normal;font-size:9px;letter-spacing:2px;color:var(--dim);height:9px;line-height:9px}#quick .tq.wait::after{content:'';position:absolute;left:0;bottom:0;height:1px;width:var(--cd);border-bottom:1px dotted var(--ink)}
#quick .tq.empty span{color:var(--dim)}#quick .pouch s{text-decoration:none;color:var(--dim);display:none}#quick .pouch.open s{display:inline}
#menu .slots{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}#menu .slots button{min-width:92px;padding:5px 8px;border:1px dotted var(--line);background:#060b0cb0;color:inherit;font:inherit;font-size:12px;text-align:left;cursor:pointer}
#menu .slots button b{color:var(--dim);font-weight:400;margin-right:8px}#menu .slots button.on{border-style:solid}#menu .slots p{margin:0 0 0 6px;align-self:center;font-size:11px;color:var(--dim)}
#menu .node.tech span::after{content:' ['attr(data-k)']';color:var(--dim);font-size:10px}`

export class Techniques{
 // free(): the player may act (no menu, no scene, not dead, not talking).
 constructor({fight,player,effects,land,hud,scene,multi,free}){
  Object.assign(this,{fight,player,effects,land,hud,scene,multi,free,cool:{},after:0,wait:null,shown:0,step:0,last:0,box:null});fight.wet=0;formHook(fight)
  const s=document.createElement('style');s.textContent=CSS;document.head.append(s)
  // The blade is wet for a few seconds after anything that bleeds dies.
  const killed=fight.onKill;fight.onKill=e=>{killed?.(e);const r=e.rank;if(!r.ghost&&!r.spirit&&!r.jerks&&!e.fake)fight.wet=TECH.Chiburi.wet}
  addEventListener('wheel',e=>this.wheel(e),{passive:true})
 }
 get slots(){if(!Array.isArray(state.slots))state.slots=Array(TECH.slots).fill(null);return state.slots}
 // ---- the loadout ----
 learned(){return TECHNIQUES.filter(has)}
 // Can the loadout change right now? '' when it can, else why not.
 locked(){return this.fight.near(this.player.pos,TECH.near)?'Not while they are watching you.':''}
 assign(name,i){
  if(!TECHNIQUES.includes(name)||!has(name)||i<0||i>=TECH.slots)return false;if(this.locked())return false
  const s=this.slots,was=s.indexOf(name);if(was===i){s[i]=null}else{if(was>=0)s[was]=s[i];s[i]=name}changed();save();return true
 }
 // A technique you have just learned goes in the first empty slot by itself, once.
 settle(){
  const s=this.slots;for(const n of this.learned()){if(state.flags['slot:'+n])continue;state.flags['slot:'+n]=true;if(s.includes(n))continue;const i=s.indexOf(null);if(i<0)continue;s[i]=n;this.hud.toast(n+' is on '+(i+1)+'.')}
 }
 // ---- using them ----
 can(name,quiet){
  const p=this.player,F=this.fight
  if(name==='Shoulder Break'){if(p.resolve<TECH[name].cost)return quiet?false:'Not enough Resolve.';return shoulderTarget(F,this.aim?.())?'':quiet?false:'Nobody close enough.'}
  if(name==='Chiburi'){if(!(F.wet>0))return quiet?false:'The blade is clean.';if(p.resolve<TECH[name].cost)return quiet?false:'Not enough Resolve.';return flickTarget(F,this.aim?.())?'':quiet?false:'Nobody to throw it at.'}
  if(name==='Straw Man'){if(F.lure||this.cool[name]>0)return quiet?false:'The hat is still out there.';return ''}
  if(name===EYENAME)return sharingan.on||this.cool[name]>0?(quiet?false:'Your eyes are still bleeding.'):''
  if(FORMS[name]){const c=FORMS[name];if(this.cool[name]>0)return quiet?false:'Not yet.';if(c.cost&&p.resolve<c.cost)return quiet?false:'Not enough Resolve.';const w=formCan(F,name,this.aim?.());return w?(quiet?false:w):''}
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
  const name=this.slots[i];if(!name){if(!queued&&this.learned().length)this.say('Nothing on '+(i+1)+'. Choose in Skills.');return false}
  if(this.free&&!this.free())return false
  if(this.busy()){if(!queued)this.wait={i,t:TECH.queue};return false}
  const why=this.can(name);if(why){if(!queued)this.say(why);return false}
  const p=this.player,F=this.fight,aim=this.aim?.()
  let ok=false
  if(name==='Shoulder Break')ok=shoulder(F,aim)
  else if(name==='Chiburi')ok=chiburi(F,aim)
  else if(name==='Straw Man')ok=this.straw()
  else if(name===EYENAME)ok=openEye(F)
  else if(FORMS[name])ok=form(F,name,aim)
  if(!ok)return false
  const c=TECH[name];if(c.cost)p.gain(-c.cost);if(c.cooldown)this.cool[name]=c.cooldown
  this.used=name;this.wait=null;this.onUse?.(name);return true
 }
 straw(){
  const P=this.player,F=this.fight;if(F.lure)return false
  P.hat.visible=false;F.lure={pos:P.pos.clone()};const m=P.hat.clone();m.visible=true;m.position.copy(P.pos).add(new V(0,.95,0));m.scale.setScalar(1);this.scene.add(m)
  setTimeout(()=>{this.scene.remove(m);F.lure=null;P.hat.visible=true},TECH['Straw Man'].cooldown*1000);return true
 }
 say(t){const n=performance.now();if(n-this.last<900&&t===this.said)return;this.last=n;this.said=t;this.hud.toast(t)}
 // ---- the pouch ----
 pouch(){return Object.keys(items).filter(n=>items[n].use&&count(n))}
 get item(){const l=this.pouch();if(!l.length)return null;if(!l.includes(state.pouch))state.pouch=l[0];return state.pouch}
 wheel(e){
  if(this.free&&!this.free())return;const l=this.pouch();if(l.length<2)return
  this.step+=e.deltaY;const n=performance.now();if(Math.abs(this.step)<40||n-this.turned<110)return
  const d=Math.sign(this.step);this.step=0;this.turned=n;state.pouch=l[(l.indexOf(this.item)+d+l.length)%l.length];this.shown=1.4;this.draw()
 }
 useItem(){const n=this.item;if(!n)return this.say('The pouch is empty.'),false;const ok=this.land.use(n);if(ok)this.draw();return ok}
 // ---- what a man's emblem says: the digit of a technique that lands on him right now ----
 ask(e){return this.prompts?.get(e)||null}
 // ---- every frame ----
 update(real){
  const F=this.fight,p=this.player;F.wet-=real;formTick(F,real);this.after-=real;this.shown-=real;for(const k in this.cool)this.cool[k]-=real
  if(this.multi?.on)this.after=TECH.guard
  if(this.wait){this.wait.t-=real;if(this.wait.t<=0)this.wait=null;else if(!this.busy())this.fire(this.wait.i,true)}
  // Emblems: only for what is slotted, only when it would work.
  const pr=this.prompts||(this.prompts=new Map());pr.clear()
  if(!p.dead&&(!this.free||this.free())&&!this.busy()){const s=this.slots,aim=this.aim?.()
   const i=s.indexOf('Shoulder Break');if(i>=0&&p.resolve>=TECH['Shoulder Break'].cost){const e=shoulderTarget(F,aim);if(e&&e.aware&&(e.rank.skilled||e.rank.armored)&&!e.rank.boss&&!e.move?.open&&!e.attacking)pr.set(e,{key:String(i+1)})}
   const j=s.indexOf('Chiburi');if(j>=0&&p.resolve>=TECH.Chiburi.cost){const e=flickTarget(F,aim);if(e&&!pr.has(e))pr.set(e,{key:String(j+1)})}
  }
  this.hudFrame()
 }
 // ---- the small strip, bottom right ----
 draw(){
  const q=document.querySelector('#quick');if(!q)return;this.box=q;const s=this.slots,any=this.learned().length,E=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e}
  const kids=[];if(any)s.forEach((n,i)=>{const d=E('div','tq'+(n?'':' empty'));d.dataset.name=n||'';d.append(E('b','',keyName('tech'+(i+1))),E('span','',n?short[n]:'—'),E('em','',n&&TECH[n].cost?'◆'.repeat(TECH[n].cost):''));kids.push(d)})
  const it=this.item;if(it){const l=this.pouch(),k=l.indexOf(it),word=n=>n.split(' ').pop(),d=E('div','pouch'+(this.shown>0?' open':''));const sp=E('span');if(l.length>1)sp.append(E('s','',word(l[(k-1+l.length)%l.length])+' ‹ '));sp.append(word(it)+' '+count(it));if(l.length>1)sp.append(E('s','',' › '+word(l[(k+1)%l.length])));d.append(E('b','',keyName('item')),sp);kids.push(d)}
  q.replaceChildren(...kids);this.hudFrame()
 }
 hudFrame(){
  const q=this.box;if(!q)return;const F=this.fight,p=this.player
  q.classList.toggle('calm',!F.near(p.pos,16)&&!(F.wet>0)&&!F.lure)
  for(const d of q.querySelectorAll('.tq')){const n=d.dataset.name;if(!n)continue;const c=TECH[n].cooldown,left=this.cool[n]||0;d.classList.toggle('off',!!(TECH[n].cost&&p.resolve<TECH[n].cost)||(n==='Chiburi'&&!(F.wet>0))||left>0);d.classList.toggle('wait',left>0);if(c)d.style.setProperty('--cd',Math.max(0,100*(1-left/c))+'%')}
  const po=q.querySelector('.pouch');if(po)po.classList.toggle('open',this.shown>0)
 }
 // ---- the Skills page: the three boxes over the tree ----
 strip(menu,b,name){
  if(menu.form_&&(!has(menu.form_)||menu.formAt!==menu.skill+':'+menu.branch))menu.form_=null
  if(menu.form_)name=menu.form_
  const w=document.createElement('div');w.className='slots';const s=this.slots,mine=TECHNIQUES.includes(name)&&has(name)
  s.forEach((n,i)=>{const x=document.createElement('button');x.className=n&&n===name?'on':'';x.innerHTML='<b></b><span></span>';x.children[0].textContent=i+1;x.children[1].textContent=n?short[n]:'—';x.onclick=()=>{if(mine)this.pick(menu,name,i)};w.append(x)})
  const why=this.locked(),tip=document.createElement('p');tip.textContent=!this.learned().length?'Techniques you learn go here. 1, 2 and 3 use them.':mine?(why||'Press 1, 2 or 3 to put '+name+' there.'):'Techniques are marked [ ]. Choose one to put it on 1, 2 or 3.';w.append(tip);b.prepend(w)
  const old=Object.keys(FORMS).filter(has);if(old.length){const r=document.createElement('div');r.className='slots forms';const t=document.createElement('p');t.textContent='From the old man';r.append(t);for(const n of old){const x=document.createElement('button');x.textContent=n;x.className=menu.form_===n?'on':'';x.onclick=()=>{menu.form_=menu.form_===n?null:n;menu.formAt=menu.skill+':'+menu.branch;menu.draw()};r.append(x)}w.after(r);if(menu.form_){const d=document.createElement('p');d.className='formtext';d.textContent=FORMS[menu.form_].text;r.after(d)}}
  for(const n of document.querySelectorAll('#menu .web .node'))if(TECHNIQUES.includes(n.textContent)){n.classList.add('tech');n.lastChild.dataset.k=s.indexOf(n.textContent)+1||' '}
 }
 pick(menu,name,i){if(menu.form_&&has(menu.form_))name=menu.form_;if(this.locked()){menu.land.hud.toast(this.locked());return false}const ok=this.assign(name,i);if(ok)menu.draw();return ok}
}
