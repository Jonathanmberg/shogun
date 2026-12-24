// The controller: DualSense, DualShock 4 or an Xbox pad, through the browser's own Gamepad API (no library).
// Polled every frame. Buttons become the same key and mouse events the keyboard and mouse send, so every screen and
// every system that asks "was dash pressed, is block held" works unchanged (keys.js names, game.js handlers). Two things
// are analog and go straight in: the left stick (game.js read(): walk at a small tilt, run at full) and the right stick
// (cam.turn, the mouse's own path, so every camera clamp still holds).
// Layout (Jonathan, 2026-12-23: "circle will be execution, x dash, block is still triangle, controls like any other game like this"):
// □ cut, ✕ dash, △ block (hold: raise the stance), ○ finish him, R2 use and talk, L2 a man on his knees, L2 + □ the dash attack ("must be something like
// l2 + square"), L1 sword magic, R1 change stance (hold: hide your face), R3 crouch, L3 eagle eye, d-pad ← ↑ → the three arts, ↓ what you carry, touchpad map, Options menu.
import {K,device,setFamily,onPad,padName,name as keyName} from './keys.js'
import {PADCAM} from './cam.js'

const DZ=.15,TRIG_ON=.2,TRIG_OFF=.12,HOLD=.45,REPEAT0=.34,REPEAT=.085
// Standard mapping button numbers.
const B={cross:0,circle:1,square:2,triangle:3,l1:4,r1:5,l2:6,r2:7,share:8,options:9,l3:10,r3:11,up:12,down:13,left:14,right:15,home:16,touch:17}
const num=(k,d)=>{const v=parseFloat(localStorage.getItem(k));return Number.isFinite(v)?v:d}
export const padOpts={
 get rumble(){return localStorage.getItem('pad.rumble')!=='0'},set rumble(v){localStorage.setItem('pad.rumble',v?'1':'0')},
 get look(){return num('pad.look',.5)},set look(v){localStorage.setItem('pad.look',v)},
 get invert(){return localStorage.getItem('pad.invert')==='1'},set invert(v){localStorage.setItem('pad.invert',v?'1':'0')}
}
// What the game reads: the left stick after the deadzone (x right, y back, as W/S go), its tilt 0..1, and the pad in use.
export const pad={x:0,y:0,tilt:0,rx:0,ry:0,index:-1,id:'',connected:false,auto:true,lost:false,frames:0}

// Radial deadzone, rescaled so the stick starts from zero at the edge of the deadzone (no jump), with a gentle curve.
export function dead(x,y,dz=DZ){const m=Math.hypot(x,y);if(m<=dz)return [0,0,0];const k=Math.min(1,(m-dz)/(1-dz));return [x/m*k,y/m*k,k]}
// A real stick is not a perfect one. It rests a little beside the middle (more so when it is worn), and when you let go of it, it springs past the middle for a
// moment, which would be a push the other way. Each stick gets one of these: raw in, honest out.
export function stick(){
 let cx=0,cy=0,rx=0,ry=0,rest=0,px=0,py=0,pt=9
 return {
  get at(){return [cx,cy]},
  read(x,y,dt){
   // It has not moved at all for a while, close to the middle: nobody is holding it. That is its middle from now on. (Sooner when that is nearer to a true zero.)
   if(Math.abs(x-rx)>.013||Math.abs(y-ry)>.013){rx=x;ry=y;rest=0}else{const m=Math.hypot(rx,ry);if((rest+=dt)>(m<Math.hypot(cx,cy)?.35:1.4)&&m<.21){const k=Math.min(1,dt*6);cx+=(rx-cx)*k;cy+=(ry-cy)*k}}
   let a=x-cx,b=y-cy;const m=Math.hypot(a,b)
   // Far over a moment ago, and now a little to the other side: it is springing back.
   pt+=dt;if(m>.55){px=a/m;py=b/m;pt=0}else if(pt<.14&&m<.45&&a*px+b*py<0)a=b=0
   return [a,b]
  }}
}
let LEFT=stick(),RIGHT=stick()
export function family(id=''){
 if(/045e|xbox|xinput/i.test(id))return 'xbox'
 if(/054c|dualsense|dualshock|wireless controller|playstation|ps[345]/i.test(id))return 'ps'
 return 'xbox' // 045e, Xbox, XInput, and any other standard pad: Xbox letters are the common case.
}

// ---- events the game already listens to
const KEYNAME={Space:' ',Enter:'Enter',Escape:'Escape',Tab:'Tab',ShiftLeft:'Shift',Minus:'-',Equal:'=',Backspace:'Backspace'}
const keyOf=c=>KEYNAME[c]||(/^Arrow/.test(c)?c:/^Key(.)$/.test(c)?c.slice(3).toLowerCase():/^Digit(\d)$/.test(c)?c.slice(5):c)
const target=()=>document.activeElement&&document.activeElement!==document.documentElement?document.activeElement:document.body
export function key(type,code,o={}){const e=new KeyboardEvent(type,{code,key:keyOf(code),bubbles:true,cancelable:true,repeat:!!o.repeat,shiftKey:!!o.shift});target().dispatchEvent(e);return e}
const tap=(code,o)=>{key('keydown',code,o);key('keyup',code,o)}
function mouse(type,button){const f=window.feel,el=f?.canvas||document.body,e=new MouseEvent(type,{button,buttons:type==='mousedown'?(button===2?2:1):0,bubbles:true,cancelable:true,clientX:innerWidth/2,clientY:innerHeight/2});el.dispatchEvent(e)}

// ---- where we are: playing, or a screen that wants arrows and Enter
const vis=s=>{const e=document.querySelector(s);return !!e&&!e.hidden}
export function mode(){
 const f=window.feel;if(!f||vis('#title')||vis('#endcard')||vis('#strike'))return 'ui'
 if(f.pause?.open||f.menu?.open||f.hud?.next&&!f.hud.free||f.land?.reading||f.film?.on)return 'ui'
 return 'game'
}

// ---- per button: what it sent, so a release always matches its press even if the screen changed in between.
const down=new Map() // button -> {t, mode, up:fn, held:fn(dt,t), fired}
// L2 is down this moment, and it has been the first half of L2 + □.
let trigger=false,joined=false
let sneakOn=false,was='ui',picked=false,stickDir=null,uiDir=null,uiT=0,turnT=0,lostAt=0,pausedByUs=false,rumbleWrapped=false
function release(i){const s=down.get(i);if(!s)return;down.delete(i);s.up?.()}
function letGo(){for(const i of [...down.keys()])release(i);setStick(null);pad.x=pad.y=pad.tilt=pad.rx=pad.ry=0}
function releaseAll(){letGo();if(sneakOn){sneakOn=false;key('keyup',K.sneak)}}

// A tap that turns into something else when held: tap fires on release, hold fires once at HOLD seconds.
const tapHold=(onTap,onHold)=>({held(dt,t){if(!this.fired&&t>=HOLD){this.fired=true;onHold()}},up(){if(!this.fired)onTap()}})
const plain=code=>({start(){key('keydown',code)},up(){key('keyup',code)}}),once=(...c)=>({start(){tap(...c)}})

// What Multikill writes over their heads for a pad, and the button that answers it (multikill.js). As many as it can ask for.
const FACE=[[B.left,'tech1'],[B.up,'tech2'],[B.right,'tech3'],[B.down,'item'],[B.square,'attack'],[B.triangle,'block'],[B.circle,'back'],[B.cross,'ok'],[B.r1,'next']]
export const faces=()=>FACE.map(([,a])=>padName(a))
function gameButton(i){
 const f=window.feel,hud=f?.hud,multi=f?.fight?.multi
 if(i===B.home)return {start:halt}
 if(multi?.on){const n=FACE.find(q=>q[0]===i);return n?{start(){multi.press(padName(n[1]))}}:null}
 // You lie dead: ✕ gets you up.
 if(f?.player?.dead)return i===B.cross||i===B.r2?plain(K.interact):i===B.options?tapHold(()=>tap(K.menu),()=>tap('Escape')):null
 // Two men talking before they fight (stare.js): ✕ ends it as the cut does.
 if(f?.land?.stare?.on&&i===B.cross)return {start(){mouse('mousedown',0)},up(){mouse('mouseup',0)}}
 // A talk you can walk out of: the d-pad picks, ✕ takes it or goes on, the stick still walks.
 if(hud?.free&&hud.next){if(i===B.cross)return once('Enter');if(i===B.circle&&hud.choices&&hud.outs)return once('Escape');if(hud.choices&&(i===B.up||i===B.down))return once(i===B.up?'ArrowUp':'ArrowDown')}
 // The two answers over a man on his knees: their own buttons work at once. ✕ is a dash until the d-pad has picked one, so nobody answers by dashing.
 if(!vis('#mercy'))picked=false
 else if(i===B.up||i===B.down)return {start(){picked=true;tap(i===B.up?'ArrowUp':'ArrowDown')}}
 else if(i===B.cross&&picked)return {start(){picked=false;tap('Enter')}}
 switch(i){
  case B.cross:return plain(K.dash)
  case B.r2:return plain(K.interact)
  case B.circle:return plain(K.finish)
  // Over a man on his knees L2 answers at once. Anywhere else it waits for □, and alone it does its own work when you let go.
  case B.l2:return vis('#mercy')||f?.land?.staged?plain(K.rift):{up(){const j=joined;joined=false;if(!j&&this.t<.6&&!vis('#mercy'))tap(K.rift)}}
  case B.l3:return plain(K.eagle)
  case B.up:return plain(K.tech2)
  case B.left:return plain(K.tech1)
  case B.right:return plain(K.tech3)
  // L2 + □: past him with the blade out, standing or crouched.
  case B.square:return trigger&&f?.player?{start(){joined=true;const p=f.player;p.low=true;try{mouse('mousedown',0)}finally{p.low=false}mouse('mouseup',0)}}:{start(){mouse('mousedown',0)},up(){mouse('mouseup',0)}}
  // △ only blocks. L1 held raises the sword (the right mouse button's stance), and □ then is the stance cut. A short press of L1 is not a block.
  case B.triangle:return {start(){key('keydown',K.block)},up(){key('keyup',K.block)}}
  case B.l1:return {start(){mouse('mousedown',2)},up(){const p=window.feel?.player;if(p&&p.poisedAt<.18)p.poisedAt=.18;mouse('mouseup',2)}}
  case B.r1:return tapHold(()=>tap(K.stance),()=>tap(K.hide))
  case B.down:return tapHold(()=>tap(K.item),()=>{dispatchEvent(new WheelEvent('wheel',{deltaY:100}));this_repeat(B.down)})
  case B.share:case B.touch:return tapHold(()=>tap(K.map),()=>tap(K.camera))
  case B.options:return tapHold(()=>tap(K.menu),()=>tap('Escape'))
  // R3: crouch on, crouch off (RDR2). The Shift key stays down while crouched.
  case B.r3:return {start(){sneakOn=!(sneakOn&&f?.held?.has(K.sneak));key(sneakOn?'keydown':'keyup',K.sneak)}}
 }
 return null
}
// Held ↓ keeps turning the pouch, one item a half second.
function this_repeat(i){const s=down.get(i);if(!s)return;s.every=.5;s.held=function(dt){this.every-=dt;if(this.every<=0){this.every=.5;dispatchEvent(new WheelEvent('wheel',{deltaY:100}))}}}

function uiButton(i){
 const f=window.feel,menu=f?.menu,tab=menu?.open?menu.tab:-1
 // A letter in your hands: ✕ or ○ puts it down, △ goes where it leads. (Never ✕: that would change what you are after by reflex.)
 if(f?.land?.reading)return [B.cross,B.circle,B.options].includes(i)?once('Escape'):i===B.triangle?once('KeyF'):null
 // The golden pictures: ✕ turns to the next. ○ or Options held leaves all of them, so a thumb at rest never throws the story away.
 if(f?.film?.on)return i===B.cross?once('Enter'):i===B.circle||i===B.options?tapHold(()=>{},()=>tap('Escape')):null
 // The mark that closes in at the anvil: any of the four.
 if(vis('#strike'))return [B.cross,B.circle,B.square,B.triangle].includes(i)?once('Enter'):null
 // The map: the d-pad goes from point to point.
 if(tab===1&&i>=B.up&&i<=B.right)return {start(){menu.chart.jump(i===B.right?1:i===B.left?-1:0,i===B.down?1:i===B.up?-1:0)}}
 switch(i){
  case B.cross:return {start(){tap('Enter')}}
  case B.circle:return {start(){tap('Escape')}}
  case B.l1:return tab>=0?{start(){tap('KeyQ')}}:null
  case B.r1:return tab>=0?{start(){tap('KeyE')}}:null
  // Gear: △ is the next look of the First Shogun's armor. Map: △ takes the mark away; L2 and R2 zoom (poll, as far as you press them).
  case B.triangle:return tab===0?{start(){tap('Period')}}:tab===1?{start(){tap('KeyX')}}:null
  case B.share:case B.touch:return tab>=0?{start(){tap(K.map)}}:null
  // Options leaves the menu and the pause, with whatever page is open in it.
  case B.options:return {start(){if(menu?.open)tap(K.menu);else if(f?.pause?.open)f.pause.toggle(false)}}
 }
 return null
}

// ---- the sticks
function setStick(d){ // game mode: the left stick also sends W A S D edges (campfire stands up, the canoe steers, the rock notices)
 const want=d?[d.y<-.35&&K.up,d.y>.35&&K.down,d.x<-.35&&K.left,d.x>.35&&K.right].filter(Boolean):[],had=stickDir||[]
 for(const c of had)if(!want.includes(c))key('keyup',c)
 for(const c of want)if(!had.includes(c))key('keydown',c)
 stickDir=want.length?want:null
}
function uiNav(dx,dy,dt){
 const dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'ArrowRight':dx<0?'ArrowLeft':null):(dy>0?'ArrowDown':dy<0?'ArrowUp':null)
 if(dir!==uiDir){uiDir=dir;uiT=REPEAT0;if(dir)tap(dir);return}
 if(dir&&(uiT-=dt)<=0){uiT=REPEAT;key('keydown',dir,{repeat:false});key('keyup',dir)}
}

// ---- input from a real keyboard or mouse switches the prompts back
let moved=0,movedAt=0,mx=null,my=null
// Not on the Controls page itself: there the keys and the mouse are choosing the family.
const choosing=()=>!!document.querySelector('.opts.famsel')
addEventListener('keydown',e=>{if(e.isTrusted&&!choosing())setFamily('pc')},true)
addEventListener('mousedown',e=>{if(e.isTrusted&&!choosing())setFamily('pc')},true)
addEventListener('mousemove',e=>{const dx=e.movementX||(mx==null?0:e.clientX-mx),dy=e.movementY||(my==null?0:e.clientY-my);mx=e.clientX;my=e.clientY
 if(!e.isTrusted||!onPad()||choosing())return;const n=performance.now();if(n-movedAt>300)moved=0;movedAt=n;moved+=Math.abs(dx)+Math.abs(dy);if(moved>40)setFamily('pc')},true)
addEventListener('wheel',e=>{if(e.isTrusted)setFamily('pc')},true)

// ---- connection
const list=()=>[...(navigator.getGamepads?.()||[])].filter(g=>g&&g.connected!==false)
addEventListener('gamepadconnected',()=>{pad.connected=true;if(pad.lost)found()})
addEventListener('gamepaddisconnected',e=>{if(!list().length||e.gamepad?.index===pad.index)gone()})
function gone(){
 if(pad.lost||!pad.connected)return;pad.connected=false;releaseAll()
 if(!onPad())return // the pad was not what you played with: nothing to stop
 pad.lost=true;lostAt=performance.now();notice(true)
 const f=window.feel;if(f&&mode()==='game'&&!f.land?.staged){tap('Escape');pausedByUs=!!f.pause?.open}
}
function found(){pad.lost=false;notice(false);const f=window.feel;if(pausedByUs&&f?.pause?.open)f.pause.toggle(false);pausedByUs=false}
function notice(on){
 let n=document.querySelector('#padlost')
 if(!n){n=document.createElement('div');n.id='padlost';n.hidden=true;n.innerHTML='<b>Controller disconnected</b><span>Reconnect it to play on.</span>';document.body.append(n)}
 n.hidden=!on
}

// ---- something else is in front. On a Mac the PS button can open the Games folder over the game: the fight waits, and the buttons belong to
// whatever is in front now. You stay crouched.
let behind=false,haltAt=-1e9
function halt(){const f=window.feel,n=performance.now();if(!onPad()||!f||n-haltAt<400||mode()!=='game'||f.land?.staged||f.hud?.talking)return;haltAt=n;tap('Escape')}
addEventListener('blur',()=>{behind=true;if(onPad()){letGo();halt()}})

// ---- the screen stays on. A computer does not count a pad as somebody being there, and would go dark in the middle of a fight.
const REST=600 // seconds after the last button before it may sleep again
let lock=null,asking=false,lastTouch=-1e9
function awake(){
 const on=onPad()&&performance.now()-lastTouch<REST*1000&&!document.hidden
 if(on&&!lock&&!asking&&navigator.wakeLock){asking=true;navigator.wakeLock.request('screen').then(l=>{lock=l;l.addEventListener('release',()=>{if(lock===l)lock=null})}).catch(()=>{}).finally(()=>{asking=false})}
 else if(!on&&lock){const l=lock;lock=null;l.release().catch(()=>{})}
}
setInterval(awake,2000)

// ---- rumble: light, a hit taken or a finisher, never anything else
export function rumble(strong=.35,weak=.25,ms=140){
 if(!padOpts.rumble||!onPad())return;const g=list().find(g=>g.index===pad.index);try{g?.vibrationActuator?.playEffect?.('dual-rumble',{duration:ms,strongMagnitude:strong,weakMagnitude:weak})}catch{}
}
function wrapRumble(f){
 if(rumbleWrapped||!f?.player||!f?.fight)return;rumbleWrapped=true
 const h=f.player.hurt.bind(f.player);f.player.hurt=(...a)=>{rumble(.32,.22,130);return h(...a)}
 const x=f.fight.execute.bind(f.fight);f.fight.execute=(...a)=>{const r=x(...a);if(r)rumble(.25,.35,180);return r}
}

// ---- every frame
export function poll(dt=1/60){
 const f=window.feel;wrapRumble(f);pad.frames++
 const pads=list()
 if(!pads.length){if(pad.connected)gone();return}
 if(!pad.connected){pad.connected=true;if(pad.lost)found()}
 // Whichever pad was used last. A pad that only rests does not take over, and neither does a second one while this one is in use
 // (a computer can list the same pad twice, and then the game would go back and forth between them).
 let g=pads.find(p=>p.index===pad.index)||pads[0]
 if(!active(g))for(const p of pads)if(p!==g&&active(p)){g=p;break}
 if(g.index!==pad.index){if(pad.index>=0)releaseAll();pad.index=g.index;LEFT=stick();RIGHT=stick()}
 pad.id=g.id
 const ax=g.axes||[],bt=g.buttons||[],[lx,ly,lt]=dead(...LEFT.read(ax[0]||0,ax[1]||0,dt)),[rx,ry,rt]=dead(...RIGHT.read(ax[2]||0,ax[3]||0,dt))
 const pressed=i=>{const b=bt[i];if(!b)return false;const v=typeof b==='object'?b.value??(b.pressed?1:0):b,was=down.has(i);if(i===B.l2||i===B.r2)return v>(was?TRIG_OFF:TRIG_ON);return typeof b==='object'?!!b.pressed||v>.5:v>.5}
 if(behind){
  if(!document.hasFocus()){if(down.size||stickDir)letGo();halt();return}
  // You are back. What you still hold closed the other window: it is no press in here.
  behind=false;was='ui';for(let i=0;i<bt.length;i++)if(pressed(i))down.set(i,{t:0})
 }
 let touched=lt>0||rt>0
 for(let i=0;i<bt.length;i++)if(pressed(i))touched=true
 // A pad family chosen in Options wins over the guess from the pad's name.
 if(touched&&!choosing())setFamily(['ps','xbox'].includes(localStorage.getItem('controls.pad'))?localStorage.getItem('controls.pad'):family(g.id))
 if(!onPad()&&!touched){pad.x=pad.y=pad.tilt=pad.rx=pad.ry=0;return}
 if(touched)lastTouch=performance.now()
 if(f?.cam)f.cam.pad=onPad()
 const m=mode()
 // The menu and the pause make the game forget what was held. You were crouched, so you still are; you do not lie down dead crouched.
 if(sneakOn&&f?.player?.dead){sneakOn=false;key('keyup',K.sneak)}
 if(m==='game'&&was==='ui'&&sneakOn&&!f?.held?.has(K.sneak))key('keydown',K.sneak)
 was=m
 // buttons
 trigger=pressed(B.l2);if(!trigger&&!down.has(B.l2))joined=false
 for(let i=0;i<bt.length;i++){
  const on=pressed(i),s=down.get(i)
  if(on&&!s){const a=(m==='game'?gameButton:uiButton)(i)||{};a.t=0;a.mode=m;down.set(i,a);a.start?.()}
  else if(on&&s){s.t+=dt;s.held?.(dt,s.t)}
  else if(!on&&s)release(i)
 }
 // the left stick (and the d-pad in screens)
 const dpx=(pressed(B.right)?1:0)-(pressed(B.left)?1:0),dpy=(pressed(B.down)?1:0)-(pressed(B.up)?1:0)
 if(m==='game'){
  uiDir=null;pad.x=lx;pad.y=ly;pad.tilt=lt;setStick(lt?{x:lx,y:ly}:null)
  // the right stick turns the camera: gentle near the middle, a little faster when you keep it all the way over (cam.js gives it weight).
  pad.rx=rx;pad.ry=ry
  if(f?.cam?.want){
   turnT=rt>.9?Math.min(PADCAM.after+.5,turnT+dt):Math.max(0,turnT-dt*3)
   // A thumb never goes straight across: a little up or down on a long way round is not meant.
   const s=2**((padOpts.look-.5)*2)*(.4+.6*rt),lean=(v,o)=>Math.sign(v)*Math.max(0,Math.abs(v)-.2*Math.abs(o))/(1-.2*Math.min(1,Math.abs(o))),held=Math.max(0,turnT-PADCAM.after)/.5
   f.cam.padLook(lean(rx,ry)*PADCAM.yaw*s*(1+PADCAM.more*held),lean(padOpts.invert?-ry:ry,rx)*PADCAM.pitch*s,dt)
  }else{turnT=0;f?.cam?.padStop()}
 }else{
  if(stickDir)setStick(null);pad.x=pad.y=pad.tilt=pad.rx=pad.ry=0;f?.cam?.padStop?.()
  const menu=f?.menu,reading=!!f?.land?.reading,chart=menu?.open&&menu.tab===1&&!reading?menu.chart:null,trig=i=>{const b=bt[i];return typeof b==='object'?b?.value||0:b||0}
  // The map: the left stick moves the cross, the right one the sheet under it, and the triggers bring it closer as hard as you press (chart.js).
  if(chart){uiDir=null;chart.drive(lx,ly,rx,ry,trig(B.r2)-trig(B.l2),dt)}
  // Nothing to walk through while a picture is up or a letter is open (there both sticks turn the sheet).
  else if(f?.film?.on||vis('#strike')||reading)uiDir=null
  else{const nx=dpx||(Math.abs(lx)>.5?Math.sign(lx):0),ny=dpy||(Math.abs(ly)>.5?Math.sign(ly):0);uiNav(nx,ny,dt)}
  // The right stick scrolls a long page (the controls list, a journal entry, a letter).
  const roll=ry||(reading?ly||dpy*.7:0)
  if(roll){const el=[...document.querySelectorAll('#letter .paper,#pause section,#menu .about,#menu .paths,#inspect,.withopts .opts')].find(e=>e.offsetParent&&e.scrollHeight>e.clientHeight+2);if(el)el.scrollTop+=roll*900*dt}
 }
 if(f?.cam)f.cam.pad=onPad()
}
// Somebody is really playing with it: a button, or a stick well out of the middle (one that is worn never counts).
function active(g){const a=g.axes||[];return (g.buttons||[]).some(b=>b?.pressed)||Math.hypot(a[0]||0,a[1]||0)>.35||Math.hypot(a[2]||0,a[3]||0)>.35}

// While the pad plays: no mouse pointer, and body classes for the pad's look (style below).
function look(){const p=onPad();if(window.feel?.cam)window.feel.cam.pad=p;document.body.classList.toggle('pad',p);document.body.classList.toggle('pad-ps',device.family==='ps');document.body.classList.toggle('pad-xbox',device.family==='xbox')
 const u=document.querySelector('#use b');if(u)u.textContent=p?padName('interact'):labelOf('interact')
}
const labelOf=keyName
setTimeout(look)
addEventListener('padfamily',()=>{look();const f=window.feel,m=f?.menu;if(m?.open)m.draw();try{f?.land?.tech?.draw()}catch{};if(f?.hud?.hintRaw&&!document.querySelector('#hint').hidden)f.hud.hint(f.hud.hintRaw);if(f?.pause?.open&&/controls|how/.test(f.pause.page.className))f.pause.show(f.pause.page.className)})
document.head.append(Object.assign(document.createElement('style'),{textContent:`
body.pad,body.pad *{cursor:none!important}
#padlost{position:fixed;left:50%;top:38%;transform:translateX(-50%);z-index:60;padding:16px 30px;background:#060b0cf2;border:1px dotted #7b8884;text-align:center;pointer-events:none}
#padlost b{display:block;font-weight:400;font-size:18px;letter-spacing:1px;color:#f0e2b4}#padlost span{display:block;margin-top:4px;font-size:13px;color:#b9b3a3}
`}))

// Its own loop, so the title, menus and pause (where the game loop rests) answer the pad too.
let prev=performance.now()
function loop(t){const dt=Math.min(.1,(t-prev)/1000);prev=t;if(pad.auto)try{poll(dt)}catch(e){if(!loop.failed){loop.failed=true;console.error('Pad failed:',e)}}requestAnimationFrame(loop)}
requestAnimationFrame(loop)
if(typeof window!=='undefined')window.pad=pad,window.padPoll=poll
