// The armorer. He sits by the road near the toll bridge with five stands around him, and he knows who wears what.
// Better armor takes three steps (Jonathan, 2026-12-24: "maybe first you kill someone, then you get something to take back to armorer. then he shows you where the
// armor guy is. one more step i think is good"):
//  1. He tells you who carries a piece of it. That man sits somewhere with his people, and he does not want to give it to you.
//  2. You bring him the piece. Then he can say who wears the rest.
//  3. That one stands alone and is a boss (wearers.js). Beat him and take it off him.
// One more step for every Sin that is dead, up to the fourth.
import * as THREE from 'three'
import {state,save,changed,grantPoint} from './state.js'
import {spared} from './lonely.js'
import {sets} from './sins.js'
import {armors,LESS} from './data.js'
import {dress} from './people.js'
import {teach} from './schools.js'
import {level} from './bounty.js'
import {hint} from './clans.js'
import {ARMORS,nextArmor,armorOpen,hunting,piece,news,weak,next} from './strength.js'
import {WEARERS,PIECES,wearerRank,pieceRank,rogue,worn,relic} from './wearers.js'
import {beckon} from './ritelight.js'
import {say as voice,voiced} from './voice.js'
import {still} from './music.js'
import * as sfx from './sfx.js'
const V=THREE.Vector3,f=()=>state.flags
const SAY={first:'That is plain steel. It will not hold.',wait:'Kill one of the seven first. Then come back.',not:'You do not have it yet. Go.',good:'That will hold.',done:'I have nothing better. Nobody does.',
 piece:'Bring me a piece of it. Then I can tell you who wears it.',yes:'Yes. That is a piece of it.'}
export function armorer(land){
 const {fight,player:P,effects:fx,hud,world,map}=land,E=land.encounters,taken=[]
 const speak=text=>voiced(text,'The armorer')?voice({who:'The armorer',text}):Promise.resolve()
 // Water close by, on at least one side.
 const wet=(x,z)=>{let n=0;for(let i=0;i<12;i++)if(map.height(x+Math.sin(i*.5236)*17,z+Math.cos(i*.5236)*17)<.15)n++;return n>2}
 // Open, level ground near there that belongs to nobody.
 const find=([nx,nz],r0,ok)=>{for(const strict of [true,false])for(let r=0;r<=200;r+=8)for(let k=0;k<(r?14:1);k++){const x=nx+Math.sin(k*.449+r)*r,z=nz+Math.cos(k*.449+r)*r
   if(!map.open(x,z)||map.height(x,z)<.5||map.road(x,z)>.2||map.sites.some(s=>Math.hypot(s.x-x,s.y-z)<(s.r||14)+r0+3)||taken.some(t=>Math.hypot(t[0]-x,t[1]-z)<48)||land.defs.some(q=>Math.hypot(q.x-x,q.z-z)<q.r+r0)||!spared(x,z,r0-5)||ok&&!ok(x,z)||strict&&(!E.ground(x,z,r0-3,1.4)||E.camps.some(q=>Math.hypot(q.x-x,q.z-z)<40)))continue
   const at=[Math.round(x),Math.round(z)];taken.push(at);return at}return ok?find([nx,nz],r0):[nx,nz]}
 const home=land.armorerAt=find([793,542],10),place=land.wearersAt={},hold=land.piecesAt={}
 for(const a of ARMORS)place[a]=find(WEARERS[a].near,11);for(const a of ARMORS)hold[a]=find(PIECES[a].near,10,PIECES[a].wet&&wet)
 for(const [x,z] of [home,...Object.values(hold)])world.clearings?.push({x,y:z,r:10});for(const [x,z] of Object.values(place))world.clearings?.push({x,y:z,r:12})
 const ask=a=>{f()['bit:'+a]='ask';land.refresh('piece '+a)}
 land.add('the armorer',...home,10,c=>{
  const {X,Z}=c;c.at(0,-4.6).shed(4.6,3,2.4,'#4a4038');c.at(3.6,-3.6,-.4).anvil();c.at(-3.8,-3.8,.4).jars(3,'#5a4a3c');E.fireAt(c,X+1.9,Z+.9,{size:.8})
  // One stand for each. Bare iron until it is yours.
  ARMORS.forEach((a,i)=>{const t=-1.15+i*.77,x=Math.sin(t)*5.6,z=Math.cos(t)*5.6,on=state.armors.includes(a);c.at(x,z,t+Math.PI).armorStand(on?sets[a].robe:'#34383b',on?sets[a].rim:undefined)})
  const him=c.person({name:'the armorer',look:dress('old',2,{size:1.04,robe:'#5a4030',body:'#2c231c',accent:'#c98a4a',hair:'#8d8a82'}),dx:0,dz:-1.1,yaw:0,brave:true,work:'Sitting_Idle_Loop'})
  c.use({x:him.pos.x,z:him.pos.z,r:2.7,label:()=>piece()==='have'?'Give him '+PIECES[nextArmor()].what:'Ask about armor',when:()=>!talking,act:async()=>{talk()}})
  // You are not held while he talks.
  let talking=false
  const talk=async()=>{talking=true;try{await answer()}catch(e){console.error(e)}finally{talking=false}}
  const answer=async()=>{
   const F=f(),a=nextArmor(),h=hunting(),bit=piece(),met=F.armorerMet;F.armorerMet=true
   if(!a)return speak(SAY.done)
   if(h||bit==='ask'||bit==='lies'){await speak(SAY.not);land.choose?.((h?'armor:':'piece:')+a);save();return}
   // You have it: now he can say who wears the rest.
   if(bit==='have'){F['bit:'+a]='given';F['hunt:'+a]=true;hud.float('− '+PIECES[a].thing);land.choose?.('armor:'+a);changed();save();await speak(SAY.yes);await speak(WEARERS[a].who);sfx.play('skill',{volume:.4});land.refresh('wearer '+a);return}
   if(!met&&state.armor==='Akatsuki')await speak(SAY.first)
   if(!armorOpen()){if(state.track==='armorer')land.unchoose?.();if(met&&a!==ARMORS[0]&&F.praised!==a){F.praised=a;await speak(SAY.good)}await speak(SAY.wait);save();return}
   ask(a);land.choose?.('piece:'+a);changed();save();await speak(PIECES[a].ask);sfx.play('skill',{volume:.4});if(!F.askedPiece){F.askedPiece=true;await speak(SAY.piece);save()}}
 })
 // ================= the four who carry a piece =================
 for(const a of ARMORS){const K=PIECES[a],S=sets[a],bit='bit:'+a
  land.add('piece '+a,...hold[a],11,c=>{
   const on=()=>f()[bit],asked=on()==='ask';K.make(c,{fireAt:(c_,x,z,o)=>E.fireAt(c_,x,z,{...o,embers:!asked})})
   // It lies where he fell, or where he let go of it.
   const lay=()=>{const [x,z]=f()['bitat:'+a]||[c.X,c.Z],y=world.height(x,z),g=relic(a);g.position.set(x,y+.04,z);g.rotation.y=.7;g.scale.setScalar(1.45);land.scene.add(g);const was=c.onLeave;c.onLeave=()=>{was?.();land.scene.remove(g);g.traverse(o=>{o.geometry?.dispose();o.material?.dispose?.()})}
    beckon(land,c,x,y+.55,z,S.rim,()=>on()==='lies',2,2.4)
    c.use({x,z,r:2.2,label:()=>'Take '+K.what,when:()=>on()==='lies',act:async()=>{const mine=state.track==='piece:'+a;f()[bit]='have';g.visible=false;hud.float(K.thing);sfx.play('armor_hit',{at:P,volume:.5,rate:1.2});if(mine)land.choose?.('armorer');land.lastGoal=null;changed();save();land.goalNow()}})}
   if(on()==='lies')return lay()
   if(!asked)return
   const n=level(),yaw=o=>Math.atan2(-o[0],-o[1]),men=[...K.men,...(n>2?[K.more]:[])],g=c.group('piece '+a,[[pieceRank(a,n),0,0,{yaw:0,name:K.name,danger:0}],...men.map(([kind,x,z],i)=>[rogue(kind,i,n),x,z,{yaw:yaw([x,z]),danger:0}])],{again:0});if(!g)return
   const him=g.members[0];let said=false
   him.damage=b=>(b?.big?1.25:.85)*(.95+.05*n)
   him.onFall=()=>{const at=world.open(him.pos.x,him.pos.z)?[him.pos.x,him.pos.z]:[c.X,c.Z];f()['bitat:'+a]=at.map(v=>Math.round(v*10)/10);f()[bit]='lies';save();land.lastGoal=null;land.goalNow();land.timers.push({t:.9,r:()=>{if(land.live.get('piece '+a)===c)lay()}})}
   // What he says when he has seen you. His voice, not a shout over the camp.
   c.tick(()=>{if(said||!him.aware||him.dead!==undefined||him.kneels||P.dead||land.quiet||land.staged)return;said=true;hud.sub(K.name,K.says,4)})
  })}
 // ================= the four who wear the rest =================
 for(const a of ARMORS){const K=WEARERS[a],S=sets[a],key='armor:'+a
  land.add('wearer '+a,...place[a],12,c=>{
   K.make(c);const want=()=>f()['hunt:'+a]&&!state.armors.includes(a),mine=()=>state.track===key
   const take=()=>{state.armors.push(a)
    state.armor=a;P.hp=P.maxHp;land.refreshLook();fx.ring(P.pos.clone().setY(P.pos.y+.1),S.rim,7,1.1);fx.burst(fight.chest(P),{count:60,color:S.rim,speed:2.4,up:1,life:1.1,size:.1});sfx.play('skill',{volume:.8})
    hud.title(a+' armor','Soldiers hurt you '+Math.round(100*LESS*(armors[a].tier-1))+'% less.'+(weak()?'':' It holds against '+next()+'.'),'land')
    // Whoever is late, with more than one of them waiting, does not have to ask the armorer each time who has the next piece.
    const n=nextArmor();if(n&&armorOpen()&&!f()['bit:'+n]&&!f()['hunt:'+n])ask(n)
    changed();save();land.lastGoal=null;land.goalNow()}
   const lay=(x,z)=>{beckon(land,c,x,world.height(x,z)+.7,z,S.rim,()=>!state.armors.includes(a),2.4,2.8);c.use({x,z,r:2.4,label:()=>'Take the armor',when:()=>!state.armors.includes(a),act:async()=>take()})}
   if(!want())return
   if(f()['won:'+a])return lay(c.X,c.Z)
   if(!f()['met:'+key])hint(land,c,mine,key)
   const quiet=v=>{if(a==='Onikiri')still(v)},was=c.onLeave;c.onLeave=()=>{was?.();quiet(false)}
   land.clans.stander(c,{x:c.X,z:c.Z,id:null,guard:K.guard,far:44,when:()=>mine()&&want()&&!f()['won:'+a],from:13,mid:{x:c.X,z:c.Z},
    face:{key,sign:K.sign,name:K.name,title:'He wears '+a,lines:K.lines?.map(l=>K.name+': '+l)},
    make:()=>{const n=level(),e=fight.spawn(wearerRank(a,n),c.X,c.Z,{aware:false,danger:0,yaw:0});teach(e,K.school);e.home=new V(c.X,e.pos.y,c.Z);e.worn_=.15;e.air_=a;K.haunts(e);e.word=l=>{const i=l.indexOf(': ');hud.sub(l.slice(0,i),l.slice(i+2),3.6)};land.lastcut?.arm(e,{way:K.way,words:K.last?[K.name+': '+K.last]:[]});
     const gone=e.remove;e.remove=function(){quiet(false);return gone.call(this)};return e},
    begin:e=>{quiet(true);worn(a,e,fight,level())},
    end:e=>{const at=world.open(e.pos.x,e.pos.z)?[e.pos.x,e.pos.z]:[c.X,c.Z];f()['won:'+a]=true;quiet(false);grantPoint(1,K.name+' is dead.');land.dread?.add(8,'armor');changed();save();land.lastGoal=null;land.goalNow();land.timers.push({t:1.6,r:()=>{if(land.live.get('wearer '+a)===c)lay(...at)}})}})
  })}
 // ================= what the map and the line at the top left say =================
 const Cap=s=>s[0].toUpperCase()+s.slice(1)
 land.armory={news,
  // The order, and how. id: what you pressed.
  words(id){const a=nextArmor(),p=piece(),K=PIECES[a]
   if(id==='armorer')return p==='have'?['Bring '+K.what+' to the armorer','Then he can tell you who wears the rest.']:['Go to the armorer','He knows where better armor is.']
   if(id.startsWith('piece:'))return p==='lies'?['Take '+K.what,(K.many?'They lie':'It lies')+' where he fell.']:[K.order,K.how]
   const W=WEARERS[id.slice(6)];return f()['won:'+id.slice(6)]?['Take the armor','It lies where he fell.']:[W.order,W.how]},
  // One of the small lines under the mission: always the next step to better armor.
  offer(){const a=nextArmor(),p=piece(),h=hunting(),K=PIECES[a];if(!a)return null
   if(h)return {id:'armor:'+a,color:'#e9e6da',text:f()['won:'+a]?'Your better armor lies where he fell':'Better armor: beat '+WEARERS[a].name.replace(/^The/,'the')}
   if(p==='have')return {id:'armorer',color:'#ffb070',text:'Better armor: bring '+K.what+' to the armorer'}
   if(p)return {id:'piece:'+a,color:'#e9e6da',text:p==='lies'?Cap(K.what)+(K.many?' lie':' lies')+' where he fell':'Better armor: '+K.order[0].toLowerCase()+K.order.slice(1)}
   return armorOpen()?{id:'armorer',color:'#ffb070',text:'The armorer knows better armor'}:null}}
 // Old journeys followed other tracks to the armors. Those are over.
 for(const a of ARMORS)delete f()['lead:'+a]
}
