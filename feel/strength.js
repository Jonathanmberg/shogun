// How you get stronger, one thing at a time (Jonathan, 2026-12-22): the Lady of Seven Flames gives out the magics, the armorer the armors.
// She names the next magic only when the last one is in your steel. He names the next armor only when one more Sin is dead.
import {state} from './state.js'
import {LETTERS} from './letters.js'
const f=()=>state.flags
// The order she gives them in.
export const TURN=['castle','bell','reef','puppet','briar','lantern','basin']
export const magicOf=id=>LETTERS[id].magic
export const done=m=>Object.values(state.onSword).includes(m)||Object.values(state.onArmor).includes(m)||!!f()['final:'+m]||!!f()['laid:'+m]
// The one to do now: what you have begun, then the next in line. Nothing when all seven are yours.
export const nextMagic=()=>{const l=TURN.map(magicOf).filter(m=>!done(m));return l.find(m=>m===f().lady)||l.find(m=>state.magics.includes(m))||l[0]||null}
export const ladyKnown=()=>!!(f().strangerMet||state.sins>0||f()['paper:isle_witch']||f()['clue:witch']||state.magics.length)
// Armors, and how many Sins have to be dead for each.
export const ARMORS=['Shinku','Tsukikage','Shisha','Onikiri']
export const nextArmor=()=>ARMORS.find(a=>!state.armors.includes(a))||null
export const armorOpen=()=>{const a=nextArmor();return !!a&&state.sins>ARMORS.indexOf(a)}
export const hunting=()=>{const a=nextArmor();return a&&f()['hunt:'+a]?a:null}
// What would help most before the next Sin: better armor, then a magic for every Sin that is dead and one more.
export const lacking=()=>armorOpen()?hunting()?'armor:'+hunting():'armorer':TURN.map(magicOf).filter(done).length<=state.sins&&nextMagic()?'lady':null
