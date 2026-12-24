// Who has seen you, and when they may act on it. Regular enemies only (soldiers, bandits, ronin, raid men, captains):
// Sins, the Shogun, duels and rivals keep their own rules, and so does everything before the prologue ends.
//  1. Nobody attacks or runs at you from outside the frame. Off screen they patrol, or walk toward a fight they know of.
//  2. On screen they still have to SEE you: sight cone, range, a look past walls and houses, and the stealth modifiers.
//  3. Seeing you is a beat, not a charge: he stops, steps back with his guard up, a "!" over his head, about two seconds
//     of "that is him", then one line (existing voice lines only), then the fight. Strike him in the beat and he answers at once.
//  4. A fight already going spreads: anyone close enough to hear it, or near and with a clear look at it, joins at once
//     with only a short turn and draw. Groups already alerted never repeat the beat.
import * as THREE from 'three'
import {move} from './fighter.js'
import {state,armorHas} from './state.js'
import {EARLY,ease} from './early.js'

// ---- tuning (old values in brackets) ----
export const AWARE={
 see:10.5,         // m, sight range walking or standing in the open [9: "it takes a little too long before the enemies notice you", 2026-12-24]
 sneakSee:4.8,     // m, sight range when you are crouched [6]
 grassSee:1.8,     // m, crouched with cover under you but not hidden [2.2]
 cone:.55,         // cos of the half angle he sees in: about 57 deg [.45, about 63 deg]
 wary:.08,         // ...and the men of a clan you are at war with: nearly all that is in front of them
 rate:1.65,        // alarm a second once he notices you on your feet [1.05]
 close:3.3,        // ...and under 4 m [2.3]
 soft:[1.05,2.3],  // the same two while you creep: stealth stays as easy as it was
 hear:{sneak:.9,walk:2.4,run:5},   // m [1.1, 3, 6]
 still:.85,        // standing upright and still: sight times this (new; crouching already counts)
 margin:.06,       // how far past the frame edge still counts as on screen (NDC)
 beat:1.15,        // s, [2] the "that is him" hold before the line
 beatOdd:.6,       // s, the same hold for things that do not speak (ghosts, the drowned, puppets)
 tail:.28,         // s after the line starts before he moves
 near:3.6,         // m, walk this close to him in the beat and he stops staring and answers
 lineGap:2.5,      // s, no two recognition lines closer than this
 join:[.3,.6],     // s, turn and draw for those who join a fight already going
 joinHear:12,      // m, a fight this close is heard
 joinSee:25,       // m, ...and seen this far with a clear look
 // Losing you (Jonathan, 2026-12-22: "you cant run away", "hiding in grass, they still go straight to you").
 keen:1.5,         // sight while he looks for you: times this
 feel:1.7,         // m, this close he has you even in the grass
 hide:[.5,1.3],    // s after you go down in the grass until he has lost you: far off, and within 4 m
 wall:2.4,         // s behind a house or a wall
 far:19,           // m, this far ahead of him he stops
 tired:4.5,          // s of running after you without getting close
 fightNear:10      // m, an aware enemy this close to you on screen means a fight is going
}

let voice=null;import('./voice.js').then(m=>{voice=m}).catch(()=>{})
const P=new THREE.Vector3(),A=new THREE.Vector3(),B=new THREE.Vector3()
const feel=()=>window.feel||{}
const flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const rnd=(a,b)=>a+Math.random()*(b-a)

// Is this enemy one these rules are for, right now?
export function regular(e,fight){
 const r=e.rank||{},L=feel().land
 return !!state.flags?.prologue&&!r.boss&&!r.sin&&!e.duel&&!e.rival&&!e.fake&&!e.ally&&!e.unseen_&&!e.still_&&!fight?.hold&&!L?.staged&&!L?.quiet
}

// In the camera's frame (occluded or not), and nearer than the fog's far edge.
// The camera is only placed when a frame is drawn (game.js draw). Steps run with no frame drawn for a while
// (tools, tests, a stalled window) leave it stale: then everyone counts as on screen, as before these rules.
let camT=-1,frame=null,drawn=0
export function onScreen(e,time){
 const f=feel(),c=f.camera;if(!c||document.body.classList.contains('scene')||f.film?.on)return true
 if(time!==camT){camT=time;const n=f.renderer?.info?.render?.frame,w=performance.now();if(n!==frame){if(frame!==null)drawn=w;frame=n}}
 if(performance.now()-drawn>400)return true
 const fog=f.scene?.fog?.far;if(fog&&flat(e.pos,c.position)>fog+4)return false
 P.set(e.pos.x,e.pos.y+1.2*(e.size||1),e.pos.z).project(c)
 const m=1+AWARE.margin;return P.z<1&&P.z>-1&&Math.abs(P.x)<m&&Math.abs(P.y)<m
}

// A clear look from his eyes to your chest: no house or wall between (the camera's building meshes), no solid in the way.
// Asked at most five times a second per enemy.
export function clear(e,player,dt=0){
 const s=e.los_||(e.los_={t:0,v:true});s.t-=dt;if(s.t>0)return s.v;s.t=.2
 const f=feel();A.set(e.pos.x,e.pos.y+1.55*(e.size||1),e.pos.z);B.set(player.pos.x,player.pos.y+(player.crouch?.8:1.25),player.pos.z)
 let blocked=false
 try{if(f.cam?.occluded&&f.land)blocked=f.cam.occluded(A,B,f.land)}catch{}
 if(!blocked&&f.world?.hidden&&flat(A,B)>1.2)try{blocked=f.world.hidden(A,B)}catch{}
 return s.v=!blocked
}

// How an unaware enemy takes in the player this step. Returns the new alarm (0..1).
export function perceive(e,dt,player,far,fight,time,world,sense,has){
 const sneaking=player.sneak>.5,grass=sneaking&&player.covered,dx=player.pos.x-e.pos.x,dz=player.pos.z-e.pos.z,L=Math.hypot(dx,dz)||1
 const ahead=(dx*Math.sin(e.headYaw)+dz*Math.cos(e.headYaw))/L
 let see=grass?AWARE.grassSee:sneaking?AWARE.sneakSee:AWARE.see
 if(player.hooded)see*=.35;else if(player.straw)see*=.65
 if(player.stillFor>.5&&!sneaking)see*=AWARE.still
 // Already looking for you: he sees further and believes it sooner.
 if(e.search_)see*=AWARE.keen
 let hear=(sneaking?AWARE.hear.sneak:player.run>.5?AWARE.hear.run:AWARE.hear.walk)*(has('Soft Step')?.5:1)*(world?.deckAt(player.pos.x,player.pos.z)?has('Rope Walker')?.4:1.5:1)
 const k=sense(e,player,world,see,hear);see=k.see;hear=k.hear;if(e.search_)k.rate=player.concealed?.7:1.6
 const vis=onScreen(e,time)
 const eyes=vis&&ahead>(e.wary?AWARE.wary:AWARE.cone)&&far<see&&clear(e,player,dt)
 // For a breath after a silent kill nobody understands what they saw. That breath is for the next one.
 const noticed=!player.dead&&!(fight.silentTime>1.9)&&!(player.hidden>0)&&(eyes||far<hear)
 let a=Math.max(0,Math.min(1,(e.alarm||0)+(noticed?dt*(far<4?sneaking?AWARE.soft[1]:AWARE.close:sneaking?AWARE.soft[0]:AWARE.rate)*k.rate*(armorHas('Darkness')?.5:1):-dt*.5*k.decay)))
 // Heard but not in the frame: he turns and looks, he does not come.
 if(!vis)a=Math.min(a,.9)
 return a
}

// ---- the beat ----
const startle=d=>move([[.14,'Hit_Chest',0,.12],[.38,'Sword_Block',.03,.45],[Math.max(.2,d),'Sword_Block',.45,.45]],{grip:.8,fade:.08,startle:true})
const human=e=>{const r=e.rank||{};return !r.ghost&&!r.spirit&&!r.wet&&!r.jerks&&!r.echoes&&!r.wails}
// Lines that already have a voice. Nothing new is recorded for this.
const SOLDIER=[['It is him.','soldier_him'],['There. The Sanada.','open_spot'],['I’ve heard of you.','x_any_4_a.soldier']]
const ELITE=[['I’ve heard of you.','x_any_4_a.elite']]
const OWN={
 Recruit:[['Stay back! I mean it!','x_soldier_4_a.soldier']],
 Duelist:[['Draw.','x_samurai_2_a.soldier']],
 Spearman:[['Stay where you are.','x_spear_2_a.soldier']],
 Heavy:[['Little man.','x_brute_2_a.soldier']],
 Captain:[['Form up! Do not let him through!','x_captain_1_a.elite'],['The Shogun pays for your head.','x_captain_2_a.elite']],
 Hatamoto:[['You are in the Shogun’s land.','x_hatamoto_1_a.elite']],
 'Hatamoto Spear':[['You are in the Shogun’s land.','x_hatamoto_1_a.elite']],
 Hunter:[['Nothing personal.','x_hunter_1_a.elite'],['Dead or alive, the poster says.','x_hunter_2_a.elite']],
 'Hunter Knives':[['Nothing personal.','x_hunter_1_a.elite']]
}
const LABEL={Recruit:'Soldier',Duelist:'Samurai',Spearman:'Spearman',Heavy:'Brute',Captain:'Captain',Hunter:'Samurai','Hunter Knives':'Samurai','Knife Thrower':'Knife thrower',Hatamoto:'Hatamoto','Hatamoto Spear':'Hatamoto'}
const ELITES=new Set(['Captain','Hunter','Hunter Knives','Hatamoto','Hatamoto Spear'])
export const said=[]   // for tests: {t,who,text,e}
let lastLine=-1e9
function line(e,time){
 const n=e.rank?.name,t=performance.now()/1000;if(!LABEL[n]||Math.abs(time-lastLine)<AWARE.lineGap)return false
 const pool=[...(OWN[n]||[]),...(ELITES.has(n)||e.rank.captain||e.rank.elite?ELITE:SOLDIER)],last=line.last,fresh=pool.filter(p=>p[0]!==last),[text,file]=(fresh.length?fresh:pool)[Math.floor(Math.random()*(fresh.length||pool.length))]
 lastLine=time;line.last=text;const who=e.name&&e.name!==n?e.name:LABEL[n]
 said.push({t,who,text,e});if(said.length>20)said.shift()
 // The fight's own opening barks (voice.js) wait a little so the two never talk over each other.
 if(voice){const b=voice.barks;if(b)b.last=Math.max(b.last,t-b.gap+10);voice.say({who,text,file})}
 else feel().hud?.sub?.(who,text,2.2)
 return true
}
// He has seen you. Start the beat, or let a friend who is already in it speak for the group.
export function spot(e,fight,player){
 if(!regular(e,fight)){fight.alert(e);return}
 if(e.group!=null&&fight.alive.some(o=>o!==e&&o.spot_&&o.group===e.group&&o.pos.distanceTo(e.pos)<14)){e.alarm=.99;return}
 const d=human(e)?AWARE.beat:AWARE.beatOdd
 e.spot_={t:0,dur:d,said:-1,hp:e.hp};e.alarm=1;e.pattern=null;e.rate=1;e.mode=e.rank.ghost?'mist':''
 if(human(e)){const away=e.pos.clone().sub(player.pos).setY(0).normalize();e.play(startle(d-.5));e.reach(.45,away,.05,.4)}
 if(!e.drawn)e.draw(true)
 // His friends look where he is looking.
 for(const o of fight.alive)if(o!==e&&!o.aware&&o.group!=null&&o.group===e.group&&o.pos.distanceTo(e.pos)<14)o.alarm=Math.max(o.alarm||0,.6)
}
function end(e,fight,wait){
 const s=e.spot_;e.spot_=null;if(e.move?.startle)e.stop(.2)
 if(!e.aware)fight.alert(e)
 e.aware=true;e.alarm=1;e.engaged_=true;e.awareSeen_=true;e.wait=wait;if(s)e.spotted_=true
}
// The player is cutting at him right now (not a silent kill on him: that one he never saw coming).
function threatened(e,player,fight){
 const m=player.move;if(!m||m.contact===undefined||m.silent||fight.doomed===e)return false
 return flat(e.pos,player.pos)<3.4&&player.t<m.contact+.05
}
// One step of the beat. True when it handled the step (he stands and stares); false to let the move he is in play on.
export function beat(e,dt,player,fight,face,time){
 const s=e.spot_
 if(e.dead!==undefined||e.fleeing>0){e.spot_=null;return false}
 // Woken another way (struck, the group, a script): no line, straight in.
 if(e.aware){e.spot_=null;if(e.move?.startle)e.stop(.15);e.engaged_=true;e.awareSeen_=true;return false}
 if(player.dead||!regular(e,fight)){end(e,fight,.5);return false}
 if(e.hp<s.hp||threatened(e,player,fight)||flat(e.pos,player.pos)<AWARE.near&&s.t>.25&&fight.doomed!==e){end(e,fight,.12);return false}
 if(fighting(fight,player,time,e)){end(e,fight,.3);return false}
 s.t+=dt;e.goal=face;e.alarm=1
 if(s.t>=s.dur&&s.said<0){s.said=s.t;if(!human(e)||!line(e,time))s.said=s.t-AWARE.tail}
 if(s.said>=0&&s.t>=s.said+AWARE.tail){end(e,fight,.35+Math.random()*.35+EARLY.start*ease(e));return false}
 if(e.move)return false
 e.locomote(dt,{dir:e.dir,speed:0,run:0,sneak:0},face,.2);return true
}

// ---- a fight already going ----
let fightT=-1,fightV=false
export function fighting(fight,player,time,not){
 if(time!==fightT){fightT=time;fightV=!player.dead&&fight.hostile.some(o=>!o.spot_&&!(o.join_>0)&&flat(o.pos,player.pos)<AWARE.fightNear&&onScreen(o,time))}
 return fightV
}
// An unaware enemy near a fight that is going joins it at once. True when he did.
export function join(e,dt,player,fight,time,plain){
 if(!plain||e.spot_||player.concealed||!regular(e,fight)||player.dead||!fighting(fight,player,time))return false
 const d=flat(e.pos,player.pos);if(d>AWARE.joinSee||(d>AWARE.joinHear&&!clear(e,player,dt)))return false
 fight.alert(e);e.aware=true;e.alarm=1;e.awareSeen_=true;e.join_=rnd(...AWARE.join);e.wait=Math.max(e.wait,e.join_+.2)
 return true
}

// ---- the aware ----
// Before an aware enemy acts: a short turn and draw when he has just joined, and nothing from outside the frame.
// True when it handled the step.
export function gate(e,dt,player,fight,face,target,time){
 if(target!==player||!regular(e,fight))return false
 // Woken without the beat (the group, a fight going, a script): a short turn and draw. Struck: no pause at all.
 if(!e.awareSeen_){e.awareSeen_=true;if(e.hp>=e.max&&!e.move&&!(e.join_>0))e.join_=rnd(...AWARE.join)}
 if(e.join_>0){
  e.join_-=dt;if(e.hp<e.max||e.move)e.join_=0
  e.wait=Math.max(e.wait,.2);if(!e.drawn)e.draw(true)
  e.locomote(dt,{dir:e.dir,speed:0,run:0,sneak:0},face,.22);return true
 }
 const vis=onScreen(e,time);if(vis)e.engaged_=true
 if(vis)return false
 // Out of the frame: never a blow. One who has never been on screen does not run at you either: he walks in.
 e.wait=Math.max(e.wait,.25)
 if(e.engaged_)return false
 const to=new THREE.Vector3(player.pos.x-e.pos.x,0,player.pos.z-e.pos.z),far=to.length();if(e.way_)to.set(e.way_.x-e.pos.x,0,e.way_.z-e.pos.z);to.normalize()
 e.locomote(dt,{dir:to,speed:far>2.5?1.25:0,run:0,sneak:0},face,.2);return true
}
// Unaware again (a campfire, a script): the next waking gets its turn and draw again.
export function calm(e){e.awareSeen_=false;e.join_=0}

// ---- losing you ----
// One step of an aware man. True when he has just lost you: he is no longer in the fight, and goes to look (search).
// (keen_: a man who never loses you. storm.js)
const CHASERS=e=>!e.keen_&&!e.bounty&&!e.waits_&&!e.arena&&!e.fixed&&!e.cursed_&&!String(e.group||'').startsWith('siege ')
export function lose(e,dt,player,far,fight){
 e.search_=null
 // Who never loses you does not remember a moment without you either: he would wait with his blow for the rest of the fight (fight.js).
 if(!CHASERS(e)){e.trail_=null;return false}
 if(!regular(e,fight)&&!(e.rival&&!e.fixed&&state.flags?.prologue&&!feel().land?.staged)||player.dead||e.move||e.join_>0)return false
 const s=e.trail_||(e.trail_={at:player.pos.clone(),blind:0,chase:0}),hid=player.concealed||player.hidden>0
 if(far<AWARE.feel||(!hid&&clear(e,player,dt))){s.at.copy(player.pos);s.blind=0}else s.blind+=dt
 s.chase=far>Math.max(5.5,(e.ring||0)+2.5)&&player.speed>1.5?s.chase+dt:Math.max(0,s.chase-dt*(far<5?6:1))
 const tired=far>AWARE.far||s.chase>AWARE.tired&&far>7
 if(!tired&&s.blind<(hid?AWARE.hide[far<4?1:0]:AWARE.wall))return false
 // He goes to where he last saw you, not to where you are.
 const a=Math.random()*6.283,r=tired?0:.6+Math.random()*1.8
 e.trail_=null;e.aware=false;e.pattern=null;e.spot_=null;e.engaged_=false;e.alarm=.5;if(Object.hasOwn(e,'patrol'))delete e.patrol
 e.search_={mid:s.at.clone(),at:s.at.clone().add(new THREE.Vector3(Math.sin(a)*r,0,Math.cos(a)*r)),t:0,look:0,left:tired?0:2+Math.floor(Math.random()*2),tired,face:e.yaw}
 return true
}
// Looking for you. True while it handles the step.
export function search(e,dt,player,far,fight,time,world,sense,has){
 const s=e.search_;if(!s)return false
 e.alarm=perceive(e,dt,player,far,fight,time,world,sense,has);s.t+=dt
 if(e.alarm>=1&&!player.dead){e.search_=null;fight.alert(e);e.aware=true;e.awareSeen_=true;e.engaged_=true;e.wait=.35+Math.random()*.4;return false}
 const to=new THREE.Vector3(s.at.x-e.pos.x,0,s.at.z-e.pos.z),D=to.length()
 if(!s.tired&&D>1&&!(e.blockedFor>.8)&&s.look<=0&&s.t<16){to.normalize();const speed=D>5?e.pace.run*.7:1.45;e.locomote(dt,{dir:to,speed,run:speed>1.5?.7:0,sneak:0},undefined,.2);s.face=e.yaw;return true}
 // There, and you are not. He turns his head one way and the other, then tries the next spot.
 s.look+=dt;e.locomote(dt,{dir:e.dir,speed:0,run:0,sneak:0},s.tired?Math.atan2(player.pos.x-e.pos.x,player.pos.z-e.pos.z):s.face+Math.sin(s.look*2.6)*1.1,.28)
 if(s.look>1.7){
  if(s.left-->0&&s.t<16){const a=Math.random()*6.283,r=2.5+Math.random()*3;s.at.set(s.mid.x+Math.sin(a)*r,0,s.mid.z+Math.cos(a)*r);s.look=0;e.blockedFor=0}
  else{e.search_=null;e.alarm=0;if(human(e))e.draw(false)}
 }
 return true
}
