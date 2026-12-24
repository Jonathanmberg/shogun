// How much time the men worth a duel give you (Jonathan, 2026-12-24, after playing it through: "make the triangle be there for a little more. same with red
// thing over head when you need to dash", and "we mustnt make it too easy either"). The first of a kind is the kindest, the last one asks the most.
// How they fight is untouched: only the time you have to read it. The clash that opens a fight stays as fast as it was (bounty.js).
const mix=([a,b],k)=>a+(b-a)*Math.max(0,Math.min(1,k))
export const FAIR={
 slow:1.2,        // every blow of a boss, a samurai, a master takes this much longer to come
 block:{sin:[.42,.3],samurai:[.4,.32]}, // s before the blow lands: from here on △ is right, for the first of them and for the last
 red:{sin:[.65,.48],samurai:[.62,.5]},    // s before a red blow lands: from here on a dash carries you past it
 sharp:.6,        // press in this last part of the right moment, and it opens him as well
 blue:.3,         // a blue blow of anybody else
 dash:.5,         // a red blow of anybody else
 thin:[[1.8,2.6],[2.6,3.6]], // armor one step too light for this Sin, two or more: what an ordinary and a heavy blow of his cost
 hits:8}          // cuts that land and fill Q, against anybody worth a duel (charge.js)
export const blockTime=(kind,k)=>mix(FAIR.block[kind],k),dashTime=(kind,k)=>mix(FAIR.red[kind],k)
export const thin=(gap,big)=>FAIR.thin[Math.min(gap,2)-1][big?1:0]
