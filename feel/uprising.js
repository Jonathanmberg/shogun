// Camps deep in the forests, where the roads do not go. Sometimes, while you watch from the trees, the people they robbed
// have come for them: bent low, from behind, with whatever has an edge. After the first cuts it is a fight, and nobody
// has decided who wins it. You can help, or stand there.
import {rand} from './world.js'
import {landAt,danger} from './territories.js'
import {state} from './state.js'
import * as sfx from './sfx.js'
import * as THREE from 'three'
const V=THREE.Vector3,flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export function uprisings(land){
 const {map,fight,player:P,effects:fx}=land,E=land.encounters,woods=[]
 for(let x=60;x<map.width-60;x+=30)for(let z=60;z<map.depth-60;z+=30){const X=x+(rand(x,z,41)-.5)*20,Z=z+(rand(x,z,42)-.5)*20,t=map.type(X,Z);if(t!=='forest'&&t!=='bamboo')continue
  const l=landAt(X,Z).id;if(l==='shogun'||!E.ground(X,Z,7,.15)||!E.clear_(X,Z,9))continue;woods.push({x:X,z:Z,land:l,k:rand(x,z,43)})}
 woods.sort((a,b)=>a.k-b.k);const camps=[]
 for(const w of woods){if(camps.length>13)break;if(camps.some(c=>flat(c,w)<130)||E.camps.some(c=>flat(c,w)<70)||camps.filter(c=>c.land===w.land).length>3)continue;camps.push(w)}
 camps.forEach((w,i)=>{const cp={x:w.x,z:w.z,a:w.k*6.283,land:w.land,id:'wood camp '+i,gid:'wood camp '+i,n:3+(i%2),captain:rand(i,3,44)<.3};w.cp=cp;land.world.clearings.push({x:w.x,y:w.z,r:9})
  land.add(cp.id,w.x,w.z,9,c=>{E.camp(c,cp);const g=c.groups[0];if(!g)return;if(land.uprising_??Math.random()<.5)rise(c,g)})})
 const rise=(c,g)=>{
  let on=false,side=0
  c.tick(dt=>{
   if(on||land.quiet||land.busy||P.dead||!state.flags.prologue)return;const d=flat(P.pos,{x:c.X,z:c.Z});if(d>27)return
   if(g.members.some(e=>e.aware||e.spot_||e.dead!==undefined)){on=true;return}
   on=true;side=Math.atan2(P.pos.x-c.X,P.pos.z-c.Z)+Math.PI+(Math.random()-.5)*1.4
   const n=3+Math.floor(Math.random()*3),f=E.skirmish(c,{x:c.X+Math.sin(side)*13.5,z:c.Z+Math.cos(side)*13.5,a:side+Math.PI,allies:n,men:g.members,quiet:true})
   c.rebels=f;const marks=g.members.filter(e=>!e.rank.captain),done=new Set();let loud=false
   const all=()=>{if(loud)return;loud=true;for(const e of f.allies){e.aware=true;delete e.patrol;if(e.move)e.stop(.1)}f.wake()}
   f.allies.forEach((e,i)=>{const t=marks[i%marks.length];e.aware=false;e.draw(i%2===0);e.goal=side+Math.PI
    // One soft step at a time, to a hand's width behind him.
    e.patrol=function(dt){if(loud)return;const back=new V(t.pos.x-Math.sin(t.yaw)*1.2,0,t.pos.z-Math.cos(t.yaw)*1.2),to=back.sub(this.pos).setY(0),l=to.length();this.lag_??=i*.5
     if((this.lag_-=dt)>0||l<.38){this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:1},Math.atan2(t.pos.x-this.pos.x,t.pos.z-this.pos.z),.2);if(l<.38&&!done.has(t)&&t.dead===undefined&&i<marks.length){done.add(t);strike(this,t)}return}
     this.locomote(dt,{dir:to.normalize(),speed:1.35,run:0,sneak:1},undefined,.25)}})
   const strike=(e,t)=>{e.draw(true);fx.slash(fight.chest(t),.4,{length:2.4,width:.08,color:'#ffd9cf',life:.25});fx.burst(fight.chest(t),{count:34,color:'#e0382c',speed:4});sfx.play('stab_in',{at:t,volume:.7});t.die(new V(Math.sin(t.yaw),0,Math.cos(t.yaw)));t.owner_&&land.beaten(t)
    land.timers.push({t:.45,r:()=>all()})}
   let limit=0;c.tick(dt=>{if(loud)return;limit+=dt;if(g.members.some(e=>e.aware||e.spot_)||limit>26)all()})
  })}
 land.uprisings={camps}
}
void danger
