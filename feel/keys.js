// The keymap. Every key the game reads for play goes through here, so Options can change it.
// K.block is the code of the block key right now ('KeyF' by default). Arrows always move as well.
// Mouse buttons (cut, stance, the Rift with Shift) and the Shift modifiers are fixed.
const STORE='keys.v1'
export const ACTIONS=[
 ['up','Move forward','KeyW'],['down','Move back','KeyS'],['left','Move left','KeyA'],['right','Move right','KeyD'],
 ['dash','Dash','Space'],['block','Block','KeyF'],['sneak','Sneak','ShiftLeft'],['interact','Interact','KeyE'],
 ['finish','Finish him','KeyQ'],['magic','Blood magic','KeyR'],['rift','Humiliate or interrogate','KeyT'],
 ['tech1','Combat art 1','Digit1'],['tech2','Combat art 2','Digit2'],['tech3','Combat art 3','Digit3'],['item','Use item','KeyX'],
 ['eagle','Eagle eye','KeyV'],['stance','Change stance','KeyG'],['hide','Hide your face','KeyH'],['camera','Camera near or far','KeyC'],
 ['gear','Gear','KeyI'],['map','Map','KeyM'],['menu','Menu','Tab'],['music','Music on or off','KeyN']]
export const DEFAULTS=Object.fromEntries(ACTIONS.map(([a,,k])=>[a,k]))
export const K={...DEFAULTS}
try{Object.assign(K,JSON.parse(localStorage.getItem(STORE)||'{}'))}catch{}
for(const a in K)if(!(a in DEFAULTS))delete K[a]
const keep=()=>{try{localStorage.setItem(STORE,JSON.stringify(K))}catch{}}
// Keys that can never be bound: they run the screens.
export const RESERVED=new Set(['Escape','Enter','MetaLeft','MetaRight','ControlLeft','ControlRight','AltLeft','AltRight','CapsLock'])
// Bind a key. If another action had it, that action takes the old key of this one. Returns the action it swapped with.
export function bind(action,code){
 if(!(action in K)||RESERVED.has(code))return null
 const other=Object.keys(K).find(a=>a!==action&&K[a]===code);if(other)K[other]=K[action]
 K[action]=code;keep();return other||null
}
export function reset(){Object.assign(K,DEFAULTS);keep()}
// Is this key event the given action? Shift counts as either Shift, and arrows always move.
const ARROWS={up:'ArrowUp',down:'ArrowDown',left:'ArrowLeft',right:'ArrowRight'}
export function is(code,action){const k=K[action];if(code===k||code===ARROWS[action])return true;if(/^Shift/.test(k)&&/^Shift/.test(code))return true;if(/^Digit\d$/.test(k)&&code==='Numpad'+k.slice(5))return true;return false}
// Is the action held, given a set of held codes?
export function held(set,action){for(const c of set)if(is(c,action))return true;return false}
// A short readable name for a key code.
export function label(code){
 if(!code)return '—'
 const m={Space:'Space',ShiftLeft:'Shift',ShiftRight:'Right Shift',Tab:'Tab',Backquote:'`',Minus:'-',Equal:'=',BracketLeft:'[',BracketRight:']',Backslash:'\\',Semicolon:';',Quote:"'",Comma:',',Period:'.',Slash:'/',Backspace:'Backspace',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→'}
 if(m[code])return m[code];let r=/^Key([A-Z])$/.exec(code);if(r)return r[1];r=/^Digit(\d)$/.exec(code);if(r)return r[1];r=/^Numpad(.+)$/.exec(code);if(r)return 'Num '+r[1]
 return code
}
// ---- Which hands are on the game: 'pc' (keyboard and mouse), 'ps' (DualSense, DualShock) or 'xbox'. pad.js sets it from
// the last device touched; Options can set it too. Saved, so prompts start right. Every key label below follows it.
export const device={family:['pc','ps','xbox'].includes(localStorage.getItem('controls.family'))?localStorage.getItem('controls.family'):'pc'}
export function setFamily(f){if(!['pc','ps','xbox'].includes(f)||f===device.family)return false;device.family=f;try{localStorage.setItem('controls.family',f)}catch{}dispatchEvent(new CustomEvent('padfamily',{detail:f}));return true}
export const onPad=()=>device.family!=='pc'
// The pad layout (pad.js reads the same table). Text, never pictures: the HUD font draws them.
// Jonathan, 2026-12-23: circle executes, X dashes, triangle stays block, square cuts, "controls like any other game like this". So R2 uses and talks,
// R3 crouches, the touchpad is the map and ↓ is what you carry, as the big samurai games do it. prev, next, out and in are for the menus.
export const PAD={
 ps:{up:'L↑',down:'L↓',left:'L←',right:'L→',dash:'╳',block:'△',sneak:'R3',interact:'R2',finish:'○',magic:'L1',rift:'L2',tech1:'←',tech2:'↑',tech3:'→',item:'↓',
  eagle:'L3',stance:'R1',hide:'Hold R1',camera:'Hold TOUCHPAD',gear:'OPTIONS',map:'TOUCHPAD',menu:'OPTIONS',music:'Options',attack:'□',pause:'Hold OPTIONS',ok:'╳',back:'○',look:'R-stick',move:'L-stick',prev:'L1',next:'R1',out:'L2',in:'R2'},
 xbox:{up:'L↑',down:'L↓',left:'L←',right:'L→',dash:'A',block:'Y',sneak:'RS',interact:'RT',finish:'B',magic:'LB',rift:'LT',tech1:'←',tech2:'↑',tech3:'→',item:'↓',
  eagle:'LS',stance:'RB',hide:'Hold RB',camera:'Hold VIEW',gear:'MENU',map:'VIEW',menu:'MENU',music:'Options',attack:'X',pause:'Hold MENU',ok:'A',back:'B',look:'R-stick',move:'L-stick',prev:'LB',next:'RB',out:'LT',in:'RT'}}
export const padName=(a,f=device.family)=>(PAD[f]||PAD.ps)[a]||a
export const name=action=>onPad()?padName(action):label(K[action])
// Mouse words, said for the pad. Longest first.
const MOUSE=[[/Hold right click,? then click/gi,f=>'Hold '+padName('block',f)+', then '+padName('attack',f)],[/Shift (?:and|\+) right click/gi,f=>padName('rift',f)],
 [/Shift (?:and|\+) click/gi,f=>padName('sneak',f)+' then '+padName('attack',f)],[/Shift (?:and|\+) R\b/g,f=>'Hold '+padName('magic',f)],[/Hold right click/gi,f=>'Hold '+padName('block',f)],[/right click/gi,f=>padName('block',f)],
 [/Hold (?:the )?click/gi,f=>'Hold '+padName('attack',f)],[/\bclick(ing)?\b/gi,f=>padName('attack',f)],[/(Mouse )?wheel to choose/gi,f=>'Hold '+padName('item',f)+' to choose'],[/\bEsc\b/g,f=>padName('pause',f)]]
export const padWords=(s,f=device.family)=>MOUSE.reduce((t,[r,w])=>t.replace(r,()=>w(f)),s)
// Text written with the default keys ("<b>F</b> Block", "Hold E") shown with the keys bound now.
// Only inside <b>/<kbd> tags, or before the colon of a plain hint. Shift and mouse words stay: they are fixed.
const BY_LABEL={W:'up',A:'left',S:'down',D:'right',Space:'dash',F:'block',E:'interact',Q:'finish',R:'magic',T:'rift',1:'tech1',2:'tech2',3:'tech3',X:'item',V:'eagle',H:'hide',C:'camera',M:'map',Tab:'menu',N:'music',G:'stance',Shift:'sneak'}
const word=/\b(Space|Tab|[WASDFEQRTXVHCMNG123])\b/g,padWord=/\b(Space|Tab|Shift|[WASDFEQRTXVHCMNG123])\b/g
const swap=t=>t.replace(onPad()?padWord:word,w=>name(BY_LABEL[w]))
const asIs=()=>Object.keys(DEFAULTS).every(a=>K[a]===DEFAULTS[a])
export function keyText(s){
 if(s==null||typeof s!=='string')return s
 // The mouse words first, each behind a mark: an Xbox pad's own X and A are not the X and A of a keyboard.
 const said=[];if(onPad())s=MOUSE.reduce((t,[r,w])=>t.replace(r,()=>{said.push(w(device.family));return String.fromCharCode(0xE000+said.length-1)}),s)
 else if(asIs())return s
 if(/<(b|kbd)\b/.test(s))s=s.replace(/(<(b|kbd)\b[^>]*>)([^<]*)(<\/\2>)/g,(m,a,_,t,z)=>a+swap(t)+z)
 else{const i=s.indexOf(':');if(i>0&&i<16)s=swap(s.slice(0,i))+s.slice(i)}
 return said.length?s.replace(/[\uE000-\uE0FF]/g,c=>said[c.charCodeAt(0)-0xE000]):s
}
// A key's own small box (a skill preview, a letter): 'Q', 'Hold right click'.
export const keyCap=s=>keyText('<b>'+s+'</b>').slice(3,-4)
// A whole sentence that names keys among its words: what a skill or an art does.
export function sayKeys(s){
 if(!s||!onPad()&&asIs())return s
 if(onPad())s=s.replace('A digit flashes over each head in turn. Type them back','A button flashes over each head in turn. Press them back').replace(/(^|\. )Click an /g,(m,a)=>a+'Press '+padName('attack')+' on an ').replace(/(^|\. )Click\b/g,(m,a)=>a+'Press '+padName('attack')).replace(/\bEvery click\b/g,()=>'Every press of '+padName('attack'))
 return (onPad()?padWords(s):s).replace(/(^|[ (])([FQVRTEXMHG]|Space|Shift|Tab)(?=[ ,.;:)]|$)/g,(m,a,w)=>a+(BY_LABEL[w]?name(BY_LABEL[w]):w))
}
