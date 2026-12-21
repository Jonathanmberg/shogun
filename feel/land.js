// Builds places as the player comes near, keeps their people alive and offers things to do with E.
import {WOODS} from './rift.js'
import * as THREE from 'three'
import {glyphs} from './ascii.js'
import {Builder} from './structures.js'
import {Person,dress} from './people.js'
import {state,save,note,give,take,count,befriend,has,changed,price,trust,now} from './state.js'
import {items} from './data.js'
import {Fighter} from './fighter.js'
import {moves} from './player.js'
import {rand} from './world.js'
import {lands,landAt,danger,dead} from './territories.js'
import {sins} from './sins.js'
import {goals as letterGoals} from './letters.js'
const V=THREE.Vector3
export class Land{
 constructor(ctx){
  Object.assign(this,ctx);this.defs=[];this.live=new Map();this.uses=[];this.people=[];this.visited=null;this.since=20;this.timers=[];this.systems=[]
  this.lights=[0,1].map(()=>{const l=new THREE.PointLight('#ffcf8a',0,11,1.6);this.scene.add(l);return l})
  this.fight.onKill=e=>this.killed(e);this.fight.onRout=e=>this.beaten(e);this.fight.say=t=>this.hud.toast(t)
 }
 add(id,x,z,r,build){this.defs.push({id,x,z,r,build})}
 ctx(def){
  const land=this,b=new Builder(this.world,'place:'+def.id),used=[],X=def.x,Z=def.z
  const c={b,X,Z,land,def,state,people:[],uses:[],foes:[],ticks:[],groups:[],
   at:(dx,dz,a=0,y)=>b.frame(X+dx,Z+dz,a,y),
   // Find clear ground near a wish, away from roads, water and other buildings.
   spot(w,d,angle,dist,face){
    const R=Math.max(w,d)*.62+.4
    for(let e=0;e<26;e++)for(const s of e?[1,-1]:[1]){
     const a=angle+s*(e%7)*.13,r=dist+Math.floor(e/7)*2,x=X+Math.cos(a)*r,z=Z+Math.sin(a)*r,h=land.map.height(x,z)
     if(h<.6||used.some(u=>Math.hypot(u.x-x,u.z-z)<u.R+R))continue
     let ok=true;for(let k=0;k<8&&ok;k++){const q=k/8*6.283,px=x+Math.cos(q)*R,pz=z+Math.sin(q)*R;if((land.map.road(px,pz)>.3&&land.map.kind(px,pz)!==1)||Math.abs(land.map.height(px,pz)-h)>1.3)ok=false}
     if(!ok)continue
     used.push({x,z,R});const f=face??Math.atan2(X-x,Z-z);b.frame(x,z,f);return {x,z,a:f,door:[x+Math.sin(f)*(d/2+1.3),z+Math.cos(f)*(d/2+1.3)]}
    }
    return null
   },
   house(angle,dist,w,d,o){const s=c.spot(w,d,angle,dist);if(s)b.house({w,d,...o});return s},
   reserve(x,z,R){used.push({x:X+x,z:Z+z,R})},
   // World position, pushed out of walls.
   free(x,z){const p={x,z};for(let i=0;i<6;i++)land.world.push(p,.45);return p},
   person(o){const p=c.free(o.x??X+o.dx,o.z??Z+o.dz),q=new Person(land.scene,land.kit,{...o,x:p.x,z:p.z});q.place=def.id;q.village=o.village||def.village||def.id;c.people.push(q);land.people.push(q);return q},
   use(o){const u={r:1.7,...o,x:o.x??X+(o.dx||0),z:o.z??Z+(o.dz||0),place:def.id};c.uses.push(u);land.uses.push(u);return u},
   pickup(flag,label,o,act){return c.use({...o,label:()=>label,when:()=>!state.flags[flag]&&(!o.when||o.when()),act:()=>{state.flags[flag]=true;act();changed();save()}})},
   // A group that stays dead for two days after it is beaten.
   group(id,list,{aware=false,reward,again=2,radius=0}={}){
    const key='clear:'+id;if(state.flags[key]>now()-again)return null
    const g={id,key,reward,members:[]}
    for(const [kind,dx,dz,o={}] of list){const p=c.free(X+dx,Z+dz),e=land.fight.spawn(kind,p.x,p.z,{aware,group:id,yaw:o.yaw??Math.random()*6.28,facing:o.yaw,...o});if(o.route)e.posts=o.route.map(q=>new V(X+q[0],0,Z+q[1]));g.members.push(e);e.owner_=g}
    c.groups.push(g);land.groups_=(land.groups_||[]);land.groups_.push(g);return g
   },
   tick:f=>c.ticks.push(f)
  }
  return c
 }
 killed(e){
  const coins=e.rank.ghost||e.rank.wet||e.rank.jerks?0:1+Math.floor(Math.random()*4)+(e.rank.captain?14:0)+(e.level===2?3:0)
  if(coins){state.coins+=coins;this.hud.float('+'+coins+' coins')}
  if(e.rank.name==='Hollow Guard'&&Math.random()<.5&&give('Old Name Tag'))this.hud.float('Old Name Tag')
  else if(e.rank.captain&&Math.random()<(has('Trophy Hand')?.8:.4)){const i=Math.random()<.5?'Lacquer Plate':'Star Iron';if(give(i))this.hud.float(i)}
  else if(Math.random()<.14&&!e.rank.ghost){const i=['Linen Bandage','Ash Powder','Rice Ball','Whetstone'][Math.floor(Math.random()*4)];if(give(i))this.hud.float(i)}
  if(e.rank.captain&&!e.rank.ghost)this.point('A captain is dead.')
  this.beaten(e);e.onFall?.();changed()
 }
 // Dead, or run off for good: once nobody of a group is left, its place is free.
 beaten(e){const g=e.owner_;if(g&&!g.done&&g.members.every(m=>m.dead!==undefined||m.ally)){state.flags[g.key]=now();g.done=true;g.reward?.();save()}}
 point(why,n=1){state.points+=n;this.hud.toast(why+' '+(n>1?n+' skill points.':n?'One skill point.':''));changed()}
 enter(def){const c=this.ctx(def);this.live.set(def.id,c);def.build(c);this.onEnter?.(c,def);c.b.finish();for(const l of c.b.lamps)l.place=def.id;for(const p of c.people){const q={x:p.pos.x,z:p.pos.z};this.world.push(q,.4);p.pos.x=q.x;p.pos.z=q.z;p.home.copy(p.pos);p.sure=null}}
 leave(id){
  const c=this.live.get(id);if(!c)return;this.live.delete(id);c.b.remove();c.onLeave?.()
  for(const p of c.people)p.remove();this.people=this.people.filter(p=>!c.people.includes(p));this.uses=this.uses.filter(u=>!c.uses.includes(u))
  for(const g of c.groups)for(const e of g.members)if(this.fight.enemies.includes(e)){e.remove();this.fight.enemies.splice(this.fight.enemies.indexOf(e),1)}
 }
 clear(){for(const id of [...this.live.keys()])this.leave(id);this.fight.reset();this.visited=null}
 refresh(id){const d=this.defs.find(d=>d.id===id);if(this.live.has(id)){this.leave(id);this.enter(d)}}
 stream(p,force){
  for(const d of this.defs){const far=Math.hypot(d.x-p.x,d.z-p.z)-d.r,on=this.live.has(d.id);if(!on&&(far<46||d.id===this.pin)&&(!d.when||d.when())){this.enter(d);if(!force)return}else if(on&&far>78&&d.id!==this.pin)this.leave(d.id)}
 }
 near(){
  const p=this.player.pos;let best=null,score=1e9
  if(this.busy||this.player.dead)return null
  if(this.player.boat)return this.canoe.ashore()
  const tense=this.fight.near(p,10)
  for(const u of this.uses){if((tense&&!u.urgent)||(u.when&&!u.when()))continue;const d=Math.hypot(u.x-p.x,u.z-p.z);if(d<u.r&&d-(u.urgent?9:0)<score){best=u;score=d-(u.urgent?9:0)}}
  if(!tense)for(const q of this.people){if(!q.talk||q.dead!==undefined||(q.when&&!q.when()))continue;const d=q.pos.distanceTo(p);if(d<2.4&&d-.3<score){score=d-.3;best={x:q.pos.x,z:q.pos.z,person:q,label:()=>(q.verb||'Talk to')+' '+q.name,act:()=>this.converse(q)}}}
  return best
 }
 async run(f){if(this.busy)return;this.busy=true;this.player.locked=true;try{await f(this.hud)}catch(e){console.error(e)}finally{this.busy=false;this.player.locked=false;this.hud.close();changed();save()}}
 // Run a scene a little later, once nobody is talking.
 async after(t,f){await new Promise(r=>this.timers.push({t,r}));await new Promise(r=>this.timers.push({f:()=>!this.busy&&!this.player.dead,r}));return this.run(f)}
 interact(){const u=this.near();if(!u)return false;this.player.reachOut();this.run(()=>u.act(this.hud));return true}
 async converse(q){
  q.talking=true;this.player.goal=Math.atan2(q.pos.x-this.player.pos.x,q.pos.z-this.player.pos.z)
  try{if(this.player.drawn){this.player.draw(false);this.player.calmFor=9;await this.hud.say(q.name,'Put that away first.')}await q.talk(this.hud,q)}finally{q.talking=false}
 }
 async shop(v,stock,who){
  for(;;){
   const list=stock.filter(i=>items[i]),i=await this.hud.ask(who,'You have '+state.coins+' coins.'+((state.cheap[v]||0)>now()?' Prices are lower for you this week.':''),[...list.map(i=>i+' · '+price(i,v)),'Nothing'])
   if(i>=list.length)return;const p=price(list[i],v)
   if(state.coins<p)await this.hud.say(who,'That is not enough.');else if(!give(list[i]))await this.hud.say(who,'Your satchel is full.');else{state.coins-=p;this.hud.float(list[i])}
  }
 }
 async rest(text='You sleep badly, but you sleep.'){
  await this.hud.fade(1);const p=this.player;state.clock=(state.clock+.33);if(state.clock>=1){state.clock-=1;state.days++}
  for(const k of ['curseSpent','debtSpent','bloodSpent'])delete state.flags[k];p.hp=p.maxHp;p.stamina=p.maxStamina
  state.pos=[p.pos.x,p.pos.z];save();await this.hud.say('',text+' Progress saved.');await this.hud.fade(0)
 }
 // A dry, open place near a landmark.
 landing(s){for(let r=5;r<60;r+=1.5)for(let k=0;k<14;k++){const x=s.x+Math.cos(k*.449+1.9)*r,z=s.y+Math.sin(k*.449+1.9)*r;if(this.map.height(x,z)>.5&&this.map.slope(x,z)<.4&&this.map.open(x,z))return [x,z]}return [s.x,s.y]}
 // Just outside a duel, so the next try is a short walk away.
 beside(p){for(let r=24;r<40;r+=3)for(let k=0;k<16;k++){const x=p.x+Math.cos(k*.393+1.57)*r,z=p.z+Math.sin(k*.393+1.57)*r;if(this.map.height(x,z)>.5&&this.map.slope(x,z)<.4&&this.map.open(x,z)&&!this.map.where(x,z)?.hold)return [x,z]}return null}
 // ---- where the story goes next ----
 // Everything worth walking toward. The map lets the player pick one.
 goals(){
  const f=state.flags,S=n=>{const s=this.map.site(n);return [s.x,s.y]},out=[],hunt=(a,list)=>{if(f['lead:'+a]&&!state.armors.includes(a)){const [,text,at]=list.find(l=>l[0]);out.push({id:'armor:'+a,text,at:S(at),color:'#e9e6da',name:a+' armor'})}}
  for(const l of lands)if(l.sin&&!dead(l)){const s=sins.find(s=>s.sin===l.sin);out.push({id:l.sin,text:'Kill '+l.who+' · '+l.name,at:s.at,color:l.color,name:l.who})}
  hunt('Shinku',[[f.shinku2,'Follow the red cords north of Kiyomi','Red Thread Falls'],[f.shinku1,'Ask the net mender in Kiyomi Harbor','Kiyomi Harbor'],[1,'Ask the dyer in Yuzen about the sash','Yuzen Village']])
  hunt('Tsukikage',[[f.tsuki2,'Sail to the split rock south of Tsukimi','Moonwell Grotto'],[f.tsuki1,'Find the blue prayer on Tsukimi Islands','Tsukimi Islands'],[1,'Ask about blue glass in Sazanami Harbor','Sazanami Harbor']])
  hunt('Shisha',[[f.shisha2,'Row to the island of empty graves','Empty Graves'],[f.shisha1,'Find the grave without a name on Enoshima','Enoshima Island'],[1,'Ask the bell keeper in Kurohama','Kurohama Village']])
  hunt('Onikiri',[[f.oni3,'Open the vault in the Black Bell Forge','Black Bell Forge'],[f.oni2,'Climb the north vent in Tensui Cave and strike the silent iron','Tensui Cave'],[f.oni1,'Find the bell mold in Tensui Cave','Tensui Cave'],[1,'Ask Tetsu in Aoba about the broken mold','Aoba Village']])
  if((f.cursed1||state.sins>6)&&!f.rift)out.push({id:'woods',text:'Go into the wild woods after dark',at:WOODS,color:'#bfe6f2',name:'The wild woods'})
  if(f.cursedAt&&f.rift&&!f.cursed2)out.push({id:'curse',text:'Go back to where he beat you',at:f.cursedAt,color:'#e4dfce',name:'Him'})
  out.push(...letterGoals(this))
  if(state.sins>6&&!f.shogun)out.unshift({id:'shogun',text:f.rift?'Climb the temple steps':'Climb the temple steps. Learn to cut the air first',at:S('Shogun’s Temple'),color:'#ffffff',name:'The Shogun'})
  return out
 }
 goalStep(){
  if(!state.flags.prologue)return ['',null]
  const all=this.goals(),g=all.find(g=>g.id===state.track)||all[0];return g?[g.text,g.at,g]:[state.flags.shogun?'Without him, the war comes back':'',null]
 }
 goalText(){return this.goalStep()[0]}
 goalPlace(){return this.goalStep()[1]}
 goalNow(){const t=this.goalText();if(!this.quiet&&t!==this.lastGoal){this.lastGoal=t;if(t)this.hud.task(t)}}
 // ---- items ----
 use(n){
  const p=this.player,f=this.fight,danger=f.near(p.pos,9),k=items[n]?.use;if(!k||!count(n)||p.dead)return false
  if(k==='heal'){if(p.hp>=p.maxHp||p.healing>0)return false;p.healing=2;p.onHealed=()=>this.hud.float('One health');if(!p.move&&!danger)p.play(moves.use)}
  else if(k==='rice'){if(danger||p.hp>=p.maxHp)return false;p.hp=Math.min(p.maxHp,p.hp+1)}
  else if(k==='root'){p.stamina=p.maxStamina;p.bitter=10}
  else if(k==='ash')f.ash()
  else if(k==='tag'){f.tags=3;this.hud.toast('Your next three cuts can hurt the dead.')}
  else if(k==='stone')f.edge=10
  else if(k==='hat'){if(p.disguise)return false;p.disguise=true;this.hud.toast('From a distance you could be anyone.')}
  else if(k==='token'){const v=this.map.where(p.pos.x,p.pos.z),ok=v&&(['village','port'].includes(v.icon)||v.name==='Hinata');if(!ok){this.hud.toast('Show it inside a village.');return false}if((state.trust[v.name]||0)>2){this.hud.toast('They trust you already.');return false}befriend(v.name);this.hud.toast(v.name+' · '+trust(v.name))}
  take(n);return true
 }
 async sail(name,x,z){await this.hud.fade(1);this.go(x,z);this.hud.place(name);await this.hud.fade(0)}
 // ---- every frame ----
 update(dt,time){
  const p=this.player;this.stream(p.pos)
  if(!this.frozenClock)state.clock+=dt/1500;if(state.clock>=1){state.clock-=1;state.days++}this.world.day=state.clock
  for(const q of this.people){const far=q.pos.distanceTo(p.pos),on=far<30;if(q.shown!==on){q.shown=on;for(const m of [q.root,...q.props,...q.cloths.map(c=>c.mesh)])m.visible=on;if(on)for(const c of q.cloths)c.first=true}if(on||q.follow_||q.always)q.update(dt,p,time,this.world.wind,this.fight)}
  for(const c of this.live.values()){for(const f of c.ticks)f(dt,time);for(const h of c.b.houses)if(h.mesh){const inside=h.has(p.pos);h.mesh.visible=!inside;if(inside)this.indoors=true}}
  // The two nearest lanterns light the ground.
  const lamps=[...this.live.values()].flatMap(c=>c.b.lamps).map(l=>[l,l.p.distanceTo(p.pos)]).filter(l=>l[1]<26).sort((a,b)=>a[1]-b[1])
  this.lights.forEach((l,i)=>{const s=lamps[i];if(s){l.position.copy(s[0].p);l.color.set(s[0].color)}l.intensity+=((s?9+14*(this.world.night||0):0)-l.intensity)*Math.min(1,dt*3)})
  const at=this.map.where(p.pos.x,p.pos.z),name=at?.name;this.border(dt);if(name&&name!==this.visited&&!this.quiet&&!(this.crossed>0)){this.visited=name;if(!state.found.includes(name)){state.found.push(name);changed()}this.hud.place(name,['village','port'].includes(at.icon)||name==='Hinata'?trust(name):'')}
  else if(!at)this.visited=null
  this.forage(dt);this.patrols(dt);for(const f of this.systems)f(dt,time)
  // Grass parts above men who have not seen you.
  if(has('Read the Wind')&&Math.random()<dt*5)for(const e of this.fight.alive)if(!e.aware&&e.pos.distanceTo(p.pos)<26)this.effects.burst(e.pos.clone().setY(e.pos.y+1.9),{count:4,color:'#c9c79a',speed:1.4,life:.7,size:.1,fall:-.4,spread:.6})
 }
 // Crossing from one land into another shows its name once.
 border(dt){
  this.crossed=(this.crossed||0)-dt;this.borderT=(this.borderT||0)-dt;if(this.quiet||this.borderT>0)return;this.borderT=.5
  const p=this.player.pos,l=landAt(p.x,p.z);if(l&&!state.flags['seen:'+l.id]&&!this.quiet){state.flags['seen:'+l.id]=true;changed()}if(l===this.in_){this.next_=null;return}if(this.in_&&this.next_!==l){this.next_=l;return}
  if(this.hud.foe||this.busy||this.fight.near(p,12))return;this.in_=l;this.next_=null;this.crossed=4.6;this.visited=null;this.hud.land(l.name,l.sin?(dead(l)?l.who+' is dead':l.who):'',l.color)
 }
 // Bitter root grows away from the roads. The same patch comes back two days after it is picked.
 forage(dt){
  this.herbT=(this.herbT||0)-dt;if(this.herbT>0)return;this.herbT=.8
  const p=this.player.pos,C=34,ci=Math.floor(p.x/C),cj=Math.floor(p.z/C);this.herbs||=new Map();this.picked||={}
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const a=ci+i,b=cj+j,k=a+','+b;if(this.herbs.has(k)||rand(a,b,21)>.5||this.picked[k]>now()-2)continue
   const x=(a+.1+.8*rand(a,b,22))*C,z=(b+.1+.8*rand(a,b,23))*C,h=this.map.height(x,z);if(h<.6||this.map.road(x,z)>.05||this.map.slope(x,z)>.5||this.map.where(x,z)){this.herbs.set(k,null);continue}
   const g=new THREE.Group(),leaf=glyphs(new THREE.MeshStandardMaterial({color:'#7f9a5a',side:THREE.DoubleSide}),{cell:[.04,.06],space:'rest'}),bud=glyphs(new THREE.MeshBasicMaterial({color:'#e9e2c0'}),{cell:[.04,.06],space:'rest'})
   for(let n=0;n<7;n++){const m=new THREE.Mesh(new THREE.ConeGeometry(.05,.5,3),leaf);m.position.set(Math.sin(n*.9)*.16,.22,Math.cos(n*.9)*.16);m.rotation.set(Math.cos(n*.9)*.5,0,-Math.sin(n*.9)*.5);g.add(m);if(n<4){const f=new THREE.Mesh(new THREE.OctahedronGeometry(.055),bud);f.position.set(Math.sin(n*1.6)*.2,.5+.07*n,Math.cos(n*1.6)*.2);g.add(f)}}
   g.position.set(x,h,z);this.scene.add(g)
   const u={x,z,r:1.8,label:()=>'Pick bitter root',act:async()=>{const n=has('Forager')?2:1;if(!give('Bitter Root',n))return this.hud.toast('Your satchel is full.');this.hud.float(n>1?'2 Bitter Root':'Bitter Root');this.picked[k]=now();this.weed(k)}};this.uses.push(u);this.herbs.set(k,{g,u})
  }
  for(const [k,h] of this.herbs){const [a,b]=k.split(',').map(Number);if(Math.abs(a-ci)>2||Math.abs(b-cj)>2)this.weed(k)}
 }
 weed(k){const h=this.herbs.get(k);this.herbs.delete(k);if(!h)return;this.scene.remove(h.g);for(const m of h.g.children)m.geometry.dispose();this.uses=this.uses.filter(u=>u!==h.u)}
 // Soldiers walk the roads between villages. They come toward you from out of sight.
 patrols(dt){
  if(this.quiet||this.busy||this.fight.alive.length)return
  const here=landAt(this.player.pos.x,this.player.pos.z),war=here.id==='war',high=here.id==='shogun'
  // Nobody walks the roads of the far west, and nobody is left to send once a commander is dead.
  this.since+=dt;if(this.since<(war?48:high?55:75)||here.id==='west'||dead(here)&&Math.random()<.995)return
  const p=this.player.pos;if(this.map.where(p.x,p.z)||this.live.size&&[...this.live.values()].some(c=>Math.hypot(c.X-p.x,c.Z-p.z)<c.def.r+18)){this.since=45;return}
  let best=null;for(const r of this.map.roads)r.points.forEach((q,i)=>{const d=Math.hypot(q[0]-p.x,q[1]-p.z);if(d<9&&(!best||d<best.d))best={r,i,d}})
  if(!best||best.r.climb){this.since=60;return}
  const dir=Math.random()<.5?1:-1,i=best.i+dir*4,q=best.r.points[i];this.since=0;if(!q)return
  const route=[0,4,8,12].map(k=>best.r.points[i-dir*k]).filter(Boolean),hard=danger(p.x,p.z),n=war?5+Math.floor(Math.random()*3):high?3+Math.floor(Math.random()*2):2+Math.round(hard*2)+Math.floor(Math.random()*2),pool={plains:['Recruit','Recruit','Spearman'],war:['Recruit','Recruit','Spearman','Duelist'],cedar:['Duelist','Duelist','Knife Thrower'],blossom:['Recruit','Heavy','Spearman'],shore:['Spearman','Duelist','Recruit'],snow:['Knife Thrower','Spearman','Duelist'],shogun:['Hatamoto','Hatamoto Spear','Duelist']}[here.id],id='patrol'+Math.floor(now()*1e5)
  for(let k=0;k<n;k++){const x=q[0]+(k%2?1.1:-1.1),z=q[1]+dir*Math.floor(k/2)*1.8;if(!this.world.open(x,z))continue;const e=this.fight.spawn(war&&!k?'Captain':high&&!k?'Hatamoto':pool[Math.floor(Math.random()*pool.length)],x,z,{aware:false,group:id});e.posts=route.map(r=>new V(r[0]+(k%2?1:-1),0,r[1]+Math.floor(k/2)*1.4))}
  // Sometimes the man who killed you walks with them.
  const r=this.rival?.strong();if(r&&!(r.rests>now())&&Math.random()<.35){const e=this.rival.spawn(r,q[0],q[1]+2,{group:id});e.posts=route.map(r=>new V(r[0],0,r[1]+2))}
 }
}
export {dress}
