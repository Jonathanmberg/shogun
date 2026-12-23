// Multikill. Crouched near a group that has not seen you, Q stops the world. One by one, along the shortest walk
// through them, a random digit flashes over each head and goes out. Type them back in that order, as they come or from memory.
// Then it plays out at full speed: one dash and one cut per man, every one you got right. The rest wake up.
import * as THREE from 'three'
import {moves} from './player.js'
import {has} from './state.js'
import {mark} from './prompt.js'
import {name as keyName,onPad} from './keys.js'
import {faces} from './pad.js'

// ---- tuning ----
export const MULTI={
 skill:'Multikill',  // learned in the Stealth tree (data.js)
 range:12,           // meters from the player a target may stand
 rise:3,             // most height difference to a target
 least:2,            // fewest targets for it to start
 most:9,             // most targets (digits 1–9)
 crouch:true,        // only while crouched (Shift)
 clear:14,           // nobody already fighting you this close
 hold:.5,            // seconds each digit stays over its head
 between:.12,        // dark gap before the next digit shows
 perKey:2,           // seconds for each remaining key once the last digit is gone
 world:.05,          // time is held this way while you read and type (fight.freeze: world at 4%)
 miss:.7,            // seconds the digits you did not get stay up in red
 fail:.6,            // a frozen beat after getting none right, before they turn on you
 gap:.24,            // the player's move time after a kill before dashing to the next
 safety:.7,          // a cut that somehow does not land kills anyway after this long
 cooldown:8          // seconds before it can be used again
}
const V=THREE.Vector3,flat=v=>v.clone().setY(0)
const CSS=`#multikill{position:fixed;left:50%;bottom:15%;transform:translateX(-50%);background:#060b0ce0;border:1px dotted var(--line);padding:8px 16px;white-space:nowrap;pointer-events:none}
#multikill b{border:1px solid var(--ink);padding:1px 8px;margin-right:11px;font-weight:400}.menu #multikill,.scene #multikill{visibility:hidden}`

export class Multikill{
 // free(): the player may act (no menu, no scene, not dead).
 constructor({fight,player,effects,land,free}){
  Object.assign(this,{fight,player,effects,land,free,phase:null,list:[],wait:0,cool:0});fight.multi=this
  const s=document.createElement('style');s.textContent=CSS;document.head.append(s)
  this.tip=document.createElement('div');this.tip.id='multikill';this.tip.hidden=true;this.tip.innerHTML='<b>Q</b><span>Multikill</span>';document.body.append(this.tip)
 }
 get on(){return !!this.phase}
 // Everyone who could be in it, in the order they would die.
 targets(){
  const p=this.player,F=this.fight,M=MULTI
  if(!has(M.skill)||this.phase||this.cool>0||p.dead||p.grabbed||p.boat||p.move===moves.execute||(M.crouch&&!p.crouch))return []
  if(this.land?.busy||this.land?.staged||(this.free&&!this.free()))return []
  if(F.hostile.some(e=>e.pos.distanceTo(p.pos)<M.clear))return []
  let left=F.alive.filter(e=>{const r=e.rank;return !e.aware&&!r.boss&&!r.ghost&&!r.spirit&&!e.fake&&!e.unseen_&&!(e.fleeing>0)&&e.solid&&!e.ally&&flat(e.pos.clone().sub(p.pos)).length()<M.range&&Math.abs(e.pos.y-p.pos.y)<M.rise})
  if(left.length<M.least)return []
  // Nearest first, then always the nearest to the last one.
  const out=[];let at=p.pos
  while(left.length&&out.length<M.most){const n=left.reduce((a,b)=>flat(b.pos.clone().sub(at)).length()<flat(a.pos.clone().sub(at)).length()?b:a);out.push(n);left=left.filter(e=>e!==n);at=n.pos}
  return out
 }
 can(){return this.targets().length>=MULTI.least}
 start(){
  const list=this.targets();if(list.length<MULTI.least)return false
  // Distinct random digits in no order at all: the sequence itself is the order. A pad has no digits: there it is nine of its buttons (pad.js).
  const pool=onPad()?faces():[1,2,3,4,5,6,7,8,9];for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
  const digits=pool.slice(0,list.length)
  const p=this.player;this.was={rooted:p.rooted,locked:p.locked}
  this.list=list.map((e,i)=>({e,d:digits[i],hit:false}));this.phase='show';this.t=0;this.got=0;this.keyT=0;this.red=0;this.next=0;this.cur=null
  p.release?.();p.poise?.(false);p.pressed=p.queued=null;p.rooted=p.locked=true
  this.effects.ring(p.pos.clone().setY(p.pos.y+.1),'#f1e7cf',3,.5);this.fight.shake=Math.max(this.fight.shake,.05)
  this.onStart?.(this.list.length);return true
 }
 // Keys while it runs. True: the key is taken and the game should not see it.
 key(ev){
  if(!this.phase)return false
  if(this.phase==='show'||this.phase==='input'){
   const m=/^(?:Digit|Numpad)([0-9])$/.exec(ev.code||'');if(m)this.press(+m[1])
  }
  return true
 }
 // One answer: a digit, or the sign of a pad's button.
 press(d){
  if(this.phase!=='show'&&this.phase!=='input')return
  const want=this.list[this.got];if(d===want.d){want.hit=true;this.got++;this.keyT=0;if(this.got===this.list.length)this.done()}else this.done()
 }
 // Input is over: right, wrong or too slow.
 done(){
  this.red=this.got<this.list.length?MULTI.miss:0
  if(this.got){this.phase='play';this.next=0;this.cur=null}else{this.phase='fail';this.t=0}
 }
 // What the mark over a head says right now, or null.
 ask(e){
  if(!this.phase)return null
  const i=this.list.findIndex(o=>o.e===e);if(i<0)return null;const o=this.list[i],key=String(o.d)
  if(o.hit)return {key,hit:true}
  // Each digit has its own moment. Typing ahead does not stop the rest from coming.
  if(this.phase==='show'){const a=i*(MULTI.hold+MULTI.between);return this.t>=a&&this.t<a+MULTI.hold?{key}:null}
  if(this.red>0||this.phase==='fail')return {key,kill:true}
  return null
 }
 update(real){
  const p=this.player,F=this.fight,M=MULTI;this.cool-=real;this.red-=real
  if(!this.phase){const n=this.land?.takedown?.target()?0:this.targets().length;this.tip.hidden=n<M.least;if(n>=M.least){this.tip.firstChild.textContent=keyName('finish');this.tip.lastChild.textContent='Multikill ×'+n}return}
  this.tip.hidden=true
  if(p.dead||p.grabbed||this.land?.staged)return this.end()
  p.hidden=Math.max(p.hidden||0,.25)
  if(this.phase==='show'||this.phase==='input'||this.phase==='fail'){
   F.freeze=Math.max(F.freeze,M.world)
   if(this.phase==='show'){this.t+=real;const n=this.list.length;if(this.t>=n*(M.hold+M.between)-M.between){this.phase='input';this.keyT=0}}
   else if(this.phase==='input'){this.keyT+=real;if(this.keyT>M.perKey)this.done()}
   else if((this.t+=real)>=M.fail)this.end()
   return
  }
  // Play it out.
  const c=this.cur
  if(c){
   c.t+=real
   if(c.o.e.dead===undefined&&c.t>M.safety)c.o.e.die(flat(c.o.e.pos.clone().sub(p.pos)).normalize(),false)
   if(c.o.e.dead!==undefined&&!c.gored){c.gored=true;this.gore(c.o.e)}
   if(!(c.gored&&(p.move!==moves.silent||p.t>=M.gap)))return
   this.cur=null
  }
  while(this.next<this.list.length&&!(this.list[this.next].hit&&this.list[this.next].e.dead===undefined))this.next++
  if(this.next>=this.list.length)return this.end()
  this.cut(this.list[this.next++])
 }
 // Dash to him and cut, the way a silent kill does it, from any distance.
 cut(o){
  const p=this.player,F=this.fight,e=o.e;F.doomed=e;p.ready();p.play(moves.silent);p.safe=.5;p.pressed=p.queued=null
  const d=flat(e.pos.clone().sub(p.pos)),far=d.length();d.normalize();p.goal=Math.atan2(d.x,d.z)
  if(far>1.6)p.freeze(d.clone().multiplyScalar(far-1),5)
  p.reach(Math.max(0,far-.9),d,0,.11);this.cur={o,t:0,gored:false}
 }
 gore(e){
  const F=this.fight,p=this.player,at=F.chest(e)
  if(F.gore.can(e)){if(Math.random()<.5)F.gore.split(e);else F.gore.behead(e,p.pos)}
  this.effects.slash(at,(Math.random()-.5)*1.2,{length:5,width:.062,life:.35});this.effects.burst(at,{count:60,color:e.rank.wet?'#4d7a66':e.rank.jerks?'#b98a55':'#ff4a38',speed:6.5})
  F.shake=Math.max(F.shake,.14);F.freeze=Math.max(F.freeze,.08)
 }
 // Over. Whoever is still standing knows now.
 end(){
  const p=this.player,F=this.fight,left=this.list.filter(o=>o.e.dead===undefined)
  this.phase=null;this.cur=null;this.red=0;this.cool=MULTI.cooldown
  if(this.was){p.rooted=this.was.rooted;p.locked=this.was.locked;this.was=null}
  for(const o of left)if(!o.e.aware)F.alert(o.e)
  this.onEnd?.(this.list.length-left.length,this.list.length);this.list=[]
 }
}
