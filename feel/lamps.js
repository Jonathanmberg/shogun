// Old stone lamps that burn with nobody near them, a few in every land. Put one out (E) and the dead come for the one who did it.
// Lit again after a while, so there is always one somewhere.
import * as THREE from 'three'
import {state,save,changed,give,now} from './state.js'
import {landAt,danger} from './territories.js'
import {rand} from './world.js'
import {standing} from './shades.js'
import {beckon} from './ritelight.js'
import * as sfx from './sfx.js'
const V=THREE.Vector3,WARM='#ffb45a'
export const LAMPS={perLand:4,again:.7,apart:95}
export function lamps(land){
 const {map,fight,player:P,effects:fx,hud,world}=land,E=land.encounters,F=()=>state.flags
 const used=[],far=(x,z,d)=>used.every(u=>Math.hypot(u[0]-x,u[1]-z)>d)
 const good=(x,z)=>map.open(x,z)&&E.ground(x,z,7,.4)&&E.clear_(x,z,8)&&!E.camps.some(c=>Math.hypot(c.x-x,c.z-z)<44)
 // One lamp on its small stone, and what happens when its light goes. on(): it burns. foes(): who comes. won(): they are down again.
 const lamp=(c,{color,on,foes,won,label='Put out the light'})=>{
  const y=world.height(c.X,c.Z),b=c.b;c.at(0,0).stoneLamp(false);for(let i=0;i<4;i++){const a=i*1.7+c.X;c.at(Math.cos(a)*(2.6+i*.5),Math.sin(a)*(2.6+i*.4),a).grave(.55+.1*(i%3),'#70726c',.12*(i%2?1:-1))}
  const mat=new THREE.MeshBasicMaterial({color}),fire=new THREE.Mesh(new THREE.BoxGeometry(.26,.3,.26),mat),light={p:new V(c.X,y+1.5,c.Z),color};fire.position.set(c.X,y+1.36,c.Z);land.scene.add(fire)
  let men=null,lit=false;const burn=v=>{if(v===lit)return;lit=v;fire.visible=v;const i=b.lamps.indexOf(light);if(v&&i<0)b.lamps.push(light);else if(!v&&i>=0)b.lamps.splice(i,1)};fire.visible=false;burn(!!on())
  beckon(land,c,c.X,y+1.5,c.Z,color,()=>!men&&on(),2.6,3)
  const clear=()=>{if(!men)return;for(const e of men){const i=fight.enemies.indexOf(e);if(i>=0&&e.dead===undefined){e.remove();fight.enemies.splice(i,1)}}men=null;world.flood=1;land.trial(null)}
  c.use({dx:0,dz:.9,r:2.4,label:()=>label,when:()=>!men&&on()&&!fight.hostile.length,act:async()=>{
   burn(false);sfx.play('bell',{volume:.22,rate:.55});fx.burst(new V(c.X,y+1.5,c.Z),{count:26,color:'#59606c',speed:.8,up:1.4,fall:-.5,life:1.8,size:.12});world.flood=.55;fight.shake=Math.max(fight.shake||0,.05);land.trial('Put them back down','They saw the light go out.')
   const list=foes();men=list.map((k,i)=>{const a=i/list.length*6.283+c.Z,p=c.free(c.X+Math.sin(a)*6.4,c.Z+Math.cos(a)*6.4),e=fight.spawn(k==='grass'?{...standing(),hp:3}:k,p.x,p.z,{aware:true});if(!e.rank.captain)e.damage=()=>.85;e.wait=1.1+i*.6;e.emerge?.();return e})}})
  c.tick(()=>{burn(!men&&!!on());if(!men)return;if(P.dead||Math.hypot(P.pos.x-c.X,P.pos.z-c.Z)>48)return clear()
   if(!men.some(e=>e.dead===undefined&&fight.enemies.includes(e))){men=null;world.flood=1;land.trial(null);won()}})
  const was=c.onLeave;c.onLeave=()=>{was?.();clear();land.scene.remove(fire);fire.geometry.dispose();mat.dispose()}
 }
 const wild=[],n={};for(let i=0;i<4200;i++){const x=40+rand(i,3,71)*(map.width-80),z=40+rand(i,5,73)*(map.depth-80),id=landAt(x,z)?.id;if(!id||id==='shogun'||(n[id]||0)>=LAMPS.perLand||!far(x,z,LAMPS.apart)||!good(x,z))continue
  n[id]=(n[id]||0)+1;used.push([x,z]);wild.push({id:'lamp '+Math.round(x)+' '+Math.round(z),x,z})}
 for(const w of wild){world.clearings?.push({x:w.x,y:w.z,r:8});land.add(w.id,w.x,w.z,10,c=>lamp(c,{color:WARM,on:()=>!(F()['out:'+w.id]>now()-LAMPS.again),
  foes(){const d=danger(w.x,w.z),m=3+Math.round(d*2);return [...Array(m)].map((_,i)=>d>.35&&i===0?'Hollow Guard':'grass')},
  won(){F()['out:'+w.id]=now();const k=18+Math.floor(Math.random()*22);state.coins+=k;hud.float('+'+k+' coins');if(Math.random()<.35){const it=Math.random()<.5?'Star Iron':'Lacquer Plate';if(give(it))hud.float(it)}P.hp=Math.min(P.maxHp,P.hp+1);changed();save()}}))}
 land.lamps={wild}
}
