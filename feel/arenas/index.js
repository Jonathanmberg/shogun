// Boss arenas (plan/arenas.md). Each Sin gets a designed place around his duel ring.
//
// ARENAS[sin] = {dx,dz,face,idle,clear,name}
//  dx,dz  the ring centre (RC) relative to his sins.js `at`. The duel ring is r 9 around RC; nothing stands inside r 10.5.
//  face   'N'|'S'|'W'|'E': the direction from the player to the boss in the standoff. The backdrop goes on that side.
//  idle   [x,z,yaw] relative to RC: where he waits before the duel. yaw 0 faces south (+z), PI north.
//  clear  radius of the world clearing (no grass, no trees) around RC.
//
// Every arena file (greed.js ...) exports build(c,k). Optional exports:
//  keepOld = true   stories.js still runs its old dressing for that Sin as well (for arenas not rebuilt yet).
//  patch = {...}    fields merged into ARENAS[sin] (for example a better idle spot).
// k = {sin, A, X, Z, y, state, live(), at(x,z,a,y), sign(dx,dz,label), lamps(on)}
//  X,Z,y  RC in world space and the ground height there.
//  state  'closed' (not unlocked: the place stands dark, signs of him, nobody there), 'present' (unlocked, alive), 'fallen' (dead).
//  live() the state now (it can change while the place is built).
//  at(x,z,a,y) Builder.frame relative to RC. Without y the object stands on the ground; with y, y is a height above RC ground.
//  sign(dx,dz,label) an E-point at RC+(dx,dz) that plays his LOCKED line and the "free the village first" toast while closed.
import {state} from '../state.js'
import {unlocked,LOCKED,GATES} from '../missions.js'
import './props.js'
import {sky} from '../sky.js'
import {sins} from '../sins.js'
import * as greed from './greed.js'
import * as wrath from './wrath.js'
import * as envy from './envy.js'
import * as gluttony from './gluttony.js'
import * as sloth from './sloth.js'
import * as lust from './lust.js'
import * as pride from './pride.js'
const PI=Math.PI
export const ARENAS={
 Greed:{name:'The Counting Yard',dx:-6,dz:-12,face:'N',idle:[4,13.6,0],clear:18},
 Wrath:{name:'The Gate That Held',dx:0,dz:.5,face:'N',idle:null,clear:18},
 Envy:{name:'The Twin Shrine',dx:0,dz:0,face:'W',idle:[-8.8,-7.6,PI/2],clear:16},
 Gluttony:{name:'The Long Banquet',dx:0,dz:-1,face:'N',idle:[0,-14,0],clear:20},
 Sloth:{name:'The Drowned Gate',dx:0,dz:1.25,face:'N',idle:[0,-11.8,0],clear:16},
 Lust:{name:'The Cold Summit',dx:-2,dz:3,face:'S',idle:[5.4,9.6,Math.atan2(1.2,.8)],clear:16},
 Pride:{name:'Moon-Viewing Shrine',dx:0,dz:-1,face:'N',idle:[0,-9.8,0],clear:20},
}
const MODS={Greed:greed,Wrath:wrath,Envy:envy,Gluttony:gluttony,Sloth:sloth,Lust:lust,Pride:pride}
for(const [sin,m] of Object.entries(MODS)){ARENAS[sin].mod=m;if(m.patch)Object.assign(ARENAS[sin],m.patch)}
const DIR={N:[0,-1],S:[0,1],W:[-1,0],E:[1,0]}
export const arenaState=sin=>state.flags['sin:'+sin]?'fallen':unlocked(sin)?'present':'closed'
// The standoff from `face`: boss 2.25 m toward the backdrop, the player 2.25 m the other way, each facing the other.
// X,Z: the Sin's sins.js `at` (stories.js c.X, c.Z). Returns world positions.
export function standoff(A,X=0,Z=0){
 if(typeof A==='string')A=ARENAS[A];const [dx,dz]=DIR[A.face]||DIR.N,x=X+A.dx,z=Z+A.dz
 return {rc:{x,z},boss:{x:x+dx*2.25,z:z+dz*2.25,yaw:Math.atan2(-dx,-dz)},you:{x:x-dx*2.25,z:z-dz*2.25,yaw:Math.atan2(dx,dz)}}
}
// Where he waits, in world space (falls back to just behind his standoff spot).
export function idleAt(A,X=0,Z=0){
 if(typeof A==='string')A=ARENAS[A];if(A.idle)return {x:X+A.dx+A.idle[0],z:Z+A.dz+A.idle[1],yaw:A.idle[2]??0}
 const s=standoff(A,X,Z);return {x:s.boss.x,z:s.boss.z,yaw:s.boss.yaw}
}
// stories.js calls this in place of its old per-Sin dressing. old: that dressing, run too while the arena is not rebuilt.
export function dress(c,sin,old){
 const A=ARENAS[sin],m=A?.mod
 if(!m?.build||m.keepOld)old?.(c)
 if(!m?.build)return
 const X=c.X+A.dx,Z=c.Z+A.dz,y=c.land.map.height(X,Z),land=c.land
 const k={sin,A,X,Z,y,state:arenaState(sin),live:()=>arenaState(sin),
  at:(x,z,a=0,h)=>c.b.frame(X+x,Z+z,a,h===undefined?undefined:y+h),
  sign:(dx,dz,label)=>c.use({x:X+dx,z:Z+dz,r:2,label:()=>label,when:()=>arenaState(sin)==='closed',act:async t=>{
   const l=LOCKED[sin]||'',i=l.indexOf(': ');if(l)await t.say(i>0?l.slice(0,i):'',i>0?l.slice(i+2):l)
   land.hud.toast('Free '+GATES[sin].replace(/ (Village|Harbor)$/,'')+' first. His orders are there.')}})}
 try{m.build(c,k)}catch(e){console.error('Arena '+sin+' failed to build:',e)}
}
// Once, from stories.js: the sky over the arenas and the landing overrides.
let done=false
export function arenas(land){
 if(done)return;done=true
 // A boat lands you on the stepping-stone path, never inside the ring (plan §7).
 land.landAt={...(land.landAt||{}),'Tsukimi Islands':[148,815]}
 const rc=sin=>{const s=sins.find(s=>s.sin===sin),A=ARENAS[sin],x=s.at[0]+A.dx,z=s.at[1]+A.dz;return {x,z,y:land.map.height(x,z)}}
 const pride=rc('Pride'),lust=rc('Lust')
 // Open sky behind the shrine: no tall trees between the terrace and the moon and mountains.
 for(const [x,z,r] of [[0,-44,16],[-24,-40,12],[24,-42,12],[12,-58,14],[0,23,8],[-4,30,7]])land.world?.clearings?.push({x:pride.x+x,y:pride.z+z,r})
 try{land.sky=sky(land,{moon:pride,mountains:[
  // Pride: two worn peaks behind the shrine, the red moon over the right one's shoulder (ref8).
  {...pride,az:0,span:80,layers:[{dist:150,base:-1,peaks:[[-16,7,11],[44,5,11],[72,3,9]],jag:.5,band:1.6,color:'#1d2022',rim:'#5d6468'},{dist:126,base:-1.5,peaks:[[-44,3.6,9],[10,3.2,12],[32,2.2,8]],jag:.35,band:1.2,color:'#191b1d',rim:'#464c50'}]},
  // Lust: one great peak to the right of the torii (south-west), snow along its ridges (ref9).
  {...lust,az:180,span:80,layers:[{dist:150,base:-2.5,peaks:[[26,12,10],[48,6,9],[-40,3.5,12]],jag:.5,color:'#2c3033',rim:'#a3abae'},{dist:124,base:-3,peaks:[[8,3.5,10],[-52,3,9],[62,3.4,9]],jag:.35,color:'#33383a',rim:'#8c9397'}]}]})}catch(e){console.error('sky failed:',e)}
}
