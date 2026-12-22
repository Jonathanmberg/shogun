// What the black rock takes for a combat art (Jonathan, 2026-12-22): things you cut from people, never a lesson. Death Step first.
// Counted while you fight (land.js killed), laid on the slab in rock.js, listed on the Arts page.
import {state,has} from './state.js'
import {FOCUS,DOUBLE,STEP} from './forms.js'
import {ARTS,EYENAME,RIFT,owned} from './arts.js'
// n: how many. one/many: what they are called. how: how you get one.
export const PRICE={
 [STEP]:{k:'man',n:3,one:'head',many:'heads',how:'Take heads with Q.'},
 [FOCUS]:{k:'sword',n:5,one:'sword',many:'swords',how:'Block a man’s blow, then kill him. His sword is yours.'},
 [DOUBLE]:{k:'knot',n:5,one:'topknot',many:'topknots',how:'Kill men who never saw you.'},
 [EYENAME]:{k:'captain',n:5,one:'captain’s head',many:'captains’ heads',how:'Kill captains.'},
 [RIFT]:{k:'captain',n:10,one:'captain’s head',many:'captains’ heads',how:'Kill captains.'}
}
// A game from before this rule has killed captains without anybody counting: some of those heads are still there.
export const heads=()=>state.heads||={man:0,sword:0,knot:0,captain:Math.min(7,Math.floor((state.kills||0)/50))}
// The fourth only after the first three, the Rift last of all.
export const open=n=>!owned(n)&&(n===EYENAME?has(STEP)&&has(FOCUS)&&has(DOUBLE):n===RIFT?ARTS.every(a=>a===RIFT||has(a)):true)
export const held=n=>Math.min(PRICE[n].n,heads()[PRICE[n].k])
export const ready=n=>open(n)&&heads()[PRICE[n].k]>=PRICE[n].n
export const price=n=>PRICE[n].n+' '+PRICE[n].many
export const next=()=>ARTS.find(ready)||null
// One more of a kind. Says so only while something still wants it.
export function took(k,hud){
 const h=heads(),n=ARTS.filter(a=>PRICE[a].k===k&&!owned(a)).sort((a,b)=>PRICE[a].n-PRICE[b].n).find(a=>open(a)||k!=='captain')||ARTS.find(a=>PRICE[a].k===k&&!owned(a));if(!n)return
 const p=PRICE[n],was=h[k];h[k]=was+1;if(was>=p.n)return
 hud.float(p.one[0].toUpperCase()+p.one.slice(1)+' '+h[k]+' of '+p.n);if(h[k]===p.n&&open(n))hud.toast(p.n+' '+p.many+'. The black rock will take them.')
}
export const pay=n=>{heads()[PRICE[n].k]-=PRICE[n].n}
