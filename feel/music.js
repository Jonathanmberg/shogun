// Adaptive music. Wander, battle and boss, each on its own gain, crossfaded with Web Audio.
// game.js calls update(dt, ctx) every step. Others may call duck(on) while a voice line plays
// and set(state) to force a state for a scripted scene (set(null) gives control back).
// N mutes and unmutes. The volume is kept in localStorage.

// Which file plays where. Swap a file here; nothing else needs to change.
// Long tracks stream through an <audio> element. Short loops are decoded for gapless looping.
// level evens out the loudness of the files (measured mean volume, aimed at about -18 dB).
import {wilds} from './territories.js'
import {state as game} from './state.js'
import {is as keyIs} from './keys.js'
const TRACKS={
 wander:{src:'music/wander.ogg',stream:true,level:.7},        // Walking: an hour of koto, flute and a far drum. Original, made by tools/compose.mjs
 battle:{src:'music/main-theme.ogg',level:1},              // The Broken Oath (Codex main theme)
 boss:{src:'music/night-watch.ogg',level:.86},              // Night Watch (Codex: drums, for boss encounters)
 title:{src:'music/title.mp3',stream:true,level:1}                     // Home screen: Night Watch, then The Broken Oath, looping (made from the two files)
}
// Seconds to fade in each state. Leaving battle for wander is slow on purpose.
const FADE={rise:.12,oath:3,battle:1.5,boss:1.2,wander:4,title:2,silent:2.5}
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
  if(t.stream){const a=new Audio();a.src=t.src;a.loop=true;a.preload='auto';k.el=a;ac.createMediaElementSource(a).connect(g)}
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
function level(){if(!ac)return;if(dead){ramp(duckNode.gain,0,.35);return}const v=(info.scene&&info.forced!=='rise'?SCENE:1)*(info.menu?MENU:1)*(info.ducked?DUCK:1);ramp(duckNode.gain,v,info.ducked?.25:info.scene?2:.8)}

// What should be playing now. ctx: {fight,hud,land,player,menu,film}.
function want(dt,{fight,hud,land,player,film}){
 info.clock+=dt
 if(info.forced)return info.forced
 if(!document.querySelector('#title')?.hidden)return 'title'
 if(player?.dead)return 'silent'
 const foe=hud?.foe,boss=(foe&&foe.dead===undefined&&foe.aware)||fight?.hostile.some(e=>e.rank.boss)
 if(boss)info.lastBoss=info.clock
 if(info.clock-info.lastBoss<HOLD_BOSS)return 'boss'
 if(fight?.near(player.pos,BATTLE_RANGE))info.lastBattle=info.clock
 if(info.clock-info.lastBattle<HOLD_BATTLE)return 'battle'
 info.place=inGrim(land,player.pos)
 return info.place?'oath':'wander'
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
// For tests: the live gains of every track.
export function gains(){return Object.fromEntries(Object.values(tracks).map(k=>[k.name,+k.gain.gain.value.toFixed(3)]))}
export function debug(){return {state:info.state,want:info.want,place:info.place,running:ac?.state,duck:duckNode&&+duckNode.gain.value.toFixed(2),out:out&&+out.gain.value.toFixed(2),gains:gains(),playing:Object.values(tracks).filter(k=>k.playing).map(k=>k.name),wanderAt:tracks.wander?.el&&+tracks.wander.el.currentTime.toFixed(1)}}

addEventListener('keydown',e=>{if(!keyIs(e.code,'music')||e.repeat||e.ctrlKey||e.metaKey)return;const m=mute();const t=document.createElement('div');t.className='toast';t.textContent=m?'Music off  ·  N':'Music on  ·  N';document.querySelector('#toasts')?.append(t);setTimeout(()=>t.classList.add('off'),1800);setTimeout(()=>t.remove(),2600)})
// Try to start at once: Electron usually allows sound without a click. If not, wake() does it later.
context();if(ac.state==='suspended')ac.resume().catch(()=>{})
