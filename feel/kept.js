// What the hidden bosses leave behind (hidden.js). Each is something you simply have from then on: no button to press, no slot to fill.
// Where they act: bell fight.js win, chain and snow player.js, head player.js maxHp, paper fight.js hurt, sword fight.js wound, lone circle.js wayUnder.
import {state} from './state.js'
import {name as key} from './keys.js'
export const KEPT={
 bell:['Cracked Bell','You may block a little earlier.'],
 chain:['Iron Hook','Your dash attack reaches much farther.'],
 head:['Red Neck Cord','One more health.'],
 snow:['White Fan','A dash costs half the breath.'],
 paper:['Blank Paper','Every five minutes one deadly blow only burns the paper.'],
 sword:['Black Tooth','Every cut that lands bites harder than the last one, until you are hit.'],
 lone:['The Way Under',()=>key('finish')+' when a red blow comes down. You go in under it and open him.']}
export const kept=id=>!!state.kept?.includes(id)
export const keep=id=>{const l=state.kept||(state.kept=[]);if(!l.includes(id))l.push(id)}
export const told=id=>KEPT[id].map(t=>typeof t==='function'?t():t)
