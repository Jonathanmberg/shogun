// The ones who stand in the tall grass (Jonathan, 2026-12-22: "in the middle of tall grass, some ghost like creatures standing").
// Pale, still, up to the chest in it, looking at nothing. They leave you alone until you come close or cut one of them. Then they do what the
// castle guards do, only better: gone, behind you, two cuts instead of one. They come ahead of you as you walk, and are gone when you are far away.
import * as THREE from 'three'
import {blows} from './enemy.js'
import {state} from './state.js'
import {grassAt,STEALTH} from './stealth.js'
import {landAt} from './territories.js'
const {cutA,cutB}=blows,flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const SHADES={first:90,every:[110,190],ahead:[40,48,34,56,62],wake:6.5,gone:95,most:2}
const LOOK={robe:'#c3cde0',body:'#8a94ab',accent:'#e6ecf8',hat:'#aeb9d0',rim:'#e2eaf8',steel:'#f2f6ff',trail:'#cfdcff',hair:'#dfe6f4',helmet:false,bare:true,ghost:true,lite:true,weapon:'katana',size:1.08}
export const standing=()=>({name:'Grass Dead',field:true,hp:4,rest:[.9,1.7],pace:1.8,ghost:true,blinks:true,skilled:true,patterns:[[cutB(.6,{next:.3}),cutA(.48)],[cutA(.58)],[cutA(.56,{next:.3}),cutB(.5)]],look:LOOK})
export function shades(land){
 const {fight,player:P,effects:fx,map}=land,groups=[];let walked=0,next=SHADES.first,last=null,tick=0,mist=0
 const E=()=>land.encounters
 // A spot ahead of you where the grass really is tall, on open level ground that belongs to nobody.
 const spot=()=>{const v=P.vel&&Math.hypot(P.vel.x,P.vel.z)>.5?Math.atan2(P.vel.x,P.vel.z):P.yaw
  for(const d of SHADES.ahead)for(const o of [0,.3,-.3,.6,-.6,.95,-.95]){const x=P.pos.x+Math.sin(v+o)*d,z=P.pos.z+Math.cos(v+o)*d
   if(grassAt(land.world,x,z)<STEALTH.tall||!E().ground(x,z,5,.3)||!E().clear_(x,z,5)||groups.some(g=>Math.hypot(g.x-x,g.z-z)<70))continue
   // In the middle of a field, with tall grass all the way round, never at its edge or by the road.
   let all=true;for(const [r,n] of [[4,8],[8,8],[12,8]])for(let k=0;k<n&&all;k++)if(grassAt(land.world,x+Math.sin(k*.785)*r,z+Math.cos(k*.785)*r)<STEALTH.tall*(r>10?.6:.85))all=false
   if(all)return [x,z]}
  return null}
 const stand=function(dt){this.lift=.55;this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},this.facing,.6)}
 // Awake, he comes down to the ground.
 const sink=e=>{const up=e.update;e.update=function(dt,...a){if(this.lift>0&&this.lift<=.56)this.lift=Math.max(0,this.lift-dt*1.4);up.call(this,dt,...a)}}
 const wake=g=>{if(g.up)return;g.up=true;g.men.forEach((e,i)=>{if(e.dead!==undefined)return;delete e.patrol;e.regal=false;e.draw(true);sink(e);e.aware=e.awareSeen_=true;e.alarm=1;e.wait=.35+i*.6;fight.puff(e,14)})}
 const put=(x,z,n=1)=>{const g={x,z,men:[],up:false},way=Math.random()*6.283
  for(let i=0;i<n;i++){const a=way+i*2.3,r=i?1.8+Math.random()*2.2:0,p={x:x+Math.sin(a)*r,z:z+Math.cos(a)*r};land.world.push(p,.5)
   const e=fight.spawn({...standing(),look:{...LOOK,size:1.2}},p.x,p.z,{aware:false,group:'grass '+Math.round(x)+' '+Math.round(z),yaw:way+(Math.random()-.5)*.7});e.facing=e.goal=e.yaw;e.patrol=stand;e.regal=true;e.draw(false);e.damage=()=>1.15;e.mode='mist';g.men.push(e)}
  groups.push(g);return g}
 const drop=g=>{for(const e of g.men){const i=fight.enemies.indexOf(e);if(i>=0&&e.dead===undefined){e.remove();fight.enemies.splice(i,1)}}groups.splice(groups.indexOf(g),1)}
 land.shades={put,groups,spot,drop}
 land.systems.push(dt=>{
  for(const g of [...groups]){
   const men=g.men.filter(e=>e.dead===undefined&&fight.enemies.includes(e))
   if(!men.length||flat(g,P.pos)>SHADES.gone&&men.every(e=>flat(e.pos,P.pos)>SHADES.gone)){drop(g);continue}
   if(!g.up&&!P.dead&&!land.busy&&(men.length<g.men.length||men.some(e=>e.aware||e.hp<e.max-.01||flat(e.pos,P.pos)<(P.concealed?2.4:SHADES.wake))))wake(g)
   if(!g.up&&(mist-=dt)<0&&flat(g,P.pos)<60){mist=.12;const e=men[Math.floor(Math.random()*men.length)];fx.burst(e.pos.clone().setY(e.pos.y+.5+Math.random()*1.3),{count:1,color:'#cfd9ef',speed:.25,up:.4,fall:-.3,life:1.7,size:.08,spread:.4})}}
  if(!state.flags.prologue||land.quiet||land.apart||land.staged||P.dead)return
  const p=P.pos;if(last){const m=Math.hypot(p.x-last.x,p.z-last.z);if(m<8&&!P.boat)walked+=m}last=p.clone()
  if((tick-=dt)>0)return;tick=.5
  if(walked<next||groups.length>=SHADES.most||land.busy||P.boat||fight.near(p,30)||map.where(p.x,p.z)||map.villageAt?.(p.x,p.z))return
  const at=spot();if(!at)return
  // The plains keep the most of them.
  walked=0;const [a,b]=SHADES.every;next=(a+Math.random()*(b-a))*(landAt(p.x,p.z)?.id==='plains'?.7:1);put(...at)
 })
}
