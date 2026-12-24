// The Red Thread (Jonathan, 2026-12-24: "some multi attack skill too that you get late … you can chain attacks, even though they dont die. but you can
// go super fast across all … on kill you can press a key or button to take you to the next one and do it there. then keep going etc.").
// Kill a man, and the next one near you is marked. One press of the attack and you are through him. He does not fall. He stands where he stood, and a red
// thread runs from him to your blade. So does the next one, and the next. When you stop, or nobody is left, it snaps, and they come apart together.
import * as THREE from 'three'
import {Fighter,move} from './fighter.js'
import {S,CUT} from './schools.js'
import {has} from './state.js'
import {moves} from './player.js'
import * as sfx from './sfx.js'
const V=THREE.Vector3,flat=v=>v.clone().setY(0),TAU=Math.PI*2

// ---- tuning ----
export const THREAD={
 skill:'Red Thread',  // Combat tree (data.js)
 range:9.5,rise:2.4,  // how far away, and how much higher, the next one may stand
 window:[1.3,.8],     // seconds you have to press: at first, and once you are in it
 most:12,             // men on one thread
 past:1.6,            // you end up this far behind him
 run:.12,             // seconds from one to the next, however far
 bite:1.55,grow:.1,   // what a cut is worth against a plain one, and how much more each further one
 others:.3,           // how fast those go who are not on it yet
 held:.012,           // and those who are
 after:.42,           // from your last cut until it snaps
 each:.075,           // from one man to the next, as it runs back along them
 rest:1.5             // seconds before a kill can begin another
}

// ---- how it looks when you do it ----
const GUARD=S([-.16,-.42,.38],[-.03,.5,.86],{drop:.09,len:.34})
const pass=(pics,{turn=0,L=.74,...o}={})=>{
 const [w,h,e]=pics.map(p=>({...p,spin:0})),T=turn*TAU
 return move([[L,'Sword_Idle',0,L]],{chain:.17,free:.4,thread:true,exact:true,fade:.03,angle:0,snd:'swing_light',
  keys:T?[[0,w],[.03,w],[.09,{...h,spin:T*.6},'io'],[.2,{...e,spin:T},'out'],[.4,{...e,spin:T,drop:e.drop+.02}],[L-.02,{...GUARD,spin:T}]]
   :[[0,w],[.03,w],[.085,h,'in'],[.15,e,'out'],[.38,{...e,drop:e.drop+.03}],[L-.02,GUARD]],sweep:[.02,T?.22:.17],...o})}
const LOW={drop:.38,wide:.32}
export const PASS=[
 pass(CUT.flat({...LOW}),{angle:.05}),
 pass(CUT.rise({drop:.3}),{angle:.75}),
 pass(CUT.whirl({drop:.3}),{turn:1,angle:.02,snd:'swing_heavy'}),
 pass(CUT.flatL({...LOW}),{angle:-.05}),
 pass(CUT.kesa({drop:.3}),{angle:-.7}),
 pass(CUT.whirlL({drop:.34}),{turn:-1,angle:-.04,snd:'swing_heavy'})
]
// The last one: you stay down in it, with your back to them. Then the blood comes off the blade.
const DOWN=S([-.6,-.7,.02],[-.82,-.1,-.56],{turn:-.45,drop:.42,lean:.3,len:.66,wide:.32,left:[.34,-.62,.16]}),FLICK=S([-.62,-.44,.34],[-.7,-.62,.34],{turn:-.2,drop:.2,lean:.1,len:.5,wide:.28,left:[.3,-.6,.1]})
export const STAND=move([[1.5,'Sword_Idle',0,1.5]],{free:.5,chain:.3,exact:true,fade:.08,sweep:null,keys:[[0,DOWN],[.12,DOWN,'out'],[.78,{...DOWN,drop:.44}],[.87,FLICK,'in'],[1.04,FLICK],[1.46,GUARD]]})

// ---- the thread itself ----
const PER=14
class Red{
 constructor(scene){
  const n=(THREAD.most+1)*PER*2,g=this.g=new THREE.BufferGeometry(),ix=[]
  this.p=new Float32Array(n*4*3);g.setAttribute('position',new THREE.BufferAttribute(this.p,3).setUsage(THREE.DynamicDrawUsage))
  for(let i=0;i<n;i++){const o=i*4;ix.push(o,o+1,o+2,o+2,o+1,o+3)}g.setIndex(ix)
  this.m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:'#ff2a1c',side:THREE.DoubleSide,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));this.m.frustumCulled=false;this.m.visible=false;scene.add(this.m)
 }
 // pts: where it runs. slack: how much it hangs. shake: it still trembles from the last man.
 draw(pts,slack,shake,time,wide,lit){
  this.m.visible=pts.length>1;if(!this.m.visible)return
  const a=new V(),b=new V(),P=this.p;let o=0
  const at=(p,q,u,out)=>{const l=p.distanceTo(q),s=Math.sin(Math.PI*u);out.lerpVectors(p,q,u);out.y-=slack*l*.075*4*u*(1-u);const w=shake*s*Math.sin(time*85+u*19);out.y+=w*.055;out.x+=w*.03;return out}
  for(let i=0;i+1<pts.length&&i<=THREAD.most;i++)for(let k=0;k<PER;k++){
   at(pts[i],pts[i+1],k/PER,a);at(pts[i],pts[i+1],(k+1)/PER,b)
   for(const [x,y] of [[0,wide],[wide,0]]){P.set([a.x-x,a.y-y,a.z-x,a.x+x,a.y+y,a.z+x,b.x-x,b.y-y,b.z-x,b.x+x,b.y+y,b.z+x],o);o+=12}}
  this.g.setDrawRange(0,o/12*6);this.g.attributes.position.needsUpdate=true;this.m.material.color.set('#ff2a1c').multiplyScalar(lit)
 }
 hide(){this.m.visible=false}
}

export class Thread{
 // free(): the player may act (no menu, no scene, not dead). grand(e): somebody who gets a duel of his own.
 constructor({fight,player,effects,land,scene,free,grand}){
  Object.assign(this,{fight,player,fx:effects,land,free,grand,on:null,cool:0,time:0,late:[]});fight.thread=this;this.red=new Red(scene)
  const kill=fight.onKill;fight.onKill=e=>{kill?.(e);this.killed(e)}
 }
 get ok(){const p=this.player;return !p.dead&&!p.grabbed&&!p.boat&&!p.locked&&!(p.keen_>1)&&!this.land.busy&&!this.land.staged&&!this.fight.truce&&!this.fight.circle&&this.free()}
 killed(e){
  if(!has(THREAD.skill)||this.on||this.cool>0||e.fake||e.threaded_||this.fight.others_||this.snapping_||flat(e.pos.clone().sub(this.player.pos)).length()>5||this.fight.multi?.on)return
  this.on={list:[],n:0,t:THREAD.window[0],w:THREAD.window[0],next:null,shake:0,cut:null}
 }
 may(e){return e.dead===undefined&&e.aware&&e.solid&&!e.threaded_&&!e.unseen_&&!e.kneels&&!e.held_by&&!e.circle_&&!e.staged_&&!e.dying_&&!this.grand(e)}
 // The one it goes to next: the nearest, or the one you are pushing towards.
 pick(){
  const p=this.player,w=p.wish?.lengthSq()>.1?flat(p.wish).normalize():null,T=THREAD;let best=null,least=1e9
  for(const e of this.fight.alive){
   if(!this.may(e)||Math.abs(e.pos.y-p.pos.y)>T.rise)continue
   const d=flat(e.pos.clone().sub(p.pos)),far=d.length();if(far>T.range)continue
   const s=far-(w?6*d.normalize().dot(w):0)-(e===this.on?.next?1.2:0);if(s>=least)continue
   const to=e.pos.clone().setY(p.pos.y);Fighter.world?.sweep(p.pos,to,.3);if(flat(to.sub(e.pos)).length()>1)continue
   least=s;best=e}
  return best
 }
 // The attack was pressed (player.js cut). True: it was meant for this.
 go(){
  const on=this.on,p=this.player,m=p.move,T=THREAD
  if(!on||on.out!==undefined||!on.next||!this.ok||!this.may(on.next))return false
  if(m&&(m===moves.hurt||m===moves.execute||(m.thread?p.t<m.chain:m.contact!==undefined&&p.t<m.contact+.05)))return false
  const e=on.next,d=flat(e.pos.clone().sub(p.pos)),gap=d.length();if(gap<.05)d.set(Math.sin(p.yaw),0,Math.cos(p.yaw));else d.divideScalar(gap)
  const end=e.pos.clone().addScaledVector(d,T.past).setY(p.pos.y);Fighter.world?.sweep(p.pos,end,.32);const way=flat(end.sub(p.pos)),l=way.length(),mv=PASS[on.n%PASS.length]
  p.ready();p.play(mv);p.target=e;p.goal=Math.atan2(d.x,d.z);p.queued=p.pressed=null;p.combo=0;p.comboTime=.6;p.safe=Math.max(p.safe,.55);p.lean=1
  if(l>2.2)p.freeze(way,Math.min(7,Math.round(l/1.3)))
  p.reach(l,l>.05?way.normalize():d,.005,.005+T.run);on.cut={e,mv,d,t:T.run*Math.max(.2,Math.min(1,(gap-.3)/Math.max(.1,l)))};on.next=null;on.t=on.w=Math.max(T.window[1],T.window[0]-.1*on.n)
  sfx.play(mv.snd,{at:p,volume:.6,rate:1+.02*Math.min(8,on.n)});return true
 }
 // The blade has been through him.
 hold(c){
  const on=this.on,e=c.e,F=this.fight;if(e.dead!==undefined||e.kneels)return
  e.threaded_=on;e.pattern=null;e.fleeing=0;e.wait=Math.max(e.wait||0,1.4);e.fx.flash.value=.8;on.list.push({e,d:c.d,k:THREAD.bite+THREAD.grow*on.n,lit:.8});on.n++;on.shake=1
  const at=F.chest(e);this.fx.slash(at,(c.mv.angle||0)+(Math.random()-.5)*.2,{length:4.2,width:.085,color:'#ff3a28',life:.3});this.fx.burst(at,{count:12,color:'#ff4a38',speed:4.5,dir:c.d,life:.4,size:.09})
  F.freeze=Math.max(F.freeze,.045);F.shake=Math.max(F.shake,.07);sfx.play('cut',{at:e,volume:.55,rate:1.06})
  if(on.n>=THREAD.most)this.stop()
 }
 // You stand still. Behind you it pulls tight.
 stop(){
  const on=this.on;if(!on||on.out!==undefined)return
  if(!on.list.length){this.on=null;this.red.hide();return}
  on.out=THREAD.after;on.next=null;const p=this.player
  if(!p.dead&&on.list.length>1&&(!p.move||p.move.thread)&&!(p.wish?.lengthSq()>.1)){p.play(STAND);p.safe=Math.max(p.safe,THREAD.after+.35)}
 }
 snap(){
  const on=this.on,F=this.fight,T=THREAD,pts=this.points();this.on=null;this.cool=T.rest;this.red.hide()
  // It goes to pieces where it hung: drops, all the way along.
  for(let i=0;i+1<pts.length;i++){const l=pts[i].distanceTo(pts[i+1]),n=Math.min(16,Math.ceil(l/.4));for(let k=0;k<n;k++)this.fx.blood.one(pts[i].clone().lerp(pts[i+1],(k+Math.random())/n),new V(Math.random()-.5,.3+Math.random()*.9,Math.random()-.5),.03+.04*Math.random())}
  if(on.list.length>1)sfx.play('crack',{at:this.player,volume:.35,rate:1.5})
  this.late=on.list.map((o,i)=>({...o,i,t:i*T.each,of:on.list.length}))
 }
 fall(o){
  const e=o.e,F=this.fight;e.threaded_=null;if(e.dead!==undefined||!F.enemies.includes(e)||e.kneels)return
  // A soldier does not get up from it. A captain loses a good part of what he has.
  e.wait=Math.min(e.wait,.6);const m={...PASS[o.i%PASS.length],force:o.k,pierce:true,holy:true,lethal:!e.rank.captain&&!e.rank.elite,gore:o.i<5?'any':null,often:.75,quick:false};this.snapping_=true
  try{const r=F.wound(e,m);if(r!=='killed'&&e.dead===undefined&&!e.kneels)e.stun?.(1.3)}finally{this.snapping_=false}
  F.freeze=Math.max(F.freeze,o.i===o.of-1?.09:.03);F.shake=Math.max(F.shake,.1+.012*o.i)
 }
 points(){const on=this.on,p=this.player,l=on.list.map(o=>this.fight.chest(o.e));if(l.length&&!p.dead){try{l.push(p.steelAt().at)}catch{}}return l}
 // How fast time goes for him (game.js).
 pace(e){return e.threaded_?THREAD.held:this.on&&(this.on.list.length||this.on.cut)&&!this.grand(e)?THREAD.others:1}
 // The mark over his head.
 ask(e){const on=this.on;return on&&on.next===e&&on.out===undefined&&this.ok?{key:'Click',due:true,mark:1,left:Math.max(0,on.t/on.w)}:null}
 // Everything as it was: a scene begins, you die, the place is gone.
 clear(){for(const e of this.fight.enemies)if(e.threaded_)e.threaded_=null;this.on=null;this.late=[];this.red.hide()}
 update(dt){
  const F=this.fight,p=this.player;this.time+=dt;this.cool-=dt
  if(this.late.length){const now=this.late.filter(o=>(o.t-=dt)<=0);this.late=this.late.filter(o=>o.t>0);for(const o of now)this.fall(o)}
  const on=this.on;if(!on){for(const e of F.enemies)if(e.threaded_&&!this.late.some(o=>o.e===e))e.threaded_=null;return}
  if(p.dead||this.land.staged||!F.enemies.length)return this.clear()
  if(on.cut&&(on.cut.t-=dt)<=0){const c=on.cut;on.cut=null;this.hold(c)}
  if(this.on!==on)return
  for(const o of on.list){o.lit*=Math.pow(.5,dt/.07);o.e.fx.flash.value=Math.max(.1,o.lit)}
  on.shake*=Math.pow(.5,dt/.16)
  // Being hit ends it, and so does everything that is not yours to decide.
  if(on.out===undefined){
   if(p.move===moves.hurt)this.stop()
   else if(!on.cut){
    on.next=this.ok?this.pick():null
    // (Your hands may still be busy with the last one: that costs you nothing.)
    if(!(p.move===moves.execute||p.locked||p.move&&!p.move.thread&&p.t<(p.move.chain??0)))on.t-=dt
    if(on.t<=0||!on.next&&(on.list.length?p.move?.thread&&p.t>.2||!p.move?.thread:on.t<THREAD.window[0]-.4))this.stop()}
  }else if((on.out-=dt)<=0){this.draw(on,0,2.4);return this.snap()}
  if(this.on===on)this.draw(on,on.out===undefined?.7:Math.max(0,on.out/THREAD.after)*.7,on.out===undefined?1:1+1.2*(1-on.out/THREAD.after))
 }
 draw(on,slack,lit){if(on.list.length)this.red.draw(this.points(),slack,on.shake,this.time,.0065,lit);else this.red.hide()}
}
