// What the air does in a duel, and the breath between its three parts.
// Every boss brings his own weather: it starts when he looks at you, blows harder in each part of the fight, and dies with him.
// Between the parts the picture goes to him, close and low: he takes his guard, he says it, and then he comes.
import * as THREE from 'three'
import {move} from './fighter.js'
const V=THREE.Vector3
// color, how much, how fast it falls, how big, how hard the wind blows
const AIR={
 Greed:['#d9b45a',2.2,.9,1.7,2.2],Wrath:['#ff7a3a',2.6,-.5,1.35,2.6],Envy:['#9fe0b4',2.2,.5,1.5,1.7],Gluttony:['#e2502e',2.4,1,2,1.9],Sloth:['#b9c8e6',3,2.6,1.2,1.4],
 Lust:['#eef5ff',3,1,1.7,3.1],Pride:['#ff3040',2.6,.7,1.9,2.5],First:['#f3efe2',3,.35,1.8,3.2],
 Crow:['#7f8fb0',2.4,.6,2,2.4],Ox:['#ff8a4a',2.2,-.4,1.3,1.6],Fox:['#ffd9d0',2.4,.6,1.6,2.1],Eel:['#7fdbe2',3,3.2,1.2,2],
 Bell:['#e7c66a',1.8,.3,1.5,1.3],Chain:['#8fcabf',3,11,1.5,1.7],Head:['#b9d46a',1.7,-.25,1.6,1.3],Snow:['#f4f9fc',3,1.5,1.8,3.2],Paper:['#efe6cc',2.4,.8,2.4,2.2],Hungry1:['#c23a2b',2.3,-.35,1.5,2],Hungry2:['#c23a2b',2.3,-.35,1.5,2],Blood:['#ff2414',3,-.6,1.7,2.4],Flames:['#ffb060',2.2,-.55,1.35,1.7],Block:['#e9e3d6',1.2,.35,1.7,.7],Eyes:['#ff4a5e',1.7,-.2,1.5,1.5],
 // The men in the better armors (wearers.js).
 Shinku:['#ff4048',2.5,1.4,1.3,1.9],Tsukikage:['#8fd8ff',3,2.8,1.2,1.7],Shisha:['#b18cff',2.3,.7,1.7,1.6],Onikiri:['#c4343a',1.5,-.35,1.5,.9],
 // The eight masters (more.js).
 m0:['#e6cf8c',2.1,.5,1.4,1.8],m1:['#ff8a5c',2.2,-.3,1.3,2.1],m2:['#9af0b4',2,-.15,1.4,1.5],m3:['#ffb0cc',2.8,1.1,1.6,2.3],m4:['#bfe6f4',2.6,2.2,1.3,2.6],m5:['#f4f9fc',3.2,1.5,1.7,2.9],m6:['#d8c8a0',2.6,.7,1.5,2.8],m7:['#ffd86a',2.2,-.35,1.4,1.7],
 man:['#e9e6d8',1.6,.5,1.5,2]}
export function duelfeel(land){
 const {fight,player:P,hud}=land,world=()=>land.world,held=new Set();let k=0,gust=0
 const boss=()=>{const e=land.bounty?.duel?.e||hud.foe;return e&&e.dead===undefined&&!P.dead&&fight.enemies.includes(e)&&(e.duel||e.rank.boss||e.bounty||land.bounty?.duel)?e:null}
 land.systems.push(dt=>{
  const e=boss(),w=world();k+=((e?1:0)-k)*Math.min(1,dt*(e?.8:.5));if(k<.02){w.duel=null;return}
  if(e)held.air=AIR[e.air_]||AIR[e.sin_]||AIR[e.rank.sin]||AIR[e.rank.look?.set]||AIR.man
  // Something big in the air when he lets go of a great blow, then it settles.
  const ph=e?.phase_||1;gust=Math.max(0,gust-dt*.9);if(e?.attacking&&e.blow?.big&&!e.gust_){e.gust_=true;gust=1}else if(e&&!e.attacking)e.gust_=false
  const [c,a,f,s,b]=held.air||AIR.man;w.duel={air:[c,a*(.55+.2*ph)*k,f,s],wind:k*b*(.5+.22*ph)*(1+1.1*gust)}
 })
 // ---- between the parts ----
 fight.between=(e,line)=>{
  if(P.dead||land.shot||land.staged||land.busy||!fight.enemies.includes(e))return 0
  const t=line?3.9:1.9,d=e.pos.clone().sub(P.pos).setY(0).normalize(),yaw=Math.atan2(d.x,d.z)*180/Math.PI,side=Math.random()<.5?1:-1
  for(const g of P.ghosts)g.mesh.visible=false // no trail of your last dash in front of him
  P.release?.();P.pressed=P.queued=null;P.poise?.(false);P.rooted=true;P.refuse=true;P.onRefuse=null;P.safe=Math.max(P.safe,t+.5);P.goal=yaw*Math.PI/180
  const s=land.shot={pitch:5,yaw:yaw+180+side*34,distance:5.4,at:e.pos.clone().setY(e.pos.y+.75),ease:.2,fog:[16,46]}
  document.body.classList.add('standoff')
  land.timers.push({t:.5,r:()=>{if(e.dead!==undefined||e.kneels)return;e.play(move([[t,'Idle_Loop',0,t]],{grip:e.school?.one?0:1,fade:.35,poise:e.school?.clash||'high',ease:.45}));fight.effects.burst(fight.chest(e),{count:40,color:e.rank.look?.trail||'#ffffff',speed:3,fall:-.5,life:1.1})}})
  // And he comes at once. (His wait stood still while he spoke, so he used to stand there for as long again.)
  const open=()=>{if(land.shot===s)land.shot=null;P.refuse=P.rooted=false;document.body.classList.remove('standoff');if(e.dead===undefined&&!e.kneels)e.wait=Math.min(e.wait,.12)}
  // Whatever happens meanwhile, you get your legs and your eyes back.
  let left=t;land.timers.push({f:()=>{s.at.copy(e.pos).setY(e.pos.y+.75);left-=1/60;return left<=0||P.dead||e.dead!==undefined||e.kneels||!fight.enemies.includes(e)},r:open})
  return t}
}
