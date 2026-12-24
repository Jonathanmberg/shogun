// The eight missions of the story: one before every Sin and one before the Shogun (plan/story-2.md, approved by Jonathan 2026-12-24:
// "all things you do, not things you read"). This file is what they share: when one begins, where you get up when you fall, what the top left says,
// and who keeps away meanwhile. Each mission is a file of its own with a list of parts. A part is a script, and everything it waits for goes through
// its session (s): the moment you fall or walk away the script simply ends, and whatever it put into the world is taken out again.
import * as THREE from 'three'
import {state,changed,save,note,grantPoint,has} from './state.js'
import {Fighter} from './fighter.js'
import {perceive,spot} from './awareness.js'
import {sense} from './stealth.js'
import {TALES,quarry,town} from './missions.js'
import {STAGES} from './stages.js'
import {Person} from './people.js'
import {Builder} from './structures.js'
import {mark} from './prompt.js'
import {is,held as down} from './keys.js'
import {pad} from './pad.js'
import {say} from './voice.js'
import * as sfx from './sfx.js'
import * as music from './music.js'
import {salt} from './salt.js'
import {flags} from './flags.js'
import {buried} from './buried.js'
import {table} from './table.js'
import {ship} from './ship.js'
import {storm} from './storm.js'
import {lastnight} from './lastnight.js'
import {river} from './river.js'
const V=THREE.Vector3
export const TALE={points:1,coins:60,leash:42,breath:2.5,
 heal:1.5}  // health you get back between two parts of a mission
const OVER={over:true}
const KEYS={attack:'Click',finish:'Q',block:'F',dash:'Space',interact:'E'}

class Session{
 // memo: what stays true when you fall and stand up again in the same part (who is dead already, who has said his line).
 constructor(land,def,part,again,memo={}){
  Object.assign(this,{land,def,part,again,memo,P:land.player,fight:land.fight,fx:land.effects,hud:land.hud,world:land.world,map:land.map,scene:land.scene})
  this.open=true;this.fresh=true;this.t=0;this.jobs=[];this.ends=[];this.men=[];this.folk=[];this.ticks=[];this.rings=[];this.locked=false
  this.cut=new Promise((_,x)=>this.break_=x);this.cut.catch(()=>{});this.ready=new Promise(r=>this.lit=r)}
 get c(){return this.land.live.get(this.def.name)}
 // ---- waiting ----
 until(f){return new Promise((r,x)=>{if(!this.open)return x(OVER);this.jobs.push({f,r,x})})}
 wait(t){return this.until(dt=>(t-=dt)<=0)}
 race(p){return this.open?Promise.race([p,this.cut]):Promise.reject(OVER)}
 // Spoken, with its subtitle, and waited for. Nobody else talks meanwhile.
 say(id,o){return this.race(say(id,o))}
 fade(k){return this.race(this.hud.fade(k))}
 near(x,z,r){const p=this.P.pos;return Math.hypot(p.x-x,p.z-z)<r}
 // ---- the world ----
 off(f){this.ends.push(f);return f}
 tick(f){this.ticks.push(f);return ()=>{const i=this.ticks.indexOf(f);if(i>=0)this.ticks.splice(i,1)}}
 height(x,z){return this.world.height(x,z)}
 at(x,z,y=0){return new V(x,this.height(x,z)+y,z)}
 // A mission begins here when you did not walk into it: after a death, or when you come back to one you left half done.
 // on: a stage out at sea (stages.js); x and z are then counted from its middle.
 async enter(x,z,yaw=Math.PI,on=null){
  if(!this.fresh)return;this.fresh=false;if(!this.again&&this.part===1&&!on){this.lit();return}
  if(!this.again)await this.fade(1);if(on)await this.stage(on,x,z,yaw);else{if(this.map.stage)this.ashore(x,z,yaw);else this.place(x,z,yaw)}this.lit();if(!this.again){await this.wait(.2);this.hud.fade(0)}}
 place(x,z,yaw=Math.PI){const {land,P}=this;land.go(x,z,yaw);P.sure=null;P.stop?.(.05);land.way?.clear?.()}
 // Clear air over open water: you see far, and what is flat stays flat (lens.js, level).
 clear(k){this.land.lens.last.uniforms.level.value=1;return this.tick(()=>{this.land.clearAir=k})}
 // The place as it will be from now on, while the screen is black.
 after(){this.over=true;this.land.refresh(this.def.name)}
 // Out on ground that is on no map, and back.
 async stage(id,u,v,yaw){const {map,land}=this;map.stage=STAGES[id];land.offmap=[...(this.def.back||this.def.at)];document.body.classList.add('afar');this.place(map.stage.x+u,map.stage.z+v,yaw)}
 ashore(x,z,yaw){this.map.stage=null;this.land.offmap=null;document.body.classList.remove('afar');this.place(x,z,yaw)}
 foe(kind,x,z,{look,hp,still,...o}={}){
  const e=this.fight.spawn(kind,x,z,{aware:false,group:'tale:'+this.def.id,...o});if(look){e.rank={...e.rank,look:{...e.rank.look,...look}};e.redress({...e.rank.look})}
  if(hp){e.hp=e.max=hp}if(still)this.still(e);this.men.push(e);return e}
 // What he does until he has seen you: he looks for you the way every man does (awareness.js). blind: only the story wakes him.
 eyes(e,f){e.patrol=function(dt,player,far,fight){if(this.move)return this.tick(dt)
   if(!this.blind_&&player){this.alarm=perceive(this,dt,player,far,fight,this.time_,Fighter.world,sense,has);if(this.alarm>=1)return spot(this,fight,player)
    if(this.alarm>.25)return this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},Math.atan2(player.pos.x-this.pos.x,player.pos.z-this.pos.z),.25)}
   f.call(this,dt)};return e}
 // He stands where he was put and looks where he was told to.
 still(e,yaw=e.yaw,blind=false){e.facing=yaw;e.blind_=blind;return this.eyes(e,function(dt){this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},this.facing,.2)})}
 // He walks from post to post and looks about at each.
 walks(e,list,speed=1.15){let i=0,rest=1+2*Math.random();return this.eyes(e,function(dt){const g=list[i],x=g[0]-this.pos.x,z=g[1]-this.pos.z,d=Math.hypot(x,z)
   if(rest>0){rest-=dt;this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},(g[2]??this.yaw)+.5*Math.sin(rest*1.3),.3);return}
   if(d<.5||this.blockedFor>1.2){i=(i+1)%list.length;rest=2+2.5*Math.random();this.blockedFor=0;return}
   this.locomote(dt,{dir:new V(x/d,0,z/d),speed,run:0,sneak:0},undefined,.2)})}
 // He goes there and does nothing else. e.there: he has arrived.
 sends(e,x,z,{speed=1.3,yaw,run=0,near=.35}={}){e.there=false;e.patrol=function(dt){if(this.move)return this.tick(dt);const a=x-this.pos.x,b=z-this.pos.z,d=Math.hypot(a,b);if(d>near&&!(this.blockedFor>2))this.locomote(dt,{dir:new V(a/d,0,b/d),speed,run,sneak:0},undefined,.2);else{this.there=true;this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},yaw??this.yaw,.2)}};return e}
 drop(e){e.gone_=true;const F=this.fight;for(const l of [F.enemies,F.allies]){const i=l.indexOf(e);if(i>=0){l.splice(i,1);e.remove()}}}
 alive(l=this.men){return l.filter(e=>e.dead===undefined&&!e.gone_&&!(e.routed&&e.fleeing>6))}
 done(l=this.men){return this.until(()=>!this.alive(l).length)}
 // Whoever the script sets on you does not lose you in the dark and go back to standing: the mission waits for him.
 rouse(l=this.men){for(const e of l)if(e.dead===undefined){e.keen_=true;if(!e.aware)this.fight.alert(e)}}
 person({x,z,...o}){const {land}=this,q=new Person(land.scene,land.kit,{name:'',brave:true,...o,x,z});q.place='tale';q.look_=o.look;land.people.push(q);this.folk.push(q);return q}
 gone(q){if(q)q.gone_=true;const {land}=this,i=land.people.indexOf(q);if(i>=0){land.people.splice(i,1);q.remove()}}
 lie(q,clip=[[900,'Death01',2.38,2.39]]){q.bound=true;q.dead=9;q.play({segments:clip,length:900,stay:true,grip:0,fade:0,loop:false});return q}
 // Something built that can be moved as one: b.group. f(b) builds it round x, z.
 build(x,z,yaw,f,name='tale'+(Session.n=(Session.n||0)+1)){const b=new Builder(this.world,name);b.frame(x,z,yaw);f(b);b.finish();b.owner_=name;this.off(()=>{this.world.release(name);b.remove()});return b}
 // A light for this mission alone; l.p may move.
 lamp(p,color='#ffb064',k=1){const l={p,color,k},L=this.land.lit_||=[];L.push(l);l.off=this.off(()=>{const i=L.indexOf(l);if(i>=0)L.splice(i,1)});return l}
 add(m){this.scene.add(m);this.off(()=>{m.removeFromParent();m.traverse?.(o=>{o.geometry?.dispose?.()})});return m}
 // A thing to press E at, only for this part.
 use(o){const u={r:1.9,urgent:true,...o,label:typeof o.label==='string'?()=>o.label:o.label,place:'tale'};this.land.uses.push(u);const off=()=>{const l=this.land.uses,i=l.indexOf(u);if(i>=0)l.splice(i,1)};this.off(off);u.off=off;return u}
 // Resolves when it was pressed.
 used(o){return new Promise((r,x)=>{if(!this.open)return x(OVER);this.cut.catch(x);const u=this.use({...o,act:async t=>{if(!this.open)return;u.off();r(t)}})})}
 // Nobody is shoved through a rail and off the floor (bodies in a crowd push each other): whoever leaves it is back where he last stood on it.
 keep(ok,who=()=>[this.P,...this.men]){for(const e of who())e.rail_=null
  return this.tick(()=>{for(const e of who()){if(e!==this.P&&(e.dead!==undefined||e.gone_))continue;const p=e.pos;if(ok(p.x,p.z)){const o=e.rail_||={x:0,z:0};o.x=p.x;o.z=p.z}else if(e.rail_){if(Math.hypot(p.x-e.rail_.x,p.z-e.rail_.z)<4){p.x=e.rail_.x;p.z=e.rail_.z;e.sure=null}else e.rail_=null}}})}
 // ---- what the screen says ----
 // Nothing to say (''): the top left stays empty while the mission runs.
 tell(text,why=''){this.said=[text,why];document.body.classList.toggle('untold',!text);this.land.trial(text||'\u2009',why)}
 bar(text,k){this.hud.timer(text,k);this.barred=!!text}
 shot(o){if(this.shot_&&this.land.shot===this.shot_)this.land.shot=null;this.shot_=o;if(o)this.land.shot=o;return o}
 // Your hands are not yours: you do not walk, and nothing can touch you unless the script says so.
 // Given back, you stand again: a pose nobody took off you would hold everybody else still for good (truce.js).
 hold(on){this.locked=on;this.P.locked=on;if(!on){this.P.sure=null;this.land.knees?.cast.get(this.P)?.off()}}
 // The script takes health from you, also while it holds you: the two truces (truce.js, kneel.js) are there for everybody else (foe: not one of them).
 hurt(from,amount){const {fight:F,P}=this,t=F.truce;F.truce=false;P.safe=0;F.hurt({pos:from.clone(),rank:{},foe:true},amount);F.truce=t;if(P.dead)this.land.knees?.cast.get(P)?.off();return !P.dead}
 // Left or right, by key or by stick, -1 to 1.
 side(){if(pad.tilt>.2)return pad.x;const h=window.feel.held;return (down(h,'right')?1:0)-(down(h,'left')?1:0)}
 lift(){if(pad.tilt>.2)return pad.y;const h=window.feel.held;return (down(h,'down')?1:0)-(down(h,'up')?1:0)}
 // A ring closes round a button. Press it while the ring meets the button: resolves to 'hit', 'early' or 'late'.
 ring({key='attack',at,seconds=1.2,good=.2,after=.12}){
  const d=document.createElement('div');d.className='tag closing';d.innerHTML='<s></s><b></b>';document.querySelector('#tags').append(d);const q={d,key,at:typeof at==='function'?at:()=>at,t:0,seconds,good,after,v:new V()};this.rings.push(q)
  return this.until(dt=>{q.t+=dt;if(q.hit)return true;return q.t>seconds+after&&(q.hit='late')}).then(()=>{q.end=.18;return q.hit},e=>{d.remove();throw e})}
 // Any button of yours: f(action) returns true when it was meant for the mission.
 keys(f){this.pressed=f}
 key(c){
  for(const q of this.rings)if(!q.hit&&is(c,q.key))return this.meet(q)
  if(this.pressed)for(const a of ['finish','block','dash','interact','sneak'])if(is(c,a)&&this.pressed(a))return true
  return false}
 click(){for(const q of this.rings)if(!q.hit&&q.key==='attack')return this.meet(q);return !!this.pressed?.('attack')}
 meet(q){const left=q.seconds-q.t;q.hit=left<=q.good&&left>=-q.after?'hit':'early';return true}
 draw(){const cam=this.land.camera;for(let i=this.rings.length;i--;){const q=this.rings[i];if(q.end!==undefined&&(q.end-=1/60)<=0){q.d.remove();this.rings.splice(i,1);continue}
   q.v.copy(q.at());q.v.project(cam);const x=(q.v.x+1)/2*innerWidth,y=(1-q.v.y)/2*innerHeight;q.d.style.transform=`translate(${x}px,${y}px)`;q.d.hidden=q.v.z>1
   mark(q.d.lastChild,{key:KEYS[q.key],due:q.seconds-q.t<=q.good,hit:q.hit==='hit'});const k=Math.max(0,(q.seconds-q.t)/q.seconds);q.d.style.setProperty('--r',(1+2.1*k).toFixed(3));q.d.classList.toggle('now',q.seconds-q.t<=q.good&&!q.hit);q.d.classList.toggle('miss',q.hit==='early'||q.hit==='late')}}
 step(dt){
  if(this.locked)this.P.locked=true
  // While the mission holds the camera only its own words, rings and bars are on the screen.
  {const on=!!this.shot_&&this.land.shot===this.shot_,b=document.body.classList;if(on!==this.filmed_||on&&!!this.shot_.play!==this.played_){this.filmed_=on;this.played_=on&&!!this.shot_.play;b.toggle('filmed',on);b.toggle('played',this.played_)}}
  if(this.P.dead)return;this.t+=dt
  for(const f of [...this.ticks])try{f(dt)}catch(e){if(!f.failed_){f.failed_=true;console.error('Mission '+this.def.id+' tick failed:',e)}}
  for(const j of [...this.jobs])if(this.open){let ok=false;try{ok=j.f(dt)}catch(e){this.jobs.splice(this.jobs.indexOf(j),1);j.x(e);continue}if(ok){this.jobs.splice(this.jobs.indexOf(j),1);j.r(ok)}}}
 close(){
  if(!this.open)return;this.open=false;const {land,P,hud}=this
  for(const j of this.jobs)j.x(OVER);this.jobs=[];this.break_(OVER);for(const q of this.rings)q.d.remove();this.rings=[];this.pressed=null
  for(const f of this.ends.reverse())try{f()}catch(e){console.error('Mission '+this.def.id+' did not clean up:',e)}
  for(const e of this.men)if(e.dead===undefined)this.drop(e);for(const q of this.folk)this.gone(q)
  if(this.shot_&&land.shot===this.shot_)land.shot=null;if(this.barred)hud.timer(null);if(this.locked){this.locked=false;P.locked=false}
  P.rooted=false;P.refuse=false;if(P.fists)P.bare(false);land.knees?.cast.get(P)?.off();if(P.disarmed>1e3){P.disarmed=.01}P.hide?.(false);music.set(null);land.world.white=0;land.world.flood=1;land.clearAir=0;{const u=land.lens?.last?.uniforms.level;if(u)u.value=0}if(land.pin===this.def.name)land.pin=null;document.body.classList.remove('tale','filmed','played','untold');land.trial(null)}
}

export function tales(land){
 const {player:P,hud,fight,map}=land,F=()=>state.flags,defs=[salt,flags,buried,table,ship,storm,lastnight,river].map(f=>f(land)),T=land.tale={defs,on:null}
 for(const d of defs){
  d.r||=40;const key='tale:'+d.id;for(const [x,z,r] of d.clear||[])land.world.clearings.push({x,y:z,r})
  TALES[d.sin]={def:d,first:d.first,done:()=>!!F()[key]||!!d.past?.(),step:()=>({id:key,text:d.text,why:d.why,at:d.at,name:d.name})}
  if(d.place)land.add(d.name,...d.at,d.reach||26,c=>{c.after=!!F()[key]||!!(T.on?.def===d&&T.on.over);c.part=T.on?.def===d?T.on.part:0;d.place(c)})}
 // What is open: his mission once the town before it is free, and after his death still the ones you went past, unless he himself was in them (host).
 const ORDER=['Greed','Wrath','Envy','Gluttony','Sloth','Lust','Pride','Temple']
 const left=()=>{if(!F().prologue||!F().seven)return [];const at=ORDER.indexOf(quarry()||'Temple');return defs.filter(d=>{const i=ORDER.indexOf(d.sin);return !TALES[d.sin].done()&&(i<at?!d.host:i===at&&!town())})}
 // The one you are on the way to: pressed on the map, or the next step of the story (path.js), or none.
 const now=()=>{const id=String(state.track||'').startsWith('tale:')?state.track:land.step?.()?.id||'';return left().find(d=>'tale:'+d.id===id)||null}
 const run=async s=>{const {def}=s
  try{
   const from=s.part;for(let n=from;n<=def.parts.length;n++){s.part=n;if(n>from&&!P.dead)P.hp=Math.min(P.maxHp,P.hp+TALE.heal)
    F()['part:'+def.id]=n;if(n>1||s.again)save();await def.parts[n-1](s)}
   s.close();T.on=null;land.apart=false;win(def)}
  catch(e){const mine=T.on===s;s.close();if(mine){T.on=null;land.apart=false}if(e!==OVER){console.error('Mission '+def.id+' part '+s.part+' failed:',e?.stack||e);s.lit();if(map.stage){map.stage=null;land.offmap=null;document.body.classList.remove('afar');land.go(...(def.back||def.at))}hud.fade(0)}}}
 const begin=(def,part=F()['part:'+def.id]||1,again=false,memo)=>{
  if(T.on)return null;part=Math.max(1,Math.min(def.parts.length,part));const s=T.on=new Session(land,def,part,again,memo);land.apart=true;land.pin=def.name;state.track=null;document.body.classList.add('tale')
  // What you followed on the map is behind you now.
  land.lastGoal=null;land.way?.clear?.();if(!again&&part===1)hud.title(def.title,'');run(s);return s}
 const win=def=>{F()['tale:'+def.id]=true;delete F()['part:'+def.id];state.track=null;state.coins+=def.coins??TALE.coins;hud.float('+'+(def.coins??TALE.coins)+' coins');if(def.note)note(def.title,def.note);grantPoint(def.points??TALE.points,'');land.lastGoal=null;rest=TALE.breath;changed();save();land.goalNow()}
 let rest=0
 const free=()=>!land.quiet&&!land.staged&&!land.busy&&!land.chat&&!land.reading&&!land.waking&&!P.dead&&!P.boat&&!P.grabbed&&!hud.foe&&!hud.talking&&!land.lastcut?.on&&!land.bounty?.duel&&!land.cursed?.on
 land.systems.push(dt=>{
  const s=T.on
  if(s){s.step(dt);if(s.open&&!map.stage&&!P.dead&&s.def.leash!==0){const [x,z]=s.leash||s.def.at,far=Math.hypot(P.pos.x-x,P.pos.z-z);if(far>(s.def.r||40)+(s.def.leash||TALE.leash)){s.close();T.on=null;land.apart=false;land.lastGoal=null;land.goalNow()}}return}
  if((rest-=dt)>0)return;rest=.4;if(!free())return
  const away=d=>Math.hypot(P.pos.x-d.at[0],P.pos.z-d.at[1]),l=left();if(!l.length)return
  const d=l.reduce((a,b)=>away(a)<=away(b)?a:b),far=away(d),p=F()['part:'+d.id]||1;if(far>d.r)return
  // Somebody who follows something else on the map is only passing by. One you went past begins when you walk right into it.
  const else_=state.track&&state.track!=='tale:'+d.id;if(far<(else_?14:p>1||now()!==d?Math.min(d.r,24):d.r)&&!fight.near(P.pos,14))begin(d)})
 // ---- what the rest of the game asks ----
 T.begin=begin;T.now=now;T.left=left;T.win=win
 T.key=c=>!!T.on?.key(c);T.click=()=>!!T.on?.click();T.draw=()=>T.on?.draw()
 // You fell: the same part again, from its beginning. Nobody takes a coin from you here.
 T.again=async()=>{const s=T.on;if(!s)return false;const {def,part,memo}=s;s.close();T.on=null;land.clear();P.reset();P.calmFor=4;P.draw(false);P.gone=0;const n=begin(def,part,true,memo);await Promise.race([n.ready,new Promise(r=>setTimeout(r,6000))]);return true}
 // Out at sea you stand nowhere the map knows: what is remembered is the place the mission goes out from.
 const home=d=>[...(d.back||d.at)].slice(0,2)
 T.where=()=>{const d=T.on?.def;return land.offmap||(d&&!map.open(P.pos.x,P.pos.z)?home(d):null)}
 // A journey that was saved out there (0.21.0 and 0.21.1) wakes on the shore.
 T.ashore=([x,z])=>{if(map.open(x,z)||map.height(x,z)>-1)return [x,z];const d=[...defs].sort((a,b)=>Math.hypot(a.at[0]-x,a.at[1]-z)-Math.hypot(b.at[0]-x,b.at[1]-z))[0];return Math.hypot(d.at[0]-x,d.at[1]-z)<110?home(d):[x,z]}
}
