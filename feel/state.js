// Everything that is remembered between sessions.
import {skillOf,MASTERY,items,armors,pairs} from './data.js'
// Four save slots. Slot 1 is the old single save, so saved games from before the slots keep working.
// The active slot is the one save(), load() and wipe() use. Options > Save slots changes it.
const BASE='broken-oath-save-1'
// The opening a save has seen. A save without it (0.1.0 and older) started before the gold-screen opening: Continue is not offered for it, so New game plays the opening.
export const OPENING=2
export const current=s=>!!s&&(s.opening>=OPENING||!s.flags?.prologue&&!s.flags?.grave)
export const SLOTS=4,slotKey=n=>n>1?BASE+'-slot'+n:BASE
export let slot=Math.min(SLOTS,Math.max(1,+localStorage.getItem('save.slot')||1))
export function useSlot(n){slot=n;localStorage.setItem('save.slot',n)}
// What a slot holds, without loading it: null when empty.
export function peek(n){try{return JSON.parse(localStorage.getItem(slotKey(n)))}catch{return null}}
export function erase(n){localStorage.removeItem(slotKey(n))}
// Stop all saving until the page reloads (used when switching slots, so the old journey is not written into the new slot).
let frozen=false;export const freeze=()=>{frozen=true}
let KEY=slotKey(slot)
const fresh=()=>({skills:['Timed Block'],points:1,coins:20,bag:{'Linen Bandage':2},armor:'Akatsuki',sword:'Akatsuki',armors:['Akatsuki'],swords:['Akatsuki'],
 magics:[],onSword:{},onArmor:{},flags:{},trust:{},cheap:{},quests:{},journal:[],found:[],sins:0,clock:.35,days:0,pos:null,marked:{},rivals:[],kills:0,rested:true,way:null,canoe:null,temper:{},plated:{},saved:[]})
export const state=fresh()
const listeners=[]
export const onChange=f=>listeners.push(f)
// Runs something with another memory, and puts the real one back. Nothing on screen hears about it.
let quiet=false
export function inside(other,f){const real={...state};Object.assign(state,other);quiet=true;try{return f()}finally{for(const k in other)other[k]=state[k];for(const k in state)if(!(k in real))delete state[k];Object.assign(state,real);quiet=false}}
export const changed=()=>{if(quiet)return;for(const f of listeners)f()}
export const has=name=>state.skills.includes(name)
export const tier=branch=>state.skills.filter(n=>skillOf[n]?.branch===branch&&skillOf[n].kind==='core').length
export const count=item=>state.bag[item]||0
export function give(item,n=1){const l=Object.keys(state.bag).length;if(!state.bag[item]&&l>=(has('Deep Pockets')?28:20))return false;state.bag[item]=count(item)+n;changed();return true}
export function take(item,n=1){if(count(item)<n)return false;state.bag[item]-=n;if(!state.bag[item])delete state.bag[item];changed();return true}
// Why a skill cannot be learned now, or an empty string.
export function blocked(name){
 const s=skillOf[name]
 if(has(name))return 'Learned'
 if(s.kind==='mastery'){const c=cost(name);return rank(name)>=MASTERY?'Nothing left to learn here':state.points<c?'Needs '+c+' skill points · you have '+state.points:''}
 if(s.kind==='clan'){const c=state.clans?.[s.clan]||{n:0},w=[2,4][s.tier-1];if(s.tier>2)return c.head==='sworn'?'You let them stand. It stays with them.':'Taken from the one who leads the '+s.of
  if(c.n<w)return 'Cut down '+(w-c.n)+(c.n?' more':'')+' banner'+(w-c.n>1?'s':'')+' of the '+s.of}
 if(s.needs&&!has(s.needs))return 'Needs '+s.needs
 if(s.sins&&(state.sins||0)<s.sins)return 'Needs '+s.sins+' dead Sins'
 if(s.kind==='sealed')return 'Sealed. Finish the ritual at '+s.site
 const c=s.cost||1;if(state.points<c)return 'Needs '+c+' skill points · you have '+state.points
 return ''
}
// Mastery: ranks that never quite run out (data.js).
export const rank=name=>state.mastery?.[name]||0
export const cost=name=>skillOf[name].kind==='mastery'?2+Math.floor(rank(name)/2):skillOf[name].cost
export function learn(name,ritual){if(skillOf[name].kind==='mastery'){if(blocked(name))return false;state.points-=cost(name);(state.mastery||={})[name]=rank(name)+1;changed();return true}if(!ritual){if(blocked(name))return false;state.points-=skillOf[name].cost||1}else if(has(name))return false;state.skills.push(name);changed();return true}
// The one way to earn skill points (round 3; replaces the Fights team's first version, same call). Captains drop them
// (the Fights team calls this); a few big deeds give one.
// why: shown as a toast with the count. Returns the new total.
export function grantPoint(n=1,why=''){state.points=(state.points||0)+n;changed();const h=globalThis.window?.feel?.hud;if(h&&n)h.toast((why?why+' ':'')+(n>1?n+' skill points.':'One skill point.'));return state.points}
export const note=(title,text)=>{if(state.journal.some(j=>j.title===title&&j.text===text))return;state.journal.unshift({title,text,day:state.days+1});changed()}
// The last set holds everything: all armor magics and all sword magics at once.
export const FIRST='First Shogun'
export const swordMagic=()=>state.sword===FIRST?'Blood':state.onSword[state.sword],armorMagic=()=>state.onArmor[state.armor]
export const armorHas=m=>!!m&&(state.armor===FIRST||armorMagic()===m)
export const blade=n=>state.sword===n||state.sword===FIRST
// Magic on a sword works by itself (Jonathan, 2026-12-22). Only Blood is called with a key. The final form makes it stronger.
export const bladeHas=m=>!!m&&(state.sword===FIRST||state.onSword[state.sword]===m)
export const final=m=>state.sword===FIRST||!!state.flags['final:'+m]
export const calls=()=>bladeHas('Blood')
// armor: the armor magic the caller is asking about.
export const pair=armor=>(state.armor===FIRST&&state.sword===FIRST)||!!state.flags.twin&&pairs.some(p=>p.sword===swordMagic()&&p.armor===armor&&armorHas(armor))
export const armorTier=()=>armors[state.armor].tier
const levels=['Wary','Known','Welcome','Sheltered']
export const trust=v=>levels[Math.max(0,Math.min(3,state.trust[v]||0))]
export function befriend(v,n=1){state.trust[v]=Math.max(0,Math.min(3,(state.trust[v]||0)+n));changed()}
export const now=()=>state.days+state.clock
// The small hours: the game is always night, so the clock marks them instead of the light. Same window as the villages sleep (hamlet.js).
export const deepNight=()=>state.clock>.8||state.clock<.22
export function price(item,v){
 let p=items[item].price||5;const t=state.trust[v]||0;p*=[1.25,1,.9,.85][Math.min(3,t)];if((state.cheap[v]||0)>now())p*=.75;return Math.max(1,Math.round(p))
}
export function save(){if(quiet||frozen)return;KEY=slotKey(slot);state.savedAt=Date.now();try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}}
// Saves from before 2026-12-22 use the old names.
const RENAMED={'Patient Eye':'Perfect Counter','Crossing Wind':'Battle Focus','Circle of Reeds':'Double Strike','Falling Mountain':'Death Step'}
function renamed(){const to=n=>RENAMED[n]||n;state.skills=[...new Set(state.skills.map(to))];if(Array.isArray(state.slots))state.slots=state.slots.map(to);for(const [a,b] of Object.entries(RENAMED))if(state.flags['slot:'+a]){delete state.flags['slot:'+a];state.flags['slot:'+b]=true}}
export function load(){KEY=slotKey(slot);try{const s=JSON.parse(localStorage.getItem(KEY));if(!s)return false;Object.assign(state,fresh(),s);renamed();changed();return true}catch{return false}}
export function wipe(){KEY=slotKey(slot);if(!frozen)localStorage.removeItem(KEY);for(const k in state)delete state[k];Object.assign(state,fresh());changed()}
