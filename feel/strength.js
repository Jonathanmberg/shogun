// Better armor, one after another (Jonathan, 2026-12-22): the armorer names the next one only when one more Sin is dead. First a piece of it, then the man who wears it (armorer.js).
// Magic and arts come from the black rock alone (heads.js, rock.js).
import {state} from './state.js'
import {armors} from './data.js'
import {sins} from './sins.js'
import {quarry} from './missions.js'
const f=()=>state.flags
// Armors, and how many Sins have to be dead for each.
export const ARMORS=['Shinku','Tsukikage','Shisha','Onikiri']
export const nextArmor=()=>ARMORS.find(a=>!state.armors.includes(a))||null
export const armorOpen=()=>{const a=nextArmor();return !!a&&state.sins>ARMORS.indexOf(a)}
export const hunting=()=>{const a=nextArmor();return a&&f()['hunt:'+a]?a:null}
// The piece of the next one: 'ask' (he told you who has it), 'lies' (where that man fell), 'have' (you carry it).
export const piece=()=>{const a=nextArmor();return a&&!f()['hunt:'+a]?f()['bit:'+a]||null:null}
// He has something new to say to you.
export const news=()=>piece()==='have'||armorOpen()&&!hunting()&&!piece()
// How strong your armor has to be for the one you hunt now, and who that is. Weaker, and every blow of his costs two or three times as much (fair.js thin).
export const need=()=>f().shogun?0:sins.find(s=>s.sin===quarry())?.tier??5
export const next=()=>quarry()?'the next Sin':'the Shogun'
// Nothing while what you wear holds. Otherwise what to do about it, in one sentence.
export const weak=(n=need())=>{const on=armors[state.armor].tier;return on>=n?null:state.armors.some(a=>armors[a].tier>on)?'You own better armor than this. Put it on.':'The armorer knows where better armor is.'}
