// The second place of a magic (Jonathan, 2026-12-22: the other magics should follow the reef and the castle). You win something where the magic
// lives, and it has to be hung or laid somewhere else. That thing glows. Then they come, and what they leave is what the black rock wants.
// Death and Darkness have theirs in the old castle (stories.js, places.js). Later the same place gives you another one, for a second sword or armor.
import * as THREE from 'three'
import {state,save,changed,give,count} from './state.js'
import {magics,offerings} from './data.js'
import {HUNT,SECOND} from './letters.js'
import {standing} from './shades.js'
import {beckon} from './ritelight.js'
import * as sfx from './sfx.js'
const V=THREE.Vector3
// near: about where. what they do there, what stands there, who comes. duel: one man, fought like a bounty hunter.
const PLACE={
 Blood:{near:[1320,830],make:c=>{c.at(0,0).post(0,0,2.6,.11,'#4a3630');c.b.box(-.7,2.1,0,1.4,.1,.1,'#4a3630');for(const [x,z] of [[-3,-2],[3.2,-1.6],[-2.2,3]])c.at(x,z,x).grave(.8,'#70726c',.08*x)},duel:{name:'The Man in Red',hp:8,look:{robe:'#5a1f1f',body:'#1c1010',accent:'#d8564a',hat:'#3a1a1a',rim:'#ff7a66',steel:'#ffe9e2',trail:'#ff7a66',weapon:'katana',size:1.1,cape:'#2a1212',lite:true}}},
 Fear:{near:[890,80],flat:3.4,make:c=>{c.at(0,0).bell(3.2,'#8f8d84');for(const [x,z] of [[-4,-2],[4,-2.5]])c.at(x,z).stoneLamp(false)},foes:['Masked','grass','Masked','grass']},
 Curse:{near:[1275,175],make:c=>{c.at(0,0).torii(2.6,3,'#3d3350');for(const [x,z] of [[-3.4,-1],[3.5,-1.4]])c.at(x,z).post(0,0,2.1,.07)},foes:['Puppet','Puppet','grass']},
 Torment:{near:[826,343],make:c=>{c.at(0,0).well();for(const [x,z] of [[-3.2,-2],[3.3,-1.4],[-2.6,2.6]])c.at(x,z).thorns()},foes:['Drowned','Drowned','Drowned']},
 Possession:{near:[1628,357],make:c=>{c.at(0,0).armorStand('#5e6a70','#59a89a');for(const x of [-3,3])c.at(x,-1).post(0,0,2.4,.08,'#4c3a2a')},duel:{name:'The Man Behind It',hp:9,look:{robe:'#1f3a38',body:'#101a19',accent:'#59a89a',hat:'#1b2b2a',rim:'#7fe0cf',steel:'#e2fff8',trail:'#7fe0cf',mask:'#e8e2cf',weapon:'katana',size:1.12,lite:true}}}
}
export function seconds(land){
 // How uneven it is within fifteen meters.
 const rough=(x,z)=>{let a=1e9,b=-1e9;for(let i=0;i<25;i++){const r=i?[5,9,15][i%3]:0,h=land.map.height(x+Math.sin(i*.8)*r,z+Math.cos(i*.8)*r);a=Math.min(a,h);b=Math.max(b,h)}return b-a}
 const {fight,player:P,effects:fx,hud,world,map}=land,E=land.encounters,F=()=>state.flags
 for(const m in PLACE){
  const K=PLACE[m],S=SECOND[m],[nx,nz]=K.near,color=magics[m].color
  // Open, level ground near there that belongs to nobody, away from every camp.
  let at=null;for(const strict of [true,false])for(let r=0;r<=190&&!at;r+=8)for(let k=0;k<(r?14:1)&&!at;k++){const x=nx+Math.sin(k*.449+r)*r,z=nz+Math.cos(k*.449+r)*r
   if(!map.open(x,z)||map.height(x,z)<.4||map.sites.some(s=>Math.hypot(s.x-x,s.y-z)<(s.r||14)+16)||strict&&(!E.ground(x,z,7,1.6)||rough(x,z)>(K.flat||2.6)||E.camps.some(q=>Math.hypot(q.x-x,q.z-z)<48)))continue;at=[Math.round(x),Math.round(z)]}
  if(!at)at=[nx,nz];S.at=at;HUNT[m]=[at[0],at[1],S.find,S.again];world.clearings?.push({x:at[0],y:at[1],r:13})
  const new_=()=>!!F()['thing:'+m]&&!state.magics.includes(m),more=()=>state.magics.includes(m)&&!count(offerings[m].item)
  land.add('second '+m,at[0],at[1],13,c=>{
   K.make(c);let men=null,duel=false;const y=world.height(c.X,c.Z);beckon(land,c,c.X,y+1.5,c.Z,color,()=>!men&&!duel&&(new_()||more()),3.2,3.8)
   const clear=()=>{if(men||duel)land.trial(null);for(const e of men||[]){const i=fight.enemies.indexOf(e);if(i>=0&&e.dead===undefined){e.remove();fight.enemies.splice(i,1)}}men=null;duel=false}
   const won=()=>{men=null;duel=false;land.trial(null);give(offerings[m].item);hud.float(offerings[m].item);fx.ring(new V(c.X,y+.1,c.Z),color,9,1.1);land.learned(m)}
   c.use({dx:0,dz:1.2,r:2.7,label:()=>new_()?S.verb:'Call them again',when:()=>!men&&!duel&&(new_()||more())&&!fight.hostile.length,act:async()=>{
    fx.ring(new V(c.X,y+.1,c.Z),color,12,1.3);fx.burst(new V(c.X,y+1.6,c.Z),{count:50,color,speed:2.2,up:1.2,life:1.3,size:.1});sfx.play('bell',{volume:.35,rate:.7});land.trial(...S.fight)
    if(K.duel){const p=c.free(c.X,c.Z-7),e=land.bounty.wait(p.x,p.z,{damage:.7,rank:K.duel,own:()=>land.after(1.6,()=>duel&&won())});if(!e){land.trial(null);return}duel=true;e.fadeIn=1;e.yaw=e.goal=0;men=[e];return}
    men=K.foes.map((k,i)=>{const a=i/K.foes.length*6.283+.6,p=c.free(c.X+Math.sin(a)*6.5,c.Z+Math.cos(a)*6.5),e=fight.spawn(k==='grass'?{...standing(),hp:3}:k,p.x,p.z,{aware:true});e.damage=()=>.8;e.wait=.8+i*.6;e.emerge?.();return e})}})
   c.tick(()=>{if(!men)return;if(P.dead||Math.hypot(P.pos.x-c.X,P.pos.z-c.Z)>45)return clear();if(!duel&&!men.some(e=>e.dead===undefined&&fight.enemies.includes(e)))won()})
   const was=c.onLeave;c.onLeave=()=>{was?.();clear()}
  })
 }
}
