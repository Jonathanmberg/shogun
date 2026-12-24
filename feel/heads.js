// What the black rock wants (Jonathan, 2026-12-24: magic and arts come from the rock, and from the rock only).
//  · Magic: one for every dead Sin, on sword and armor at once and for good, each on top of the ones before. It wants heads.
//  · Arts: chosen at the rock, one at a time. The first three once three Sins are dead, the last two after the fifth.
// All of it counts by itself while you fight (land.js killed). The scene at the stone is in rock.js, what to do next in path.js.
import {state} from './state.js'
import {FOCUS,DOUBLE,STEP} from './forms.js'
import {ARTS,RIFT,owned} from './arts.js'
// In this order. n: heads. sam: one of them has to be a samurai's.
export const RITES=[{m:'Death',n:10},{m:'Fear',n:12},{m:'Darkness',n:14},{m:'Possession',n:16},{m:'Torment',n:18},{m:'Curse',n:20},{m:'Blood',n:20,sam:1}]
// k: what it takes. n: how many. sins: how many have to be dead before the rock teaches it.
export const PRICE={
 [STEP]:{k:'head',n:10,sins:3,many:'heads'},
 [FOCUS]:{k:'captain',n:3,sins:3,many:'captains’ heads'},
 [DOUBLE]:{k:'head',n:15,sins:3,many:'heads'},
 [RIFT]:{k:'captain',n:5,sins:5,many:'captains’ heads'}
}
// ---- magic ----
// The next one that is due. Nothing while no new Sin is dead.
export const rite=()=>RITES.slice(0,state.sins).find(r=>!state.rites.includes(r.m))||null
// The same, once the voice has said what it wants (path.js).
export const asked=()=>{const r=rite();return r&&state.given===r.m?r:null}
export const tally=()=>state.tally||={heads:0,sam:0}
export const full=()=>{const r=asked(),t=tally();return !!r&&t.heads>=r.n&&t.sam>=(r.sam||0)}
export const ask=r=>{state.given=r.m;state.tally={heads:0,sam:0}}
export const paid=r=>{if(!state.rites.includes(r.m))state.rites.push(r.m);state.given=null;state.tally={heads:0,sam:0}}
// ---- arts ----
// The one you chose, for as long as you do not have it.
export const art=()=>{const a=state.art;return a&&PRICE[a.name]&&!owned(a.name)?a:null}
export const artFull=()=>{const a=art();return !!a&&a.n>=PRICE[a.name].n}
// (The Sharingan has no price: the rock does not have it. Somebody else does: eyes.js.)
export const open=n=>!!PRICE[n]&&!owned(n)&&state.sins>=PRICE[n].sins
export const opens=()=>ARTS.filter(open)
// What you had for one is kept when you turn to another. Captains from a game before this rule count once (state.bank).
export const choose=n=>{const p=PRICE[n],N=state.artN||={},a=art();if(a)N[a.name]=a.n
 let have=N[n]||0;if(p.k==='captain'&&state.bank>0&&have<p.n){const b=Math.min(p.n-have,state.bank);state.bank-=b;have+=b}
 state.art={name:n,n:have};return state.art}
export const learned=()=>{if(state.art&&state.artN)delete state.artN[state.art.name];state.art=null}
export const price=n=>PRICE[n].n+' '+PRICE[n].many
// One more man dead. Says what became full by it: 'rite', 'art' or nothing.
export function took({captain=false,sam=false}={}){
 const r=asked(),a=art();let done=null
 if(r&&!full()){const t=tally();t.heads=Math.min(r.n,t.heads+1);if(sam)t.sam++;if(full())done='rite'}
 if(a&&!artFull()&&(PRICE[a.name].k==='head'||captain)){a.n++;if(artFull())done||='art'}
 return done
}
