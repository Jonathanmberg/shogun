// Builds places as the player comes near, keeps their people alive and offers things to do with E.
import * as THREE from 'three'
import {glyphs} from './ascii.js'
import {Builder} from './structures.js'
import {Person,dress} from './people.js'
import {state,save,note,give,take,count,befriend,has,changed,price,trust,now,onChange,grantPoint} from './state.js'
import {village as plan,houseAt,KEYS,inPoly} from './villages.js'
import {items} from './data.js'
import {Fighter} from './fighter.js'
import {moves} from './player.js'
import {rand} from './world.js'
import {lands,landAt,danger,dead} from './territories.js'
import {sins} from './sins.js'
// voice.js imports the fight and the hud, which lead back here: loaded once the modules are in place.
let talkable=()=>true;import('./voice.js').then(m=>{talkable=m.talkable}).catch(()=>{})
import {RIFT} from './arts.js'
import {took,held,price as price_} from './heads.js'
import {WOODS} from './rift.js'
import {ROCK} from './rock.js'
import {explain,sideGoals,placeLine,begin,tell,via,unlocked,gateGoals} from './missions.js'
const V=THREE.Vector3,LEAVE=4.2
export class Land{
 constructor(ctx){
  Object.assign(this,ctx);this.defs=[];this.live=new Map();this.uses=[];this.people=[];this.visited=null;this.since=20;this.timers=[];this.systems=[]
  this.lights=[0,1].map(()=>{const l=new THREE.PointLight('#ffcf8a',0,11,1.6);this.scene.add(l);return l})
  this.fight.onKill=e=>this.killed(e);this.fight.onRout=e=>this.beaten(e);this.fight.say=t=>this.hud.toast(t)
  onChange(()=>this.unstick());this.unstick()
 }
 // Old saves: houses are closed now (plan/villages.md). A saved position inside a planned house goes to its door; inside a
 // retaining wall, a lean-to, a pond or a paddy, to the nearest point on a street. Runs on every state change (a load too), before go().
 unstick(){
  const s=state.pos;if(!this.map||!Array.isArray(s)||s===this.stuck_)return;this.stuck_=s;const [x,z]=s
  for(const k of KEYS){const R=plan(k,this.map);if(!R||Math.hypot(R.X-x,R.Z-z)>(R.V.extent||46)+12)continue
   const H=houseAt(R,x,z);if(H){state.pos=this.stuck_=[...H.door];return}
   const box=R.colliders.some(b=>{const c=Math.cos(b.a||0),n=Math.sin(b.a||0),dx=x-b.x,dz=z-b.z;return Math.abs(dx*c-dz*n)<b.hx+.3&&Math.abs(dx*n+dz*c)<b.hz+.3})
   if(!box&&!R.solids.some(q=>inPoly(x,z,q.poly))&&!this.map.stop(x,z))continue
   let best=null,d0=1e9;for(const st of R.streets)for(let i=1;i<st.pts.length;i++){const a=st.pts[i-1],b=st.pts[i],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1))),q=[a[0]+dx*t,a[1]+dz*t],d=Math.hypot(q[0]-x,q[1]-z);if(d<d0){d0=d;best=q}}
   if(best){state.pos=this.stuck_=best;return}
  }
 }
 // Sleeping at a door: houses are closed, so the rest is taken on the step (a laid-out house H from villages.js or houses.js).
 restAt(c,H,label='Sleep here',when){return c.use({x:H.door[0],z:H.door[1],r:1.8,label:()=>label,when,act:()=>this.rest()})}
 add(id,x,z,r,build){this.defs.push({id,x,z,r,build})}
 ctx(def){
  const land=this,b=new Builder(this.world,'place:'+def.id),used=[],X=def.x,Z=def.z
  const c={b,X,Z,land,def,state,people:[],uses:[],foes:[],ticks:[],groups:[],
   at:(dx,dz,a=0,y)=>b.frame(X+dx,Z+dz,a,y),
   // Find clear ground near a wish, away from roads, water and other buildings.
   // roof: half the diagonal of a house's eaves; two houses keep their eaves at least .6 m apart.
   spot(w,d,angle,dist,face,roof=0){
    const R=Math.max(w,d)*.62+.4
    for(let e=0;e<40;e++)for(const s of e?[1,-1]:[1]){
     const a=angle+s*(e%7)*.13,r=dist+Math.floor(e/7)*2,x=X+Math.cos(a)*r,z=Z+Math.sin(a)*r,h=land.map.height(x,z)
     if(h<.6||used.some(u=>{const g=Math.hypot(u.x-x,u.z-z);return g<u.R+R||roof&&u.roof&&g<u.roof+roof+.6}))continue
     let ok=true;for(let k=0;k<8&&ok;k++){const q=k/8*6.283,px=x+Math.cos(q)*R,pz=z+Math.sin(q)*R;if((land.map.road(px,pz)>.3&&land.map.kind(px,pz)!==1)||Math.abs(land.map.height(px,pz)-h)>1.3||land.map.height(px,pz)<.45)ok=false}
     if(!ok)continue
     used.push({x,z,R,roof});const f=face??Math.atan2(X-x,Z-z);b.frame(x,z,f);return {x,z,a:f,door:[x+Math.sin(f)*(d/2+1.3),z+Math.cos(f)*(d/2+1.3)]}
    }
    return null
   },
   house(angle,dist,w,d,o){const s=c.spot(w+.9,d+.9,angle,dist,undefined,Math.hypot(w+1.7,d+1.8)/2);if(s)s.door=[s.door[0]-Math.sin(s.a)*.45,s.door[1]-Math.cos(s.a)*.45];if(s)b.house({w,d,...o});return s},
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
  let coins=e.rank.ghost||e.rank.wet||e.rank.jerks||e.rank.shade?0:1+Math.floor(Math.random()*4)+(e.rank.captain?14:0)+(e.level===2?3:0)
  if(coins){coins=Math.round(coins*(1+.05*(state.mastery?.Purse||0)));state.coins+=coins;this.hud.float('+'+coins+' coins')}
  if((e.rank.name==='Hollow Guard'||e.rank.field)&&Math.random()<.5&&give('Old Name Tag'))this.hud.float('Old Name Tag')
  else if(e.rank.captain&&Math.random()<(has('Trophy Hand')?.8:.4)){const i=Math.random()<.5?'Lacquer Plate':'Star Iron';if(give(i))this.hud.float(i)}
  else if(Math.random()<.14&&!e.rank.ghost){const i=['Linen Bandage','Ash Powder','Rice Ball','Whetstone'][Math.floor(Math.random()*4)];if(give(i))this.hud.float(i)}
  // Skill points come only from people and things worth fearing (Jonathan, 2026-12-22): captains, bounty hunters, men who
  // killed you before, a ghost captain, the seven (stories.js), and every fifth ghost.
  if(!e.fake){const r=e.rank,ghost=r.ghost||r.spirit
   if(e.rival||e.bounty||r.captain&&(!ghost||r.name==='Hollow Captain'||r.shade))grantPoint(1,e.waits_?'He is dead.':e.bounty?'The samurai is dead.':ghost?'It is quiet now.':r.captain?'The captain is dead.':'He is dead.')
   else if(ghost&&!r.boss){state.flags.ghosts=(state.flags.ghosts||0)+1;if(state.flags.ghosts%5===0)grantPoint(1,'Five of the dead lie down again.')}}
  // What the black rock takes for an art (heads.js).
  if(!e.fake&&!e.rank.ghost&&!e.rank.spirit&&!e.rank.jerks&&!e.rank.wet&&!e.rank.shade&&!e.rank.boss){if(e.rank.captain||e.rival)took('captain',this.hud);else if(e.axed_)took('man',this.hud);else if(e.asleep_)took('knot',this.hud);else if(e.turned_)took('sword',this.hud)}
  this.beaten(e);e.onFall?.();changed()
 }
 // Dead, or run off for good: once nobody of a group is left, its place is free.
 beaten(e){const g=e.owner_;if(g&&!g.done&&g.members.every(m=>m.dead!==undefined||m.ally)){state.flags[g.key]=now();g.done=true;g.reward?.();save()}}
 // A deed earns its line, never a skill point (see killed).
 point(why){if(why)this.hud.toast(why);changed()}
 // One place that fails to build is logged and skipped; it must never stop the land from updating.
 // The programs that draw a new place are made beside the game, not in the frame that shows it first.
 warm(def,c){const L=this.lens,g=c.b.group,P=this.player.pos;if(!L||!g||Math.hypot(def.x-P.x,def.z-P.z)<def.r+16)return
  const r=L.renderer,was=r.getRenderTarget();g.visible=false;const show=()=>{g.visible=true};try{r.setRenderTarget(L.full);r.compileAsync(g,this.camera,this.scene).then(show,show)}catch(e){show()}finally{r.setRenderTarget(was)}}
 enter(def,c0){const c=c0||this.ctx(def);this.live.set(def.id,c);try{def.build(c);this.onEnter?.(c,def);c.b.finish()}catch(e){console.error('Place '+def.id+' failed to build:',e);(this.broken||=new Set()).add(def.id);try{this.leave(def.id)}catch(e2){this.live.delete(def.id)}return}for(const l of c.b.lamps)l.place=def.id;for(const p of c.people){const q={x:p.pos.x,z:p.pos.z};this.world.push(q,.4);p.pos.x=q.x;p.pos.z=q.z;p.home.copy(p.pos);p.sure=null}this.warm(def,c)}
 leave(id){
  const c=this.live.get(id);if(!c)return;this.live.delete(id);c.b.remove();c.onLeave?.()
  for(const p of c.people)p.remove();this.people=this.people.filter(p=>!c.people.includes(p));this.uses=this.uses.filter(u=>!c.uses.includes(u))
  for(const g of c.groups)for(const e of g.members)if(this.fight.enemies.includes(e)){e.remove();this.fight.enemies.splice(this.fight.enemies.indexOf(e),1)}
 }
 clear(){this.unstage();for(const id of [...this.live.keys()])this.leave(id);this.fight.reset();this.visited=null}
 refresh(id){const d=this.defs.find(d=>d.id===id);if(this.live.has(id)){this.leave(id);this.enter(d)}}
 stream(p,force){
  // A planned village (def.stage, places.js) is built a step a frame while you walk up to it: terrain, houses in rows of five, props.
  const s=this.staging;if(s){const d=s.def;if(Math.hypot(d.x-p.x,d.z-p.z)-d.r>78&&d.id!==this.pin)this.unstage();else{this.stageIn(d,force);if(!force)return}}
  for(const d of this.defs){if(this.broken?.has(d.id))continue;const far=Math.hypot(d.x-p.x,d.z-p.z)-d.r,on=this.live.has(d.id);if(!on&&(far<46||d.id===this.pin)&&(!d.when||d.when())){if(d.stage&&!force)this.stageIn(d);else this.enter(d);if(!force)return}else if(on&&far>78&&d.id!==this.pin)this.leave(d.id)}
 }
 // all: finish every step now (a teleport, or the player is already there). Then the place is entered as usual (c.staged_ tells build).
 stageIn(d,all){
  let s=this.staging
  if(!s){const c=this.ctx(d);let steps;try{steps=d.stage(c)}catch(e){console.error('Place '+d.id+' failed to stage:',e);c.b.remove();this.enter(d);return}s=this.staging={def:d,c,steps,i:0}}
  do{if(s.i<s.steps.length)try{s.steps[s.i++]()}catch(e){console.error('Place '+d.id+' stage failed:',e)}}while(all&&s.i<s.steps.length)
  if(s.i>=s.steps.length){this.staging=null;s.c.staged_=true;this.enter(d,s.c)}
 }
 unstage(){const s=this.staging;if(!s)return;this.staging=null;try{s.c.b.remove()}catch(e){}}
 near(){
  const p=this.player.pos;let best=null,score=1e9
  if(this.busy||this.chat||this.player.dead)return null
  if(this.player.boat)return this.canoe.ashore()
  const tense=this.fight.near(p,10)
  for(const u of this.uses){if((tense&&!u.urgent)||(u.when&&!u.when()))continue;const d=Math.hypot(u.x-p.x,u.z-p.z);if(d<u.r&&d-(u.urgent?9:0)<score){best=u;score=d-(u.urgent?9:0)}}
  if(!tense)for(const q of this.people){if(!q.talk||!talkable(q)||q.dead!==undefined||(q.when&&!q.when()))continue;const d=q.pos.distanceTo(p);if(d<2.7&&d-.3<score){score=d-.3;best={x:q.pos.x,z:q.pos.z,person:q,label:()=>(q.verb||'Talk to')+' '+q.name,act:()=>this.converse(q)}}}
  return best
 }
 async run(f){if(this.busy)return;if(this.chat){this.hud.leave();this.endChat(this.chat)}this.busy=true;this.player.locked=true;try{await f(this.hud)}catch(e){console.error(e)}finally{this.busy=false;this.player.locked=false;this.hud.close();changed();save()}}
 // Run a scene a little later, once nobody is talking.
 async after(t,f){await new Promise(r=>this.timers.push({t,r}));await new Promise(r=>this.timers.push({f:()=>!this.busy&&!this.chat&&!this.player.dead,r}));return this.run(f)}
 interact(){const u=this.near();if(!u)return false;if(u.person){this.converse(u.person);return true}this.player.reachOut();this.run(()=>u.act(this.hud));return true}
 // Talking: E, and he talks. You are not held: walk about, look round, or just leave (LEAVE m) and he stops. Only when the
 // talk turns into something more (a letter in your hands, a fade, a crossing) are you held until it is done (hud.scene).
 async converse(q,talk){
  const p=this.player,c=this.chat={q,hold:()=>{p.locked=true},over:()=>this.endChat(c)};this.hud.chat=c;q.talking=true
  p.goal=Math.atan2(q.pos.x-p.pos.x,q.pos.z-p.pos.z);if(p.drawn){p.draw(false);p.calmFor=9}
  try{await (talk||q.talk).call(q,this.hud,q)}catch(e){console.error(e)}finally{this.endChat(c)}
 }
 endChat(c){if(this.chat!==c)return;this.chat=null;this.hud.chat=null;c.q.talking=false;if(c.scene)this.player.locked=false;this.hud.close();changed();save()}
 // Every frame: too far, a fight, or death ends it.
 chatting(){const c=this.chat,p=this.player;if(!c||c.scene||c.left)return;if(c.q.pos.distanceTo(p.pos)>LEAVE||p.dead||p.boat||c.q.dead!==undefined||this.fight.near(p.pos,12)){c.q.talking=false;this.hud.leave()}}
 async shop(v,stock,who){
  for(;;){
   const list=stock.filter(i=>items[i]),i=await this.hud.ask(who,'You have '+state.coins+' coins.'+((state.cheap[v]||0)>now()?' Prices are lower for you this week.':''),[...list.map(i=>i+' · '+price(i,v)),'Nothing'])
   if(i>=list.length)return;const p=price(list[i],v)
   if(state.coins<p)await this.hud.say(who,'That is not enough.');else if(!give(list[i]))await this.hud.say(who,'Your satchel is full.');else{state.coins-=p;this.hud.float(list[i])}
  }
 }
 async rest(text='You sleep badly, but you sleep.'){
  await this.hud.fade(1);const p=this.player;state.clock=(state.clock+.33);if(state.clock>=1){state.clock-=1;state.days++}
  for(const k of ['debtSpent','bloodSpent'])delete state.flags[k];p.hp=p.maxHp;p.stamina=p.maxStamina
  state.pos=[p.pos.x,p.pos.z];save();this.hud.toast(text+' Progress saved.');await new Promise(r=>setTimeout(r,this.hud.fast?1:1600));await this.hud.fade(0)
 }
 // A dry, open place near a landmark.
 // land.landAt[name] = [x,z]: a fixed landing for a place whose middle must stay clear (arenas/index.js).
 landing(s){const o=this.landAt?.[s.name];if(o)return [...o]
  // A port with a planned pier lands the ferry on its deck (villages.js anchors.arrive).
  {const R=s?.name&&plan(s.name,this.map);if(R?.anchors.arrive)return [...R.anchors.arrive]}
  for(let r=5;r<60;r+=1.5)for(let k=0;k<14;k++){const x=s.x+Math.cos(k*.449+1.9)*r,z=s.y+Math.sin(k*.449+1.9)*r;if(this.map.height(x,z)>.5&&this.map.slope(x,z)<.4&&this.map.open(x,z))return [x,z]}return [s.x,s.y]}
 // Just outside a duel, so the next try is a short walk away.
 beside(p){for(let r=24;r<40;r+=3)for(let k=0;k<16;k++){const x=p.x+Math.cos(k*.393+1.57)*r,z=p.z+Math.sin(k*.393+1.57)*r;if(this.map.height(x,z)>.5&&this.map.slope(x,z)<.4&&this.map.open(x,z)&&!this.map.where(x,z)?.hold)return [x,z]}return null}
 // ---- where the story goes next ----
 // Everything worth walking toward. The map lets the player pick one.
 goals(){
  const f=state.flags,S=n=>{const s=this.map.site(n);return [s.x,s.y]},out=[]
  for(const l of lands)if(l.sin&&!dead(l)){if(!unlocked(l.sin)){const g=gateGoals(this,l);if(g)out.push(g);continue}const s=sins.find(s=>s.sin===l.sin);out.push({id:l.sin,text:'Kill '+l.who+' · '+l.name,at:s.at,color:'#ff5f4d',name:l.who})}
  if(f.rift&&!f.cursed2)out.push({id:'curse',text:'Find the Cursed Samurai in the wild woods',at:WOODS,color:'#e4dfce',name:'The Cursed Samurai'})
  out.push(...sideGoals(this))
  // The Shogun's letter (herald.js) opens the last road. The Rift stays there to be learned, but nobody has to have it.
  if(state.sins>6&&!f.shogun){if(!f.rift)out.unshift({id:'rift_',text:'Rift in the Void',why:'Lay '+price_(RIFT)+' on the black rock. You have '+held(RIFT)+'.',at:ROCK,color:'#a89fb5',name:'The Rift'})
   if(f.duel||f.templeOpen)out.unshift({id:'shogun',text:'Climb the temple steps',why:'He wants to fight you himself. He will wait.',at:S('Shogun’s Temple'),color:'#ffffff',name:'The Shogun'})}
  return explain(out,this)
 }
 goalStep(){
  if(!state.flags.prologue)return ['',null]
  // Round 3: the goal at the top left is the one for the land you stand in. A Sin's goal shows once you are inside his
  // land; another land's goal only when you picked it on the map (state.picked) or follow a letter's lead. The map lists everything.
  const all=this.goals(),P=this.player.pos,here=landAt(P.x,P.z)?.id||this.in_?.id,local=g=>!g.at||!here||landAt(g.at[0],g.at[1])?.id===here
  const ok=g=>local(g)||g.id===state.picked&&!g.sin||g.id===state.picked&&g.sin&&state.pickedSin
  const g=all.find(g=>g.id===state.track&&ok(g))||all.find(local)
  // Inside a trial: what to do there. Then the magic you chose. Only pressing a letter or a spot on the map changes the mission (Jonathan, 2026-12-22).
  if(this.trial_)return [this.trial_.text,null,{id:'trial',color:'#fff4d8',...this.trial_}]
  const m=this.mission?.(),look=()=>['Check your map',null,{id:'map',text:'Check your map',why:'There is a new place on it.',color:'#fff4d8'}];if(m)return state.flags.checkMap?look():[m.text,m.at,m]
  // Something new was put on the map and you have not looked yet (points.js news). A village under attack, an order to pick up and the Sin you hunt keep their line; the note goes under it (goalNow).
  if(state.flags.checkMap&&!g?.sin&&!/^(free:|order:|siege)/.test(g?.id||''))return look()
  return g?[g.text,g.at,g]:[state.flags.shogun?'Without him, the war comes back':'',null]
 }
 // The one line that says what a trial wants. No text: the trial is over.
 trial(text,why=''){this.trial_=text?{text,why}:null;this.lastGoal=null;this.goalNow()}
 goalText(){return this.goalStep()[0]}
 goalPlace(){return this.goalStep()[1]}
 goalNow(){if(this.way&&!this.way.want)this.way.want=()=>{const [t,at,g]=this.goalStep();return t&&at?(via(this,g)?.at||at):null};const [t,,g]=this.goalStep();if(!this.quiet&&t!==this.lastGoal){this.lastGoal=t;if(t)this.hud.task(t,state.flags.checkMap&&(g?.sin||/^order:/.test(g?.id||''))?'There is a new place on your map.':g?.where&&g.sin?g.where:g?.why,g?.color);else this.hud.task('');tell(this,g)}}
 // The one call that starts the story once the opening hands over (missions.js).
 beginStory(){return begin(this)}
 // ---- items ----
 use(n){
  const p=this.player,f=this.fight,danger=f.near(p.pos,9),k=items[n]?.use,no=t=>{this.hud.toast(t);return false};if(!k||p.dead)return false;if(!count(n))return no('No '+n+' left.')
  if(k==='heal'){if(p.hp>=p.maxHp)return no('You are not hurt.');if(p.healing>0)return false;p.healing=2;let healed=false;p.onHealed=()=>{healed=true;this.hud.float('One health')};const watch=setInterval(()=>{if(p.healing>0)return;clearInterval(watch);if(!healed&&!p.dead)this.hud.toast(has('Field Dressing')?'The bandage tore. A hit stops it.':'The bandage came loose. Stand still while it binds.')},100);if(!p.move&&!danger)p.play(moves.use)}
  else if(k==='rice'){if(p.hp>=p.maxHp)return no('You are not hurt.');if(danger)return no('Not with them this close.');p.hp=Math.min(p.maxHp,p.hp+1)}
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
  const p=this.player;this.stream(p.pos);this.chatting()
  if(!this.frozenClock)state.clock+=dt/1500;if(state.clock>=1){state.clock-=1;state.days++}this.world.day=state.clock
  for(const q of this.people){const far=q.pos.distanceTo(p.pos),on=far<(this.peopleFar||30)&&!q.inside&&!(this.alone&&!q.always);if(q.shown!==on){q.shown=on;for(const m of [q.root,...q.props,...q.cloths.map(c=>c.mesh)])m.visible=on;if(on)for(const c of q.cloths)c.first=true}if(on||q.follow_||q.always)q.update(dt,p,time,this.world.wind,this.fight)}
  // Water: splashes at your feet while you wade (you are slower there, player.js), and a word when it gets too deep to cross.
  if(!p.boat&&!p.dead&&!this.staged){const was=this.wasAt_||p.pos.clone(),moved=Math.hypot(p.pos.x-was.x,p.pos.z-was.z)/Math.max(dt,1e-3);this.wasAt_=p.pos.clone();this.wadeT=(this.wadeT||0)-dt;this.deepT=(this.deepT||0)-dt
   const ford=this.map.ford?.(p.pos.x,p.pos.z)||0
   if(p.intent>0&&(p.pos.y<0||ford)&&this.wadeT<=0&&moved>.4){this.wadeT=.14;this.effects.burst(new THREE.Vector3(p.pos.x-(ford&&p.dir?p.dir.x*.3:0),ford||.05,p.pos.z-(ford&&p.dir?p.dir.z*.3:0)),ford?{count:10,color:'#f4fbff',speed:2,up:3.4,life:.55,size:.14,spread:.45}:{count:5,color:'#cfe0e6',speed:1.6,up:2.2,life:.45,size:.07})}
   // Stuck = pushing but staying within 0.25 m for 0.4 s (frame speed alone misreads at uneven frame rates).
   if(!this.anchor_||Math.hypot(p.pos.x-this.anchor_.x,p.pos.z-this.anchor_.z)>.25){this.anchor_=p.pos.clone();this.anchorT_=0}else if(p.intent>0)this.anchorT_+=dt
   if(p.intent>0&&this.anchorT_>.4&&this.deepT<=0&&p.dir){const M=this.map,ax=p.pos.x+p.dir.x*.9,az=p.pos.z+p.dir.z*.9,here=M.creekAt?.(p.pos.x,p.pos.z),there=M.creekAt?.(p.pos.x+p.dir.x*2.5,p.pos.z+p.dir.z*2.5)
    // Stopped on a creek bank facing the water (the bank slope can hold you a metre or two short of the no-entry band) counts too.
    const bank=!ford&&here&&there&&here[0]<5&&there[0]<here[0]-.5&&!M.stop(p.pos.x,p.pos.z)
    if((M.height(ax,az)<=-.45||bank||[.9,1.6,2.5].some(d=>M.stop(p.pos.x+p.dir.x*d,p.pos.z+p.dir.z*d))&&!M.stop(p.pos.x,p.pos.z))&&!this.world.deckAt?.(ax,az)){this.deepT=9;this.hud.toast('Too deep to wade. Find a ford or a bridge.')}}}
  // Nobody walks through the villagers: fighters are eased out of them (not during scenes, which place people by hand).
  if(!this.busy&&!this.staged){const bodies=[...(p.boat?[]:[p]),...this.fight.alive.filter(e=>!(e.lift>.8)&&!e.unseen_)];for(const q of this.people){if(!q.shown||q.dead!==undefined||q.inside)continue;for(const b of bodies){const dx=b.pos.x-q.pos.x,dz=b.pos.z-q.pos.z,d=Math.hypot(dx,dz)||.01,min=.5*(b.size||1)+.55;if(d<min){const k=(min-d)/d*.5;b.pos.x+=dx*k;b.pos.z+=dz*k}}}}
  for(const [id,c] of this.live){try{for(const f of c.ticks)f(dt,time)}catch(e){if(!c.failed_){c.failed_=true;console.error('Place '+id+' tick failed:',e)}}for(const h of c.b.houses)if(h.mesh){const inside=h.has(p.pos);if(inside!==!!h.in_){h.in_=inside;h.mesh.visible=!inside}if(inside)this.indoors=true}}
  // The two nearest lanterns light the ground.
  const lamps=[...this.live.values()].flatMap(c=>c.b.lamps).map(l=>[l,l.p.distanceTo(p.pos)]).filter(l=>l[1]<26).sort((a,b)=>a[1]-b[1])
  this.lights.forEach((l,i)=>{const s=lamps[i];if(s){l.position.copy(s[0].p);l.color.set(s[0].color)}l.intensity+=((s?9+14*(this.world.night||0):0)-l.intensity)*Math.min(1,dt*3)})
  const at=this.map.where(p.pos.x,p.pos.z),name=at?.name;this.border(dt);if(name&&name!==this.visited&&!this.quiet&&!(this.crossed>0)&&!this.hud.titleBusy?.()){this.visited=name;if(!state.found.includes(name)){state.found.push(name);changed()}this.hud.place(name,placeLine(at,name)||(['village','port'].includes(at.icon)||name==='Hinata'?trust(name):''))}
  else if(!at)this.visited=null
  this.forage(dt);this.patrols(dt);for(const f of this.systems)try{f(dt,time)}catch(e){if(!f.failed_){f.failed_=true;console.error('A land system failed (the others go on):',e?.stack||e)}}
  // Grass parts above men who have not seen you.
  if(has('Read the Wind')&&Math.random()<dt*5)for(const e of this.fight.alive)if(!e.aware&&e.pos.distanceTo(p.pos)<26)this.effects.burst(e.pos.clone().setY(e.pos.y+1.9),{count:4,color:'#c9c79a',speed:1.4,life:.7,size:.1,fall:-.4,spread:.6})
 }
 // Crossing from one land into another shows its name once.
 border(dt){
  this.crossed=(this.crossed||0)-dt;this.borderT=(this.borderT||0)-dt;if(this.quiet||this.borderT>0)return;this.borderT=.5
  const p=this.player.pos,l=landAt(p.x,p.z);if(l&&!state.flags['seen:'+l.id]&&!this.quiet){state.flags['seen:'+l.id]=true;changed()}// Where you wake (a new game or Continue) needs no banner: the first land is taken silently, and so is the place you stand in.
  if(!this.in_&&l){this.in_=l;this.next_=null;this.visited=this.map.where(p.x,p.z)?.name||null;this.lastGoal=null;this.goalNow();return}
  if(l===this.in_){this.next_=null;return}if(this.in_&&this.next_!==l){this.next_=l;return}
  if(this.hud.foe||this.busy||this.fight.near(p,12))return;this.in_=l;this.next_=null;this.crossed=4.6;this.visited=null;this.lastGoal=null;this.goalNow();this.hud.land(l.name,l.sin?(dead(l)?'<s>'+l.who+'</s>':state.track===l.sin?l.who:''):'',l.color,Math.max(0,Math.min(100,state.dread?.[l.id]||0)))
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
  const r=this.rival?.strong();if(r&&!r.back&&!(r.rests>now())&&Math.random()<.35){const e=this.rival.spawn(r,q[0],q[1]+2,{group:id});e.posts=route.map(r=>new V(r[0],0,r[1]+2))}
 }
}
export {dress}
