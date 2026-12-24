// Stances. You learn them by killing Sins and wear one at a time (Menu > Stances, or the stance key).
// Each has a cut of its own (Jonathan, 2026-12-24: "it should be l1 or something like that then square to fight. and it should be a little op"): hold L1
// (right click), then cut. It goes through any guard and leaves him open, and then it needs a few seconds (player.js own, REST).
// Every bonus a stance gives is read through stanceMul(): fight.js, duel.js and player.js ask it, nothing else knows the numbers.
//  Normal: nothing.   Sun: +5% damage.   Moon: the perfect block window is 10% longer and their blows wind up 10% slower.
//  Ox: Q costs one life less (charge.js), and the sword magic bar needs 10% less to fill.
// The pose (the guard you stand in with the sword drawn) is in form(): player.js calls it from Fighter.pose (fighter.js).
import * as THREE from 'three'
import {hold,shoulders} from './arms.js'
import {state,changed,note,save} from './state.js'
import {name as keyName,onPad} from './keys.js'
import {Fighter} from './fighter.js'
const V=THREE.Vector3,Q=THREE.Quaternion,UP=new V(0,1,0)
export const STANCES=[
 {id:'normal',name:'Normal',sign:'',need:0,text:'Straight down, through any guard.'},
 {id:'sun',name:'Sun',sign:'日',need:1,text:'Straight down, and it bites deepest. All your cuts do 5% more.',how:'Kill the first Sin.'},
 {id:'moon',name:'Moon',sign:'月',need:3,text:'All the way round, everybody near you. Their blows come 10% slower.',how:'Kill three Sins.'},
 {id:'ox',name:'Ox',sign:'牛',need:5,text:'The point first, from six meters away. Q needs one kill less.',how:'Kill five Sins.'}]
// How the stance's own cut is asked for.
export const ownKeys=()=>onPad()?'Hold '+keyName('cut')+', then '+keyName('attack'):'Hold right click, then click'
const byId=Object.fromEntries(STANCES.map(s=>[s.id,s]))
// The light on the blade while a stance is raised and its cut is ready (fight.js steel).
export const STANCE_COLOR={normal:'#fff1d0',sun:'#ffb45a',moon:'#a9d0ff',ox:'#ff7a5a'}
// damage: times what a cut does. perfect: times the perfect-block window (and the guard-up window). windup: times how long their blows take. meter: times what a full meter needs.
export const MUL={normal:{},sun:{damage:1.05},moon:{perfect:1.1,windup:1.1},ox:{meter:.9}}
export const unlocked=id=>{const s=byId[id];return !!s&&(s.need===0||!!state.flags['stance:'+id]||(state.sins||0)>=s.need)}
export const current=()=>{const id=state.flags?.stance;return id&&byId[id]&&unlocked(id)?id:'normal'}
export const stanceMul=kind=>MUL[current()][kind]??1
export const owned=()=>STANCES.filter(s=>unlocked(s.id))
export function equip(id){if(!unlocked(id))return false;state.flags.stance=id;changed();show();return true}
// The stance key: the next one you know. Not while a cut, a dash or a block is under way.
export function cycle(player){
 const list=owned();if(list.length<2)return 'You know no other stance yet.'
 if(player&&(player.move||player.dashing>0||player.dead))return null
 const i=list.findIndex(s=>s.id===current()),next=list[(i+1)%list.length];equip(next.id);return next
}
// Moon: blows wind up slower. Every blow starts in Enemy.swing, so its rate is set there; this runs after it.
export function slowWindups(Enemy){
 const swing=Enemy.prototype.swing;if(swing.stanced_)return
 Enemy.prototype.swing=function(...a){const r=swing.apply(this,a);if(this.blow&&!this.foe&&!this.fake)this.rate/=stanceMul('windup');return r}
 Enemy.prototype.swing.stanced_=true
}
// ---- unlocks ----
let seen=null,pending=[],since=0
// Called every game step. A Sin that dies while you play unlocks its stance; the card waits for his death card to pass.
export function tick(dt,hud){
 const n=state.sins||0
 if(seen===null||n<seen){seen=n;for(const s of STANCES)if(s.need&&n>=s.need&&!state.flags['stance:'+s.id])state.flags['stance:'+s.id]=true;return}
 if(n>seen){for(const s of STANCES)if(s.need>seen&&s.need<=n&&!state.flags['stance:'+s.id]){state.flags['stance:'+s.id]=true;pending.push({s,at:performance.now()})}seen=n;if(pending.length){changed();save();show()}}
 if(!pending.length||!hud)return
 since+=dt;const p=pending[0],t=performance.now()
 // After the "is dead" card, or 40 s at most. Never over dialogue.
 const after=hud.sinShown>p.at&&t-hud.sinShown>5600
 if(hud.talking||!(after||t-p.at>40000||hud.fast))return
 pending.shift();announce(p.s,hud)
}
export function announce(s,hud){
 const k=keyName('stance')
 hud.sin(s.name+' Stance',ownKeys()+'  ·  '+k+' changes it')
 note(s.name+' Stance',s.text+' '+ownKeys()+': that is its own cut. '+k+' changes stance.')
}
// ---- the small label beside the stamina ----
document.head.append(Object.assign(document.createElement('style'),{textContent:`
#stance{margin-top:7px;font:400 11px/1 "Game Mono",Menlo,monospace;letter-spacing:2px;color:#9c9a8e;text-transform:uppercase;display:flex;align-items:center;gap:7px}
#stance b{font:400 15px/1 "Noto Serif JP","Hiragino Mincho ProN",serif;color:#e9e4d2;letter-spacing:0}
#stance.rest{opacity:.38}#stance{transition:opacity .35s}
#stance.swap{animation:stanceSwap .5s ease-out}@keyframes stanceSwap{from{color:#f6efd8;transform:translateX(4px)}to{transform:none}}
#pause section.stances p{display:flex;align-items:center;gap:14px;margin:12px 0}
#pause section.stances p i{font:400 24px/1 "Noto Serif JP","Hiragino Mincho ProN",serif;font-style:normal;width:28px;text-align:center;color:#e9e4d2}
#pause section.stances p span{flex:1;display:block}#pause section.stances p span b{display:block;font-weight:400;color:#f2eee2}#pause section.stances p span small{display:block;color:#a39b88;font-size:12px;margin-top:2px}
#pause section.stances p.locked{opacity:.45}#pause section.stances p button{min-width:86px}#pause section.stances p.on button{border-color:#e4b65c;color:#e4b65c}#pause section.stances p button{padding:6px 14px;text-align:center}#pause section.stances p button.at{box-shadow:inset 0 0 0 1px #f2eee2;color:#f2eee2}
`}))
export function show(swapped){
 let el=document.querySelector('#stance')
 if(!el){const s=document.querySelector('#stamina');if(!s)return;el=document.createElement('div');el.id='stance';s.after(el)}
 const s=byId[current()],any=owned().length>1;el.hidden=!any;el.innerHTML=(s.sign?'<b>'+s.sign+'</b>':'')+s.name
 if(swapped){el.classList.remove('swap');void el.offsetWidth;el.classList.add('swap')}
}
// While the stance's own cut rests, its name goes dim.
let tired_=false
export function resting(on){if(on===tired_)return;tired_=on;document.querySelector('#stance')?.classList.toggle('rest',on)}
// Pause > Stances.
// Its keys (pause.js): up and down choose among those you know, Enter puts one on.
export function page(box,toast){
 let at=current()
 const draw=()=>{
  box.innerHTML='<h3>Stances</h3>'+STANCES.map(s=>{const ok=unlocked(s.id),on=current()===s.id
   return `<p class="${ok?'':'locked'} ${on?'on':''}"><i>${s.sign||'·'}</i><span><b>${s.name}</b><small>${ok?s.text:'Locked. '+s.how}</small></span>${ok?`<button data-st="${s.id}"${s.id===at?' class="at"':''}>${on?'Worn':'Take it'}</button>`:''}</p>`}).join('')+`<p><span><small>${ownKeys()}: the cut of your stance. It needs four seconds in between. ${keyName('stance')} changes stance.</small></span></p>`
 }
 const take=id=>{at=id;if(equip(id)){save();toast?.(byId[id].name+' stance.')}draw()}
 box.onclick=e=>{const b=e.target.closest('button[data-st]');if(!b)return;e.stopPropagation();take(b.dataset.st)}
 draw()
 return {key(e){const l=owned(),i=Math.max(0,l.findIndex(s=>s.id===at)),d=['ArrowUp','KeyW'].includes(e.code)?-1:['ArrowDown','KeyS'].includes(e.code)?1:0
  if(d){at=l[(i+d+l.length)%l.length].id;draw();return true}
  if(['Enter','Space','KeyE'].includes(e.code)){if(at!==current())take(at);return true}
  return false}}
}
// ---- the pose ----
// Each guard, relative to his feet and facing (x: his left, y: up, d: forward), in meters for a man of size 1.
//  drop: how far the hips sink. feet: where the feet go. knee: where each knee points. lean: forward bend. turn: shoulders side-on.
//  hand: the right hand, from the head. dir: where the blade points. roll: the edge.
export const POSE={
 // Sun: upright, the sword straight up over the head in both hands. Hands up beside the brim on his right, so neither the handle nor the guard goes through it.
// The hat is 0.31 m across the brim (rim at head + .13) and peaks at head + .29: regress/stances.js checks the sword clears it in every stance.
 sun:{drop:.05,feet:[[.16,.3],[-.17,-.28]],knee:[[.3,0,1],[-.45,0,1]],lean:-.02,turn:-.2,hand:[-.45,.22,.2],dir:[0,1,-.08],roll:-1.4},
 // Moon: very wide and very low, the blade level across at head height, the point forward.
 moon:{drop:.34,feet:[[.5,.5],[-.5,-.5]],knee:[[1,0,.5],[-1,0,.4]],lean:.04,turn:-.75,hand:[-.24,-.05,.06],dir:[.5,.02,1],roll:-1.3},
 // Ox: crouched, the sword raised high and drawn back over the head; hands up and out to the right, clear of the hat.
 ox:{drop:.22,feet:[[.24,.4],[-.26,-.36]],knee:[[.5,0,1],[-.6,0,1]],lean:.22,turn:-.45,hand:[-.26,.4,-.1],dir:[.1,.55,-1],roll:-1.25},
 // The guards of the men worth a duel (tempo.js). They tell you what is coming.
 // high: straight up over the head, one long step forward. A red blow is in it.
 high:{drop:.2,feet:[[.24,.62],[-.28,-.6]],knee:[[.4,0,1],[-.6,0,.8]],lean:-.1,turn:-.35,hand:[-.14,.42,.02],dir:[-.05,.75,-.8],roll:-1.4},
 // side: the blade upright beside the right shoulder.
 side:{drop:.27,feet:[[.26,.66],[-.34,-.58]],knee:[[.5,0,1],[-.8,0,.7]],lean:.06,turn:-.75,hand:[-.36,-.16,.02],dir:[-.1,1,-.3],roll:-1.4},
 // tail: low and wide, the blade hidden behind him.
 tail:{drop:.3,feet:[[.3,.78],[-.4,-.66]],knee:[[.6,0,1],[-1,0,.5]],lean:.3,turn:-1,hand:[-.42,-.66,-.3],dir:[-.3,-.12,-1],roll:-1.5},
 // point: the hand drawn back beside the face, the point on you.
 point:{drop:.36,feet:[[.28,.74],[-.38,-.6]],knee:[[.6,0,1],[-.9,0,.6]],lean:.04,turn:-.95,hand:[-.3,.03,-.16],dir:[.05,-.06,1],roll:-1.3},
 // iai: the sword still in its sheath, the hand on it, everything low and leaning in.
 iai:{drop:.22,feet:[[.3,-.62],[-.26,.6]],knee:[[.9,0,.5],[-.35,0,1]],lean:.5,turn:.6,hand:[.16,-.5,.06],dir:[-.45,.3,.85],roll:-1.2,left:[.3,-.52,-.12]}}
// Lean to one side: around the way he faces.
Fighter.prototype.bank=function(name,a,turn){const b=this.bone[name],now=b.getWorldQuaternion(new Q()),q=new Q().setFromAxisAngle(new V(0,0,1).applyQuaternion(turn),a),p=b.parent.getWorldQuaternion(new Q());b.quaternion.copy(p.invert().multiply(q.multiply(now)));b.updateMatrixWorld(true)}
// Hold a guard inside a move (the standoff in bounty.js, a low charge in heaven.js).
Fighter.prototype.guardIn=function(id,w){const s=POSE[id],b=Math.sin(performance.now()/620);form(this,w,w,{...s,drop:s.drop+.012*b,lean:s.lean+.012*b})}
// w: how far into the stance pose (arms and body). legs: the same for the legs and hips (none while walking).
export function form(f,w,legs,spec){
 const B=f.bone,z=f.size,turn=new Q().setFromAxisAngle(UP,f.yaw+(f.spin||0)+(spec.spin||0)+(!f.move&&f.twirl_||0)),at=(x,y,d)=>new V(x,y,d).applyQuaternion(turn)
 // The standing animation under all this already stands side-on (chest 44 degrees to the right, one shoulder further back than the other). A man with a
 // school does not add to that: his hips, his chest and his shoulders go exactly where the picture has them (Jonathan, 2026-12-23: weird arms).
 // (exact: a move made of pictures that is to be taken at its word, your own strings in strings.js.)
 const own=!!f.school||!!f.move?.exact,face=f.yaw+(f.spin||0)+(spec.spin||0)+(!f.move&&f.twirl_||0),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),heading=n=>{const v=new V(0,0,1).applyQuaternion(f.frame(n,new Q()));return wrap(Math.atan2(v.x,v.z)-face)}
 // Both hands on one handle: the chest looks where the hands are, or one arm has to go through it.
 const both=own&&!f.second?Math.min(f.hold||0,1-(spec.free??(spec.left?1:0))):0,hx=spec.hand[0],hz=spec.hand[2]+.05,hr=Math.hypot(hx,hz),kt=both>.01?.6*both*Math.max(0,Math.min(1,(hr-.14)/.22)):0
 // (Two swords: both arms do the same, so the chest stays in front.)
 const T_=(f.second?.4:1)*Math.max(-1.25,Math.min(1.25,spec.turn+(Math.max(-1.2,Math.min(1.2,Math.atan2(hx,hz)*.68))-spec.turn)*kt)),to_=(n,a,k)=>f.twist(n,wrap(a-heading(n))*k)
 if(own&&legs>.01)to_('hips',T_*.42,legs)
 if(legs>.01){
  const ys=['L','R'].map(s=>B['foot'+s].getWorldPosition(new V()).y)
  f.root.position.y-=spec.drop*z*legs;f.root.updateMatrixWorld(true)
  ;['L','R'].forEach((s,i)=>{const foot=B['foot'+s].getWorldPosition(new V()),[x,d]=spec.feet[i];foot.lerp(f.pos.clone().add(at(x,0,d).multiplyScalar(z)),legs);foot.y=ys[i]+(spec.up?.[i]||0)*z*legs;f.leg(s,foot,at(...spec.knee[i]))})
 }
 f.rise('spine001',.7*w);f.rise('spine003',.75*w);if(spec.lean)f.tip('spine001',spec.lean*w);if(spec.side)f.bank('spine001',spec.side*w,turn)
 if(own){to_('spine001',T_*.62,w);to_('spine003',T_,w);shoulders(f,w);f.rise('head',.9*w);to_('head',T_*.12,w)}
 else{f.twist('spine003',spec.turn*w);f.rise('head',.9*w);f.twist('head',-spec.turn*.85*w)}
 // Everybody with a school: the arms are worked out (arms.js).
 if(own){
  const h=spec.hand,d=spec.dir,head=B.head.getWorldPosition(new V()),to=v=>head.clone().add(at(...v).multiplyScalar(z));let free=spec.free??(spec.left?1:0),left=spec.left,dirL=null
  // Two swords: the other hand does what this one does, from the other side.
  if(f.second){// (Where the two cross, this one passes in front and a little lower.)
   const x=Math.max(0,Math.min(1,h[0]/.35)),m=[Math.max(-.24,-h[0]*.9+.06),h[1]*.85+.04-.1*x,h[2]*.8-.04+.24*x],k=free;left=left?m.map((x,i)=>x+(left[i]-x)*k):m;free=1;const e=spec.dirL||[-d[0],d[1],d[2]];dirL=at(...e).normalize()}
  f.elbowTo=spec.elbow?{L:[at(...spec.elbow).normalize(),spec.bend??1]}:null
  return hold(f,{hand:to(h),dir:at(...d).normalize(),left:left&&to(left),dirL,two:f.second?0:f.hold,free,w})}
 const T=B.head.getWorldPosition(new V()).add(at(...spec.hand).multiplyScalar(z));T.lerpVectors(B.handR.getWorldPosition(new V()),T,w)
 f.arm('R',T,at(-.6,-.3,.5))
 const fr=(spec.free??(spec.left?1:0))*w;if(spec.left&&fr>.01){const L=B.head.getWorldPosition(new V()).add(at(...spec.left).multiplyScalar(z));L.lerpVectors(B.handL.getWorldPosition(new V()),L,fr);f.arm('L',L,at(.8,0,-.5))}
 const dir=new V(...spec.dir).normalize(),q=turn.clone().multiply(new Q().setFromUnitVectors(new V(0,0,1),dir)).multiply(new Q().setFromAxisAngle(new V(0,0,1),spec.roll)).multiply(f.restQ.handR)
 const now=B.handR.getWorldQuaternion(new Q()).slerp(q,w);B.handR.quaternion.copy(B.handR.parent.getWorldQuaternion(new Q()).invert().multiply(now));B.handR.updateMatrixWorld(true)
}
// schools.js puts its own way of changing guards here.
let schooled=null;export const onSchool=f=>{schooled=f}
// Blend the stances you are leaving and entering: each has a weight that follows where it should be.
export function pose(f,dt,up,mv,id){
 if(f.school&&schooled)return schooled(f,dt,up,mv,id)
 const want=id||current(),ok=f.drawn&&!f.loose_&&!f.move&&!f.dead&&!(f.dashing>0)&&!f.boat,k=dt?1-Math.exp(-dt/.12):0,W=f.forms_||(f.forms_=Object.fromEntries(Object.keys(POSE).map(k=>[k,0])))
 let sum=0;for(const id in W){W[id]+=((ok&&id===want?1:0)-W[id])*k;if(W[id]<1e-3)W[id]=0;sum+=W[id]}
 if(!ok||sum<.01)return
 const spec={},keys=['drop','lean','turn','roll','side'],vecs=['feet','knee','hand','dir']
 for(const n of keys)spec[n]=0;spec.feet=[[0,0],[0,0]];spec.knee=[[0,0,0],[0,0,0]];spec.hand=[0,0,0];spec.dir=[0,0,0]
 for(const id in W){const s=POSE[id],a=W[id]/sum;if(!a)continue;for(const n of keys)spec[n]+=(s[n]||0)*a;if(s.left){spec.free=(spec.free||0)+a;spec.left=(spec.left||[0,0,0]).map((x,i)=>x+s.left[i]*a)}for(const n of vecs){const add=(o,v)=>v.forEach((x,i)=>Array.isArray(x)?add(o[i],x):o[i]+=x*a);add(spec[n],s[n])}}
 const w=Math.min(1,sum)*(1-up)*f.guard*(1-(f.sneak||0))
 if(spec.free>.001)spec.left=spec.left.map(x=>x/spec.free)
 {const q=f.school?.sway;if(q)spec.side+=q[0]*Math.sin(performance.now()/1000*q[1]*2)}
 if(w>.6){f.spec_={...spec,feet:spec.feet,up:null,spin:0};f.specAt_=performance.now()}
 if(w>.01)form(f,w,w*(1-mv),spec)
}
