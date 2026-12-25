// The other strings (Jonathan, 2026-12-24: "add more stuff like animations to our character in open play. Look at shadow of war").
// The four clicks were always the same four cuts. Now there are four strings, and each time you begin one another comes up (player.js nextSet):
//  close: down, the elbow, the sole of your foot, round the other way.
//  low:   up from the hip, down again, the point with all your weight behind it, round on one knee at the height of their legs.
//  flow:  level, the handle in his face, a leap that comes down on him, round and up.
// They land when the old ones land, reach as far and do as much, so the hands do not have to learn anything new. Pictures as in schools.js:
// hand and blade from the head, x his left, y up, d forward.
import {move} from './fighter.js'
import {S,CUT} from './schools.js'
import {sets,lone} from './player.js'
const TAU=Math.PI*2
// When each of the four lands, when the next may follow, when walking may break it off, and how long it is (player.js cuts).
const TIME=[{contact:.23,chain:.4,free:.6,L:.95,from:.13},{contact:.26,chain:.43,free:.62,L:.97,from:.13},{contact:.43,chain:.64,free:.8,L:1.16,from:.14},{contact:.3,chain:.58,free:.7,L:1.1,from:.2}]
const GUARD=S([-.16,-.42,.38],[-.03,.5,.86],{drop:.09,len:.34})
// pics: [drawn back, landing, spent]. turn: once round, this way.
const cut=(nth,pics,{turn=0,keys,...o}={})=>{
 const {contact:c,chain,free,L,from}=TIME[nth],[w,h,e]=pics.map(p=>({...p,spin:0})),T=turn*TAU
 const k=keys||(T?[[0,w],[.08,w,'out'],[c,{...h,spin:T*.8},'io'],[c+.15,{...e,spin:T},'out'],[c+.34,{...e,spin:T,drop:e.drop-.03}],[L-.02,{...GUARD,spin:T}]]
  :[[0,w],[c-from,w,'out'],[c,h,'in'],[c+.1,e,'out'],[c+.27,{...e,drop:e.drop+.015}],[L-.02,GUARD]])
 return move([[L,'Sword_Idle',0,L]],{contact:c,chain,free,keys:k,exact:true,nth,fade:.09,sweep:[c-from,c+(T?.14:.11)],angle:0,snd:'swing_light',
  ...(nth===3?{wide:2.7,force:1.1,style:'over',snd:'swing_heavy',gore:'waist',often:.4}:{}),...o})}
const leg=(o={})=>({knee:[[.3,0,1],[-.1,.7,1]],...o})
const close=[
 cut(0,CUT.kesa(),{angle:-.6,style:'down'}),
 // The blade stays back. His face meets your elbow.
 cut(1,[S([-.46,-.62,.02],[-.5,-.35,.8],{turn:.35,lean:.02,left:[.42,-.34,.22]}),{...S([-.5,-.66,-.16],[-.62,-.35,-.7],{turn:-1.2,lean:.26,len:.6,drop:.22,lead:'L',left:[-.13,-.27,.13]}),elbow:[.12,.12,1]},{...S([-.5,-.66,-.14],[-.62,-.35,-.7],{turn:-1.05,lean:.2,len:.6,drop:.2,lead:'L',left:[-.1,-.28,.16]}),elbow:[.12,0,1]}],{sweep:null,blunt:true,near:.78,style:'rise',push:.45}),
 // One long kick. It moves him.
 cut(2,[S([-.3,-.42,.3],[-.1,.5,.85],{drop:.05,lean:-.04,turn:-.1,left:[.34,-.34,.3]}),S([-.5,-.34,.0],[-.3,.62,.6],{lean:-.4,turn:-.3,drop:.02,up:[0,.86],feet:[[.08,-.04],[-.04,.98]],...leg(),left:[.55,-.34,.02]}),S([-.4,-.5,.2],[-.2,.4,.88],{lean:.2,drop:.2,len:.52,left:[.4,-.5,.2]})],
  {sweep:null,blunt:true,near:1.0,bare:'R',style:'over',push:1.3,keys:null,snd:'swing_light'}),
 cut(3,CUT.whirlL({drop:.26}),{turn:-1,angle:.05})]
// The kick has a knee in it: up first, then out, held for a moment, and down in front of you.
{const m=close[2],h=m.keys[2][1],up=S([-.32,-.4,.28],[-.12,.55,.82],{drop:.05,lean:-.12,turn:-.1,up:[0,.52],feet:[[.09,.02],[-.09,.3]],...leg(),left:[.4,-.32,.24]}),down=m.keys[3][1]
 m.keys=[[0,m.keys[0][1]],[.1,m.keys[0][1]],[.3,up,'out'],[.42,h,'in'],[.53,{...h,lean:h.lean-.03}],[.72,down,'io'],[.9,down],[1.14,GUARD]]}
const low=[
 cut(0,CUT.rise(),{angle:.7,style:'rise'}),
 cut(1,CUT.back(),{angle:.6,style:'down'}),
 cut(2,CUT.tsuki({len:.9,drop:.38}),{sweep:null,angle:0,style:'lunge',snd:'thrust'}),
 cut(3,[S([-.5,-.74,-.1],[-.9,-.06,-.4],{turn:-.8,drop:.38,lean:.34,wide:.3}),S([-.08,-.78,.52],[0,-.14,1],{drop:.5,len:.55,wide:.3,lean:.36}),S([.42,-.72,.22],[.95,-.06,-.2],{turn:.8,drop:.48,len:.55,wide:.3,lean:.3})],{turn:1,angle:.02})]
const flow=[
 cut(0,CUT.flat(),{angle:.06,style:'rise'}),
 // The handle.
 cut(1,[S([-.26,-.26,.04],[-.2,.72,-.66],{turn:-.7,lean:.0,drop:.16,lead:'L'}),S([-.05,-.07,.58],[-.1,.5,-.86],{turn:.25,lean:.3,len:.62,drop:.24}),S([-.08,-.14,.46],[-.1,.6,-.8],{turn:.15,lean:.2,len:.6,drop:.22})],{sweep:null,blunt:true,near:.92,style:'down',push:.4}),
 // Off the ground, and down on him with both hands.
 cut(2,[S([-.07,.31,.1],[0,.4,-.92],{lean:-.2,drop:.02}),S([-.06,-.42,.6],[0,-.1,1],{lean:.34,len:.68,wide:.28,drop:.26}),S([-.06,-.94,.46],[0,-.55,.84],{lean:.6,len:.7,wide:.28,drop:.4})],{angle:1.45,style:'over',snd:'swing_heavy',hop:[.11,.44,.4]}),
 cut(3,[CUT.whirl()[0],CUT.whirl()[1],S([.2,.28,.28],[.55,.85,-.1],{turn:.55,lean:-.12,len:.5,drop:.08})],{turn:1,angle:-.3})]
{const m=flow[2],[w,,h]=m.keys,sink={...w[1],hand:[-.3,-.5,.1],dir:[-.2,.5,-.8],drop:.34,lean:.3},air={...w[1],drop:.02,feet:[[.16,-.3],[-.2,-.12]],knee:[[.4,.3,1],[-.4,.5,1]],up:[.16,.3]}
 m.keys=[[0,sink],[.11,sink,'out'],[.27,air,'out'],[.35,air],[.43,h[1],'in'],[.53,m.keys[3][1],'out'],[.72,m.keys[3][1]],[1.14,GUARD]];m.sweep=[.33,.55]}
sets.push(close,low,flow)
// The fourth one before you have learned to turn with it: everything you have, into one man. As long as the round one, and it lands when that lands.
const one=(pics,o)=>cut(3,pics,{wide:0,one:true,smash:true,force:1.3,gore:'split',...o})
lone.push(one(CUT.cleave(),{angle:1.45}),one(CUT.kesa({drop:.26,len:.6}),{angle:-.7}),one(CUT.liftL({len:.58}),{angle:-1.1,gore:'head'}),one(CUT.back({len:.6,drop:.26}),{angle:.7}))
export const STRINGS={close,low,flow}
