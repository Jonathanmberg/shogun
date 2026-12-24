// The armorer. He sits by the road near the toll bridge with five stands around him, and he knows who wears what.
// After every Sin he names one man. That man stands on the way to the next Sin in the armor you want, and you fight him for it like a hunter.
import * as THREE from 'three'
import {state,save,changed} from './state.js'
import {spared} from './lonely.js'
import {sets} from './sins.js'
import {armors,LESS} from './data.js'
import {dress} from './people.js'
import {ARMORS,nextArmor,armorOpen,hunting,weak,next} from './strength.js'
import {beckon} from './ritelight.js'
import {say as voice,voiced} from './voice.js'
import * as sfx from './sfx.js'
const V=THREE.Vector3,f=()=>state.flags
// near: about where he stands. what: his place. who: what the armorer says.
export const WEARERS={
 Shinku:{near:[788,601],hp:8,make:c=>{for(const [x,z] of [[-4,-3],[4.2,-3.4],[-5,2.6]])c.at(x,z,.1*x).banner('#7b1f28',2.8);c.at(3.6,2.8,.5).cart();for(const x of [-1.6,0,1.6])c.at(x,-5).grave(.8,'#70726c',.06*x)},who:'There is a red one. The man inside it stands on the road to the war. He will not take it off.'},
 Tsukikage:{near:[929,315],hp:9,make:c=>{c.at(0,-4.4).well();for(const x of [-3.6,3.6])c.at(x,-3.4).stoneLamp(true)},who:'A black one, with a moon on it. He drowned in it. He still stands by the well.'},
 Shisha:{near:[1015,500],hp:10,make:c=>{for(let i=0;i<7;i++){c.at(-6+i*2,-5).box(0,0,0,.9,.45,1.9,i===3?'#5d4a70':'#5f5c55');c.b.round(0,0,.5)}for(const x of [-7,7])c.at(x,-2).banner('#6b4a92',2.6)},who:'A violet one, made for a burial. He dug the graves himself. Yours is there too.'},
 Onikiri:{near:[610,694],hp:12,make:c=>{c.at(0,-5).bell(3.4,'#202326');c.at(-4,-2.6).anvil();c.at(4.4,-2.6).jars(4,'#3a3d40')},who:'The last one was beaten from a bell. It makes no sound. Neither does he.'}
}
const SAY={first:'That is plain steel. It will not hold.',wait:'Kill one of the seven first. Then come back.',not:'You do not have it yet. Go.',good:'That will hold.',done:'I have nothing better. Nobody does.'}
export function armorer(land){
 const {fight,player:P,effects:fx,hud,world,map}=land,E=land.encounters,taken=[]
 const speak=text=>voiced(text,'The armorer')?voice({who:'The armorer',text}):Promise.resolve()
 // Open, level ground near there that belongs to nobody.
 const find=([nx,nz],r0)=>{for(const strict of [true,false])for(let r=0;r<=200;r+=8)for(let k=0;k<(r?14:1);k++){const x=nx+Math.sin(k*.449+r)*r,z=nz+Math.cos(k*.449+r)*r
   if(!map.open(x,z)||map.height(x,z)<.5||map.road(x,z)>.2||map.sites.some(s=>Math.hypot(s.x-x,s.y-z)<(s.r||14)+r0+3)||taken.some(t=>Math.hypot(t[0]-x,t[1]-z)<48)||land.defs.some(q=>Math.hypot(q.x-x,q.z-z)<q.r+r0)||!spared(x,z,r0-5)||strict&&(!E.ground(x,z,r0-3,1.4)||E.camps.some(q=>Math.hypot(q.x-x,q.z-z)<40)))continue
   const at=[Math.round(x),Math.round(z)];taken.push(at);return at}return [nx,nz]}
 const home=land.armorerAt=find([692,473],10),place=land.wearersAt={};for(const a of ARMORS)place[a]=find(WEARERS[a].near,11)
 for(const [x,z] of [home,...Object.values(place)])world.clearings?.push({x,y:z,r:10})
 land.add('the armorer',...home,10,c=>{
  const {X,Z}=c;c.at(0,-4.6).shed(4.6,3,2.4,'#4a4038');c.at(3.6,-3.6,-.4).anvil();c.at(-3.8,-3.8,.4).jars(3,'#5a4a3c');E.fireAt(c,X+1.9,Z+.9,{size:.8})
  // One stand for each. Bare iron until it is yours.
  ARMORS.forEach((a,i)=>{const t=-1.15+i*.77,x=Math.sin(t)*5.6,z=Math.cos(t)*5.6,on=state.armors.includes(a);c.at(x,z,t+Math.PI).armorStand(on?sets[a].robe:'#34383b',on?sets[a].rim:undefined)})
  const him=c.person({name:'the armorer',look:dress('old',2,{size:1.04,robe:'#5a4030',body:'#2c231c',accent:'#c98a4a',hair:'#8d8a82'}),dx:0,dz:-1.1,yaw:0,brave:true,work:'Sitting_Idle_Loop'})
  c.use({x:him.pos.x,z:him.pos.z,r:2.7,label:()=>'Ask about armor',when:()=>!talking,act:async()=>{talk()}})
  // You are not held while he talks.
  let talking=false
  const talk=async()=>{talking=true;try{await answer()}catch(e){console.error(e)}finally{talking=false}}
  const answer=async()=>{
   const F=f(),a=nextArmor(),h=hunting(),met=F.armorerMet;F.armorerMet=true
   if(!a)return speak(SAY.done)
   if(h){await speak(SAY.not);land.choose?.('armor:'+h);save();return}
   if(!met&&state.armor==='Akatsuki')await speak(SAY.first)
   if(!armorOpen()){if(state.track==='armorer')land.unchoose?.();if(met&&a!==ARMORS[0]&&F.praised!==a){F.praised=a;await speak(SAY.good)}await speak(SAY.wait);save();return}
   F['hunt:'+a]=true;await speak(WEARERS[a].who);sfx.play('skill',{volume:.4});land.refresh('wearer '+a);land.choose?.('armor:'+a);changed();save()}
 })
 for(const a of ARMORS){const K=WEARERS[a],S=sets[a]
  land.add('wearer '+a,...place[a],12,c=>{
   K.make(c);let man=null,wait=0;const y=world.height(c.X,c.Z),want=()=>f()['hunt:'+a]&&!state.armors.includes(a)
   const take=()=>{state.armors.push(a)
    state.armor=a;P.hp=P.maxHp;land.refreshLook();fx.ring(P.pos.clone().setY(P.pos.y+.1),S.rim,7,1.1);fx.burst(fight.chest(P),{count:60,color:S.rim,speed:2.4,up:1,life:1.1,size:.1});sfx.play('skill',{volume:.8})
    hud.title(a+' armor','Soldiers hurt you '+Math.round(100*LESS*(armors[a].tier-1))+'% less.'+(weak()?'':' It holds against '+next()+'.'),'land')
    // Whoever is late, with more than one of them waiting, does not have to walk back to the armorer each time.
    const n=nextArmor();if(n&&armorOpen()){f()['hunt:'+n]=true;land.refresh('wearer '+n)}
    changed();save();land.lastGoal=null;land.goalNow()}
   let spot=null
   const won=e=>{f()['won:'+a]=true;spot=[e.pos.x,e.pos.z];lay();save()}
   const lay=()=>{const [x,z]=spot||[c.X,c.Z];beckon(land,c,x,world.height(x,z)+.7,z,S.rim,()=>!state.armors.includes(a),2.4,2.8);c.use({x,z,r:2.4,label:()=>'Take the armor',when:()=>!state.armors.includes(a),act:async()=>take()})}
   if(f()['won:'+a]&&want())lay()
   const clear=()=>{if(!man)return;const i=fight.enemies.indexOf(man);if(i>=0&&man.dead===undefined){man.remove();fight.enemies.splice(i,1)}man=null}
   c.tick(dt=>{
    if(man&&(P.dead||man.dead!==undefined))man.dead!==undefined?man=null:clear()
    if(man&&!fight.enemies.includes(man))man=null
    if(man||!want()||f()['won:'+a]||P.dead||(wait-=dt)>0)return;wait=1;const d=Math.hypot(P.pos.x-c.X,P.pos.z-c.Z);if(d>34||d<9||fight.near(P.pos,25))return
    man=land.bounty.wait(c.X,c.Z,{damage:.6,rank:{name:'The man in the armor',hp:K.hp,look:{...S,steel:'#eef4f7',trail:S.rim,weapon:'katana',size:1.1,cape:S.body,lite:true}},own:e=>land.after(1.4,()=>won(e))})
    if(man)man.yaw=man.goal=Math.atan2(P.pos.x-c.X,P.pos.z-c.Z)})
   const was=c.onLeave;c.onLeave=()=>{was?.();clear()}
  })}
 // Old journeys followed other tracks to the armors. Those are over.
 for(const a of ARMORS)delete f()['lead:'+a];if(String(state.track).startsWith('armor:'))state.track=null
}
