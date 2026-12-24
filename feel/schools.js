// How each of them holds a sword. A school is a set of guards, a way of walking and its own cuts.
// The blows themselves (when they land, how far, red or blue) stay where they were (sins.js, heaven.js, enemy.js); a school only changes how the
// body makes them, so a fight keeps its rhythm and no two men look alike (Jonathan, 2026-12-23: "make all bosses distinct movement. really good. slashes").
// A cut is three pictures: drawn back, landing, spent. Between them the hand and the blade travel on an arc, and the feet step.
// x: his left, y: up, d: forward. hand: from the head. dir: where the blade points.
import * as THREE from 'three'
import {Fighter} from './fighter.js'
import {Enemy,guard,parried} from './enemy.js'
import {POSE,form,onSchool} from './stances.js'
const V=THREE.Vector3,Q=THREE.Quaternion,TAU=Math.PI*2,rnd=(a,b)=>a+(b-a)*Math.random()
const smooth=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)}
// One picture. lead: the foot in front. len, wide: how the feet stand.
export const S=(hand,dir,o={})=>{
 const {lead='R',len=.42,wide=.22,...r}=o,f=lead==='L'?[[wide,len],[-wide,-len*.9]]:[[wide,-len*.9],[-wide,len]]
 return {drop:.16,lean:.08,turn:0,roll:-1.35,side:0,spin:0,feet:f,knee:[[.35+wide,0,1],[-.4-wide,0,1]],hand,dir,...r}}
// ---- the cuts everybody could learn: [drawn back, landing, spent] ----
export const CUT={
 // Down from the right shoulder.
 kesa:o=>[S([-.36,.2,-.1],[-.15,.85,-.55],{turn:-.75,lean:-.06,lead:'L',...o}),S([-.06,-.32,.54],[.1,-.05,1],{lean:.2,len:.55,drop:.24,...o}),S([.3,-.78,.2],[.75,-.6,.15],{turn:.65,lean:.36,len:.55,drop:.28,...o})],
 // Down from the left shoulder.
 back:o=>[S([.22,.12,.04],[.4,.8,-.5],{turn:.75,lean:-.04,...o}),S([-.1,-.34,.54],[0,-.05,1],{lead:'L',lean:.2,len:.5,drop:.24,...o}),S([-.54,-.78,.08],[-.8,-.55,0],{turn:-.6,lean:.34,lead:'L',len:.5,drop:.28,...o})],
 // Up from the right hip.
 rise:o=>[S([-.44,-.8,-.2],[-.35,-.5,-.8],{turn:-.85,lean:.34,drop:.32,lead:'L',...o}),S([-.04,-.5,.52],[.05,-.1,1],{lean:.12,len:.55,drop:.22,...o}),S([.2,.3,.26],[.55,.85,-.1],{turn:.55,lean:-.14,len:.5,drop:.06,...o})],
 // Up from the left hip.
 liftL:o=>[S([.3,-.76,-.02],[.6,-.5,-.6],{turn:.85,lean:.32,drop:.32,...o}),S([-.1,-.46,.52],[0,-.05,1],{lead:'L',lean:.1,len:.5,drop:.22,...o}),S([-.52,.22,.12],[-.7,.8,-.1],{turn:-.45,lean:-.12,lead:'L',len:.5,drop:.06,...o})],
 // Level, right to left, and level back.
 flat:o=>[S([-.55,-.42,-.12],[-.9,.05,-.5],{turn:-1,lead:'L',drop:.26,...o}),S([-.05,-.42,.54],[0,0,1],{len:.55,drop:.3,lean:.14,...o}),S([.42,-.42,.16],[.95,-.05,-.25],{turn:.9,len:.55,drop:.3,lean:.14,...o})],
 flatL:o=>[S([.36,-.4,.08],[.9,.12,-.45],{turn:.95,drop:.26,...o}),S([-.12,-.4,.54],[0,0,1],{lead:'L',len:.55,drop:.3,lean:.14,...o}),S([-.68,-.36,.06],[-.95,0,-.28],{turn:-.75,lead:'L',len:.55,drop:.3,lean:.12,...o})],
 // Straight down the middle.
 men:o=>[S([-.06,.27,.14],[0,.55,-.85],{turn:-.08,lean:-.12,drop:.08,lead:'L',len:.3,...o}),S([-.08,-.2,.6],[0,.05,1],{lean:.14,len:.6,drop:.2,...o}),S([-.08,-.62,.48],[0,-.35,1],{lean:.26,len:.6,drop:.24,...o})],
 // The same with everything he weighs.
 cleave:o=>[S([-.07,.31,.1],[0,.34,-1],{turn:-.15,lean:-.24,drop:.02,lead:'L',len:.4,...o}),S([-.06,-.5,.58],[0,-.2,1],{lean:.38,len:.7,wide:.3,drop:.27,...o}),S([-.06,-.92,.44],[0,-.6,.8],{lean:.64,len:.72,wide:.3,drop:.31,...o})],
 // The point.
 tsuki:o=>[S([-.35,-.33,-.08],[.04,.02,1],{turn:-1,drop:.3,lead:'L',len:.5,...o}),S([-.08,-.24,.64],[0,0,1],{turn:.35,lean:.3,len:.8,drop:.34,...o}),S([-.08,-.26,.62],[0,-.02,1],{turn:.35,lean:.32,len:.8,drop:.35,...o})],
 // The same from his left side.
 tsukiL:o=>[S([.2,-.3,-.02],[-.06,.02,1],{turn:.9,drop:.3,len:.5,...o}),S([-.06,-.24,.64],[0,0,1],{turn:-.3,lead:'L',lean:.3,len:.8,drop:.34,...o}),S([-.06,-.26,.62],[0,-.02,1],{turn:-.3,lead:'L',lean:.32,len:.8,drop:.35,...o})],
 // The point, one hand, the whole arm and shoulder behind it.
 reach:o=>[S([-.42,-.18,-.24],[.05,.02,1],{turn:-1,drop:.26,lead:'L',len:.45,left:[.3,-.3,.5],...o}),S([-.2,-.24,.78],[0,0,1],{turn:.95,lean:.26,len:.85,drop:.34,left:[.3,-.4,-.5],...o}),S([-.2,-.27,.76],[0,-.03,1],{turn:.95,lean:.28,len:.85,drop:.35,left:[.3,-.4,-.5],...o})],
 // Once round, the blade out.
 whirl:o=>[S([-.5,-.36,-.1],[-.9,.1,-.4],{turn:-.8,drop:.2,spin:-TAU,...o}),S([-.1,-.4,.56],[0,0,1],{drop:.24,len:.5,lean:.1,...o}),S([.42,-.38,.18],[.95,.05,-.2],{turn:.8,drop:.24,len:.5,...o})],
 whirlL:o=>[S([.36,-.3,.06],[.9,.2,-.4],{turn:.8,drop:.2,spin:TAU,...o}),S([-.12,-.36,.56],[0,.05,1],{lead:'L',drop:.22,len:.5,lean:.1,...o}),S([-.66,-.2,.08],[-.95,.25,-.2],{turn:-.7,lead:'L',drop:.2,len:.5,...o})],
 // Out of the sheath.
 iai:o=>[S([.17,-.56,.1],[.45,-.3,-.85],{turn:.6,lean:.42,drop:.28,len:.6,left:[.3,-.6,-.1],...o}),S([-.16,-.4,.56],[.1,.05,1],{turn:-.1,lean:.26,drop:.34,len:.8,left:[.32,-.6,-.16],...o}),S([-.76,-.16,.2],[-.92,.3,.1],{turn:-.8,lean:.12,drop:.32,len:.8,left:[.32,-.6,-.2],...o})],
 iaiUp:o=>[S([.17,-.58,.1],[.45,-.3,-.85],{turn:.6,lean:.5,drop:.32,len:.6,left:[.3,-.6,-.1],...o}),S([-.1,-.4,.58],[.05,.2,1],{lean:.2,drop:.28,len:.7,left:[.32,-.6,-.16],...o}),S([-.4,.4,.2],[-.45,.9,-.1],{turn:-.5,lean:-.1,drop:.16,len:.7,left:[.32,-.6,-.2],...o})]
}
const palm={left:[.4,-.42,.44]},wide={wide:.42,len:.6},toes={drop:.02,wide:.1,len:.34}
// ---- guards. high: a red blow is in it. point: a blue one. side and tail: ordinary cuts. The four always keep that shape, whoever makes them. ----
Object.assign(POSE,{
 // Genzō. The sword lies on his shoulder like a carrying pole and the other hand is out: pay.
 greedside:S([-.3,-.2,.2],[-.05,.5,-.88],{drop:.06,turn:-.15,lean:-.05,len:.26,...palm}),
 greedtail:S([-.52,-.86,.06],[-.3,-.62,.5],{drop:.08,turn:-.3,len:.3,lead:'L',...palm}),
 greedhigh:S([-.22,.4,.04],[-.05,.8,-.6],{drop:.1,turn:-.3,lean:-.1,lead:'L',...palm}),
 greedpoint:S([-.3,-.2,.56],[.12,.02,1],{drop:.16,turn:.25,len:.5,left:[.3,-.6,-.1]}),
 // Isamu. Two blades and no patience: both up, or both back like wings, always leaning in.
 wrathside:S([-.42,.02,.12],[-.2,.95,.25],{drop:.24,lean:.26,wide:.4,len:.5,left:[.42,.02,.16]}),
 wrathtail:S([-.62,-.62,-.24],[-.55,-.25,-.8],{drop:.32,lean:.5,wide:.44,len:.62,left:[.62,-.62,-.24]}),
 wrathhigh:S([-.2,.42,.04],[-.1,.85,-.5],{drop:.2,lean:.08,wide:.42,len:.5,left:[.2,.42,.04]}),
 wrathpoint:S([-.36,-.14,.1],[.12,.0,1],{drop:.36,lean:.42,wide:.42,len:.7,left:[.34,-.16,.2]}),
 // Ren. Everything you do, from the other side.
 envyside:S([.2,-.18,.16],[.25,.95,-.1],{drop:.2,turn:.55,lean:.04,len:.44}),
 envytail:S([.3,-.74,-.04],[.5,-.2,-.85],{drop:.28,turn:.95,lean:.24,len:.56}),
 envyhigh:S([.04,.28,.13],[.12,.75,-.7],{drop:.16,turn:.35,lean:-.08,len:.44}),
 envypoint:S([.14,.02,.02],[-.1,-.04,1],{drop:.3,turn:.8,lean:.06,len:.6}),
 // Daigo. He drags it. It is easier than carrying it.
 gluttonyside:S([-.5,-.84,-.14],[-.32,-.42,-.85],{drop:.16,turn:-.55,lean:.22,side:.12,...wide}),
 gluttonytail:S([-.42,-.9,-.3],[-.2,-.42,-.95],{drop:.32,turn:-1,lean:.42,lead:'L',...wide}),
 gluttonyhigh:S([-.34,.24,-.12],[-.1,.2,-1],{drop:.14,turn:-.4,lean:-.16,lead:'L',...wide}),
 gluttonypoint:S([-.44,-.56,.06],[.1,-.02,1],{drop:.3,turn:-.6,lean:.56,lead:'L',...wide,left:[.5,-.5,.3]}),
 // Sōen. It stays in the sheath. How low he sinks is all he tells you.
 slothside:S([.12,-.58,.2],[.4,-.3,-.85],{drop:.0,turn:.1,lean:.02,len:.14,wide:.14,left:[.3,-.6,.04]}),
 slothtail:S([.17,-.56,.12],[.45,-.3,-.85],{drop:.16,turn:.45,lean:.22,len:.42,left:[.3,-.58,-.08]}),
 slothhigh:S([.12,-.36,.3],[.25,-.5,-.8],{drop:.06,turn:.2,lean:-.06,len:.36,left:[.22,-.42,.22]}),
 slothpoint:S([.17,-.56,.12],[.45,-.3,-.85],{drop:.33,turn:.7,lean:.62,len:.74,left:[.3,-.58,-.1]}),
 // Ayame. On her toes, one arm out for balance, the blade like a ribbon she has not let go of.
 lustside:S([-.4,.12,-.22],[-.5,.72,-.45],{...toes,turn:-.45,lean:-.06,side:-.14,left:[.52,-.08,.26]}),
 lusttail:S([-.7,-.36,-.06],[-1,-.12,-.2],{...toes,turn:-.2,lean:.1,left:[.68,-.3,-.04]}),
 lusthigh:S([-.08,.5,.02],[.5,.75,-.1],{...toes,turn:-.2,lean:-.14,left:[.5,-.3,.2]}),
 lustpoint:S([-.3,.14,-.12],[.1,-.06,1],{drop:.12,wide:.08,len:.6,turn:-.8,lean:.06,left:[.26,-.12,.56]}),
 // Masanori. The first thing anyone is taught, without a mistake in it.
 prideside:S([-.05,-.52,.36],[0,.36,1],{drop:.05,turn:-.08,lean:0,len:.32,wide:.12}),
 pridetail:S([-.36,-.6,-.24],[-.1,-.12,-1],{drop:.14,turn:-.9,lean:.02,len:.46,wide:.14,lead:'L'}),
 pridehigh:S([-.05,.27,.15],[0,.8,-.6],{drop:.04,turn:-.1,lean:-.03,len:.34,wide:.12,lead:'L'}),
 pridepoint:S([-.05,-.4,.42],[0,.08,1],{drop:.2,turn:-.12,lean:.08,len:.52,wide:.12}),
 // The First Shogun. One hand is enough. The other one is behind his back.
 firstside:S([-.56,-.72,.16],[-.35,-.6,.7],{drop:.02,turn:-.12,lean:-.05,len:.22,wide:.14,left:[.1,-.62,-.24]}),
 firsttail:S([-.66,-.4,-.1],[-.9,-.1,-.45],{drop:.1,turn:-.5,lean:0,len:.4,lead:'L',left:[.1,-.62,-.24]}),
 firsthigh:S([-.2,.48,.02],[-.05,.95,-.25],{drop:.04,turn:-.25,lean:-.08,len:.36,lead:'L',left:[.1,-.62,-.24]}),
 firstpoint:S([-.24,-.14,.62],[.08,.02,1],{drop:.1,turn:.5,lean:.02,len:.5,left:[.1,-.62,-.24]}),
 // The Cursed Samurai. Something else is holding him up.
 cursedside:S([-.34,-.92,.2],[-.12,-.75,.6],{drop:.1,turn:-.25,lean:.46,side:.16,len:.3,left:[.24,-.92,.16]}),
 cursedtail:S([-.44,-.8,-.24],[-.3,-.4,-.85],{drop:.26,turn:-.8,lean:.62,side:.12,lead:'L',len:.5,left:[.3,-.95,.2]}),
 cursedhigh:S([-.24,.36,-.1],[.1,.3,-.95],{drop:.12,turn:-.4,lean:.3,side:-.14,lead:'L',left:[.24,-.8,.2]}),
 cursedpoint:S([-.4,-.34,-.14],[.1,-.05,1],{drop:.3,turn:-.9,lean:.5,side:.1,lead:'L',len:.6,left:[.24,-.75,.3]})
})
// ---- how each of them stands before the first cut (bounty.js clash), seen from the side ----
Object.assign(POSE,{
 // One arm, straight out, the point at your throat. The other hand is open: last chance to pay.
 greedclash:S([-.26,-.1,.74],[.1,.05,1],{drop:.08,turn:.75,lean:-.12,len:.42,wide:.1,left:[.52,-.3,-.3]}),
 // Down on his front leg, both blades thrown back like wings.
 wrathclash:S([-.6,-.36,-.34],[-.5,.34,-.8],{drop:.3,lean:.62,wide:.34,len:.82,left:[.6,-.36,-.34]}),
 // Your own stance, looked at in water.
 envyclash:S([-.14,-.5,.1],[.5,.3,.8],{drop:.24,turn:-.6,lean:.5,feet:[[.26,.6],[-.3,-.62]],knee:[[.35,0,1],[-.9,0,.5]],left:[.12,-.54,.02]}),
 // A wrestler's squat, the iron over his shoulder, one fist on his knee.
 gluttonyclash:S([-.4,.12,-.14],[-.12,.34,-1],{drop:.33,lean:.26,turn:-.3,feet:[[.58,.18],[-.58,-.14]],knee:[[1,0,.45],[-1,0,.35]],left:[.46,-.62,.36]}),
 // Straight as a post, the blade upright in front of his face. His eyes are closed.
 slothclash:S([-.03,-.36,.32],[0,1,.03],{drop:0,lean:0,turn:-.06,len:.06,wide:.1}),
 // One foot, like a crane. The blade over her head, the other hand reaching for you.
 lustclash:S([-.3,.4,-.12],[.18,-.12,1],{drop:.06,lean:-.1,turn:-.55,feet:[[.1,.26],[-.03,-.04]],knee:[[.2,.5,1],[-.2,0,1]],up:[.5,0],left:[.16,-.04,.6]}),
 // The sword as high as it goes, and nothing in his body that is not needed.
 prideclash:S([-.05,.3,.14],[0,.94,-.34],{drop:.02,lean:-.04,turn:-.12,len:.4,wide:.1,lead:'L'}),
 // The point in the stone, both hands on the end of the handle.
 firstclash:S([-.03,-.42,.4],[0,-1,.05],{drop:0,lean:.02,turn:0,len:.06,wide:.2,left:[.05,-.4,.4]}),
 // Hung forward from the waist, the blade trailing on the ground behind him.
 cursedclash:S([-.5,-.7,-.34],[-.2,-.42,-.9],{drop:.26,lean:.86,side:.24,turn:-.7,len:.66,wide:.34,lead:'L',left:[.34,-.95,.3]})
})
// ---- your own three stances, in the hands of the samurai of the road (senders.js) ----
const low_={wide:.42,drop:.31}
Object.assign(POSE,{
 // Sun: upright, the blade straight up beside his face. He does not bend for anybody.
 sunside:S([-.4,-.08,.22],[.03,1,.0],{drop:.05,turn:-.22,lean:-.03,len:.3,wide:.14}),
 suntail:S([-.36,-.24,.28],[.12,.94,.34],{drop:.08,turn:-.28,lean:0,len:.36,wide:.14,lead:'L'}),
 sunhigh:S([-.07,.45,.05],[0,1,-.32],{drop:.03,turn:-.12,lean:-.08,len:.4,wide:.14,lead:'L'}),
 sunpoint:S([-.07,-.28,.5],[.02,.1,1],{drop:.16,turn:.05,lean:.08,len:.56,wide:.14}),
 // Moon: as low and as wide as a man can stand, the blade a level line.
 moonside:S([-.22,-.3,.32],[-1,.07,.2],{...low_,len:.44,turn:-.22,lean:.05}),
 moontail:S([-.5,-.54,-.14],[-.8,-.08,-.62],{...low_,len:.5,turn:-.85,lean:.14,lead:'L'}),
 moonhigh:S([-.1,.37,.04],[-.96,.3,-.12],{...low_,drop:.25,len:.46,turn:-.15,lean:-.06}),
 moonpoint:S([-.34,-.08,-.06],[.1,0,1],{...low_,drop:.34,len:.6,turn:-.8,lean:.06,lead:'L'}),
 // Ox: crouched behind his own shoulder, the blade laid back over it. All of him wants to go forward.
 oxside:S([-.34,.04,-.04],[-.08,.4,-1],{drop:.25,lean:.3,turn:-.5,len:.46,wide:.27,lead:'L'}),
 oxtail:S([-.42,-.2,-.18],[-.16,.06,-1],{drop:.3,lean:.38,turn:-.8,len:.54,wide:.27,lead:'L'}),
 oxhigh:S([-.15,.42,-.04],[.04,.62,-1],{drop:.22,lean:.14,turn:-.28,len:.56,wide:.27,lead:'L'}),
 oxpoint:S([-.36,-.24,-.1],[.08,-.03,1],{drop:.33,lean:.46,turn:-.85,len:.62,wide:.27,lead:'L'})
})
const four=n=>({clash:n+'clash',high:n+'high',side:n+'side',tail:n+'tail',point:n+'point'})
const O=(cut,o)=>()=>CUT[cut](o)
// a, b: his two ordinary cuts (each time the next one on the list). over: the heavy one. thrust: the point. charge: what he does as he comes past.
// ring: the picture he keeps while he turns once round. leap: how he comes down. rest: where he goes back to.
// walk(e,dt,k): his feet while he holds a guard. k = {to, far, P, t}. Returns {dir, speed, face} or null to stand still.
// away: how he makes room. hop, slide (no jump), leap, none.
export const SCHOOLS={
 Greed:{...four('greed'),one:true,away:'hop',
  a:[O('kesa',palm),O('flat',palm)],b:[O('flatL',{left:[.4,-.4,-.1]}),O('liftL',palm)],over:[O('cleave',{left:[.4,-.1,.4]})],thrust:[O('reach')],charge:[O('flat',palm)],
  // Two short steps, and he stops to look at you. Then two more. He is adding you up.
  walk:(e,dt,k)=>{const c=k.t%1.15;return c<.62?{dir:k.round(e.side),speed:1.7*Math.sin(c/.62*Math.PI)}:null}},
 Wrath:{...four('wrath'),away:'none',pair:true,
  a:[O('kesa',{...wide,left:[.5,.1,-.1]}),O('whirl',wide),O('flat',wide)],b:[O('back',wide),O('liftL',wide),O('whirlL',wide)],over:[O('cleave',wide)],thrust:[O('tsuki',{lean:.5})],charge:[O('flat',{...wide,lean:.4})],
  // Straight at you. He has never walked round anything.
  walk:(e,dt,k)=>k.far>2.5?{dir:k.to,speed:2.3}:null},
 Envy:{...four('envy'),away:'hop',
  a:[O('back'),O('liftL'),O('whirlL')],b:[O('rise'),O('kesa'),O('flat')],over:[O('men')],thrust:[O('tsukiL')],charge:[O('flatL')],
  // When you go left, so does he. When you stand still, he stands still.
  walk:(e,dt,k)=>{const v=k.P.vel,s=v?Math.hypot(v.x,v.z):0;if(s<.4)return null;const r=k.round(1),d=(v.x*r.x+v.z*r.z)/s;return {dir:v.clone().setY(0).normalize(),speed:Math.min(2.6,s*(.5+.4*Math.abs(d)))}}},
 Gluttony:{...four('gluttony'),away:'none',
  a:[O('flat',{...wide,lean:.3}),O('rise',{...wide,lean:.36})],b:[O('flatL',{...wide,lean:.3}),O('back',wide)],over:[O('cleave',wide)],thrust:[O('tsuki',{...wide,lean:.6})],charge:[O('flat',{...wide,lean:.5})],
  // The whole of him goes over one foot, and then over the other.
  walk:(e,dt,k)=>k.far>3?{dir:k.to,speed:1.05+.65*Math.sin(k.t*5.4)}:null,sway:[.13,2.7]},
 Sloth:{...four('sloth'),one:true,away:'slide',sheath:true,
  a:[O('iai'),O('iaiUp')],b:[O('flatL',{left:[.32,-.6,-.16]}),O('kesa',{left:[.32,-.6,-.16]})],over:[O('men')],thrust:[O('reach',{left:[.32,-.6,-.16]})],charge:[O('iai')],
  walk:()=>null},
 Lust:{...four('lust'),one:true,away:'leap',
  a:[O('whirl',{left:[.62,-.2,.1]}),O('rise',{left:[.6,-.1,0]}),O('kesa',{left:[.6,-.2,-.1]})],b:[O('whirlL',{left:[.6,-.1,.1]}),O('flatL',{left:[.6,-.2,-.1]})],over:[O('men',{left:[.5,-.4,-.2]})],thrust:[O('reach')],charge:[O('whirl',{left:[.6,-.2,0]})],
  // She never stops. Round you, and every second step she turns all the way.
  walk:(e,dt,k)=>{const c=k.t%1.9;e.twirl_=c>1.05?smooth((c-1.05)/.8)*TAU*e.side:0;return {dir:k.round(e.side).addScaledVector(k.to,(k.far-4.4)*.4),speed:2.5}}},
 Pride:{...four('pride'),away:'slide',
  a:[O('men'),O('kesa')],b:[O('back'),O('flatL')],over:[O('men',{len:.7})],thrust:[O('tsuki',{lean:.18})],charge:[O('flat')],
  // One step. Still. One step.
  walk:(e,dt,k)=>{const c=k.t%.9;return k.far>3.4&&c<.4?{dir:k.to,speed:2.2*Math.sin(c/.4*Math.PI)}:null}},
 First:{...four('first'),one:true,away:'slide',
  a:[O('flat',{left:[.1,-.62,-.24]}),O('kesa',{left:[.1,-.62,-.24]}),O('whirl',{left:[.1,-.62,-.24]})],b:[O('liftL',{left:[.1,-.62,-.24]}),O('back',{left:[.1,-.62,-.24]})],over:[O('cleave')],thrust:[O('reach',{left:[.1,-.62,-.24]})],charge:[O('flat',{left:[.1,-.62,-.24]})],
  walk:(e,dt,k)=>k.far>2.8?{dir:k.to,speed:1.15}:null},
 Cursed:{...four('cursed'),one:true,away:'hop',
  a:[O('rise',{lean:.4,side:.15}),O('kesa',{lean:.42,side:-.12}),O('whirl',{lean:.3})],b:[O('back',{lean:.4,side:.14}),O('liftL',{lean:.4})],over:[O('cleave')],thrust:[O('reach',{lean:.5})],charge:[O('rise',{lean:.5})],
  // He falls forward and catches himself.
  walk:(e,dt,k)=>{const c=k.t%1.3;return c<.5?{dir:k.round(e.side*(c<.25?1:-1)).addScaledVector(k.to,.8),speed:2.8}:null},sway:[.1,4.1]},
 // ---- four schools for men who are not bosses: samurai on the road, captains, the clans (clans.js) ----
 River:{clash:'tail',high:'high',side:'tail',tail:'tail',point:'point',away:'slide',a:[O('rise'),O('flat')],b:[O('liftL'),O('flatL')],over:[O('kesa')],thrust:[O('tsuki')],charge:[O('rise')],walk:(e,dt,k)=>({dir:k.round(e.side),speed:1.5})},
 Mountain:{clash:'high',high:'high',side:'side',tail:'side',point:'point',away:'none',a:[O('kesa',wide)],b:[O('back',wide)],over:[O('cleave',wide)],thrust:[O('tsuki',{lean:.4})],charge:[O('kesa',wide)],walk:(e,dt,k)=>k.far>3?{dir:k.to,speed:1.2}:null},
 Wind:{clash:'lustclash',high:'lusthigh',side:'lusttail',tail:'lusttail',point:'lustpoint',one:true,away:'leap',a:[O('whirl',{left:[.6,-.2,.1]}),O('flat',{left:[.6,-.2,.1]})],b:[O('whirlL',{left:[.6,-.1,.1]}),O('liftL',{left:[.6,-.1,.1]})],over:[O('men')],thrust:[O('reach')],charge:[O('whirl')],walk:(e,dt,k)=>({dir:k.round(e.side),speed:2.7})},
 Snake:{clash:'point',high:'pridehigh',side:'pridepoint',tail:'pridepoint',point:'pridepoint',away:'hop',a:[O('men',{len:.7}),O('rise')],b:[O('tsuki'),O('flatL')],over:[O('men')],thrust:[O('reach')],charge:[O('tsuki')],walk:(e,dt,k)=>{const c=k.t%.8;return {dir:c<.4?k.to:k.to.clone().negate(),speed:c<.4?1.9:1.7}}},
 // ---- and yours: Sun, Moon and Ox ----
 // He comes at you slowly and never gives a step.
 Sun:{...four('sun'),clash:'sunhigh',away:'slide',a:[O('men'),O('kesa')],b:[O('back'),O('rise')],over:[O('cleave')],thrust:[O('tsuki',{lean:.18})],charge:[O('kesa')],walk:(e,dt,k)=>k.far>2.9?{dir:k.to,speed:1.4}:null},
 // Sideways, and sideways again, and his head never moves up or down.
 Moon:{...four('moon'),clash:'moonside',away:'slide',a:[O('flat',wide),O('whirl',wide)],b:[O('flatL',wide),O('liftL',wide)],over:[O('cleave',wide)],thrust:[O('tsuki',wide)],charge:[O('flat',wide)],walk:(e,dt,k)=>({dir:k.round(e.side).addScaledVector(k.to,(k.far-3.9)*.3),speed:1.8})},
 // Two quick steps, and he catches himself. Two more.
 Ox:{...four('ox'),clash:'oxside',away:'hop',a:[O('kesa',{lean:.3}),O('rise')],b:[O('back',{lean:.3}),O('flatL')],over:[O('cleave',wide)],thrust:[O('tsuki',{lean:.5})],charge:[O('kesa',{lean:.4})],walk:(e,dt,k)=>{const c=k.t%1.05;return k.far>2.8&&c<.5?{dir:k.to,speed:3.1*Math.sin(c/.5*Math.PI)}:null}}
}
// ---- the body ----
const slerp=(a,b,u)=>{const A=new V(...a).normalize(),B=new V(...b).normalize(),d=Math.max(-1,Math.min(1,A.dot(B))),t=Math.acos(d);if(t<.02)return b;const s=Math.sin(t);if(s<.02)return u<.5?a:b;return A.multiplyScalar(Math.sin((1-u)*t)/s).addScaledVector(B,Math.sin(u*t)/s).toArray()}
const mix=(a,b,u)=>Array.isArray(a)?a.map((x,i)=>mix(x,b[i],u)):a+(b-a)*u
const NUM=['drop','lean','turn','roll','side','spin']
export function between(a,b,u){
 const o={};for(const n of NUM)o[n]=mix(a[n]||0,b[n]||0,u)
 o.hand=mix(a.hand,b.hand,u);o.dir=slerp(a.dir,b.dir,u);o.knee=mix(a.knee,b.knee,u);o.feet=mix(a.feet,b.feet,u)
 // A foot that changes place is lifted there.
 o.up=a.feet.map((f,i)=>mix(a.up?.[i]||0,b.up?.[i]||0,u)+Math.min(.12,.22*Math.hypot(f[0]-b.feet[i][0],f[1]-b.feet[i][1]))*Math.sin(Math.PI*u))
 // The free hand: where it is wanted; half wanted, half as strong.
 o.free=mix(a.free??(a.left?1:0),b.free??(b.left?1:0),u);if(o.free>.001){const L=a.left||b.left,M=b.left||a.left;o.left=mix(L,M,u)}
 // An elbow that is wanted somewhere (a blow with it).
 if(a.elbow||b.elbow){o.elbow=a.elbow||b.elbow;o.bend=mix(a.elbow?a.bend??1:0,b.elbow?b.bend??1:0,u)}
 return o}
// From one picture to another. If the steel would go through him on the straight way there, it goes round in front, the way anybody brings a sword back.
const FRONT={hand:[-.1,-.34,.62],dir:[0,.62,.78]},ways=new WeakMap()
const near_=(h,d)=>{let m=9;for(let i=1;i<=8;i++){const t=.13*i,x=h[0]+d[0]*t,y=h[1]+d[1]*t,z=h[2]+d[2]*t,c=Math.max(-.62,Math.min(.06,y));m=Math.min(m,Math.hypot(x/1.15,y-c,z+.03))}return m}
const unit=d=>{const l=Math.hypot(...d)||1;return d.map(x=>x/l)}
// (The same for a hand that would go through its own shoulder.)
const own_=h=>Math.hypot(h[0]+.2,h[1]+.14,h[2]+.02)
function blocked(a,b){let m=ways.get(a);if(!m)ways.set(a,m=new Map());let r=m.get(b);if(r===undefined){r=false;const g=Math.min(.22,own_(a.hand)-.03,own_(b.hand)-.03);for(let i=1;i<10&&!r;i++)r=own_(mix(a.hand,b.hand,i/10))<g;const e=Math.min(.15,near_(a.hand,unit(a.dir))-.01,near_(b.hand,unit(b.dir))-.01);for(let i=1;i<10&&!r;i++){const u=i/10;r=near_(mix(a.hand,b.hand,u),slerp(a.dir,b.dir,u))<e}m.set(b,r)}return r}
export function path(a,b,u){
 const o=between(a,b,u);if(u<=0||u>=1||!blocked(a,b))return o
 const q=k=>({hand:mix(mix(a[k],FRONT[k],u),mix(FRONT[k],b[k],u),u)});o.hand=q('hand').hand;o.dir=slerp(slerp(a.dir,FRONT.dir,u),slerp(FRONT.dir,b.dir,u),u);return o}
const EASE={in:u=>u*u,out:u=>1-(1-u)*(1-u),io:smooth}
Fighter.prototype.keySpec=function(){
 const m=this.move,K=m?.keys;if(!K)return null
 const t=this.t;let i=0;while(i<K.length-1&&t>=K[i+1][0])i++
 const a=i===0&&this.from_?this.from_:K[i][1];if(i===K.length-1)return this.key_=K[i][1]
 const b=K[i+1],u=Math.max(0,Math.min(1,(t-K[i][0])/Math.max(1e-4,b[0]-K[i][0])));return this.key_=path(a,b[1],EASE[b[2]||'io'](u))}
Fighter.prototype.keyForm=function(k){
 const m=this.move,on=this.from_?1:smooth(Math.min(1,this.t/.14)),off=smooth(Math.min(1,(m.length-this.t)/.14)),w=m.stay||this.school?on:Math.min(on,off)
 if(w>.01)form(this,w,w,k)
 // The guard that comes after it starts from here.
 if(this.school){const G=this.at_||={};G.cur=k;G.in=Math.max(w,.01);G.id=null}
}
// From one guard to the next: hands, blade and feet travel there together, and the blade goes round, never through him.
const CHANGE=.34
onSchool((f,dt,up,mv,id)=>{
 const G=f.at_||={},s=f.school,ok=f.drawn&&!f.move&&!f.dead&&!(f.dashing>0)&&!f.boat
 // Between two things he has his own way of standing, not everybody's.
 if((!id||id==='none')&&f.aware)id=s.side
 if(!ok||!POSE[id]){if(!f.move?.keys){G.cur=G.id=null;G.in=0;f.free_=0}return}
 if(G.id!==id){G.id=id;G.from=G.cur?{...G.cur,spin:0}:null;G.t=0}
 G.t+=dt;const u=G.from?smooth(G.t/CHANGE):1,c=u<1?path(G.from,POSE[id],u):{...POSE[id]};G.cur=c;if(u>=1)G.from=null
 G.in=G.in||0;G.in+=(1-G.in)*(dt?1-Math.exp(-dt/.09):0);f.free_=c.free??(c.left?1:0)
 const w=Math.min(1,G.in)*(1-up)*f.guard*(1-(f.sneak||0)),now=performance.now(),b=Math.sin(now/620+(f.seed_??=Math.random()*6)),q=s.sway
 if(w>.01)form(f,w,w*(1-mv),{...c,drop:c.drop+.012*b,lean:c.lean+.012*b,side:(c.side||0)+(q?q[0]*Math.sin(now/1000*q[1]*2):0)})
})
// The picture a move starts from: the last one he was in, if he was in one.
const lastOf=f=>f.move?.keys?f.key_:f.school?f.move?.poise&&f.t>(f.move.ease||.45)*.8?POSE[f.move.poise]:!f.move&&f.at_?.cur&&f.at_.in>.5?f.at_.cur:null:!f.move&&f.spec_&&performance.now()-f.specAt_<90?f.spec_:null
const play=Fighter.prototype.play;Fighter.prototype.play=function(m,then){
 // Your blade on his, his blade on yours: he does that his own way too.
 if(this.school&&!m.keys)m=(m===parried?knocked(this):m===guard?aside(this):m.open&&m.segments[0][1]==='Hit_Chest'?reeling(this,m):null)||m
 const was=lastOf(this);this.from_=m.keys&&was?{...was,spin:0}:null;play.call(this,m,then);if(m.keys)this.key_=this.from_||m.keys[0][1]
 // Nothing begins with a jerk: a clip that wants him at once still takes a few frames.
 if(this.school){this.twirl_=0;if(!m.keys&&this.fade<.13)this.fade=this.fadeTime=.13}}
// His blade is knocked back the way it came. He keeps his feet, his chest gives, and whatever he does next starts from there.
function knocked(f){
 const m=f.move,was=lastOf(f);if(!was)return null
 const i=m?.attack?m.keys.findIndex(k=>k[0]>=m.contact-.02):-1,b=i>0?path({...was,spin:0},{...m.keys[i-1][1],spin:0},.42):{...was,hand:[was.hand[0]*1.15,was.hand[1]+.1,was.hand[2]-.14]}
 const a={...was,spin:0},o={...a,up:null,hand:b.hand,dir:b.dir,left:b.left,free:b.free,turn:mix(a.turn||0,b.turn||0,.4),lean:(a.lean||0)-.2,drop:Math.max(.02,(a.drop||0)-.05)},z={...o,lean:o.lean+.07,hand:[o.hand[0],o.hand[1]-.03,o.hand[2]]}
 return {segments:[[.16,'Sword_Idle',0,.16]],length:.16,keys:[[0,a],[.06,o,'out'],[.16,z,'io']],fade:.05,grip:f.school.one||a.left?0:1,pair:!!f.school.pair,sweep:null,like:parried}}
// He turns your cut: the blade across, from one side and then from the other, and back to where he was.
function aside(f){
 const was=lastOf(f)||POSE[f.school.side];if(!was)return null
 const s=f.aside_=-(f.aside_||1),a={...was,spin:0,up:null},o={...a,hand:[s*.1-.06,-.2,.46],dir:[-s*.74,.64,.2],turn:(a.turn||0)*.3+s*.16,lean:Math.min(.1,a.lean||0)-.06,drop:Math.max(.08,a.drop||0)+.03}
 if(!f.school.one){o.left=undefined;o.free=0}
 const z={...o,hand:[o.hand[0]*1.2,o.hand[1]+.04,o.hand[2]-.12],lean:o.lean-.07}
 return {segments:[[.46,'Sword_Idle',0,.46]],length:.46,keys:[[0,a],[.05,o,'out'],[.15,z,'out'],[.46,POSE[f.school.side]||a,'io']],fade:.05,grip:f.school.one?0:1,pair:!!f.school.pair,sweep:null,like:guard}}
// He has lost his balance: the blade flies wide, he goes back a step and hangs there, breathing, one hand on his leg.
function reeling(f,m){
 const s=f.school,rest=POSE[s.side],was=lastOf(f)||rest;if(!was)return null
 const L=m.length,p=s.pair,a={...was,spin:0,up:null},low=(o,l)=>S([-.36,-.86,.2],[-.3,-.5,.8],{drop:.15,lean:.36,turn:-.12,len:.44,wide:.24,left:p?[.42,-.84,.16]:l,...o})
 return {segments:[[L,'Sword_Idle',0,L]],length:L,fade:.06,grip:0,pair:!!p,sweep:null,open:true,like:m,keys:[[0,a],
  [.09,S([-.52,-.1,.08],[-.8,.55,-.1],{drop:.05,lean:-.27,turn:-.4,len:.4,wide:.24,left:p?[.54,-.12,.06]:[.5,-.3,.24]}),'out'],
  [.36,low({side:.08},[.2,-.74,.3])],[L*.55,low({side:-.06,lean:.42,drop:.17},[.2,-.77,.31])],[L*.8,low({side:.05,lean:.33},[.2,-.73,.3])],[L,rest]]}}
// ---- a blow, made his way ----
const kinds={a:'a',b:'b',over:'over',thrust:'thrust',charge:'charge',leap:'over'}
const REST=S([-.2,-.5,.3],[-.1,.4,.9],{drop:.12})
export function dressed(b,e){
 const s=e.school,k=kinds[b.k];if(!s||!k||b.keys)return b
 const list=s[k],n=(e.nth_||={})[k]=((e.nth_[k]??-1)+1)%list.length,[wind0,hit,end]=list[n](),w=b.contact,L=b.length,rest=POSE[s.side]||REST
 // A whole turn takes a third of a second. When there is less time than that the same cut comes without it.
 const turn=Math.abs(wind0.spin||0)>1&&!b.spin&&!b.leap&&w>=.5?-wind0.spin:0,wind={...wind0,spin:0},keys=[[0,wind]]
 let from
 if(b.leap){const low=b.low;keys.push([low*.7,S([-.42,-.7,-.06],[-.3,-.2,-.9],{drop:.33,lean:.5,wide:.34,turn:-.5})],[low,S([-.42,-.7,-.06],[-.3,-.2,-.9],{drop:.36,lean:.55,wide:.34,turn:-.5})],[low+.26,wind,'out'],[w-.13,{...wind,lean:(wind.lean||0)-.12},'io'],[w,hit,'in'],[w+.1,end,'out']);from=w-.13}
 else if(b.run){const g=POSE[b.parry?s.tail:s.high]||wind,go=w-.2;keys.push([Math.min(.5,go*.6),g],...(turn?[[go-.2,{...g,drop:(g.drop||0)+.06,lean:(g.lean||0)+.1}],[go,{...wind,spin:turn*.5},'in'],[w,{...hit,spin:turn},'out'],[w+.1,{...end,spin:turn},'out']]:[[go,{...g,drop:(g.drop||0)+.06,lean:(g.lean||0)+.1}],[w-.07,wind,'in'],[w,hit,'in'],[w+.1,end,'out']]));from=turn?go-.1:w-.1}
 else if(b.spin){keys.push([w*.5,wind],[w-.24,wind],[w-.1,hit,'in'],[w+.2,hit],[w+.34,end,'out']);from=w-.22}
 else{
  const quick=turn?Math.min(.34,w*.62):Math.min(.15,w*.42),c=w-quick
  // Draw back, wait there with the blade alive, then all of it at once.
  keys.push([c*.62,wind,'out'],[c,{...wind,hand:[wind.hand[0]*1.04,wind.hand[1],wind.hand[2]-.05],lean:(wind.lean||0)-.03,turn:(wind.turn||0)*1.08}],[w,{...hit,spin:turn},turn?'io':'in'],[w+.11,{...end,spin:turn},'out']);from=c}
 const last=keys[keys.length-1],settle=Math.min(L-.02,last[0]+(b.stick?.55:.2)),sp=last[1].spin||0
 if(settle>last[0])keys.push([settle,{...last[1],drop:(last[1].drop||0)+.02}])
 if(L>settle+.12)keys.push([L,{...rest,spin:sp}])
 // One hand, and the other one where he always has it; for the heavy one both hands go to the handle.
 const one=!!end.left||!!s.one&&k!=='over',L_=s.one&&rest.left;if(one&&L_)for(const q of keys)if(!q[1].left)q[1]={...q[1],left:L_}
 return Object.assign({...b,segments:[[L,'Sword_Idle',0,L]],keys,plain:turn?keys.map(([t,p,x])=>[t,{...p,spin:0},x]):null,pair:!!s.pair,stance:0,tail:false,grip:one?0:1,fade:.1,sweep:b.k==='thrust'?null:[from,w+.12]},{like:b})}
const swing=Enemy.prototype.swing;Enemy.prototype.swing=function(...a){
 if(this.school&&this.pattern){const b=this.pattern[this.beat];if(b&&b.k&&!b.keys){this.pattern=[...this.pattern];this.pattern[this.beat]=dressed(b,this)}}
 return swing.apply(this,a)}
// ---- how he makes room, and how he walks while he looks at you ----
const slide=(d,t)=>({segments:[[t,'Sword_Idle',0,t]],length:t,fade:.08,grip:1,hop:true})
export function back(e,d,far,hop,play_){
 const k=e.school?.away||'hop',dist=Math.max(0,4.3-far)
 if(k==='none')return
 const from=POSE[e.school?.side]
 if(k==='slide'){const m={...slide(d,.42),keys:from&&[[0,from],[.42,from]],grip:e.school.one?0:1,stay:false};e.play(m);e.reach(dist,d,0,.4);return}
 if(k==='leap'){const c=S([-.6,.1,-.1],[-.8,.5,-.2],{drop:.05,lean:-.16,left:[.6,.1,-.1],wide:.12,len:.5}),m={...slide(d,.62),keys:[[0,from||c],[.14,{...c,drop:.34,lean:.2}],[.34,c],[.62,from||c]],grip:0,air_:.62,up_:1.15};e.play(m);e.reach(dist+1,d,.1,.55);return}
 e.play(hop);e.reach(dist,d,0,.34)}
export function feet(e,dt,g,P){
 const s=e.school;if(!s?.walk)return undefined
 const to=P.pos.clone().sub(e.pos).setY(0),far=to.length();to.normalize();e.twirl_=0
 return s.walk(e,dt,{to,far,P,t:g.t+(g.seed||=Math.random()*3),round:q=>new V(to.z*q,0,-to.x*q)})||{dir:e.dir,speed:0}}
// Give a man a school. Everything he does with a sword goes through it from then on.
export function teach(e,name){const s=SCHOOLS[name];if(!s)return e;e.school=s;e.schoolName=name;return e}
