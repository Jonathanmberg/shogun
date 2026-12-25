// Villagers and travelers. They work by day, stand at their doors after dark and dislike drawn swords.
import * as THREE from 'three'
import {glyphs} from './ascii.js'
import {Fighter,move,follow} from './fighter.js'
const V=THREE.Vector3
const longs={}
// (A pose the body does not have is standing still: it must never stop the world.)
const clip=(kit,name)=>{if(!kit.clip[name])name='Idle_Loop';return longs[name]||=move([[kit.clip[name].length*400,name,0,kit.clip[name].length*400]],{loop:true,grip:0,fade:.35,stay:true})}
const once=(kit,name,t)=>move([[t||kit.clip[name].length,name,0,kit.clip[name].length]],{grip:0,fade:.2})
const tones={man:['#6b7361','#8a6f52','#5b6574','#7a5f5a','#746a50'],woman:['#8d5f67','#6a6f8c','#8a7c5a','#5f7d78','#94705a'],old:['#8b8a80','#75706a']}
export const dress=(kind='man',i=0,o={})=>{
 const robe=tones[kind==='child'?'man':kind]?.[i%5]||'#777'
 return {robe,body:'#3a3531',accent:['#a38b5a','#5d6f62','#8e4a3e','#c9c2ae'][i%4],hat:'#8a7a54',rim:'#a89a72',steel:'#cfd4d6',trail:'#cfd4d6',lite:true,unarmed:true,weapon:'none',bare:kind!=='hat',hair:kind==='old'?'#b9b7ae':['#1d1a18','#2b211b','#33302c'][i%3],size:kind==='child'?.64:kind==='woman'?.95:kind==='old'?.93:1,...o}
}
export class Person extends Fighter{
 constructor(scene,kit,{name,look,x,z,yaw=0,work='Idle_Loop',route,talk,carry,...rest}){
  super(scene,kit,look);Object.assign(this,rest);this.name=name;this.person=true;this.talk=talk;this.work=work;this.route=route;this.face0=yaw;this.draw(false)
  this.at(x,z,yaw);this.home=this.pos.clone();this.leg_=0;this.pause=1+Math.random()*3;this.turn=0;this.standing=Math.random()*5
  if(carry)this.hold_(carry)
 }
 hold_(kind){
  // A wrapped child, a bundle or a bowl held against the chest.
  const m=new THREE.Mesh(kind==='child'?new THREE.CapsuleGeometry(.1,.26,4,8).rotateZ(1.2):new THREE.BoxGeometry(.34,.24,.26),glyphs(new THREE.MeshStandardMaterial({color:kind==='child'?'#c9c0a8':'#8a7048',roughness:1}),{cell:[.04,.06],space:'rest'}))
  const g=new THREE.Group();g.add(m);g.bone='spine003';g.offset=new V(.02,-.02,.24).multiplyScalar(this.size);g.scale.setScalar(this.size);m.castShadow=true;this.scene.add(g);this.props.push(g);this.carried=g
 }
 set(name){this.work=name;if(this.move)this.stop(.3)}
 update(dt,player,time,wind,fight){
  const to=player.pos.clone().sub(this.pos).setY(0),far=to.length()
  if(this.dead!==undefined){this.dead+=dt;this.tick(dt);this.look(dt);this.animate(dt,wind,time);return}
  const scared=!this.brave&&fight&&(fight.near(this.pos,9))
  if(scared&&!this.bound){
   const foe=fight.nearest(this.pos),d=this.pos.clone().sub(foe.pos).setY(0)
   if(this.move)this.stop(.15)
   if(d.length()<7&&this.pos.distanceTo(this.home)<12)this.locomote(dt,{dir:d.normalize(),speed:this.pace.run*.8,run:1,sneak:0});else this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:1},Math.atan2(-d.x,-d.z))
  }else if(this.talking&&this.speaks_&&!this.bound){
   // His hands move while his voice does.
   if(this.move&&this.move!==clip(this.kit,'Idle_Talking_Loop'))this.stop(.25);if(!this.move)this.play(clip(this.kit,'Idle_Talking_Loop'));this.goal=Math.atan2(to.x,to.z);this.look(dt,.2);this.tick(dt);this.speed=0
  }else if(this.talking){
   if(this.move&&!this.bound)this.stop(.25);if(this.bound)this.tick(dt);else this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},Math.atan2(to.x,to.z),.2)
  }else if(this.follow_){
   const goal=this.follow_.pos?this.follow_.pos:this.follow_,d=goal.clone().sub(this.pos).setY(0),D=d.length(),near=this.follow_.pos?2.4:.4
   if(D>near)this.locomote(dt,{dir:d.normalize(),speed:D>5?this.pace.run*.95:1.5,run:D>5?1:0,sneak:0});else{this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0});if(!this.follow_.pos){this.follow_=null;this.onArrive?.()}}
  }else if(this.route&&!this.bound){
   const g=this.route[this.leg_%this.route.length],d=new V(g[0],0,g[1]).sub(this.pos).setY(0)
   if(this.pause>0){this.pause-=dt;if(this.move)this.tick(dt);else{this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0});if(g[2]&&!this.move)this.play(clip(this.kit,g[2]))}if(this.pause<=0&&this.move)this.stop(.3)}
   else if(d.length()<.5||this.blockedFor>1){this.leg_++;this.pause=3+Math.random()*5;this.blockedFor=0}else this.locomote(dt,{dir:d.normalize(),speed:this.stride||1.1*this.size,run:0,sneak:0},undefined,.2)
  }else{
   const d=this.home.clone().sub(this.pos).setY(0)
   if(this.blockedFor>1){this.home.copy(this.pos);this.blockedFor=0}
   if(d.length()>.6&&!this.bound){if(this.move)this.stop();this.locomote(dt,{dir:d.normalize(),speed:1.2,run:0,sneak:0})}
   else if(this.work!=='Idle_Loop'){if(!this.move)this.play(clip(this.kit,this.work));this.goal=this.face0;this.look(dt,.2);this.tick(dt);this.speed=0}
   else this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},far<4?Math.atan2(to.x,to.z):this.face0,.25)
  }
  this.animate(dt,wind,time)
 }
}
