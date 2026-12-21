// The old man's five techniques (isles.js teaches them, one at a time). They go on 1, 2 and 3 like the others (techniques.js).
import * as THREE from 'three'
import {moves} from './player.js'
import * as sfx from './sfx.js'
const V=THREE.Vector3,flat=v=>v.clone().setY(0)
// cost: Resolve. cooldown: seconds.
export const FORMS={
 'Crossing Wind':{cost:2,cooldown:5,range:7.5,most:4,short:'Crossing',text:'Technique, two Resolve. Pass through up to four men, one after another, and cut each on the way.'},
 'Thrown Blade':{cooldown:9,range:13,short:'Thrown',text:'Technique. Throw the short sword into the man you face, up to thirteen meters away. It stops him.'},
 'Circle of Reeds':{cost:1,cooldown:5,short:'Circle',text:'Technique, one Resolve. Turn once with the blade out. Everyone within four meters is cut and thrown open.'},
 'Still Water':{cost:1,cooldown:12,time:4,short:'Still',text:'Technique, one Resolve. For four seconds, the next blow that would land is answered with the point instead. Any blow, red or not.'},
 'Falling Mountain':{cost:3,cooldown:10,short:'Mountain',text:'Technique, three Resolve. One cut, straight down, through any guard. Slow to start. Nothing you have hits harder.'}
}
export const ORDER=Object.keys(FORMS)
const ring={...moves.spin,wide:4,force:1.5,breaks:true},mountain={...moves.breaker,force:4.2,chain:.7}
const solid=e=>e.dead===undefined&&!e.ally&&!e.fake&&!e.unseen_
const dirTo=(p,e)=>flat(e.pos.clone().sub(p.pos)).normalize()
const front=(F,aim,range)=>{const p=F.player,{target:e}=F.aim(p,aim||new V(Math.sin(p.yaw),0,Math.cos(p.yaw)),range);return e&&solid(e)?e:null}
// Who each one would reach. '' when it can be used, else why not.
export function formCan(F,name,aim){
 if(name==='Crossing Wind')return front(F,aim,FORMS[name].range)?'':'Nobody close enough.'
 if(name==='Thrown Blade')return front(F,aim,FORMS[name].range)?'':'Nobody to throw it at.'
 if(name==='Falling Mountain')return front(F,aim,4)?'':'Nobody close enough.'
 return ''
}
const act={
 'Crossing Wind'(F,aim){
  const p=F.player,T=FORMS['Crossing Wind'],first=front(F,aim,T.range);if(!first)return false
  const list=[first];let at=first
  while(list.length<T.most){const n=F.enemies.filter(e=>solid(e)&&!list.includes(e)&&e.pos.distanceTo(at.pos)<5.5&&(e.aware||e.straw_)).sort((a,b)=>a.pos.distanceTo(at.pos)-b.pos.distanceTo(at.pos))[0];if(!n)break;list.push(at=n)}
  p.safe=Math.max(p.safe,.35+list.length*.24)
  const cut=e=>{if(p.dead||e.dead!==undefined)return;p.move=null;p.safe=Math.max(p.safe,.4);p.strike(moves.draw,F,dirTo(p,e))}
  cut(first);list.slice(1).forEach((e,i)=>F.later(.24*(i+1),()=>cut(e)));return true
 },
 'Thrown Blade'(F,aim){
  const p=F.player,e=front(F,aim,FORMS['Thrown Blade'].range);if(!e)return false
  const d=dirTo(p,e);p.ready();p.play(moves.pommel_throw||(moves.pommel_throw={...moves.pommel,breaks:false,act:()=>{}}));p.goal=Math.atan2(d.x,d.z);p.pressed=p.queued=null
  const g=new THREE.Group(),m=new THREE.Mesh(new THREE.BoxGeometry(.05,.03,.62),new THREE.MeshBasicMaterial({color:'#f4fbff'}));g.add(m);g.visible=false;F.scene.add(g)
  const v=new V();let t=0
  F.later(.16,()=>{g.visible=true;g.position.copy(F.chest(p));sfx.play('knife',{at:p})
   const fly=()=>{t+=1/60;const to=F.chest(e);v.copy(to).sub(g.position);const l=v.length(),s=Math.min(l,.5);g.position.addScaledVector(v.normalize(),s);g.rotation.set(t*26,Math.atan2(v.x,v.z),0)
    if(l<.5||t>1.4||e.dead!==undefined){F.scene.remove(g);m.geometry.dispose();m.material.dispose()
     if(l<1&&e.dead===undefined){if(!e.aware&&!e.straw_)F.alert(e);const r=F.wound(e,{force:1,pierce:true,angle:.2},{amount:2.2*F.damage});F.freeze=Math.max(F.freeze,.06);if(e.dead===undefined&&r!=='passed'&&!e.rank.boss)e.stun(1.3)}return}
    F.later(1/60,fly)};fly()})
  return true
 },
 'Circle of Reeds'(F,aim){
  const p=F.player;p.safe=Math.max(p.safe,.4);p.strike(ring,F,aim||new V(Math.sin(p.yaw),0,Math.cos(p.yaw)))
  F.later(.22,()=>{F.effects.ring(p.pos.clone().setY(p.pos.y+.1),'#dfeef2',4,.35);for(let i=0;i<10;i++){const a=i*.628;F.effects.burst(p.pos.clone().add(new V(Math.sin(a)*2.6,.35,Math.cos(a)*2.6)),{count:4,color:'#cdd8c4',speed:2.4,dir:new V(Math.sin(a),0,Math.cos(a)),up:.7,life:.6,size:.07})}});return true
 },
 'Still Water'(F){
  const p=F.player;p.still_=FORMS['Still Water'].time;F.effects.ring(p.pos.clone().setY(p.pos.y+.08),'#bfe9ff',1.6,.6);return true
 },
 'Falling Mountain'(F,aim){
  const e=front(F,aim,4);if(!e)return false;const p=F.player;p.safe=Math.max(p.safe,.2);p.strike(mountain,F,dirTo(p,e))
  F.later(.15,()=>{F.shake=Math.max(F.shake,.24);F.effects.ring(p.pos.clone().addScaledVector(new V(Math.sin(p.goal),0,Math.cos(p.goal)),1.4).setY(p.pos.y+.1),'#d9cdb2',3,.4)});return true
 }
}
export const form=(F,name,aim)=>act[name](F,aim)
// Still Water waits for the blow, whatever it is.
export function hook(F){
 const hurt=F.hurt.bind(F)
 F.hurt=(e,amount)=>{
  const p=F.player;if(!(p.still_>0)||amount===Infinity||!e?.struck||p.dead)return hurt(e,amount)
  p.still_=0;p.safe=Math.max(p.safe,.7);F.freeze=.12;F.slow=Math.max(F.slow,.35);F.effects.ring(p.pos.clone().setY(p.pos.y+.1),'#dff4ff',3,.35);sfx.play('block_perfect',{at:p,volume:.7})
  if(e.pos.distanceTo(p.pos)<5&&e.dead===undefined){if(!e.rank.boss){e.pattern=null;e.stun(1.4)}p.move=null;p.strike(moves.riposte,F,dirTo(p,e))}
 }
}
// Every frame: the ring under your feet while the water is still.
let drip=0
export function tick(F,dt){const p=F.player;if(!(p.still_>0))return;p.still_-=dt;if((drip-=dt)<0){drip=.7;F.effects.ring(p.pos.clone().setY(p.pos.y+.06),'#9fd4ea',1.3,.7)}}
