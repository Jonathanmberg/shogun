// Fear, land by land. What you do in a land is told in that land: they hesitate, then some run at the sight of you, then most.
// Fear in your armor makes the telling worse. The more they fear you, the better the people the Shogun sends after you,
// and now and then a captain leads men to take back a village you freed.
import * as THREE from 'three'
import {state,save,changed,has,armorHas,now} from './state.js'
import {lands,landAt,danger,dead} from './territories.js'
import {blows} from './enemy.js'
import {dress} from './people.js'
import {glyphs} from './ascii.js'
import {unlocked,GATES,HELD} from './missions.js'
import {village as plan} from './villages.js'
import {tempo} from './tempo.js'
import {special,heaven} from './heaven.js'
import {execLevel,TOLD} from './execution.js'
import * as sfx from './sfx.js'
const V=THREE.Vector3,{cutA,cutB,over,thrust}=blows,flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),pick=a=>a[Math.floor(Math.random()*a.length)],f=()=>state.flags
export const DREAD={steps:[25,50,75],armor:1.5,
 kill:.7,captain:7,execution:2.5,free:18,rival:8,ran:1.5,lost:-15,sin:30,
 flee:[0,.14,.32,.55],armorFlee:.12,                       // chance a plain soldier runs when he recognises you
 assassins:[660,960],
 // Taking villages back: this long since you were last near it, one at a time, this far apart. defend: how often you hear of it in time to come.
 gone:[900,1260],apart:[360,600],defend:.4,siegeTime:780}      // seconds of play
const NERVE={Recruit:1.3,Spearman:1,'Knife Thrower':1.1,Duelist:.65,Heavy:.35,Captain:.12,Hatamoto:.15,'Hatamoto Spear':.15}
export const NAMES=['Unknown here','Whispered about','Feared','Dreaded']
export const dreadOf=id=>Math.max(0,Math.min(100,state.dread?.[id]||0))
export const step=id=>DREAD.steps.filter(s=>dreadOf(id)>=s).length
const human=e=>!e.rank.boss&&!e.rank.ghost&&!e.rank.spirit&&!e.rank.jerks&&!e.rank.wet&&!e.rank.echoes&&!e.rank.wails&&!e.fake&&!e.ally&&!e.bounty&&!e.rival
export function dread(land){
 const {fight,hud,player:P,effects:fx,map,world}=land,live=()=>!!f().prologue&&!land.quiet&&!land.staged&&!P.dead
 const add=(n,why,id=landAt(P.pos.x,P.pos.z).id)=>{if(!id||id==='shogun'&&n<0)return;const was=step(id);state.dread||={};state.dread[id]=Math.max(0,Math.min(100,dreadOf(id)+(n>0&&armorHas('Fear')?n*DREAD.armor:n)))
  const is=step(id);if(is>was)hud.toast(lands.find(l=>l.id===id).name+' · '+NAMES[is]);if(is!==was){changed();save()}}
 const run=e=>{e.pattern=null;e.spot_=null;e.stop(.1);e.draw(false);e.aware=true;e.alarm=1;e.fleeing=1;e.routed=.01;add(DREAD.ran,'ran')}
 // ---- they know you ----
 const chance=e=>{const s=step(landAt(e.pos.x,e.pos.z).id);if(e.name==='the officer'||e.siege_||e.rank.shade)return 0;return (s||armorHas('Fear')?DREAD.flee[s]+(armorHas('Fear')?DREAD.armorFlee:0)+(has('Cold Stare')?.08:0):0)*(NERVE[e.rank.name]??0)}
 const alert=land.onAlert,rolled=new WeakSet();land.onAlert=e=>{if(!live()||f().shogun)return alert?.(e)
  if(!human(e))return
  for(const o of fight.alive)if((o===e||o.group!=null&&o.group===e.group)&&human(o)&&!rolled.has(o)&&flat(o.pos,P.pos)<26){rolled.add(o);const s=step(landAt(o.pos.x,o.pos.z).id)
   if(Math.random()<chance(o)){land.timers.push({t:.15+Math.random()*.9,r:()=>{if(o.dead===undefined&&!o.kneels&&!fight.stays(o))run(o)}});continue}
   // The ones who stay are slower to come at you.
   if(s&&!o.rank.captain)o.rank={...o.rank,rest:o.rank.rest.map(t=>t*(1+.18*s))}}}
 const kill=fight.onKill;fight.onKill=e=>{kill?.(e);if(!live()||!human(e)&&!e.bounty&&!e.rival)return;const ex=fight.doomed===e;add((e.rival||e.bounty?DREAD.rival:e.rank.captain?DREAD.captain:DREAD.kill)+(ex?DREAD.execution*TOLD(execLevel()):0),'kill')
  // Half of them dead and the rest have to think about it.
  const g=e.owner_;if(g?.members){const left=g.members.filter(m=>m.dead===undefined&&!(m.fleeing>0));if(left.length&&left.length<=g.members.length/2)for(const o of left)if(human(o)&&!o.thought_){o.thought_=true;if(Math.random()<chance(o)*.8&&!fight.stays(o))run(o)}}}
 const freed=land.freed;land.freed=(n,x,z)=>{freed?.(n,x,z);f()['freedAt:'+n]=state.played||0;f()['had:'+n]=true;add(DREAD.free,'free',landAt(x,z).id)}
 const fallen=land.fallen;land.fallen=e=>{fallen?.(e);state.dread={};changed();save()}
 let sins=state.sins
 // ================= the Shogun's own =================
 const LOOK={robe:'#15161b',body:'#0c0c0f',accent:'#8e1f1a',hat:'#101014',rim:'#c23a30',steel:'#f3e9e6',trail:'#ff5a48',lite:true,bare:true,mask:'#1c1c22',weapon:'katana'}
 const assassin=(n,i)=>({name:'Assassin',hp:3+n*2,rest:[1-.14*n,1.7-.2*n],pace:2.6+.22*n,skilled:n>1,armored:n>2,elite:true,captain:n>2&&!i,patterns:[[cutA(.52-.03*n,{next:.24}),cutB(.46)],[thrust(.72,{next:.26}),cutA(.46)],...(n>1?[[cutA(.44,{next:.2}),cutB(.42,{next:.2}),over(.7,{red:true,big:true})]]:[])],look:{...LOOK,size:1+.04*n}})
 const send=n=>{const N=[0,1,2,3][n],back=P.yaw+Math.PI,L=[];for(let i=0;i<N;i++){const a=back+(i-(N-1)/2)*.8;for(const d of [11,13,9]){const x=P.pos.x+Math.sin(a)*d,z=P.pos.z+Math.cos(a)*d;if(!world.open(x,z)||Math.abs(world.height(x,z)-P.pos.y)>2.5)continue
   const e=fight.spawn(assassin(n,i),x,z,{aware:true,group:'assassins',danger:0});e.siege_=true;e.wait=.9+i*.5;e.fadeIn=.5;e.damage=()=>1+.15*n;fx.burst(e.pos.clone().setY(e.pos.y+.8),{count:40,color:'#3b3f46',speed:2.4,life:.9,size:.16});if(n>1){heaven(e,fight);tempo(e,fight,{haste:1.05+.04*n,strings:[1,2],tired:1.5});let k=i;e.choose=()=>e.begin(++k%4===0?special.leap?.()||undefined:undefined)}L.push(e);break}}
  if(L.length)sfx.play('knife',{at:L[0]});return L}
 // ================= taking back what you freed =================
 const siegeOn=()=>state.siege&&f()['free:'+state.siege.v]?state.siege:null
 const away=()=>(state.away||={}),able=()=>map.sites.filter(s=>HELD.includes(s.name)&&f()['free:'+s.name]&&away()[s.name]&&(state.played||0)-away()[s.name].at>away()[s.name].t*(dead(landAt(s.x,s.y))?1.6:1)&&flat({x:s.x,z:s.y},P.pos)>150&&(()=>{const sin=Object.keys(GATES).find(k=>GATES[k]===s.name);return !sin||unlocked(sin)})())
 const besiege=v=>{const s=map.site(v);state.siege={v,x:s.x,z:s.y,until:(state.played||0)+DREAD.siegeTime,who:null};sfx.play('bell',{volume:.35,rate:.7});hud.toast('Soldiers are marching on '+v.replace(/ (Village|Harbor)$/,'')+'.');save();changed();return state.siege}
 const lose=v=>{for(const k of ['free:'+v,'clear:hold '+v,'clear:raid fight '+v])delete f()[k];state.siege=null;add(DREAD.lost,'lost',landAt(map.site(v).x,map.site(v).y).id);hud.toast(v.replace(/ (Village|Harbor)$/,'')+' is theirs again.');if(land.live.has(v)&&flat(P.pos,{x:map.site(v).x,z:map.site(v).y})>60)land.refresh(v);changed();save()}
 const win=c=>{const v=state.siege.v;state.siege=null;state.coins+=60;hud.float('+60 coins');add(DREAD.captain*2,'held');hud.toast(v.replace(/ (Village|Harbor)$/,'')+' still stands.');f()['freedAt:'+v]=state.played||0;changed();save()}
 const attack=(c,v)=>{const s=map.site(v),R=plan(v,map),A=R?.anchors,ent=A?.entries?.[0]||[s.x+13,s.y],w=A?.fire||A?.well||[s.x+3,s.y+3],x=(ent[0]*2+w[0])/3,z=(ent[1]*2+w[1])/3,a=Math.atan2(ent[0]-w[0],ent[1]-w[1]),hard=danger(s.x,s.y)
  const fr=land.encounters.skirmish(c,{x,z,a,allies:3,foes:4+(hard>.5),gid:'siege '+v}),cap=fight.spawn('Captain',ent[0],ent[1],{aware:true,group:'siege '+v});land.encounters.build.harden(cap,1.3,1.12);cap.siege_=true;for(const e of fr.foes)e.siege_=true
  const men=[cap,...fr.foes];let over=false;c.tick(()=>{if(over||!state.siege)return;if(men.every(e=>e.dead!==undefined||!fight.enemies.includes(e))){over=true;win(c)}})
  const was=c.onLeave;c.onLeave=()=>{was?.();if(cap.dead===undefined&&fight.enemies.includes(cap)){cap.remove();fight.enemies.splice(fight.enemies.indexOf(cap),1)}}}
 const goals=land.goals.bind(land);land.goals=()=>{const l=goals(),s=siegeOn();if(s&&!l.some(g=>g.id==='siege'))l.unshift({id:'siege',text:'Defend '+s.v.replace(/ (Village|Harbor)$/,''),at:[s.x,s.z],color:'#ff5f4d',name:s.v,why:'A captain has come to take it back.',where:s.v});return l}
 // ================= a freed village fills up again =================
 const enter=land.onEnter;land.onEnter=(c,def)=>{enter?.(c,def);const v=def.id,s=map.site(v);if(!s||!['village','port'].includes(s.icon)||!f()['had:'+v]&&!f()['free:'+v]||!f()['free:'+v]||f()['cursed:'+v])return
  if(state.siege?.v===v){attack(c,v);return}
  const R=plan(v,map),A=R?.anchors,w=A?.fire||A?.well||[s.x,s.y],age=(state.played||0)-(f()['freedAt:'+v]||0),n=2+Math.min(6,Math.floor(age/240)),kinds=['woman','child','man','old','child','woman','man','hat']
  const pts=[...(A?.work||[]),...(A?.kneel||[]),...(A?.entries||[])];for(let i=0;i<n;i++){const q=pts.length?pts[(i*3+1)%pts.length]:[w[0]+Math.sin(i*2)*7,w[1]+Math.cos(i*2)*7],k=kinds[i%kinds.length],x=q[0]+Math.sin(i*2.4)*1.7,z=q[1]+Math.cos(i*2.4)*1.7
   if(!map.open(x,z))continue;c.person({name:'',look:dress(k,(i*5+s.x|0)%9),x,z,yaw:i*2,work:['Idle_Loop','Idle_FoldArms_Loop','Sitting_Idle_Loop'][i%3],route:i%2?[[x,z],[w[0]+2*Math.sin(i),w[1]+2*Math.cos(i)]]:undefined})}
  // The merchant comes back first: a cloth on the ground, a lamp, what he could carry.
  let at=null;for(const r of [3.6,4.8,6,7.5])for(let k=0;k<12&&!at;k++){const a=k*.52+1,x=w[0]+Math.sin(a)*r,z=w[1]+Math.cos(a)*r;if(map.open(x,z)&&c.people.every(p=>flat(p.pos,{x,z})>1.6)){const p={x,z};world.push(p,.9);if(Math.hypot(p.x-x,p.z-z)<.1)at=[x,z,Math.atan2(w[0]-x,w[1]-z)]}}
  if(!at)return;const b=c.b;b.frame(at[0]+Math.sin(at[2])*.9,at[1]+Math.cos(at[2])*.9,at[2]);b.box(0,.01,0,1.9,.04,1.1,'#6b4a3c');for(let i=0;i<7;i++)b.add(i%2?new THREE.CylinderGeometry(.09,.11,.22,8):new THREE.BoxGeometry(.24,.14,.18),['#a89468','#7b8a86','#8a4a42','#c4ae72'][i%4],-.75+i*.25,.13,.18*Math.sin(i*2),[0,i,0],.4);b.lamp(1.15,.2,.2,'#ffcf8a')
  const q=c.person({name:'a merchant',look:dress('hat',4,{robe:'#6a4d5a'}),x:at[0],z:at[1],yaw:at[2],work:'Idle_FoldArms_Loop',brave:true});c.merchant=q
  c.use({x:at[0]+Math.sin(at[2])*1.6,z:at[1]+Math.cos(at[2])*1.6,r:1.7,label:()=>'Trade',when:()=>q.dead===undefined&&!fight.near(P.pos,12),act:()=>land.shop(v,age>900?['Linen Bandage','Rice Ball','Whetstone','Ash Powder','Star Iron','Lacquer Plate']:['Linen Bandage','Rice Ball','Whetstone'],'a merchant')})}
 // ================= the clock =================
 let look=2;const played=()=>state.played||0,between=([a,b])=>a+(b-a)*Math.random()
 land.systems.push(dt=>{if((look-=dt)>0)return;look=2;if(!live())return
  if(state.sins>sins){const l=landAt(P.pos.x,P.pos.z).id;sins=state.sins;add(DREAD.sin,'sin',l)}else sins=state.sins
  if(f().shogun)return
  const s=state.siege;if(s&&!f()['free:'+s.v])state.siege=null
  else if(s&&played()>s.until&&flat(P.pos,s)>90)lose(s.v)
  else if(s&&!s.met&&land.live.has(s.v)&&flat(P.pos,s)<75){s.met=true;const c=land.live.get(s.v);if(!fight.alive.some(e=>e.siege_&&e.group==='siege '+s.v))attack(c,s.v)}
  // Every free village remembers when you were last near it. Stay away long enough and a patrol marches in: sometimes you hear of it
  // in time, mostly it is simply theirs again when you come back.
  let free=0;for(const q of map.sites){if(!['village','port'].includes(q.icon)||!f()['free:'+q.name])continue;free++;if(!away()[q.name]||flat({x:q.x,z:q.y},P.pos)<140)away()[q.name]={at:played(),t:between(DREAD.gone)}}
  if(!(state.siegeAt<=played()+DREAD.gone[1]))state.siegeAt=played()
  if(!s&&free>1&&played()>state.siegeAt&&!land.busy&&!hud.foe){const l=able();if(l.length){state.siegeAt=played()+between(DREAD.apart);const v=pick(l).name;if(Math.random()<DREAD.defend)besiege(v);else lose(v)}}
  if(state.assassinAt===undefined)state.assassinAt=played()+between(DREAD.assassins)
  const n=step(landAt(P.pos.x,P.pos.z).id);if(n&&played()>state.assassinAt&&!land.busy&&!hud.foe&&!P.boat&&!fight.near(P.pos,30)&&!land.bounty?.on&&!map.where(P.pos.x,P.pos.z)&&!map.villageAt?.(P.pos.x,P.pos.z)){if(send(n).length)state.assassinAt=played()+between(DREAD.assassins)/(1+.2*n)}})
 land.dread={add,step,of:dreadOf,run,send,besiege,lose,able,chance}
}
void glyphs;void now;void V
