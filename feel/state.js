// Everything that is remembered between sessions.
import {skillOf,MASTERY,items,armors,pairs,WAS} from './data.js'
import {moveSave} from './moved.js'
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
const fresh=()=>({skills:['Timed Block'],points:2,coins:20,bag:{'Linen Bandage':2},armor:'Akatsuki',sword:'Akatsuki',armors:['Akatsuki'],swords:['Akatsuki'],
 rites:[],given:null,tally:{heads:0,sam:0},art:null,bank:0,flags:{},trust:{},cheap:{},quests:{},journal:[],found:[],sins:0,clock:.35,days:0,pos:null,marked:{},rivals:[],kills:0,rested:true,way:null,canoe:null,temper:{},plated:{},saved:[],hid:null,kept:[],map:3})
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
// How many of a thing you can carry. Food is for the middle of a fight, so it is not a whole second life (Jonathan, 2026-12-24).
export const MOST={'Rice Ball':3}
export const laden=item=>count(item)>=(MOST[item]??1e9)
export function give(item,n=1){if(laden(item))return false;const l=Object.keys(state.bag).length;if(!state.bag[item]&&l>=(has('Deep Pockets')?28:20))return false;state.bag[item]=count(item)+n;changed();return true}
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
export const cost=name=>skillOf[name].kind==='mastery'?1+Math.floor(rank(name)/3):skillOf[name].cost
// Arts are learned here too, and they are not in the list of skills (arts.js): asking for their kind threw, and since 0.15 nobody could learn one.
export function learn(name,ritual){if(skillOf[name]?.kind==='mastery'){if(blocked(name))return false;state.points-=cost(name);(state.mastery||={})[name]=rank(name)+1;changed();return true}if(!ritual){if(blocked(name))return false;state.points-=skillOf[name].cost||1}else if(has(name))return false;state.skills.push(name);changed();return true}
// The one way to earn skill points (round 3; replaces the Fights team's first version, same call). Captains drop them
// (the Fights team calls this); a few big deeds give one.
// why: shown as a toast with the count. Returns the new total.
export function grantPoint(n=1,why=''){state.points=(state.points||0)+n;changed();const h=globalThis.window?.feel?.hud;if(h&&n)h.toast((why?why+' ':'')+(n>1?n+' skill points.':'One skill point.'));return state.points}
export const note=(title,text)=>{if(state.journal.some(j=>j.title===title&&j.text===text))return;state.journal.unshift({title,text,day:state.days+1});changed()}
// The last set holds everything: all armor magics and all sword magics at once.
export const FIRST='First Shogun'
// Magic from the black rock (Jonathan, 2026-12-24): each goes into sword and armor at once, whatever you carry, and adds to the ones before (state.rites, heads.js).
// It works by itself, there is no key for it. The newest one colors the blade.
export const magic=()=>state.rites.at(-1)||null
// Practice with wooden swords (sparring.js): while it lasts no magic works, on nobody.
export const practice={on:false}
export const armorHas=m=>!practice.on&&!!m&&(state.armor===FIRST||state.rites.includes(m))
export const blade=n=>!practice.on&&(state.sword===n||state.sword===FIRST)
export const bladeHas=m=>!practice.on&&!!m&&(state.sword===FIRST||state.rites.includes(m))
export const final=m=>state.sword===FIRST||!!state.flags['final:'+m]
// armor: the armor magic the caller is asking about.
export const pair=armor=>(state.armor===FIRST&&state.sword===FIRST)||!!state.flags.twin&&pairs.some(p=>p.armor===armor&&bladeHas(p.sword)&&armorHas(armor))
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
// Saves from before the rock was the only source (0.18.1 and older): what was on a sword or an armor is in both now, captains already killed count
// once toward an art, and what the old ways left behind (offerings, clues, half-done trials) goes.
const OLD=['Warm Heart','Loose Jaw','Black Wick','Cut Tongue','Nailed Doll','Wet Rope','Cut Face'],ALL=['Death','Fear','Darkness','Possession','Torment','Curse','Blood']
function rocked(s){
 if(s.rites)return;const F=state.flags,on=[...Object.values(s.onSword||{}),...Object.values(s.onArmor||{})]
 state.rites=ALL.filter(m=>on.includes(m)||F['laid:'+m]||F['final:'+m]);state.bank=s.heads?s.heads.captain||0:Math.min(7,Math.floor((s.kills||0)/50));state.points=(s.points||0)+2+(s.skills||[]).reduce((n,k)=>{const q=skillOf[RENAMED[k]||k];return n+(q&&(q.kind==='core'||q.kind==='side')?WAS[q.tier]-q.cost:0)},0) // What the learned ones cost too much comes back.
 for(const i of OLD)delete state.bag[i];for(const k of ['point','left','leftAt','lady','checkMap','trial','trialSlot'])delete F[k];for(const m of ALL)if(F['thing:'+m]||F['tried:'+m]||s.magics?.includes(m))F['place:'+m]=true
 if(F.tolled)F['place:Death']=true;delete state.onSword;delete state.onArmor;delete state.heads;delete state.magics;state.track=state.picked=null
 // What the rock owes for the Sins already dead: all of it at once except the newest, and for that one the voice has spoken, so nobody is carried off on the
 // first evening back. Its heads can be taken anywhere. The order is the rock's (heads.js RITES).
 const ORDER=['Death','Fear','Darkness','Possession','Torment','Curse','Blood'],owed=ORDER.slice(0,s.sins||0);for(const m of owed.slice(0,-1))if(!state.rites.includes(m))state.rites.push(m)
 state.rites.sort((a,b)=>ORDER.indexOf(a)-ORDER.indexOf(b));state.given=owed.find(m=>!state.rites.includes(m))||null
 // Pages of the journal about letters and rituals that are no more.
 const GONE=/^(castle|reef|basin|bell|lantern|briar|puppet|rock|toll|isle_master|isle_witch|last:|rite:)/;state.journal=(s.journal||[]).filter(j=>!/^The ritual of /.test(j.title)&&!(j.paper&&GONE.test(j.paper)))
 for(const k in F)if(/^(paper|unread|drop|late):/.test(k)&&GONE.test(k.slice(k.indexOf(':')+1)))delete F[k]
}
export function load(){KEY=slotKey(slot);try{const s=JSON.parse(localStorage.getItem(KEY));if(!s)return false;if(!(s.map>2))moveSave(s);Object.assign(state,fresh(),s);renamed();rocked(s);changed();return true}catch(e){console.error('This save could not be read:',e);return false}}
export function wipe(){KEY=slotKey(slot);if(!frozen)localStorage.removeItem(KEY);for(const k in state)delete state[k];Object.assign(state,fresh());changed()}
