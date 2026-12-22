// The controller: DualSense, DualShock 4 or an Xbox pad, through the browser's own Gamepad API (no library).
// Polled every frame. Buttons become the same key and mouse events the keyboard and mouse send, so every screen and
// every system that asks "was dash pressed, is block held" works unchanged (keys.js names, game.js handlers). Two things
// are analog and go straight in: the left stick (game.js read(): walk at a small tilt, run at full) and the right stick
// (cam.turn, the mouse's own path, so every camera clamp still holds).
// Layout: □ cut, R2 dash, ✕ use, △ block (hold: raise the stance), R3 crouch, R1 finish, L1 sword magic, L2 a man on his knees.
import {K,device,setFamily,onPad,padName,name as keyName} from './keys.js'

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
 const f=window.feel;if(!f||vis('#title'))return 'ui'
 if(f.pause?.open||f.menu?.open||f.hud?.next&&!f.hud.free||f.land?.reading||f.film?.on)return 'ui'
 return 'game'
}

// ---- per button: what it sent, so a release always matches its press even if the screen changed in between.
const down=new Map() // button -> {t, mode, up:fn, held:fn(dt,t), fired}
let sneakOn=false,last=0,stickDir=null,uiDir=null,uiT=0,turnT=0,lostAt=0,pausedByUs=false,rumbleWrapped=false
function release(i){const s=down.get(i);if(!s)return;down.delete(i);s.up?.()}
function releaseAll(){for(const i of [...down.keys()])release(i);setStick(null);if(sneakOn){sneakOn=false;key('keyup',K.sneak)}pad.x=pad.y=pad.tilt=pad.rx=pad.ry=0}

// A tap that turns into something else when held: tap fires on release, hold fires once at HOLD seconds.
const tapHold=(onTap,onHold)=>({held(dt,t){if(!this.fired&&t>=HOLD){this.fired=true;onHold()}},up(){if(!this.fired)onTap()}})
const plain=code=>({start(){key('keydown',code)},up(){key('keyup',code)}})

function gameButton(i){
 const f=window.feel
 switch(i){
  case B.r2:return plain(K.dash)
  case B.cross:return plain(K.interact)
  case B.r1:return plain(K.finish)
  case B.l2:return plain(K.rift)
  case B.l3:return plain(K.eagle)
  // A choice in a talk you can walk out of: the d-pad picks, ✕ takes it, the stick still walks.
  case B.up:return f?.hud?.free&&f.hud.choices||vis('#mercy')?{start(){tap('ArrowUp')}}:plain(K.tech2)
  case B.left:return plain(K.tech1)
  case B.right:return plain(K.tech3)
  case B.square:return {start(){mouse('mousedown',0)},up(){mouse('mouseup',0)}}
  // △: block at once; still held after a moment, the sword rises (the right mouse button's stance). Letting go then is not a second block.
  case B.triangle:return {start(){key('keydown',K.block)},held(dt,t){if(!this.poised&&t>.18){this.poised=true;mouse('mousedown',2)}},up(){if(this.poised){const p=window.feel?.player;if(p&&p.poisedAt<.18)p.poisedAt=.18;mouse('mouseup',2)}key('keyup',K.block)}}
  case B.circle:return tapHold(()=>tap(K.stance),()=>tap(K.hide))
  case B.l1:return tapHold(()=>tap(K.magic),()=>tap(K.magic,{shift:true}))
  case B.down:if(f?.hud?.free&&f.hud.choices||vis('#mercy'))return {start(){tap('ArrowDown')}};return tapHold(()=>tap(K.item),()=>{dispatchEvent(new WheelEvent('wheel',{deltaY:100}));this_repeat(B.down)})
  case B.share:case B.touch:return tapHold(()=>tap(K.map),()=>tap(K.camera))
  case B.options:return tapHold(()=>tap(K.menu),()=>tap('Escape'))
  // R3: crouch on, crouch off (RDR2). The Shift key stays down while crouched.
  case B.r3:return {start(){sneakOn=!sneakOn;key(sneakOn?'keydown':'keyup',K.sneak)}}
 }
 return null
}
// Held ↓ keeps turning the pouch, one item a half second.
function this_repeat(i){const s=down.get(i);if(!s)return;s.every=.5;s.held=function(dt){this.every-=dt;if(this.every<=0){this.every=.5;dispatchEvent(new WheelEvent('wheel',{deltaY:100}))}}}

function uiButton(i){
 const f=window.feel,menu=f?.menu,tab=menu?.open?menu.tab:-1
 switch(i){
  case B.cross:return {start(){tap('Enter')}}
  case B.circle:return {start(){tap('Escape')}}
  case B.l1:return tab>=0?{start(){tap('KeyQ')}}:null
  case B.r1:return tab>=0?{start(){tap('KeyE')}}:null
  // Gear: △ is the next look of the First Shogun's armor. Arts: □ △ R2 put the art in slot 1 2 3. Map: △ takes the mark away, L2/R2 zoom.
  case B.square:return tab===4?{start(){tap('Digit1')}}:null
  case B.triangle:return tab===4?{start(){tap('Digit2')}}:tab===0?{start(){tap('Period')}}:tab===1?{start(){tap('KeyX')}}:null
  case B.r2:return tab===4?{start(){tap('Digit3')}}:tab===1?{start(){tap('Equal')},held(dt,t){if(t>.3&&(this.z=(this.z||0)+dt)>.12){this.z=0;tap('Equal')}}}:null
  case B.l2:return tab===1?{start(){tap('Minus')},held(dt,t){if(t>.3&&(this.z=(this.z||0)+dt)>.12){this.z=0;tap('Minus')}}}:null
  case B.share:case B.touch:return tab>=0?{start(){tap(K.map)}}:null
  // Options leaves any screen: the menu, the pause (with its pages), a scene (skip).
  case B.options:return {start(){if(menu?.open)tap(K.menu);else if(f?.pause?.open)f.pause.toggle(false);else if(f?.film?.on)tap('Escape')}}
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
 // Whichever pad was used last. A pad that only rests does not take over.
 let g=pads.find(p=>p.index===pad.index)||pads[0]
 for(const p of pads)if(p!==g&&active(p)){g=p;break}
 if(g.index!==pad.index){if(pad.index>=0)releaseAll();pad.index=g.index}
 pad.id=g.id
 const ax=g.axes||[],bt=g.buttons||[],[lx,ly,lt]=dead(ax[0]||0,ax[1]||0),[rx,ry,rt]=dead(ax[2]||0,ax[3]||0)
 const pressed=i=>{const b=bt[i];if(!b)return false;const v=typeof b==='object'?b.value??(b.pressed?1:0):b,was=down.has(i);if(i===B.l2||i===B.r2)return v>(was?TRIG_OFF:TRIG_ON);return typeof b==='object'?!!b.pressed||v>.5:v>.5}
 let touched=lt>0||rt>0
 for(let i=0;i<bt.length;i++)if(pressed(i))touched=true
 // A pad family chosen in Options wins over the guess from the pad's name.
 if(touched&&!choosing())setFamily(['ps','xbox'].includes(localStorage.getItem('controls.pad'))?localStorage.getItem('controls.pad'):family(g.id))
 if(!onPad()&&!touched){pad.x=pad.y=pad.tilt=pad.rx=pad.ry=0;return}
 if(f?.cam)f.cam.pad=onPad()
 const m=mode()
 // buttons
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
  // the right stick turns the camera: a curve for fine aim, a little acceleration when held over.
  pad.rx=rx;pad.ry=ry
  if(rt>0&&f?.cam?.want){
   turnT=rt>.85?Math.min(1,turnT+dt/.35):Math.max(0,turnT-dt*3)
   const s=2**((padOpts.look-.5)*2),curve=rt*(.55+.45*rt),yaw=2.6*s*curve*(1+.45*turnT),pitch=1.3*s*curve
   f.cam.padTurn(rx/rt*yaw*dt,(padOpts.invert?-ry:ry)/rt*pitch*dt)
  }else turnT=0
 }else{
  if(stickDir)setStick(null);pad.x=pad.y=pad.tilt=pad.rx=pad.ry=0
  const nx=dpx||(Math.abs(lx)>.5?Math.sign(lx):0),ny=dpy||(Math.abs(ly)>.5?Math.sign(ly):0)
  uiNav(nx,ny,dt)
  // The right stick scrolls a long page (the controls list, a journal entry, a letter).
  if(Math.abs(ry)>0){const el=[...document.querySelectorAll('#pause section,#menu .about,#menu .paths,#talk.letter,#inspect')].find(e=>e.offsetParent&&e.scrollHeight>e.clientHeight+2);if(el)el.scrollTop+=ry*900*dt}
 }
 if(f?.cam)f.cam.pad=onPad()
}
function active(g){const a=g.axes||[];return (g.buttons||[]).some(b=>b?.pressed)||dead(a[0]||0,a[1]||0)[2]>0||dead(a[2]||0,a[3]||0)[2]>0}

// While the pad plays: no mouse pointer, and body classes for the pad's look (style below).
function look(){const p=onPad();if(window.feel?.cam)window.feel.cam.pad=p;document.body.classList.toggle('pad',p);document.body.classList.toggle('pad-ps',device.family==='ps');document.body.classList.toggle('pad-xbox',device.family==='xbox')
 const u=document.querySelector('#use b');if(u)u.textContent=p?padName('interact'):labelOf('interact')
 const w=document.querySelector('#power b');if(w)w.textContent=p?padName('magic'):labelOf('magic')}
const labelOf=keyName
setTimeout(look)
addEventListener('padfamily',()=>{look();const f=window.feel,m=f?.menu;if(m?.open)m.draw();try{f?.land?.tech?.draw()}catch{};if(f?.hud?.hintRaw&&!document.querySelector('#hint').hidden)f.hud.hint(f.hud.hintRaw);if(f?.pause?.open&&/controls|how/.test(f.pause.page.className))f.pause.show(f.pause.page.className)})
document.head.append(Object.assign(document.createElement('style'),{textContent:`
body.pad,body.pad *{cursor:none!important}
#padlost{position:fixed;left:50%;top:38%;transform:translateX(-50%);z-index:60;padding:16px 30px;background:#060b0cf2;border:1px dotted #7b8884;text-align:center;pointer-events:none}
#padlost b{display:block;font-weight:400;font-size:18px;letter-spacing:1px;color:#f0e2b4}#padlost span{display:block;margin-top:4px;font-size:13px;color:#b9b3a3}
body.pad #page.map .sheet::after{content:"+";position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font-size:26px;color:#f0e2b4;text-shadow:0 0 6px #000;pointer-events:none}
`}))

// Its own loop, so the title, menus and pause (where the game loop rests) answer the pad too.
let prev=performance.now()
function loop(t){const dt=Math.min(.1,(t-prev)/1000);prev=t;if(pad.auto)try{poll(dt)}catch(e){if(!loop.failed){loop.failed=true;console.error('Pad failed:',e)}}requestAnimationFrame(loop)}
requestAnimationFrame(loop)
if(typeof window!=='undefined')window.pad=pad,window.padPoll=poll
