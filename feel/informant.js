// Get behind a soldier, or stand over one who is reeling or running, and hold T: he talks. What he says ends up on the map:
// where a captain sits and what is wrong with him, or a place nobody told you about. Then you let go of him.
import * as THREE from 'three'
import {state,save,changed} from './state.js'
import {pinned} from './enemy.js'
import {move} from './fighter.js'
import {name as keyName} from './keys.js'
import {now} from './state.js'
import {landAt} from './territories.js'
import * as sfx from './sfx.js'
const V=THREE.Vector3,flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),pick=a=>a[Math.floor(Math.random()*a.length)]
export const ASK={hold:1.5,reach:2.3}
const grab=move([[900,'Interact',.35,.5]],{stay:true,grip:.4,fade:.15}),knee=move([[900,'Fixing_Kneeling',0,900]],{loop:true,stay:true,grip:0,fade:.25,open:true})
// What is wrong with a captain, in the words the map shows. It is true when you get there.
export const WEAK={wound:'an old wound',nerve:'loses his nerve',alone:'his men hate him'}
export function informants(land){
 const {fight,hud,player:P,effects:fx,map}=land,marks=()=>state.told||=[];let on=null
 const able=e=>e.dead===undefined&&!e.fake&&!e.ally&&!e.kneels&&!e.asked_told&&!e.rank.boss&&!e.rank.captain&&!e.rank.elite&&!e.rank.ghost&&!e.rank.spirit&&!e.rank.wet&&!e.rank.jerks&&!e.rank.echoes&&!e.rank.wails&&e.owner_&&flat(e.pos,P.pos)<ASK.reach&&(()=>{
  const behind=(P.pos.x-e.pos.x)*Math.sin(e.yaw)+(P.pos.z-e.pos.z)*Math.cos(e.yaw)<-.15
  return !e.aware&&behind||e.opened||e.fleeing>0||e.aware&&e.hp<=e.max*.5&&fight.hostile.length<2})()
 const nearest=()=>P.dead||land.busy||P.move&&!on||P.boat?null:fight.alive.filter(able).sort((a,b)=>flat(a.pos,P.pos)-flat(b.pos,P.pos))[0]||null
 const down=()=>{if(on)return true;const e=nearest();if(!e)return false;on={e,t:0,was:!e.aware}
  const d=new V(e.pos.x-P.pos.x,0,e.pos.z-P.pos.z).normalize();P.release();P.goal=Math.atan2(d.x,d.z);P.play(grab);P.rooted=true;e.pattern=null;e.fleeing=0;e.routed=0;e.spot_=null;e.play(on.was||e.hp<e.max*.6?knee:pinned);e.held_by=true;sfx.play('sword_draw',{at:P,volume:.35});return true}
 const free=()=>{P.rooted=false;if(P.move===grab)P.stop(.15);hud.timer(null)}
 const up=()=>{if(!on)return false;const {e}=on;on=null;free();e.held_by=false;if(e.dead===undefined){e.stop(.15);e.aware=true;e.alarm=1;e.wait=.6;fight.alert(e)}return true}
 // ---- what he knows ----
 const known=id=>marks().some(m=>m.id===id)
 const news=()=>{const near=(a,b)=>flat(a,P.pos)-flat(b,P.pos),L=[]
  const caps=[...land.encounters.camps,...(land.uprisings?.camps||[]).map(w=>w.cp)].filter(c=>c.captain&&!known(c.id)&&!(state.flags['clear:'+c.gid]>now()-2)&&flat(c,P.pos)>45).sort(near)
  if(caps[0]){const c=caps[0],w=pick(Object.keys(WEAK));L.push({id:c.id,x:c.x,z:c.z,kind:'captain',weak:w,text:'A captain · '+WEAK[w]})}
  const places=map.sites.filter(s=>!state.found.includes(s.name)&&!['village','port'].includes(s.icon)&&!known(s.name)&&flat({x:s.x,z:s.y},P.pos)>40&&landAt(s.x,s.y).id!=='shogun').map(s=>({s,x:s.x,z:s.y})).sort(near)
  if(places[0]){const s=places[0].s;L.push({id:s.name,x:s.x,z:s.y,kind:'place',text:'Something they stay away from'})}
  const graves=land.graves?.fields.filter(g=>!known('grave '+g.n)&&flat(g,P.pos)>50).sort(near)[0];if(graves&&Math.random()<.35)L.push({id:'grave '+graves.n,x:graves.x,z:graves.z,kind:'place',text:'Where they put the dead'})
  return L.length?L[Math.random()<.6?0:Math.floor(Math.random()*L.length)]:null}
 const tell=e=>{const m=news();e.asked_told=true;on=null;free();e.held_by=false;e.stop(.2);e.draw(false);e.aware=true;e.fleeing=1;e.routed=.01;land.dread?.add(1.5,'told')
  if(!m){hud.toast('He knows nothing.');return null}
  marks().push(m);while(marks().length>12)marks().shift();hud.toast((m.kind==='captain'?'A captain':'A place')+' is marked on your map.');sfx.play('skill',{volume:.4});changed();save();return m}
 land.systems.push(dt=>{
  if(on){const {e}=on;if(e.dead!==undefined||P.dead||flat(e.pos,P.pos)>ASK.reach+1.2||fight.hostile.some(o=>o!==e&&o.attacking)){up();return}
   on.t+=dt*(1+.35*(land.dread?.step(landAt(P.pos.x,P.pos.z).id)||0));P.vel?.set(0,0,0);e.wait=9;e.goal=on.was?P.goal:Math.atan2(P.pos.x-e.pos.x,P.pos.z-e.pos.z);if(!e.move)e.play(knee);if(P.move!==grab)P.play(grab);hud.timer('Talk',Math.min(1,on.t/ASK.hold));if(on.t>=ASK.hold)tell(e)}
  // A mark goes once you have been there.
  const l=marks(),i=l.findIndex(m=>m.kind==='verse'?state.found.includes(m.site):Math.hypot(m.x-P.pos.x,m.z-P.pos.z)<(m.kind==='captain'?0:14)||m.kind==='captain'&&state.flags['clear:'+(gid(m.id))]>now()-2);if(i>=0){l.splice(i,1);changed()}})
 const gid=id=>[...land.encounters.camps,...(land.uprisings?.camps||[]).map(w=>w.cp)].find(c=>c.id===id)?.gid
 // What he said about that captain holds.
 land.weakness=(cp,men)=>{const m=marks().find(m=>m.id===cp.id&&m.kind==='captain'),cap=men.find(e=>e.rank.captain);if(!m||!cap)return
  if(m.weak==='wound')cap.hp=cap.hp*.6;else if(m.weak==='nerve'){const up_=cap.update;cap.update=function(dt,...a){if(!this.broke_&&this.dead===undefined&&!this.kneels&&this.hp<this.max*.5){this.broke_=true;this.die()}up_.call(this,dt,...a)}}
  else for(const e of men)if(e!==cap){const al=e.update;e.update=function(dt,...a){if(!this.left_&&this.aware&&this.dead===undefined){this.left_=true;if(Math.random()<.7)land.dread?.run(this)}al.call(this,dt,...a)}}}
 land.informants={down,up,nearest,tell,news,get on(){return on},ask:e=>!on&&nearest()===e?{key:keyName('rift')}:null,marks,
  draw(g,chart){for(const m of marks()){const [x,y]=chart.screen(m.x,m.z);if(m.kind==='verse'){g.save();g.globalAlpha=.8;g.strokeStyle='#d8b25a';g.lineWidth=2;g.setLineDash([3,7]);g.beginPath();g.arc(x,y,m.r*chart.view.k,0,7);g.stroke();g.restore();continue}g.globalAlpha=.95;g.strokeStyle=g.fillStyle=m.kind==='captain'?'#ff9a5a':'#bfe6f2';g.lineWidth=1.5;g.beginPath();if(m.kind==='captain'){g.moveTo(x-4,y+7);g.lineTo(x-4,y-8);g.lineTo(x+6,y-5);g.lineTo(x-4,y-1);g.stroke();g.fill()}else{g.arc(x,y,6,0,7);g.stroke();g.beginPath();g.arc(x,y,1.8,0,7);g.fill()}}g.globalAlpha=1},
  under(chart,p){const m=marks().find(m=>{const s=chart.screen(m.x,m.z);return Math.hypot(s[0]-p[0],s[1]-p[1])<(m.kind==='verse'?m.r*chart.view.k:14)});return m?{text:m.text,color:{captain:'#ff9a5a',verse:'#d8b25a'}[m.kind]||'#bfe6f2',at:[m.x,m.z]}:null}}
}
