// The Shogun's messenger (Jonathan, 2026-12-22). When the last of the seven is dead a man walks out of the dark, straight up to
// you, and holds out a letter: the Shogun wants a duel. Nothing you do to him matters: every cut is turned aside with one hand.
// He never says a word. When you have the letter he turns round and walks away. You go to the temple when you want to.
import * as THREE from 'three'
import {state,save,changed} from './state.js'
import {blows} from './enemy.js'
import {move} from './fighter.js'
import {moves} from './player.js'
import {tale} from './missions.js'
import * as sfx from './sfx.js'
const V=THREE.Vector3,flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const offer=move([[.5,'Interact',0,.34],[900,'Interact',.34,.35]],{stay:true,grip:0,fade:.25})
const look={robe:'#17171c',accent:'#c9a24a',hat:'#26262b',rim:'#d8b25a',body:'#101014',cape:'#ece7da',steel:'#ffffff',trail:'#ffffff',weapon:'katana',size:1.06,lite:true}
const rank=()=>({name:'',hp:99,rest:[9,9],pace:1.6,boss:true,skilled:true,armored:true,patterns:[[blows.cutA(.5)]],look,far:3,near:4})
export const called=()=>!!state.flags.duel
export function herald(land){
 const {fight,player:P,world,map,effects:fx}=land,f=()=>state.flags;let e=null,use=null,sheet=null,quiet=0,at='',t=0,cuts=0,tried=0
 const ready=()=>state.sins>6&&!tale()&&f().prologue&&!f().duel&&!f().templeOpen&&!f().shogun&&!land.busy&&!land.staged&&!land.quiet&&!land.apart&&!land.reading&&!land.hud?.talking&&!P.dead&&!P.boat&&!P.locked&&!P.grabbed&&!land.cursed?.on&&!fight.hostile.length
 const gone=()=>{if(use)land.uses=land.uses.filter(u=>u!==use);use=null;if(sheet)land.scene.remove(sheet);sheet=null;if(e){const i=fight.enemies.indexOf(e);if(i>=0)fight.enemies.splice(i,1);e.remove()}e=null;at='';quiet=0}
 // Somewhere he can walk from in a straight line, ahead of you if there is room.
 const start=()=>{const yaw=(window.feel?.cam?.yaw??P.yaw)+Math.PI;for(const r of [19,15,11])for(const o of [0,.4,-.4,.8,-.8,1.3,-1.3,2,-2,3.1]){const a=yaw+o,dx=Math.sin(a),dz=Math.cos(a);let ok=true,x=P.pos.x,z=P.pos.z
   for(let i=1;i<=r*2&&ok;i++){const u=P.pos.x+dx*i/2,v=P.pos.z+dz*i/2,q={x:u,z:v};world.push(q,.4);if(flat(q,{x:u,z:v})>.05||!world.open(u,v)||map.height(u,v)<.3||!world.can(u,v,x,z))ok=false;x=u;z=v}
   if(ok)return [x,z,a+Math.PI]}return null}
 const paper=()=>{const g=new THREE.Mesh(new THREE.BoxGeometry(.05,.3,.11),new THREE.MeshBasicMaterial({color:'#f6efdc'}));land.scene.add(g);return g}
 const come=()=>{const s=start();if(!s)return false
  e=fight.spawn(rank(),s[0],s[1],{aware:false,yaw:s[2]});e.herald=true;e.noCounter=true;e.fadeIn=1.4;e.fx.gone.value=1;at='comes';t=0;cuts=0;e.draw(false)
  e.die=function(){this.hp=this.max}
  e.stun=()=>{};e.onTorn=()=>{};e.struck=function(d,from){
   // One hand. He does not even look.
   this.hp=this.max;this.draw(true);if(at!=='waits')this.play(moves.block);this.sheathe_=1.2;sfx.parry?.(fight.chest(this),true);fx.burst(fight.chest(this),{count:30,color:'#ffffff',speed:6,life:.3})
   if(++cuts%3===0){const k=P.pos.clone().sub(this.pos).setY(0).normalize();P.reach?.(2.4,k,P.t||0,(P.t||0)+.18);fx.ring(this.pos.clone().setY(this.pos.y+.1),'#ffffff',3,.35);fight.shake=Math.max(fight.shake,.12)}
   return 'blocked'}
  const up=e.update;e.update=function(dt,...a){this.aware=false;this.hp=this.max;this.wait=9;this.pattern=null;if(this.sheathe_>0&&(this.sheathe_-=dt)<=0&&this.move!==offer){this.stop(.3);this.draw(false)}up.call(this,dt,...a);this.aware=false}
  e.patrol=function(dt){const d=flat(this.pos,P.pos),to=new V(P.pos.x-this.pos.x,0,P.pos.z-this.pos.z).normalize(),face=Math.atan2(to.x,to.z);let dir=this.dir,speed=0,yaw=face
   if(at==='comes'){if(d>1.9){dir=to;speed=d>5?1.9:1.35}else{at='waits';this.stop(.2);this.draw(false);this.play(offer);sheet=paper()}}
   else if(at==='waits'){if(d>3.4){at='comes';this.stop(.3);land.scene.remove(sheet);sheet=null}}
   else if(at==='leaves'){dir=this.off;speed=1.9;yaw=Math.atan2(dir.x,dir.z)}
   this.locomote(dt,{dir,speed,run:0,sneak:0},yaw,at==='leaves'?.3:.15)}
  use={x:e.pos.x,z:e.pos.z,r:3,label:()=>'Take the letter',when:()=>at==='waits',act:async()=>{if(at!=='waits')return
   land.scene.remove(sheet);sheet=null;at='given';f().duel=true;save();changed();setTimeout(()=>land.refresh('Shogun’s Temple'),600);await land.paper('duel');if(!e)return;e.stop(.4);const p=new V(e.pos.x-P.pos.x,0,e.pos.z-P.pos.z).normalize();e.off=p;at='leaves';t=0}}
  land.uses.push(use);sfx.play('appear',{at:e,volume:.35});return true}
 land.systems.push(dt=>{
  if(!e){if(!ready()){quiet=0;return}quiet+=dt;if(quiet>(tried?3:7)){quiet=0;if(!come())tried++}return}
  if(!fight.enemies.includes(e)||P.dead){gone();return}
  t+=dt;use.x=e.pos.x;use.z=e.pos.z
  if(sheet){const h=e.bone.handR||e.bone.hand_r||e.bone['hand.R']||Object.entries(e.bone).find(([k])=>/^hand/i.test(k)&&/r$/i.test(k))?.[1];if(h){h.getWorldPosition(sheet.position);sheet.position.y+=.08;sheet.position.x+=Math.sin(e.yaw)*.08;sheet.position.z+=Math.cos(e.yaw)*.08;sheet.rotation.set(.3,e.yaw,0)}}
  if(at==='comes'&&t>45||flat(e.pos,P.pos)>60){gone();return}
  if(at==='leaves'&&t>4){e.fx.gone.value=Math.min(1,(t-4)/2.2);if(t>6.2)gone()}
 })
 land.herald={get e(){return e},get at(){return at},come}
}
