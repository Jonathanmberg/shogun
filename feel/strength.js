// Better armor, one after another (Jonathan, 2026-12-22): the armorer names the next one only when one more Sin is dead.
// Magic and arts come from the black rock alone (heads.js, rock.js).
import {state} from './state.js'
const f=()=>state.flags
// Armors, and how many Sins have to be dead for each.
export const ARMORS=['Shinku','Tsukikage','Shisha','Onikiri']
export const nextArmor=()=>ARMORS.find(a=>!state.armors.includes(a))||null
export const armorOpen=()=>{const a=nextArmor();return !!a&&state.sins>ARMORS.indexOf(a)}
export const hunting=()=>{const a=nextArmor();return a&&f()['hunt:'+a]?a:null}
