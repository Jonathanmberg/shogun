// Sound effects: steel, flesh, steps, magic, the Rift, the rock, the land and its people. Owned by the sound department.
// play(name,{at,volume,rate,delay}) picks one take at random (never the same twice running), nudges its pitch and level,
// and places it around the player: quieter with distance, panned left or right of the camera.
// update(dt,ctx) runs every game step from game.js. Most sounds are heard by watching the game (moves, steps, deaths,
// tears in the air, where you stand); the rest are one-line calls in fight.js, rock.js and finale.js, named sfx.*.
// The files in sfx/ were made with ElevenLabs sound effects, trimmed and evened out. Volume: setVolume(0..1), mute().
import * as THREE from 'three'
import {moves} from './player.js'
import {state,armorHas} from './state.js'
const V=THREE.Vector3,rnd=(a,b)=>a+(b-a)*Math.random()

// How many takes of each sound are in sfx/. One take: name.mp3. More: name_1.mp3, name_2.mp3 ...
const TAKES={sharingan:1,rattle_bell:1,amb_army:1,amb_battle:1,amb_camp:1,amb_fire:1,amb_forest:1,amb_massacre:1,amb_night:1,amb_plains:1,amb_rain:1,amb_river:1,amb_temple:1,amb_village:1,amb_water:1,amb_wind:1,
 appear:1,thunder:1,player_death:1,armor_blood:1,armor_curse:1,armor_darkness:1,armor_death:1,armor_fear:1,armor_hit:3,armor_possession:1,armor_torment:1,bandage:1,paper_burn:1,beam_collapse:2,behead:2,bell:1,
 block_perfect:2,blood:3,body_fall:3,boss_charge:1,boss_heaven:1,boss_land:1,boss_leap:1,boss_quake:1,boss_rain:1,boss_ring:1,boss_wave:1,clash:4,coins:1,crouch:2,crowd_scream:2,crying:2,cut:4,
 cut_deep:3,dash:3,deflect:3,door_slam:2,execution:2,flee:2,knife:2,offering:1,paddle:3,power_blood:1,power_curse:1,power_darkness:1,power_death:1,power_fear:1,power_possession:1,power_torment:1,
 punch:3,rift_close:1,rift_cut:1,rift_drag:1,rift_hum:1,rift_open:2,rite_blood:1,rite_curse:1,rite_darkness:1,rite_death:1,rite_fear:1,rite_possession:1,rite_torment:1,rite_win:1,scream_m:3,scream_f:1,dying:3,flee_scream:4,fear_scream:2,fear_breath:1,crack:1,jp_sting:1,grunt:5,jump:1,skill:1,
 flute:1,note:1,note_long:1,horn:1,gallop:1,surf:1,snap:3,rip:2,amb_paper:1,
 slam:2,soot_hum:1,stab_in:3,stab_out:2,step_dirt:6,step_grass:6,step_snow:6,step_stone:6,step_water:6,step_wood:6,stones_light:1,swing_heavy:3,swing_light:4,sword_draw:2,sword_drop:2,
 sword_sheathe:2,swish:4,tear_gather:1,thump:4,wood:5,thrust:3,ui_close:1,ui_open:1,vanish:1,wade:1,waypoint:1,white_magic:1}
// The mix. Files are already evened out; this is how loud each one should sit against the others.
// Dec 2026 (Jonathan: too many, too loud): grunts and jump about -9 dB, dying and screams about -8 dB, clash and deflect -6 dB, perfect parry ring a little lower.
const MIX={thunder:1,scream_m:.24,scream_f:.24,dying:.22,flee_scream:.24,fear_scream:.22,fear_breath:.18,crack:.75,jp_sting:.5,grunt:.16,jump:.14,player_death:.9,swing_light:.45,swing_heavy:.55,thrust:.45,clash:.4,block_perfect:.55,deflect:.3,armor_hit:.7,sword_draw:.35,sword_sheathe:.3,sword_drop:.45,
 cut:.75,cut_deep:.85,stab_in:.8,stab_out:.6,execution:.95,behead:.95,body_fall:.6,blood:.45,punch:.8,slam:.85,knife:.5,flee:.5,
 step_stone:.32,step_dirt:.3,step_grass:.3,step_wood:.34,step_snow:.3,step_water:.4,wade:.4,dash:.5,crouch:.25,paddle:.45,
 scream:.22,crowd_scream:.3,crying:.5,door_slam:.5,ui_open:.3,ui_close:.3,bandage:.45,skill:.5,coins:.4,waypoint:.35,sharingan:2.1,rattle_bell:.8,bell:.45,beam_collapse:.6,
 amb_fire:1.8,paper_burn:.7,rite_blood:1.5,rite_possession:1.5,rift_cut:.7,rift_drag:.7,rift_close:.8,rift_open:.95,rite_win:.8,offering:.6,stones_light:.6,white_magic:.85,vanish:.55,appear:.55,wood:1.25,thump:.85,swish:.34,
 // The eight masters (eight.js).
 flute:.34,note:.34,note_long:.42,horn:.34,gallop:.8,surf:.62,snap:.95,rip:.85,amb_paper:.9}
const MAXD=46

let ac=null,bus=null,master=null,duckG=null,world=null,own=null,quiet=false,on=localStorage.getItem('sfx.mute')!=='1',volume=+(localStorage.getItem('sfx.volume')??.8)
const buffers={},lastTake={},recent={},loops=new Map()
const ear=new V(),right=new V(1,0,0)
export const log=[]      // For tests: the last sounds played, newest last.

// The sound card's own graph, for a voice that has a place (voice.js).
export const audio=()=>on?ac:null
function context(){
 if(ac)return ac
 ac=new AudioContext();master=ac.createGain();bus=ac.createGain();bus.connect(master);master.connect(ac.destination);master.gain.value=on?volume:0
 // A gentle limiter so ten cuts at once never clip.
 const lim=ac.createDynamicsCompressor();lim.threshold.value=-10;lim.knee.value=8;lim.ratio.value=6;lim.attack.value=.003;lim.release.value=.2;bus.disconnect();bus.connect(lim);duckG=ac.createGain();lim.connect(duckG);world=ac.createGain();own=ac.createGain();duckG.connect(world);world.connect(master);own.connect(master);world.gain.value=quiet?0:1
 for(const [name,n] of Object.entries(TAKES)){
  buffers[name]=[]
  if(!LAZY(name))load(name)
 }
 return ac
}
// Long ambient beds (15 s, stereo) are decoded only while they play and let go 30 s after they stop. Saves about 80 MB of RAM.
const LAZY=name=>name.startsWith('amb_')||name==='soot_hum'||name==='rift_hum',loading=new Set()
function load(name){
 const n=TAKES[name];if(loading.has(name))return;loading.add(name)
 for(let i=0;i<n;i++)fetch('sfx/'+(n>1?name+'_'+(i+1):name)+'.mp3').then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(b=>{buffers[name][i]=b}).catch(e=>console.warn('sfx: could not load',name,i+1,e.message)).finally(()=>loading.delete(name))
}
function wake(){context();if(ac.state==='suspended')ac.resume()}
addEventListener('pointerdown',wake,true);addEventListener('keydown',wake,true)
// Another department may add one switch for all sound. Honour it if it is there.
const silenced=()=>!on||globalThis.gameMute===true||localStorage.getItem('game.mute')==='1'
// A spoken line comes over everything: while voice.js says one is playing, no voices of ours and the rest sits ~40% lower.
let speaking=()=>false;import('./voice.js').then(m=>{if(typeof m.speaking==='function')speaking=m.speaking}).catch(()=>{})
const HUSH=new Set(['grunt','jump','dying','flee_scream','fear_scream','fear_breath','scream_m','scream_f','crowd_scream'])
// Steel on steel: at most one every 0.18 s. o.layer marks the second layer of the same blow; o.force lets a perfect parry through.
const STEEL=new Set(['clash','deflect','block_perfect','wood']);let steelAt=-9,steelReal=-9,gruntAt=-9,gruntBy=null

// Practice with wooden swords (sparring.js): steel sounds like wood, nothing rings and nothing is wet. [which sound, how loud, how high]
const OAK={cut:['thump',1],cut_deep:['thump',1.15,.92],stab_in:['thump',1],stab_out:null,execution:['thump',1.1],behead:null,blood:null,armor_hit:['wood',.6],clash:['wood',1],deflect:['wood',.8,1.1],block_perfect:['wood',1.35,1.22],
 punch:['thump',.8,1.1],swing_light:['swish',1,1.1],swing_heavy:['swish',1.15,.9],thrust:['swish',1,1.2],sword_sheathe:null,sword_drop:['wood',.7,.8],knife:['swish',.8]}
let oak=false;export function wooden(v){oak=!!v}
const where=at=>at?.pos||at
function fall(d,near=5){return d<near?1:Math.pow(near/d,1.35)}
function pan(p){const x=(p.x-ear.x)*right.x+(p.z-ear.z)*right.z;return Math.max(-.85,Math.min(.85,x/(Math.abs(x)+5)))}

// One sound. at: a position or anything with .pos. Returns {stop(seconds)} or null when nothing plays.
// The other world (sharingan.js): every sound fades away except those played with clean.
export function still(v){quiet=!!v;if(!ac)return;const g=world.gain,t=ac.currentTime;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(v?0:1,t+(v?.35:.5))}
// Something burns right here: 0 puts it out.
let heat=0;export function burn(v){heat=v}
export const stillness=()=>world?+world.gain.value.toFixed(2):null
export function play(name,o={}){
 if(!ac||silenced()||ac.state!=='running')return null
 if(oak){
  // The light on his blade keeps its own sound (fight.js glint: higher than a sword that is drawn).
  if(name==='sword_draw'&&(o.rate??1)<1.4)return null
  if(name in OAK){const q=OAK[name];if(!q)return null;o={...o,volume:(o.volume??1)*q[1],rate:(o.rate??1)*(q[2]??1)};name=q[0]}
 }
 const list=buffers[name];if(!list)return null
 if(HUSH.has(name)&&speaking())return null
 if(STEEL.has(name)&&!o.layer){const rt=performance.now()/1000;if(clock-steelAt<.18&&rt-steelReal<.18&&!o.force)return null;steelAt=clock;steelReal=rt}
 const now=ac.currentTime,r=recent[name]||=[];while(r.length&&now-r[0]>.06)r.shift();if(r.length>=3)return null
 const takes=list.map((b,i)=>b?i:-1).filter(i=>i>=0);if(!takes.length)return null
 let i=takes[Math.floor(Math.random()*takes.length)];if(takes.length>1&&i===lastTake[name])i=takes[(takes.indexOf(i)+1)%takes.length];lastTake[name]=i
 const p=where(o.at);let g=(o.volume??1)*(MIX[name]??1)*(1+rnd(-.1,.1)),side=0
 if(p){const d=Math.hypot(p.x-ear.x,p.z-ear.z);if(d>(o.range||MAXD))return null;g*=fall(d,o.near);side=pan(p)}
 if(g<.004)return null
 const src=ac.createBufferSource(),gain=ac.createGain(),st=ac.createStereoPanner();src.buffer=list[i];src.playbackRate.value=(o.rate??1)*(1+rnd(-1,1)*(o.jitter??.05))
 gain.gain.value=g;st.pan.value=side;src.connect(gain);gain.connect(st);st.connect(o.clean?own:bus);src.start(now+Math.max(0,o.delay||0));r.push(now)
 src.onended=()=>{src.disconnect();gain.disconnect();st.disconnect()}
 log.push(name);if(log.length>400)log.shift()
 return {src,gain,stop(s=.1){const t=ac.currentTime;gain.gain.setTargetAtTime(0,t,s/3);try{src.stop(t+s)}catch{}}}
}
// A looping bed: set its level every step (0 lets it fade out and stop). at makes it come from a place.
export function bed(name,level,{at,fade=1.5}={}){let l=loops.get(name);if(!l){if(!level)return;l={name,level:0,at:null,fade,gain:null,src:null,idle:0};loops.set(name,l)}l.level=level;l.at=where(at)||null;l.fade=fade}
function beds(dt){
 for(const l of loops.values()){
  let want=l.level*(MIX[l.name]??1)
  if(l.at){const d=Math.hypot(l.at.x-ear.x,l.at.z-ear.z);want*=d>MAXD?0:fall(d,6)}
  if(silenced())want=0
  if(want>.002&&!l.src){l.drop=30;const b=buffers[l.name]?.find(Boolean);if(!b&&LAZY(l.name)&&buffers[l.name])load(l.name);if(b&&ac.state==='running'){l.gain=ac.createGain();l.gain.gain.value=0;l.pan=ac.createStereoPanner();l.src=ac.createBufferSource();l.src.buffer=b;l.src.loop=true;l.src.connect(l.gain);l.gain.connect(l.pan);l.pan.connect(bus);l.src.start(0,Math.random()*b.duration)}}
  if(!l.src){if(LAZY(l.name)&&buffers[l.name]?.length&&!loading.has(l.name)&&(l.drop=(l.drop??30)-dt)<=0)buffers[l.name]=[];continue}
  l.gain.gain.setTargetAtTime(want,ac.currentTime,l.fade/3);if(l.at)l.pan.pan.setTargetAtTime(pan(l.at),ac.currentTime,.1)
  l.idle=want>.002?0:l.idle+dt;if(l.idle>l.fade*2+1){try{l.src.stop()}catch{}l.src.disconnect();l.gain.disconnect();l.pan.disconnect();l.src=null}
 }
}
export function mute(v=on){on=!v;localStorage.setItem('sfx.mute',on?'0':'1');if(master)master.gain.setTargetAtTime(on?volume:0,ac.currentTime,.1);return !on}
export function setVolume(v){volume=Math.max(0,Math.min(1,v));localStorage.setItem('sfx.volume',volume);if(master&&on)master.gain.setTargetAtTime(volume,ac.currentTime,.1)}
// For tests: the beds that are sounding now, with their levels.
export function playing(){return [...loops.values()].filter(l=>l.src).map(l=>l.name+' '+l.gain.gain.value.toFixed(2))}
export function mixState(){return {duck:duckG?+duckG.gain.value.toFixed(2):null,speaking:speaking()}}
export function ready(){return !!ac&&Object.entries(buffers).every(([k,l])=>LAZY(k)||l.length&&l.every(Boolean))}

// ---------------- named moments, called from the game ----------------
// Jonathan's own grunts (sfx/grunt_1..5, jump). Rare: one in 2.5 s at most across everyone, never the same body twice running,
// never while a line is spoken. Enemies use a lower pitch (rate). voice.js calls this for enemy swings and the player being hurt.
export function grunt(body,{chance=.12,name='grunt',rate=1,delay=0,volume=1}={}){
 if(Math.random()>chance||speaking()||clock-gruntAt<2.5||body===gruntBy)return null
 const r=play(name,{at:body,rate,delay,volume});if(r){gruntAt=clock;gruntBy=body}return r
}
// fight.wound: what the player's cut did. passed / blocked / hit / killed.
export function wound(e,m,r){
 if(r==='passed')return play('swing_light',{at:e,volume:.6})
 if(r==='blocked'){const boss=e.rank?.boss;if(!boss&&Math.random()<.35)return null;return play('clash',{at:e,volume:boss?1.3:1}),Math.random()<.4&&play('deflect',{at:e,volume:.5,delay:.03,layer:true})}
 const ghost=e.rank?.ghost||e.rank?.spirit,heavy=m?.heavy||m?.fall||m?.lethal||r==='killed'
 if(ghost)return play('cut',{at:e,volume:.35,rate:.7}),play('vanish',{at:e,volume:r==='killed'?.8:.3})
 if(m?.blunt)return play('punch',{at:e,volume:r==='killed'?1:.85}),r==='killed'&&play('blood',{at:e,delay:.05,volume:.4})
 if(e.rank?.armored&&r!=='killed')play('armor_hit',{at:e,volume:.8})
 play(heavy?'cut_deep':'cut',{at:e});if(heavy||Math.random()<.5)play('blood',{at:e,delay:.05,volume:heavy?.9:.5})
}
// fight.finishExecution: a stab and a rip up, or the head.
export function execute(e,kind){
 const boss=e.rank?.boss;play('stab_out',{at:e,volume:.7})
 if(boss)return play('cut_deep',{at:e})
 if(kind==='head'){play('behead',{at:e});play('crack',{at:e,delay:.05});play('blood',{at:e,delay:.25})}else{play('execution',{at:e});play('crack',{at:e,delay:.15,volume:.7});play('blood',{at:e,delay:.35})}
}
// fight.hurt: the player is struck.
export function hurt(e,amount,p){
 const steel=e?.rank&&(e.rank.patterns?.length||e.blow);play(steel?'cut':'punch',{at:p,volume:.85});play('punch',{at:p,volume:steel?.45:.8,delay:.01})
 if(armorHas('Torment')&&e?.struck&&!e.rank?.boss)play('armor_torment',{at:e,delay:.08})
}
// fight.meet: a timed block. Steel on steel and the ring of a good parry.
export function parry(at,perfect=true){if(!perfect)return play('clash',{at,volume:1.4});play('block_perfect',{at,force:true});if(Math.random()<.5)play('clash',{at,volume:1.2,delay:.01,layer:true})}
// fight.unleash: the sword power.
export function power(m){play('power_'+String(m).toLowerCase(),{volume:1});play('swing_heavy',{volume:.5})}
// rock.js: a ritual begins, and is won.
export function rite(m,at){play('offering',{at});play('rite_'+String(m).toLowerCase(),{at,delay:.9})}
export function riteWon(at){play('stones_light',{at});play('rite_win',{at,delay:.9})}

// ---------------- what the game is doing ----------------
// The strings when you come into another region, and only then (Jonathan, 2026-12-24: every village, samurai and stance rang them, "kinda annoying if too many times").
// land.entered is the name of the region whose border you just crossed (land.js border). again: seconds until the same region may ring them again, gap: between any two.
const RING={again:600,gap:40},rang={}
function region(L){
 const n=document.querySelector('#place b')?.textContent||'';if(!L?.entered||n!==L.entered)return
 L.entered=null;if(clock-(rang[n]??-1e9)<RING.again||clock-(rang.last??-1e9)<RING.gap)return
 rang[n]=rang.last=clock;play('jp_sting')
}
const seen=new WeakMap(),memo=e=>{let s=seen.get(e);if(!s)seen.set(e,s={});return s}
let G=null,clock=0,next=0,landAt=0,lastFilm=null,filmAge=0,ui=false,coins=null,skills=null,scaredAt=0,crowdAt=-99,flags={},fearShown=false
function ground(x,z,y){
 const w=G.world,m=G.map;if(!w||!m)return 'dirt'
 const d=w.deckAt?.(x,z);if(d&&y>d.y-.2)return 'wood'
 const tide=w.u?.tide?.value||0,deep=tide-m.height(x,z)
 if(deep>.28)return 'wade';if(deep>0||y<tide+.1)return 'water'
 if(m.road(x,z)>.35){const k=m.kind(x,z);return k===1?'stone':k===2?'wood':'dirt'}
 const t=m.type(x,z);return t==='snow'?'snow':['plain','field','blossom'].includes(t)?'grass':'dirt'
}
// One footstep each time a leg comes down: the walk cycle crosses 0 and one half.
function feet(f,volume,range){
 const s=memo(f),ph=f.phase??0,was=s.ph??ph;s.ph=ph
 if(f.move||(f.dead!==undefined&&f.dead!==false)||!(f.speed>.25)||f.lift>.3)return
 const crossed=(was<.5&&ph>=.5)||(ph<was&&was-ph>.5);if(!crossed)return
 let g=ground(f.pos.x,f.pos.z,f.pos.y);if(g==='wade')g='water'
 const run=f.run||0,sneak=f.sneak||0;play('step_'+g,{at:f,range,volume:volume*(.75+.45*run)*(1-.65*sneak),rate:1+.06*run,jitter:.07})
}
const SWING=m=>m?.snd?m.snd:m===moves.cuts[2]||m===moves.fall?'swing_heavy':m===moves.lunge||m===moves.silent?'thrust':m===moves.block?'block':moves.cuts.includes(m)||m===moves.counter||m===moves.reed?'swing_light':null
function player(P){
 const s=memo(P)
 if(P.move!==s.move||(P.move&&P.t<(s.t??0)-.05)){
  const m=P.move,k=SWING(m),d=m?.sweep?.[0]||0
  if(k==='block')play('swing_light',{at:P,volume:.3,rate:1.15})
  else if(k){play(k,{at:P,delay:d*.85,volume:m===moves.silent?.5:1});if(k!=='swing_light'&&m!==moves.silent)grunt(P,{chance:.12,delay:Math.max(0,d*.85-.05)})}
  if(m===moves.use)play('bandage',{at:P,delay:.2})
  if(m===moves.death)play('body_fall',{at:P,delay:.9})
  s.move=m
 }
 s.t=P.t
 if(P.dashing>0&&!(s.dashing>0)){play('dash',{at:P});grunt(P,{name:'jump',chance:.12})}s.dashing=P.dashing
 if(P.drawn!==s.drawn&&s.drawn!==undefined&&!(P.hush_&&!P.drawn))play(P.drawn?'sword_draw':'sword_sheathe',{at:P});s.drawn=P.drawn;P.hush_=false
 if(P.crouch&&!s.crouch&&!P.move&&clock-(s.crouchAt||-9)>1.2){play('crouch',{at:P});s.crouchAt=clock};s.crouch=P.crouch
 if(!P.boat)feet(P,1,MAXD)
 const g=ground(P.pos.x,P.pos.z,P.pos.y),wet=g==='water'||g==='wade'
 if(wet&&!s.wet&&!P.boat)play('step_water',{at:P,volume:1.3});s.wet=wet
 bed('wade',g==='wade'&&P.speed>.3&&!P.boat?.9:0,{fade:.5})
 // The canoe: one stroke for every couple of meters it moves.
 if(P.boat){const q=s.boatAt||=P.pos.clone();if(q.distanceTo(P.pos)>2.4){play('paddle',{at:P});q.copy(P.pos)}}else s.boatAt=null
 if(P.dead&&!s.dead){play('body_fall',{at:P,delay:.4});play('player_death')}s.dead=P.dead
 s.hidden=P.hidden
}
function foe(e,P,fight){
 const s=memo(e);if(!s.init){s.init=1;s.dead=e.dead;s.move=e.move;s.unseen=e.unseen_;s.turned=e.turned;s.fleeing=e.fleeing}
 feet(e,e.rank?.boss?.75:.55,26)
 if(e.move!==s.move){
  const b=e.blow,rate=e.rate||1
  if(b&&e.dead===undefined){
   const at=e,c=b.contact/rate
   if(b.kills)play('boss_heaven',{at,volume:1})
   if(b.leap){play('boss_leap',{at,delay:(b.low||0)/rate});play('boss_land',{at,delay:c})}
   else if(b.quake)play('boss_quake',{at,delay:c-.05})
   else if(b.special==='charge')play('boss_charge',{at,delay:(b.stance||0)/rate})
   else if(b.special==='wave')play('boss_wave',{at,delay:c-.08})
   else if(b.special==='rain')play('boss_rain',{at,delay:c})
   else if(b.spin)play('boss_ring',{at,delay:Math.max(0,c-.2)})
   else if(!b.ranged&&!b.summon&&!b.bow)play(b.big||b.red||e.size>1.25||b.slam?'swing_heavy':'swing_light',{at,delay:Math.max(0,c-.14),volume:.75})
  }
  s.move=e.move
 }
 if(e.dead!==undefined&&s.dead===undefined&&!e.fake){
  if(e.swallowed||e.hushed_){}else if(e.rank?.ghost||e.rank?.spirit)play('vanish',{at:e,volume:.8})
  else{play('body_fall',{at:e,delay:e.broken?.6:.45});if(!e.rank?.boss&&Math.random()<.3&&clock-(flags.dyingAt||-9)>1.2){flags.dyingAt=clock;play('dying',{at:e,delay:.7})};if(e.sword?.visible!==false&&Math.random()<.35)play('sword_drop',{at:e,delay:.3,volume:.8})}
 }
 s.dead=e.dead
 if(e.fleeing>0&&!(s.fleeing>0)){if(clock-(flags.fleeAt||-9)>3){flags.fleeAt=clock;play('flee',{at:e,delay:.2})}
  // Men who break and run: mostly the panicked scream, now and then the older man's cry or ragged breath.
  if(clock-(flags.screamAt||-9)>.45&&Math.random()<.8){flags.screamAt=clock;const r=Math.random();play(r<.7?'flee_scream':r<.9?'fear_scream':'fear_breath',{at:e,delay:rnd(.05,.35)})}};s.fleeing=e.fleeing
 if(e.unseen_!==s.unseen&&s.unseen!==undefined)play(e.unseen_?'vanish':'appear',{at:e});s.unseen=e.unseen_
 if(e.turned>0&&!(s.turned>0))play('armor_possession',{at:e,volume:.5});s.turned=e.turned
}
// The people of the land. Fear makes them scream and run; doors bang shut behind them.
function people(list,fight){
 let n=0,cx=0,cz=0
 for(const q of list){
  const s=memo(q);if(!s.init){s.init=1;s.dead=q.dead}
  if(q.shown!==false)feet(q,.45,22)
  const scared=!q.brave&&!q.bound&&q.dead===undefined&&fight?.near(q.pos,9)
  if(scared){n++;cx+=q.pos.x;cz+=q.pos.z}
  if(scared&&!s.scared&&clock-(s.at||-9)>6&&clock-scaredAt>.7){s.at=scaredAt=clock;play(/woman|girl|mother|wife|widow/.test(q.name||'')?'scream_f':'scream_m',{at:q,delay:rnd(0,.4),volume:rnd(.7,1)});if(Math.random()<.35)play('door_slam',{at:q,delay:rnd(.6,1.6),volume:.7})}
  s.scared=scared
  if(q.dead!==undefined&&s.dead===undefined){play(/woman|girl|mother|wife|widow/.test(q.name||'')?'scream_f':'scream_m',{at:q,volume:1});play('body_fall',{at:q,delay:.5})}
  s.dead=q.dead
 }
 if(n>=3&&clock-crowdAt>9){crowdAt=clock;play('crowd_scream',{at:new V(cx/n,0,cz/n),near:9})}
}
// Cuts in the air: the line, the tear, its hum, the pull, the snap shut.
function tears(list,P){
 let hum=null,best=1e9
 for(const t of list||[]){
  const s=memo(t),mine=t.by==='player'
  if(!s.cut){s.cut=1;play('rift_cut',{at:t.at,volume:mine?1:.7})}
  if(t.t>t.hang&&!s.open){s.open=1;play('rift_open',{at:t.at,near:12,volume:mine?1:.6})}
  if(t.held?.length&&!s.drag&&t.t>t.hang){s.drag=1;play('rift_drag',{at:t.at,near:12})}
  if(t.shut&&!s.shut){s.shut=1;play('rift_close',{at:t.at,near:12,volume:mine?1:.6})}
  if(t.open&&!t.shut){const d=Math.hypot(t.at.x-ear.x,t.at.z-ear.z);if(d<best){best=d;hum=t}}
 }
 bed('rift_hum',hum?.9:0,{at:hum?.at,fade:.4})
 bed('tear_gather',P.tear>0&&!P.dead?.15+.7*P.tear:0,{fade:.3})
}
// What the land around you sounds like. Crossfades as you walk.
// (The first ones are the memories the rock takes, memory.js.)
const FILM=[['born in the rain',{amb_rain:.6}],['afraid of the dark',{amb_night:.3}],['left a lamp out',{amb_night:.45,amb_wind:.12}],['the way I stand',{amb_plains:.35}],['nights of fever',{amb_night:.25,amb_wind:.1}],['back to them',{amb_wind:.4}],['his name here',{amb_forest:.3}],
 ['ten thousand',{amb_army:.8,amb_wind:.2}],['met death',{amb_wind:.5}],['strongest sons',{amb_wind:.4}],['thousand years',{amb_wind:.45}],['commanders',{amb_camp:.3,amb_wind:.3}],
 ['strongest boys',{amb_wind:.4}],['is burned',{amb_fire:.85,amb_wind:.2}],['dared',{amb_army:.3,amb_wind:.35}],['march on',{amb_army:.6,amb_night:.35}],
 ['one of them once',{amb_army:.5,amb_wind:.25}],['said kill',{amb_wind:.4}],['came for his son',{amb_night:.4,amb_wind:.25}],['Take their heads',{amb_night:.4,amb_fire:.2}],['my wife or son',{amb_night:.4,amb_fire:.2}],
 ['their family die',{amb_night:.4,amb_fire:.2}],['his wife and his boy',{amb_wind:.35}],['let you go',{amb_wind:.5}],['hunts the last',{amb_army:.35,amb_wind:.35}],['he hunts them',{amb_wind:.55}],
 ['war',{amb_battle:.45,amb_wind:.3}],['afraid',{amb_wind:.35}],['one Shogun',{amb_temple:.3,amb_wind:.25}]]
const FILM_ONCE=[['is burned','beam_collapse',3.2,.6]]
const ALL=['amb_plains','amb_forest','amb_night','amb_wind','amb_rain','amb_village','amb_water','amb_river','amb_fire','amb_temple','amb_camp','amb_massacre','amb_army','amb_battle','soot_hum']
const ROCK=[832,769]   // The Black Rock (rock.js).
function land(ctx){
 const want={},{player:P,world:w,map:m,film}=ctx
 if(film?.on&&film.picture){
  const text=film.picture.text||'',row=FILM.find(([k])=>text.includes(k));Object.assign(want,row?row[1]:{amb_wind:.3})
  if(film.picture!==lastFilm){lastFilm=film.picture;filmAge=0;for(const [k,n,t,v] of FILM_ONCE)if(text.includes(k))play(n,{delay:t,volume:v})}
 }else if(P&&w&&m){
  lastFilm=null;const x=P.pos.x,z=P.pos.z,t=m.type(x,z),night=(w.night||0)>.62,site=m.where?.(x,z)
  if(['plain','field'].includes(t))night?(want.amb_night=.5,want.amb_plains=.25):want.amb_plains=.6
  else if(['forest','bamboo','blossom'].includes(t))night?(want.amb_night=.55,want.amb_wind=.1):want.amb_forest=.6
  else if(t==='snow')want.amb_wind=w.storm?.loud??.6
  else if(t==='ash')want.amb_wind=.4
  else if(t==='lake'||t==='sea')want.amb_water=.5
  if(!want.amb_night&&night)want.amb_night=.35
  // Water close by: lapping at a shore, running in a river.
  const tide=w.u?.tide?.value||0;let wet=0,dry=0;for(let i=0;i<12;i++){const a=i/12*6.283;for(const r of [4,10]){m.height(x+Math.sin(a)*r,z+Math.cos(a)*r)<tide-.05?wet++:dry++}}
  if(wet){const k=wet/24;if(t==='lake'||t==='sea'||k>.45)want.amb_water=Math.max(want.amb_water||0,.25+.5*k);else want.amb_river=.2+.6*k}
  if(m.stage&&t==='river'){delete want.amb_night;want.amb_water=.34;want.soot_hum=.42}
  if(w.rain){for(const k in want)want[k]*=.55;want.amb_rain=.65}
  if(site){const k=Math.max(0,Math.min(1,1.3-Math.hypot(site.x-x,site.y-z)/((site.r||15)*1.2))),kind=site.kind||site.icon
   if((kind==='village'||kind==='port')&&!night)want.amb_village=.5*k
   else if(kind==='camp'||kind==='fort'||kind==='gate')want.amb_camp=.45*k
   else if(kind==='fire')want.amb_fire=.7*Math.max(0,Math.min(1,1.25-Math.hypot(site.x-x,site.y-z)/14))
   else if(kind==='massacre'){want.amb_massacre=.6*k;if(site.land==='cedar')want.amb_fire=.15*k}
   else if(kind==='temple'||kind==='shrine'){want.amb_temple=.5*k;if(clock>next){next=clock+rnd(35,70);if(k>.3)play('bell',{at:new V(site.x,0,site.y),near:20})}}
  }
  // Blades on fire (signature.js).
  if(heat>0)want.amb_fire=Math.max(want.amb_fire||0,heat)
  // A village fire close by (hamlet.js).
  const hn=ctx.land?.hearthNear;if(hn>0)want.amb_fire=Math.max(want.amb_fire||0,.3*hn)
  const r=Math.hypot(x-ROCK[0],z-ROCK[1]);if(r<32)want.soot_hum=.9*(1-r/32)
  const hush=w.hush?.3:P.dead?.4:1;for(const k in want)want[k]*=hush
 }
 for(const k of ALL)bed(k,want[k]||0,{fade:film?.on?1:2.5})
}
function chores(ctx){
 const {fight,land:L,menu}=ctx
 // Money, skills, a reached waypoint, the menu.
 if(coins!==null&&state.coins>coins)play('coins',{volume:Math.min(1,.5+.05*(state.coins-coins))});coins=state.coins
 const n=state.skills?.length||0;if(skills!==null&&n>skills)play('skill');skills=n
 if(L?.way&&!L.way.sfx_){L.way.sfx_=true;const f=L.way.onArrive;L.way.onArrive=(...a)=>{play('waypoint');return f?.(...a)}}
 if(menu&&!!menu.open!==ui){ui=!!menu.open;play(ui?'ui_open':'ui_close')}
 // Armor powers that answer by themselves.
 for(const [k,name] of [['bloodSpent','armor_blood'],['debtSpent','appear']]){const v=!!state.flags[k];if(v&&!flags[k])play(name,{volume:.9});flags[k]=v}
 if(fight){
  const close=armorHas('Fear')&&fight.near(ctx.player.pos,4);if(close&&!fearShown)play('armor_fear',{volume:.8});fearShown=close?true:fight.hostile.length?fearShown:false}
}
export function update(dt,ctx){
 G=ctx;clock+=dt;if(!ac)context()
 if(duckG){const sp=speaking();if(sp!==flags.ducked){flags.ducked=sp;duckG.gain.setTargetAtTime(sp?.6:1,ac.currentTime,sp?.08:.45)}}
 const {player:P,camera:c,fight,land:L}=ctx
 if(P)ear.copy(P.pos);if(c){c.getWorldDirection(right);right.set(-right.z,0,right.x).normalize()}
 if(!ctx.film?.on&&P){
  player(P)
  if(fight)for(const e of [...fight.enemies,...fight.allies])foe(e,P,fight)
  if(L?.people)people(L.people,fight)
  tears(L?.lens?.tears,P)
 }else{bed('rift_hum',0);bed('tear_gather',0);bed('wade',0)}
 if(clock>=landAt){landAt=clock+.25;land(ctx);region(L)}chores(ctx);beds(dt)
}
// The menu stops the game loop, so its own open and close are heard on a slow clock too.
setInterval(()=>{if(G?.menu&&!!G.menu.open!==ui){ui=!!G.menu.open;play(ui?'ui_open':'ui_close')}},120)
context();if(ac.state==='suspended')ac.resume().catch(()=>{})
