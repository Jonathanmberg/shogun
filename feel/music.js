// Adaptive music. Wander, battle and boss, each on its own gain, crossfaded with Web Audio.
// game.js calls update(dt, ctx) every step. Others may call duck(on) while a voice line plays
// and set(state) to force a state for a scripted scene (set(null) gives control back).
// N mutes and unmutes. The volume is kept in localStorage.

// Which file plays where. Swap a file here; nothing else needs to change.
// Long tracks stream through an <audio> element. Short loops are decoded for gapless looping.
// level evens out the loudness of the files (measured mean volume, aimed at about -18 dB).
import {wilds,landAt} from './territories.js'
import {state as game} from './state.js'
import {is as keyIs} from './keys.js'
const TRACKS={
 wander:{src:'music/wander.ogg',stream:true,level:.95},       // Walking: an hour of koto, flute and a far drum. Original, made by tools/compose.mjs
 road:{src:'music/road-fields.ogg',stream:true,once:true,level:.74}, // Under way: one of the four pieces below. Original, made by tools/roads.mjs
 battle:{src:'music/main-theme.ogg',level:1},              // The Broken Oath (Codex main theme)
 boss:{src:'music/night-watch.ogg',level:.86},              // Night Watch (Codex: drums, for boss encounters)
 title:{src:'music/title.mp3',stream:true,level:1}                     // Home screen: Night Watch, then The Broken Oath, looping (made from the two files)
}
// More music while you travel (Jonathan, 2026-12-24). Every land has its own piece and a second one, so the same tune never comes twice in a row. It starts once
// you have been under way for a while, plays to its end, and then the quiet hour goes on. A new land greets you with its own.
const ROADS={fields:.74,coast:.74,march:.8,snow:.9}
const OF={plains:['fields','coast'],blossom:['fields','snow'],war:['march','fields'],cedar:['snow','fields'],snow:['snow','coast'],shore:['coast','fields'],west:['march','snow'],shogun:['march','snow']}
// Seconds on your feet before the first one, before the next one, after a fight broke one off, and after you came into another land.
export const ROAD={first:30,next:[80,130],broken:40,land:7,fresh:200}
// Seconds to fade in each state. Leaving battle for wander is slow on purpose.
const FADE={road:1.5,rise:.12,oath:3,battle:1.5,boss:1.2,wander:4,title:2,silent:2.5}
const HOLD_BATTLE=6,HOLD_BOSS=3,BATTLE_RANGE=30,RESUME_WITHIN=25
const SCENE=.3,MENU=.55,DUCK=.3

let ac=null,out=null,duckNode=null,mix=null,on=localStorage.getItem('music.mute')!=='1',volume=+(localStorage.getItem('music.volume')??.6)
let lastCtx=null,dead=false
const tracks={},info={state:'',want:'',forced:null,lastBattle:-1e9,lastBoss:-1e9,clock:0,scene:false,menu:false,ducked:false}
export const music=info

function context(){
 if(ac)return ac
 ac=new AudioContext();out=ac.createGain();duckNode=ac.createGain();mix=ac.createGain()
 mix.connect(duckNode);duckNode.connect(out);out.connect(ac.destination);out.gain.value=on?volume:0
 for(const [name,t] of Object.entries(TRACKS)){
  const g=ac.createGain();g.gain.value=0;g.connect(mix);const k=tracks[name]={...t,name,gain:g,target:0,offset:0,stoppedAt:-1e9,playing:false}
  if(t.stream){const a=new Audio();a.src=t.src;a.loop=!t.once;a.preload=t.once?'none':'auto';k.el=a;if(t.once)a.addEventListener('ended',()=>{if(under.piece)over(ROAD.next[0]+Math.random()*(ROAD.next[1]-ROAD.next[0]))});ac.createMediaElementSource(a).connect(g)}
  else k.ready=fetch(t.src).then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(b=>{k.buffer=b;if(k.target>0&&!k.playing)start(k)}).catch(e=>console.warn('music: could not load',t.src,e.message))
 }
 return ac
}
// The first click or key starts sound if the window was not allowed to play before it.
function wake(){context();if(ac.state==='suspended')ac.resume()}
addEventListener('pointerdown',wake,true);addEventListener('keydown',wake,true)

function ramp(param,to,seconds){const t=ac.currentTime;param.cancelScheduledValues(t);param.setValueAtTime(param.value,t);param.linearRampToValueAtTime(to,t+Math.max(.02,seconds))}
function start(k){
 if(k.playing)return
 if(k.el){k.playing=true;k.el.play().catch(()=>{k.playing=false});return}
 if(!k.buffer)return
 // Battle and boss start from the top unless they stopped only a moment ago.
 const from=k.name==='wander'||ac.currentTime-k.stoppedAt<RESUME_WITHIN?k.offset%k.buffer.duration:0
 const s=ac.createBufferSource();s.buffer=k.buffer;s.loop=true;s.connect(k.gain);s.start(0,from);k.src=s;k.began=ac.currentTime-from;k.playing=true
}
function stop(k){
 if(!k.playing)return;k.playing=false;k.stoppedAt=ac.currentTime
 if(k.el){k.el.pause();return}
 k.offset=ac.currentTime-k.began;try{k.src.stop()}catch{}k.src.disconnect();k.src=null
}
// Fade every track toward its share of the chosen state.
function choose(state){
 if(!ac||state===info.state)return
 info.state=state;const seconds=FADE[state]??2
 for(const k of Object.values(tracks)){
  const want=k.name===(TRACK_OF[state]||state)?k.level:0;if(want===k.target)continue;k.target=want
  clearTimeout(k.off)
  if(want>0){start(k);ramp(k.gain.gain,want,seconds)}
  else{ramp(k.gain.gain,0,seconds);k.off=setTimeout(()=>{if(k.target===0)stop(k)},seconds*1000+120)}
 }
}
// Burned and occupied places carry the theme of the broken oath: the battle track, faded in slowly.
// rise: he gets up at the end of the opening. The same track, from the top, at once, and not held down by the scene.
const TRACK_OF={oath:'battle',rise:'battle'}
const grim=new Map(wilds.map(w=>[w.name,w.kind]))
function inGrim(land,p){for(const d of land?.defs||[]){const k=grim.get(d.id);if(!k||(k==='village'&&game.flags['free:'+d.id]))continue;if(k!=='massacre'&&k!=='village')continue;if(Math.hypot(d.x-p.x,d.z-p.z)<d.r+4)return d.id}return null}
// ---- under way
const under={piece:null,last:null,walked:0,need:ROAD.first,land:null,at:null,played:{}}
function over(need){under.last=under.piece;under.piece=null;under.walked=0;under.need=need}
// A piece begins: the one of this land, or its second one if that was the last you heard.
function begin(id){const l=OF[id]||OF.plains,n=l[0]===under.last?l[1]:l[0],k=tracks.road;if(!k)return;under.piece=n;under.played[n]=info.clock
 k.level=ROADS[n];k.playing=false;k.target=-1;k.gain.gain.cancelScheduledValues(0);k.gain.gain.value=0;k.el.pause();k.el.src='music/road-'+n+'.ogg';k.el.currentTime=0;if(info.state==='road')info.state=''}
function road(dt,{fight,land,player,film}){
 if(under.piece)return true;if(!land||!player)return false
 const p=player.pos,a=under.at;under.at={x:p.x,z:p.z};const id=landAt(p.x,p.z)?.id
 if(id!==under.land){const first=under.land===null;under.land=id;const own=OF[id]?.[0];if(!first&&own&&own!==under.last&&info.clock-(under.played[own]??-1e9)>ROAD.fresh)under.need=Math.min(under.need,under.walked+ROAD.land)}
 const v=a?Math.hypot(p.x-a.x,p.z-a.z)/Math.max(dt,1e-3):0;if(v>1.1&&v<40)under.walked+=dt
 if(under.walked<under.need||land.quiet||land.staged||film?.on||land.world?.hush||info.menu)return false
 if(fight?.enemies.some(e=>e.dead===undefined&&!e.ally&&Math.hypot(e.pos.x-p.x,e.pos.z-p.z)<24))return false
 begin(id);return true
}
function level(){if(!ac)return;if(dead){ramp(duckNode.gain,0,.35);return}const v=(info.scene&&info.forced!=='rise'?SCENE:1)*(info.menu?MENU:1)*(info.ducked?DUCK:1);ramp(duckNode.gain,v,info.ducked?.25:info.scene?2:.8)}

// What should be playing now. ctx: {fight,hud,land,player,menu,film}.
function want(dt,{fight,hud,land,player,film}){
 info.clock+=dt
 if(info.forced)return info.forced
 if(!document.querySelector('#title')?.hidden)return 'title'
 if(player?.dead){if(under.piece)over(ROAD.broken);return 'silent'}
 const foe=hud?.foe,boss=(foe&&foe.dead===undefined&&foe.aware)||fight?.hostile.some(e=>e.rank.boss)
 if(boss)info.lastBoss=info.clock
 if(info.clock-info.lastBoss<HOLD_BOSS){if(under.piece)over(ROAD.broken);return 'boss'}
 if(fight?.near(player.pos,BATTLE_RANGE))info.lastBattle=info.clock
 if(info.clock-info.lastBattle<HOLD_BATTLE){if(under.piece)over(ROAD.broken);return 'battle'}
 info.place=inGrim(land,player.pos)
 if(info.place){if(under.piece)over(ROAD.broken);return 'oath'}
 return road(dt,{fight,land,player,film})?'road':'wander'
}
export function update(dt,ctx){
 lastCtx=ctx;const w=want(dt,ctx);info.want=w;if(ac)choose(w)
 const scene=!!(ctx.film?.on||ctx.land?.staged),menu=!!ctx.menu?.open
 if(scene!==info.scene||menu!==info.menu){info.scene=scene;info.menu=menu;level()}
}
// The menu stops the game loop, so check it on a slow clock too.
setInterval(()=>{if(lastCtx&&!!lastCtx.menu?.open!==info.menu){info.menu=!!lastCtx.menu.open;level()}},250)

// The other world (sharingan.js): no music in it at all.
export function still(v){dead=!!v;level()}
// Lower the music under a voice line. duck(true) when it starts, duck(false) when it ends.
export function duck(v){info.ducked=!!v;level()}
// Force a state for a scripted scene: 'wander', 'battle', 'boss', 'title' or 'silent'. set(null) hands back.
export function set(state){info.forced=state||null;if(ac&&state==='rise')choose(state);level()}
export function mute(v=on){on=!v;localStorage.setItem('music.mute',on?'0':'1');if(ac)ramp(out.gain,on?volume:0,.4);return !on}
export function setVolume(v){volume=Math.max(0,Math.min(1,v));localStorage.setItem('music.volume',volume);if(ac&&on)ramp(out.gain,volume,.3)}
export const tracks_=()=>tracks
// For tests: the live gains of every track.
export function gains(){return Object.fromEntries(Object.values(tracks).map(k=>[k.name,+k.gain.gain.value.toFixed(3)]))}
export function debug(){return {piece:under.piece,walked:+under.walked.toFixed(1),need:+under.need.toFixed(1),last:under.last,state:info.state,want:info.want,place:info.place,running:ac?.state,duck:duckNode&&+duckNode.gain.value.toFixed(2),out:out&&+out.gain.value.toFixed(2),gains:gains(),playing:Object.values(tracks).filter(k=>k.playing).map(k=>k.name),wanderAt:tracks.wander?.el&&+tracks.wander.el.currentTime.toFixed(1)}}

addEventListener('keydown',e=>{if(!keyIs(e.code,'music')||e.repeat||e.ctrlKey||e.metaKey)return;const m=mute();const t=document.createElement('div');t.className='toast';t.textContent=m?'Music off  ·  N':'Music on  ·  N';document.querySelector('#toasts')?.append(t);setTimeout(()=>t.classList.add('off'),1800);setTimeout(()=>t.remove(),2600)})
// Try to start at once: Electron usually allows sound without a click. If not, wake() does it later.
context();if(ac.state==='suspended')ac.resume().catch(()=>{})
