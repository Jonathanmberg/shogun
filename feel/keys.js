// The keymap. Every key the game reads for play goes through here, so Options can change it.
// K.block is the code of the block key right now ('KeyF' by default). Arrows always move as well.
// Mouse buttons (cut, stance, the Rift with Shift) and the Shift modifiers are fixed.
const STORE='keys.v1'
export const ACTIONS=[
 ['up','Move forward','KeyW'],['down','Move back','KeyS'],['left','Move left','KeyA'],['right','Move right','KeyD'],
 ['dash','Dash','Space'],['block','Block','KeyF'],['sneak','Sneak','ShiftLeft'],['interact','Interact','KeyE'],
 ['finish','Finish him','KeyQ'],['magic','Sword magic','KeyR'],['rift','The Rift','KeyT'],
 ['tech1','Technique 1','Digit1'],['tech2','Technique 2','Digit2'],['tech3','Technique 3','Digit3'],['item','Use item','KeyX'],
 ['eagle','Eagle eye','KeyV'],['hide','Hide your face','KeyH'],['camera','Camera','KeyC'],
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
export const name=action=>label(K[action])
// Text written with the default keys ("<b>F</b> Block", "Hold E") shown with the keys bound now.
// Only inside <b>/<kbd> tags, or before the colon of a plain hint. Shift and mouse words stay: they are fixed.
const BY_LABEL={W:'up',A:'left',S:'down',D:'right',Space:'dash',F:'block',E:'interact',Q:'finish',R:'magic',T:'rift',1:'tech1',2:'tech2',3:'tech3',X:'item',V:'eagle',H:'hide',C:'camera',M:'map',Tab:'menu',N:'music'}
const word=/\b(Space|Tab|[WASDFEQRTXVHCMN123])\b/g
const swap=t=>t.replace(word,w=>name(BY_LABEL[w]))
export function keyText(s){
 if(s==null||typeof s!=='string')return s
 if(Object.keys(DEFAULTS).every(a=>K[a]===DEFAULTS[a]))return s
 if(/<(b|kbd)\b/.test(s))return s.replace(/(<(b|kbd)\b[^>]*>)([^<]*)(<\/\2>)/g,(m,a,_,t,z)=>a+swap(t)+z)
 const i=s.indexOf(':');return i>0&&i<16?swap(s.slice(0,i))+s.slice(i):s
}
