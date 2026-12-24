// Whoever kills you keeps the proof. His flag gets one red stroke for every time, and he comes back for another.
import {tempo} from './tempo.js'
import * as THREE from 'three'
import {state,save,note,changed,now,deepNight} from './state.js'
import {blows,ranks,kind,bow} from './enemy.js'
import {special,heaven} from './heaven.js'
import {move} from './fighter.js'
import {danger,landAt} from './territories.js'
import {say} from './voice.js'
const knee=move([[900,'Fixing_Kneeling',0,900]],{loop:true,stay:true,grip:0,fade:.3,open:true})
const V=THREE.Vector3,{cutA,cutB,over,thrust}=blows,pick=a=>a[Math.floor(Math.random()*a.length)]
// The humiliated (Jonathan, 2026-12-22, after Shadow of War): out of nowhere, five soldiers with him, a little stronger. Seconds of play.
export const BACK={after:[260,620],again:240,men:5,stop:7.5}
const names=['Goro','Shiro','Hanzo','Kenta','Jubei','Saburo','Denzo','Kiku'],titles=['the Widowmaker','of the Torn Ear','the Patient','Two Coins','the Grinning','of the Long Road']
// What he takes, one thing for every win. Read from far away: a flag, then your hat, then shoulders, then men.
const gifts=['string','guard','weapon','men','rush','second']
export const rivals=()=>state.rivals||=[]
export function naming(o={}){const free=names.filter(n=>!rivals().some(r=>r.name===n));return {name:pick(free.length?free:names),title:pick(titles),wins:1,kind:o.kind||'Duelist',color:o.color||'#8a6f52',memory:{place:o.place},met:now(),scars:0}}
const strong=()=>[...rivals()].sort((a,b)=>b.wins-a.wins||b.met-a.met)[0]
const memory=r=>{const m=r.memory,bits=[];if(m.place)bits.push(m.place+'.');if(m.rain)bits.push('In the rain.');else if(m.night)bits.push('In the dark.');if(m.ran)bits.push('You ran.');else if(m.back)bits.push('You were looking the other way.');else if(m.many)bits.push('We were '+m.many+'.');return bits.slice(0,3).join(' ')}
export function rankFor(r){
 const has=g=>gifts.slice(0,r.wins).includes(g),base=ranks[kind[r.kind]]||ranks[0],tone=base.look
 const patterns=[[cutA(.56)],[cutA(.56,{next:.3}),cutB(.5)]];if(has('string'))patterns.push([cutB(.54,{next:.28}),cutA(.48,{next:.55}),over(.7)]);if(has('weapon'))patterns.push([thrust(.85,{next:.3}),cutB(.5)]);if(has('second'))patterns.push([cutA(.46,{next:.2}),cutB(.44,{next:.2}),cutA(.44,{next:.7}),cutB(.42)])
 return {name:r.name+' '+r.title,hp:5+(r.captain?2:0)+2*Math.min(7,r.wins)+(r.scars||0),rest:[.9,1.6],pace:2.3,skilled:true,armored:has('guard'),captain:true,patterns,
  look:{...tone,banner:r.captain?'#8e2f28':undefined,weapon:has('weapon')?'katana':['spear','katana'].includes(tone.weapon)?tone.weapon:'katana',helmet:false,crest:null,mask:null,bare:!has('guard'),size:1.02+.02*Math.min(5,r.wins),steel:has('weapon')?'#ff9a86':tone.steel,trail:'#ff6a50',lite:true,set:'Rival',rival:{wins:r.wins,scars:r.scars||0,armor:has('guard'),men:has('men'),color:r.color}}}
}
export function rivalry(land){
 const {fight,hud,player:P,effects:fx,map,world}=land
 // Old saves kept a shorter note of them.
 for(const [n,m] of Object.entries(state.marked||{}))if(!rivals().some(r=>r.name===n))rivals().push({name:n,title:m.title,wins:m.wins,kind:'Duelist',color:'#8a6f52',memory:{},met:now()});state.marked={}
 const spawn=(r,x,z,o={})=>{
  const e=fight.spawn(rankFor(r),x,z,{aware:false,danger:0,...o});e.rival=r;e.greet=r.said!==r.wins?memory(r)||'You should still be in the ground.':pick(['Again.','Stand up straight this time.','I kept the flag clean for you.']);e.noCounter=true
  e.damage=()=>1+.12*r.wins+.5*danger(x,z)
  if(gifts.slice(0,r.wins).includes('rush')){heaven(e,fight);let n=0;e.choose=()=>e.begin(++n%4===0?special.charge(1.1):undefined)}
  tempo(e,fight,{haste:1.08,strings:[2,2],tired:.8,rest:[.15,.5],rows:2,turns:2,bite:.5})
  // Beaten, he goes to his knees first. What happens then is up to you.
  const struck=e.struck;e.struck=function(d,from,o={}){
   if(this.kneels)return 'passed'
   const keep=this.hp;const res=struck.call(this,o.lethal?Math.min(keep,3):Math.min(d,keep-.02>0?d:d),from,{...o,lethal:false,pierce:o.pierce||o.lethal})
   return res}
  const die=e.die;e.die=function(...a){if(this.final)r.dead=true;if(!r.dead&&!this.kneels&&!this.final){this.hp=.5;this.kneels=true;this.mercy=25;this.pattern=null;this.rate=1;this.mode='';land.knees?land.knees.fall(this):this.play(knee);hud.sub(e.name,r.scars?'Finish it this time.':'Do it.',3);fx.burst(fight.chest(this),{count:40,color:'#ff6a50',speed:5});for(const m of fight.alive)if(m.group===this.group&&m!==this)m.fleeing=20;return}die.apply(this,a);if(this.dead!==undefined)gone(r)}
  const up=e.update;e.update=function(dt,...a){if(this.kneels){this.wait=9;this.aware=true;if(!fight.hostile.some(o=>o.pos.distanceTo(P.pos)<14))this.mercy-=dt;if(land.knees){if(this.move!==land.knees.still)this.play(land.knees.still)}else if(!this.move)this.play(knee);if(!land.knees?.busy&&(this.mercy<=0||P.pos.distanceTo(this.pos)>30))land.mercy?land.mercy.go(this,false):spare(this,r)}up.call(this,dt,...a)}
  r.met=now();r.said=r.wins;return e
 }
 const spare=(e,r)=>{e.kneels=false;e.stop(.3);e.fleeing=99;e.walks_=true;r.scars=(r.scars||0)+1;r.rests=now()+.6;hud.sub(e.name,'You will wish you had.',3.5);save();const t=()=>{if(e.pos.distanceTo(P.pos)>22||!fight.enemies.includes(e)){const i=fight.enemies.indexOf(e);if(i>=0){e.remove();fight.enemies.splice(i,1)}return true}return false};land.timers.push({f:t,r:()=>{}})}
 const gone=r=>{state.rivals=rivals().filter(o=>o!==r);const n=20+15*r.wins;state.coins+=n;hud.float('+'+n+' coins');land.point(r.name+' '+r.title+' is dead.',r.wins>2?2:1);note(r.name+' '+r.title,'Killed me '+r.wins+(r.wins>1?' times.':' time.')+' Not again.');save()}
 land.rival={spawn,strong,memory,rankFor}
 // Anyone with a sword can become one. Three at most, and only the strongest of them keeps growing.
 land.fallen=e=>{
  if(!e?.rank||e.rank.boss||e.rank.ghost||e.rank.wet||e.rank.jerks||e.rank.echoes||e.cursed_)return
  const at=map.where(P.pos.x,P.pos.z),d=P.pos.clone().sub(e.pos).setY(0).normalize(),memo={place:at?at.name:landAt(P.pos.x,P.pos.z).name,rain:!!world.rain,night:deepNight(),ran:(P.run>.5||P.style?.at(-1)==='dash'),back:d.x*Math.sin(P.yaw)+d.z*Math.cos(P.yaw)>.2,many:fight.hostile.length>2?fight.hostile.length:0}
  let r=e.rival
  if(r){if(r===strong()||r.wins<2)r.wins++;r.memory=memo;r.scars=r.scars||0}
  else{if(rivals().length>4)return;const free=names.filter(n=>!rivals().some(r=>r.name===n));r={name:pick(free),title:pick(titles),wins:1,kind:kind[e.rank.name]===undefined?'Duelist':e.rank.name,color:e.rank.look?.robe||'#8a6f52',memory:memo,met:now(),scars:0};rivals().push(r)
   // A plain soldier who killed you is made captain for it.
   if(!e.rank.captain){r.captain=r.raised=true}}
  if(r.raised&&!r.told){r.told=true;land.timers.push({t:3.5,r:()=>hud.toast(r.name+' '+r.title+' killed you. They made him a captain.')})}
  r.rests=now()+.12;state.flags.lastKiller=r.name;changed();save()
 }
 // He finds you: on the road, in a village you freed, or while you are busy with somebody else.
 let wait=70
 const come=(r,mid)=>{
  let x,z;for(let i=0;i<14;i++){const a=Math.random()*6.283;x=P.pos.x+Math.sin(a)*15;z=P.pos.z+Math.cos(a)*15;if(world.open(x,z)&&Math.abs(world.height(x,z)-P.pos.y)<3)break;x=null}if(x==null)return false
  const id='rival',e=spawn(r,x,z,{aware:true,group:id});e.wait=2.2;hud.sin(r.name+' '+r.title,'');land.glance(e.pos,2.2);land.timers.push({t:1.6,r:()=>{if(e.dead===undefined)hud.sub(e.name,e.greet,4.5)}})
  if((r.captain||gifts.slice(0,r.wins).includes('men'))&&!mid)for(let i=0;i<2;i++){const m=fight.spawn('Duelist',x+(i?1.6:-1.6),z+1,{aware:true,group:id});m.wait=3+i}
  return e
 }
 land.comes=come
 land.systems.push(dt=>{
  if(land.quiet||land.apart||land.busy||P.dead||hud.foe)return;wait-=dt;if(wait>0)return;wait=12
  const r=[...rivals()].filter(r=>!r.back).sort((a,b)=>b.wins-a.wins||b.met-a.met)[0];if(!r||r.rests>now()||fight.alive.some(e=>e.rival))return
  const mid=fight.hostile.length>1&&fight.hostile.length<5,at=map.where(P.pos.x,P.pos.z),home=at&&state.flags['free:'+at.name],road=map.road(P.pos.x,P.pos.z)>.3&&!at&&!fight.alive.length
  if((mid&&Math.random()<.12)||(home&&!fight.alive.length&&Math.random()<.14)||(road&&Math.random()<.1)){if(come(r,mid))wait=260}
 })
 // ---- the one you humiliated ----
 let back=null,look=4
 const open=(x,z)=>world.open(x,z)&&Math.abs(world.height(x,z)-P.pos.y)<2.6
 const returns=r=>{
  const v=P.vel&&Math.hypot(P.vel.x,P.vel.z)>.5?Math.atan2(P.vel.x,P.vel.z):P.yaw;let x,z,a
  for(const d of [22,19,26])for(const o of [0,.3,-.3,.6,-.6,1,-1,1.6,-1.6]){a=v+o;const X=P.pos.x+Math.sin(a)*d,Z=P.pos.z+Math.cos(a)*d;if(x==null&&open(X,Z)&&[[2.4,1],[-2.4,1],[0,3]].every(([p,q])=>open(X+Math.cos(a)*p+Math.sin(a)*q,Z-Math.sin(a)*p+Math.cos(a)*q))){x=X;z=Z}}
  if(x==null)return false
  const lead=spawn(r,x,z,{group:'rival'}),d0=P.pos.clone().sub(lead.pos).setY(0).normalize(),kinds=r.wins>4?['Duelist','Spearman','Duelist','Heavy','Duelist']:r.wins>2?['Duelist','Spearman','Recruit','Duelist','Recruit']:['Recruit','Spearman','Recruit','Duelist','Recruit'],men=[]
  // He walks at you in front. The five come behind him, spread like a hand.
  for(let i=0;i<BACK.men;i++){const s=[-1.7,1.7,-3.4,3.4,0][i],b=[1.3,1.3,2.4,2.4,2.8][i],p={x:x-d0.x*b+d0.z*s,z:z-d0.z*b-d0.x*s};world.push(p,.45);const m=fight.spawn(kinds[i],p.x,p.z,{aware:false,group:'rival'});m.side_=s;m.back_n=b;men.push(m)}
  const all=[lead,...men];for(const e of all){e.goal=e.yaw=Math.atan2(d0.x,d0.z);e.draw?.(false);e.fadeIn=.8;e.still_=false}
  const face=e=>Math.atan2(P.pos.x-e.pos.x,P.pos.z-e.pos.z)
  lead.patrol=function(dt){const d=P.pos.clone().sub(this.pos).setY(0),l=d.length();this.locomote(dt,{dir:d.normalize(),speed:l>BACK.stop&&!back?.said?1.9:0,run:0,sneak:0},face(this),.22)}
  for(const m of men)m.patrol=function(dt){const f=lead.yaw,to=new V(lead.pos.x-Math.sin(f)*this.back_n+Math.cos(f)*this.side_-this.pos.x,0,lead.pos.z-Math.cos(f)*this.back_n-Math.sin(f)*this.side_-this.pos.z),l=to.length();this.locomote(dt,{dir:l>.01?to.normalize():this.dir,speed:l>.5?Math.min(2.6,1.2+l*.6):0,run:0,sneak:0},face(this),.22)}
  back={r,lead,men,all,said:false,t:0,on:false};hud.sin('He is back',r.name+' '+r.title);land.glance(lead.pos,1.8);return back}
 const strike=()=>{if(back.on)return;back.on=true;back.all.forEach((e,i)=>{if(e.dead!==undefined)return;delete e.patrol;if(!e.drawn)e.draw(true);e.aware=e.awareSeen_=e.engaged_=true;e.alarm=1;e.wait=i?.8+i*.35:.5})}
 land.returns=r=>back?null:returns(r)
 land.systems.push(dt=>{
  if(back){
   const {lead,all,r}=back,left=all.filter(e=>e.dead===undefined&&fight.enemies.includes(e))
   // Over: he is dead, on his knees and answered, or you got away. Whoever is alive waits for another day.
   if(!fight.enemies.includes(lead)||lead.dead!==undefined||lead.fleeing>0){if(rivals().includes(r)&&r.back&&!(r.due>(state.played||0)))r.due=(state.played||0)+BACK.again;back=null;return}
   if(lead.pos.distanceTo(P.pos)>62&&!lead.kneels){for(const e of left){const i=fight.enemies.indexOf(e);e.remove();fight.enemies.splice(i,1)}r.due=(state.played||0)+BACK.again;back=null;return}
   if(back.on||P.dead)return
   if(all.some(e=>e.hp<e.max-.01||e.dead!==undefined||e.aware)){strike();return}
   if(!back.said&&lead.pos.distanceTo(P.pos)<BACK.stop+1.2){back.said=true;for(const e of all)e.draw?.(true);say({who:'rival',label:r.name,text:'Remember me?'})}
   if(back.said&&(back.t+=dt)>2.1)strike()
   return}
  if((look-=dt)>0)return;look=3
  if(!state.flags.prologue||land.quiet||land.apart||land.busy||land.chat||land.staged||P.dead||P.boat||hud.foe||land.bounty?.on||fight.near(P.pos,30))return
  if(map.where(P.pos.x,P.pos.z)||map.villageAt?.(P.pos.x,P.pos.z))return
  const r=rivals().find(r=>r.back&&!(r.due>(state.played||0)));if(!r)return
  if(returns(r)&&state.flags.bountyAt)state.flags.bountyAt=Math.max(state.flags.bountyAt,(state.played||0)+150)
 })
}
