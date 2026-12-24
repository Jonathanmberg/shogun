// The First Shogun, the second time (Jonathan, 2026-12-24: "first when you beat him. he dies like normally. then he rises again. much like elden ring.
// then he has new attacks too ... so you think you beat him but you dont"). What you killed was the last of the sons he wore. This is the father.
// The white has burnt off him: black plates, white fire, both hands on the sword. finale.js runs the court and the fight; here is everything that is only his:
// how he stands, what burns on him, the sons who give him back, the film in which he gets up, his strings, and five great attacks that take turns:
//  chain    he is gone and somewhere else, one cut each time, and the last one is red
//  rings    the point into the stone, and a ring of white fire runs away from it (red, every one of them)
//  three    of him: they come down together (red), and then the point, the point, and the point
//  thrown   the burning sword flies at you, goes round and comes back from behind (red); he catches it and comes with it
//  echoes   the seven he sent, pale, one cut each
import * as THREE from 'three'
import {Enemy,blows} from './enemy.js'
import {Fighter} from './fighter.js'
import {special,heaven,RED,BLUE} from './heaven.js'
import {S,CUT,SCHOOLS,teach} from './schools.js'
import {POSE,pose} from './stances.js'
import {signature,PIC} from './signature.js'
import {vanishing} from './vanish.js'
import {steps} from './steps.js'
import {tempo} from './tempo.js'
import {duel} from './duel.js'
import {sins} from './sins.js'
import {mantle} from './mantle.js'
import {bladeLight} from './bladelight.js'
import {FireRing,crescent} from './bigfx.js'
import {shine} from './senders.js'
import {armorTier} from './state.js'
import {thin} from './fair.js'
import {Person} from './people.js'
import {son} from './boy.js'
import {say} from './voice.js'
import * as sfx from './sfx.js'
const V=THREE.Vector3,PI=Math.PI,TAU=PI*2,{cutA,cutB,over,thrust}=blows,UP=new V(0,1,0)
const rnd=(a,b)=>a+(b-a)*Math.random(),ease=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)}
const WHITE='#ffffff',PALE='#dfe9f4'
// ---- how he stands: both hands, wide, all of him behind the blade (the son needed one hand) ----
const two={wide:.36,len:.56}
Object.assign(POSE,{
 risenside:S([-.34,-.04,.16],[-.16,.93,-.34],{drop:.17,turn:-.3,lean:.12,...two}),
 risentail:S([-.5,-.66,-.2],[-.45,-.3,-.84],{drop:.24,turn:-.85,lean:.24,lead:'L',...two}),
 risenhigh:S([-.07,.42,-.02],[0,.6,-.8],{drop:.1,turn:-.12,lean:-.1,lead:'L',...two}),
 risenpoint:S([-.34,-.2,-.02],[.08,.02,1],{drop:.26,turn:-.75,lean:.16,lead:'L',...two}),
 risenclash:S([-.32,.12,.02],[-.5,.5,-.7],{drop:.3,lean:.34,turn:-.6,lead:'L',len:.74,wide:.36}),
 risentalk:S([-.46,-.84,.12],[-.34,-.93,.16],{drop:.04,lean:.16,side:.07,turn:-.06,len:.12,wide:.19,left:[.46,-.84,.04]}),
 // The sons: their heads are down, their hands are empty.
 sonbow:S([-.3,-.8,.14],[-.1,-.95,.2],{drop:.03,lean:.36,len:.06,wide:.12,left:[.3,-.8,.14]})
})
SCHOOLS.Risen={clash:'risenclash',high:'risenhigh',side:'risenside',tail:'risentail',point:'risenpoint',away:'slide',
 a:[()=>CUT.kesa(two),()=>CUT.whirl(two),()=>CUT.rise(two)],b:[()=>CUT.back(two),()=>CUT.flatL(two)],over:[()=>CUT.cleave()],thrust:[()=>CUT.tsuki({lean:.4})],charge:[()=>CUT.flat(two)],
 // He comes. That is all.
 walk:(e,dt,k)=>k.far>2.7?{dir:k.to,speed:1.9}:null,sway:[.05,1.3]}
const PICS={
 // The point goes up over his head, and all of it into the stone.
 plant0:S([-.04,.28,.24],[0,-1,.12],{drop:.02,lean:-.18,turn:0,len:.34,wide:.3}),
 plant1:S([-.04,-.5,.42],[0,-1,.06],{drop:.24,lean:.34,turn:0,len:.4,wide:.32}),
 // Back over his shoulder with one arm, and gone.
 hurl0:S([-.5,.2,-.34],[-.4,.5,-.76],{drop:.2,turn:-1,lean:-.2,lead:'L',len:.66,wide:.3,left:[.34,.02,.5]}),
 hurl1:S([-.18,-.16,.72],[.1,-.1,1],{drop:.24,turn:.6,lean:.34,len:.74,wide:.3,left:[.4,-.5,-.3]}),
 // Until it is back he holds out his hand for it.
 open:S([-.3,-.06,.6],[.0,.9,.4],{drop:.12,turn:-.1,lean:.02,len:.46,wide:.28,left:[.36,-.6,-.16]})
}
// ---- what burns on him ----
export function ablaze(f,K){
 const F=mantle(f,K.steady('spine003',[0,0,0]),{fire:'white',size:1.1,sparks:1.4,fine:true});let hot=1
 f.haunt=(dt,fx,time)=>{hot+=((f.heat_||1)-hot)*(1-Math.exp(-dt/.2));F.update(dt,fx,hot);if(f.hid)return;bladeLight(f,{fire:'white',power:Math.min(1.25,.85*hot)},dt,fx);shine(f,'#e6f0fa',(.5+.05*Math.sin(time*9)+.04*Math.sin(time*23))*hot)}
}
// ---- a body that is only shown: no fight in it, no hits ----
const shade=(fight,look,school)=>{
 const g=new Enemy(fight.scene,fight.kit,{name:'',hp:1,rest:[1,1],patterns:[[cutA(.5)]],spirit:true,look});if(school)teach(g,school);g.fake=true;g.form=(dt,up,mv)=>pose(g,dt,up,mv,g.stand_||'none')
 const l=[g.root,...g.props,...g.cloths.map(c=>c.mesh),g.trail.mesh];fight.warm?.({traverse:f=>l.forEach(o=>o.traverse(f)),traverseVisible:f=>l.forEach(o=>o.traverseVisible(f))});g.at(fight.player.pos.x,fight.player.pos.z,0);g.hide(true);return g}
// ---- the sons he wore ----
// Every one of them wore something else, and every one of them has the same head.
const HEIRS=[{helmet:true,crest:'#ffffff',cape:'#dfe6ea',size:1},{bare:true,hair:'#dce6ea',size:.95},{helmet:true,cape:'#cfd8dd',size:1.05},{bare:true,hair:'#ffffff',cape:'#e6ecef',size:.9},{size:1.02},{helmet:true,crest:'#dfe9ee',size:.97},{bare:true,hair:'#c9d4da',size:.72}]
export function sons(fight){
 const l=[];let on=null
 return {
  get n(){return l.length},
  // One at a time, while nobody is looking.
  more(){if(l.length>=HEIRS.length)return false;l.push(shade(fight,{robe:'#aebcc4',body:'#78878f',accent:'#dfe8ec',hat:'#98a7ae',rim:'#e6eef2',steel:WHITE,trail:WHITE,weapon:'none',unarmed:true,lite:true,ghost:true,...HEIRS[l.length]}));return true},
  // Out of the stone round this spot. Their feet last.
  // late: these are only there when the picture is a different one (they would stand in front of it).
  come(at,r,H,late=[]){on={at,r,H,t:0};l.forEach((g,i)=>{const a=(i+.5)/l.length*TAU,q=r+rnd(-.2,.25);g.at(at.x+Math.sin(a)*q,at.z+Math.cos(a)*q,a+PI);g.stand_='sonbow';g.late=late.includes(i);if(!g.late)g.hide(false);g.fx.gone.value=.15;g.from_t=.12*((i*3)%5);g.went=null;g.lift=-2.1;g.o_={x:g.pos.x,z:g.pos.z}})},
  all(){for(const g of l)if(g.late){g.late=false;g.hide(false);g.from_t=-9}},
  // What he left in this one goes back to him.
  give(i,to){const g=l[i];if(g&&g.went===null)g.went={t:0,to}},
  update(dt,fx,wind,time){
   if(!on)return;on.t+=dt;let live=0
   for(const g of l){if(g.late){live++;continue}if(g.hid)continue;live++;const u=ease((on.t-g.from_t)/1.35);g.lift=-2.1*(1-u);g.speed=0;g.look(dt,.05);g.tick(dt)
    if(u<.98&&Math.random()<dt*34){const a=rnd(0,TAU);fx.burst(new V(g.pos.x+Math.sin(a)*.4,on.H(g.pos.x,g.pos.z)+.06,g.pos.z+Math.cos(a)*.4),{count:1,color:'#cfd9de',speed:.4,up:1.1,fall:1,life:.7,size:.1})}
    if(g.went){const w=g.went;w.t+=dt;g.fx.gone.value=Math.min(1,.15+w.t/.7);const to=w.to();for(let i=0;i<3;i++)if(Math.random()<dt*46*(1-w.t/1)){const p=new V(g.pos.x+rnd(-.22,.22),g.pos.y+rnd(.4,1.6),g.pos.z+rnd(-.22,.22));fx.burst(p,{count:1,color:Math.random()<.5?WHITE:PALE,speed:.1,dir:to.clone().sub(p).multiplyScalar(17),up:.4,fall:0,life:.62,size:.13})}
     if(w.t>.85){g.hide(true);continue}}
    g.animate(dt,wind,time)}
   if(!live)on=null},
  hide(){on=null;for(const g of l)g.hide(true)},
  remove(){on=null;for(const g of l)g.remove();l.length=0}}
}
// ---- he gets up ----
// body: the one you killed, lying there. next: who he is now, hidden until then. at: where you stand meanwhile. crack(): the court comes apart. Everything on the game's own clock.
// asks: first he wants to know one thing, and you have burned the answer (memory.js).
export async function rise(land,{body,next,kin,crack,mark,asks=true}){
 const {fight,effects:fx,player:P,world}=land,wait=t=>new Promise(r=>land.timers.push({t,r})),kit=land.knees.kit,K=land.lens?.last?.uniforms.kill.value
 const at=body.pos.clone(),z=body.size,yaw=body.yaw,f=new V(Math.sin(yaw),0,Math.cos(yaw)),r=new V(f.z,0,-f.x),y=at.y,p=(a,b,h)=>at.clone().addScaledVector(f,a).addScaledVector(r,b).setY(y+h)
 // The lens: from here to there, and on its way to the next place while it looks.
 const shot={cut:true,keep:true,low:true,fog:[14,40],pitch:0,yaw:0,distance:4,at:new V()},see={t:0,T:1,a:null,b:null},lens=(C,L)=>{const v=C.clone();v.y=Math.max(v.y,world.height(C.x,C.z)+.4);v.sub(L);const l=v.length();Object.assign(shot,{distance:l,yaw:Math.atan2(v.x,v.z)*180/PI,pitch:Math.asin(v.y/l)*180/PI,at:L.clone().setY(L.y-.8)})}
 const look=(T,a,b)=>{Object.assign(see,{t:0,T,a,b});lens(...a);land.shot=shot};let on=true
 const roll=dt=>{if(!on)return true;see.t+=dt;if(see.a){const u=ease(see.t/see.T);lens(see.a[0].clone().lerp(see.b[0],u),see.a[1].clone().lerp(see.b[1],u))}return false};land.timers.push({f:()=>roll(1/60),r(){}})
 const chest=()=>{const b=body.bone.spine003.getWorldPosition(new V());return b}
 P.speed=0;P.release();P.poise(false);P.stop(.2);P.pos.set(mark.x,world.height(mark.x,mark.z),mark.z);P.sure=null;P.goal=P.yaw=P.headYaw=Math.atan2(at.x-mark.x,at.z-mark.z);for(const c of P.cloths)c.first=true
 // He is dead, and his mouth says it. Behind him somebody stands and waits for the answer, just where he stood himself. You open your mouth. Nothing is there.
 if(asks){
  const m=P.pos.clone(),w=new V(at.x-m.x,0,at.z-m.z).normalize(),s=new V(w.z,0,-w.x),me=(a,b,h)=>m.clone().addScaledVector(w,a).addScaledVector(s,b).setY(m.y+h)
  const bx=at.x-r.x*.35-f.x*2.5,bz=at.z-r.z*.35-f.z*2.5,by=world.height(bx,bz),q=new Person(land.scene,land.kit,{name:'',look:son(),x:bx,z:bz,yaw:Math.atan2(m.x-bx,m.z-bz),brave:true});let burns=0
  q.place='rise';q.always=q.unseen_=q.thin_=true;q.fx.gone.value=1;q.update=function(dt,_,time,wind){this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},this.face0,.3);if(burns)this.fx.gone.value=Math.min(1,this.fx.gone.value+dt*.8);this.animate(dt,wind,time)};land.people.push(q)
  const over=[me(-2.7,-.95,1.72),new V(bx,by+.72,bz)],nearer=[me(-2.35,-.9,1.66),new V(bx,by+.74,bz)]
  look(5,[p(2.9,3.1,1.25),p(.2,.05,.22)],[p(2.5,2.6,.9),p(.34,.05,.24)]);await wait(1.25);await say('first_name');await wait(.7)
  q.fx.gone.value=.04;look(3,over,nearer);await wait(2.3)
  // You want to say it.
  look(3.4,[me(2.55,.5,1.24),me(0,0,1.5)],[me(2.05,.42,1.22),me(0,0,1.44)]);kit.act(P,[{t:.45,legs:0,lean:-.05,bow:-.12,wl:0,wr:0},{t:1.15,legs:0,lean:.05,bow:-.04,wl:0,wr:0},{t:2.1,legs:0,lean:.1,bow:.34,wl:0,wr:0},{t:9,legs:0,lean:.12,bow:.42,wl:0,wr:0}]);await wait(2.9)
  // He has waited long enough. He goes the way the pages went.
  look(2.6,nearer,[me(-2.2,-.88,1.64),new V(bx,by+.78,bz)]);await wait(.55);burns=1;sfx.play('paper_burn',{at:q.pos.clone(),volume:.55,rate:1.15})
  let e_=0;land.timers.push({f:()=>{e_+=1/60;if(e_<1.15)for(let i=0;i<2;i++)fx.burst(new V(bx+rnd(-.16,.16),by+rnd(.1,1.1),bz+rnd(-.1,.1)),{count:1,color:Math.random()<.5?'#ff9a3c':'#ffd27a',speed:.25,up:.7,fall:-.5,life:.9,size:.07});return e_>1.4},r(){}});await wait(1.75)
  const i=land.people.indexOf(q);if(i>=0)land.people.splice(i,1);q.remove();kit.act(P,[{t:.5,legs:0,lean:0,bow:0}],[],()=>land.knees.cast.get(P)?.off())
 }
 // His face on the stone. Behind him somebody comes up through the floor, and somebody else.
 kin.come(at,2.55,(X,Z)=>world.height(X,Z),[0,1]);sfx.play('boss_quake',{at:body,volume:.32,rate:.55});look(2.6,[p(1.7,2.75,.36),p(.78,.1,.4)],[p(1.55,2.5,.34),p(.72,.1,.5)]);fight.shake=Math.max(fight.shake,.03)
 await wait(2.4)
 // All of them, and him in the middle.
 kin.all();look(4.1,[p(4.4,-6,3.5),p(0,0,.75)],[p(3.7,-5.2,2.7),p(0,0,1.05)]);await wait(.55)
 const order=[0,3,5,1,6,2,4];order.forEach((i,k)=>land.timers.push({t:.36*k,r(){kin.give(i,chest);sfx.play('appear',{at:body,volume:.3,rate:.7+.06*k})}}))
 await wait(.75)
 // Something takes him by the back and lifts him. He does not help.
 const hang={legs:0,wl:.55,wr:.55,sh:0,br:0,look:0}
 kit.act(body,[
  {t:.5,hard:true,down:1.02,tip:1.42,go:.4,...hang,legs:.6},
  {t:1.5,down:.35,tip:1.02,go:.2,lean:-.25,bow:.5,hl:[.34,.62,.5],hr:[-.34,.6,.46],...hang},
  {t:2.6,down:-1.3,tip:.5,go:.05,lean:-.42,bow:.72,side:.06,hl:[.6,1.75,-.1],hr:[-.58,1.68,-.16],...hang,wl:.8,wr:.8},
  {t:3.6,down:-1.7,tip:.14,go:0,lean:-.55,bow:.6,side:-.04,hl:[.74,2.2,-.2],hr:[-.74,2.12,-.24],...hang,wl:.9,wr:.9,sh:.4},
  {t:3.86,down:-1.74,tip:.1,go:0,lean:-.55,bow:.62,hl:[.75,2.24,-.2],hr:[-.75,2.16,-.24],...hang,wl:.9,wr:.9,sh:1},
  {t:4.02,hard:true,down:-1.85,tip:-.06,go:0,lean:-.85,bow:-.75,hl:[.8,2.42,-.3],hr:[-.8,2.4,-.3],...hang,wl:1,wr:1,sh:1},
  {t:9,down:-1.85,tip:-.06,go:0,lean:-.85,bow:-.75,hl:[.8,2.42,-.3],hr:[-.8,2.4,-.3],...hang,wl:1,wr:1,sh:1}])
 await wait(2.55)
 // From below. What is in the air goes into him.
 look(1.9,[p(3.3,.6,.42),p(0,0,2.05)],[p(2.75,.4,.42),p(0,0,2.2)]);sfx.play('white_magic',{volume:.55,rate:.7});let pull=true
 land.timers.push({f:()=>{if(!pull)return true;const c=chest();for(let i=0;i<2;i++){const a=rnd(0,TAU),q=rnd(1.2,2.8),o=new V(c.x+Math.sin(a)*q,c.y+rnd(-1.6,1.2),c.z+Math.cos(a)*q);fx.burst(o,{count:1,color:Math.random()<.4?WHITE:PALE,speed:.1,dir:c.clone().sub(o).multiplyScalar(24),up:0,fall:0,life:.4,size:.13})}fight.shake=Math.max(fight.shake,.05);return false},r(){}})
 await wait(1.62)
 // White.
 if(K)K.set(1,0,1,0);sfx.play('boss_land',{at:body,volume:1.1,rate:.8});sfx.play('white_magic',{volume:1});await wait(.09);pull=false;kin.hide();land.knees.rearm(body);land.knees.cast.get(body)?.off();body.hide(true);if(Math.hypot(next.pos.x-at.x,next.pos.z-at.z)>.03)next.at(at.x,at.z,yaw);
 next.yaw=next.headYaw=next.goal=yaw;next.hush_=false;next.hide(false);next.fx.gone.value=0;next.stand_='risentalk';next.heat_=2.1;const c=crack();look(2.1,[p(4.3,.5,.62),p(0,.05,1.32)],[p(3.7,.35,.72),p(0,.05,1.4)])
 fight.shake=.4;fx.burst(p(0,0,1.2),{count:120,color:WHITE,speed:7,up:1,fall:1,life:.9,size:.14});fx.burst(p(0,0,.1),{count:70,color:'#cfd9de',speed:6,up:.6,fall:1.4,life:.9,size:.13})
 await wait(.1);if(K){let t=0;await new Promise(r=>land.timers.push({f:()=>{t+=1/60;const u=Math.min(1,t/.5);K.z=1-u;K.x=1-ease((u-.25)/.75);if(u>=1){K.set(0,0,0,0);return true}return false},r}))}
 await wait(1.25);next.heat_=1;on=false;if(land.shot===shot)land.shot=null;return c}
// ---- his strings. Longer than the son's, heavier, and he waits in other places ----
export const chain=(...l)=>l.flatMap(([s,next],i)=>i<l.length-1?s.map((b,j)=>j<s.length-1?b:Object.assign(b,{next:next??.25,stick:0,big:false})):s)
const STRING={
 five:()=>[cutA(.46,{next:.2}),cutB(.42,{next:.2}),cutA(.4,{next:.52}),over(.8,{red:true,big:true,stick:1})],
 long:()=>[over(1.15,{next:.32}),cutB(.46,{next:.22}),thrust(.72,{reach:4.8,big:true,stick:1})],
 wheel:()=>chain([special.ring(.95,3.4),.22],[special.ring(.7,3.7),.3],[special.pass(.85)]),
 cross:()=>chain([special.pass(.92),.16],[special.pass(.76),.18],[special.charge(.84)]),
 fall:()=>chain([special.leap({low:.45,air:.7}),.26],[special.ring(.74,3.6)]),
 moons:()=>chain([special.waves(.95,.62),.14],[special.charge(.9)]),
 point:()=>[thrust(.72,{next:.34,reach:4.6}),thrust(.58,{next:.36,reach:4.6}),cutB(.5,{big:true})],
 storm:()=>special.flurry(6,.34)
}
const TURN=[['five','cross','long','fall','point','moons','wheel'],['storm','cross','fall','long','moons','five','wheel','point'],['cross','storm','five','fall','moons','wheel','long','point']]
export function rousing(e,fight,{lines=[],onPart}={}){
 const P=fight.player;let n=0,last=-99,clock=0,walked=false
 if(e.schoolName!=='Risen')teach(e,'Risen');e.noCounter=true;heaven(e,fight);vanishing(e,fight,{ash:'#59636a',pale:WHITE,ring:WHITE,away:[1,2],first:16,gap:[17,23]});steps(e,fight,{first:9,gap:[18,25]})
 const run=e.update;e.update=(dt,...a)=>{clock+=dt;run(dt,...a)}
 e.choose=p=>{
  const ph=e.phase_||1,far=e.pos.distanceTo(p.pos),kill=ph===3&&clock-last>25
  if(!kill&&e.due())return e.vanish(Math.random()<[.35,.5,.6][ph-1])
  if(!kill&&(e.walks()||ph===3&&!walked)){if(ph===3)walked=true;return e.stalk(ph)}
  let key=TURN[ph-1][n++%TURN[ph-1].length];if(far>5&&!['cross','fall','moons','wheel'].includes(key))key=['cross','moons','fall'][n%3]
  if(kill)last=clock
  e.trail.mesh.material.color.set(WHITE);e.begin(kill?special.heaven():STRING[key]())}
 tempo(e,fight,{haste:1.28,strings:[3,4],tired:.62,hold:[.22,.65],rows:1,turns:9,bite:.3,firm:true});e.answers_=true
 duel(e,fight,{segs:6,lines,onPhase:ph=>{if(ph===3)e.haste+=.04;onPart?.(ph)}});e.perfectWin=.32;e.redLead=.5;e.guardRate=.2
 e.rank.lose='You kneel, at last.';e.strings_=STRING // (for tests)
 e.damage=b=>{const gap=5-armorTier();return b.kills?P.maxHp*.6:gap<=0?(b.big?1.75:1.2):thin(gap,b.big)}
 signature(e,'Risen',fight,{make:great,first:[4,5.5],gap:[6.5,8.5],quiet:true})
}
// ================= his great attacks =================
const FIRST=['chain','three','echoes'],DECK=[['chain','rings','thrown'],['three','rings','thrown','chain'],['echoes','rings','three','thrown','chain']]
const RINGFIRE={deep:[1.15,.1,.05],mid:[.92,.84,.86],core:[1.42,1.42,1.42]}
function great(k){
 const {e,fx,fight,box,P}=k,ring=new FireRing(4,54,RINGFIRE),men=[],seven=[],on=[];box.add(ring.m);let part=0,deck=[],who=[]
 // ---- his likenesses (two), and the seven ----
 const more=()=>{
  if(men.length<2){const g=shade(fight,{...e.rank.look,ghost:true,lite:true,cape:undefined},'Risen');g.trail.mesh.material.color.set(WHITE);men.push(g);return true}
  if(seven.length<sins.length){const s=sins[seven.length],g=shade(fight,{...s.look,ghost:true,lite:true,cape:undefined,size:1.22},s.sin);g.trail.mesh.material.color.set(s.look.trail);g.ink_=s.look.trail;g.guard_=s.sin.toLowerCase();seven.push(g);return true}
  return false}
 const face=(g,q=P.pos)=>Math.atan2(q.x-g.pos.x,q.z-g.pos.z),ash=(at,c=PALE,n=44)=>fx.burst(at,{count:n,color:c,speed:3.2,up:1,fall:-1,life:.8,spread:.75,size:.13})
 const enter=(g,p,o={})=>{g.at(p.x,p.z,face({pos:p}));g.hide(false);g.move=null;g.run_=null;g.leap_=null;g.slip_=null;g.lift=0;g.fx.gone.value=.95;g.want=.2;Object.assign(g,o);if(!on.includes(g))on.push(g);ash(k.chest(g),g.ink_||PALE,34)}
 const leave=g=>{if(!on.includes(g))return;on.splice(on.indexOf(g),1);if(!g.hid){ash(k.chest(g),g.ink_||PALE);g.hide(true)}g.lift=0}
 const keyed=(g,keys,o={})=>{const L=keys[keys.length-1][0];g.play({segments:[[L,'Sword_Idle',0,L]],length:L,keys,fade:.1,stay:true,grip:g.school?.one||keys.some(q=>q[1].left)?0:1,pair:!!g.school?.pair,sweep:null,...o})}
 // From his guard through you in one line, T seconds from now. what: the three pictures of the cut.
 const cross=(g,T,red,what,tail)=>{const go=T-.16,[a,b,c]=what;k.soon(red,T,g);keyed(g,[[0,g.at_?.cur||tail],[go*.5,tail],[go,{...tail,drop:(tail.drop||0)+.08,lean:(tail.lean||0)+.12}],[go+.06,{...a,spin:0},'in'],[T,{...b,spin:0},'in'],[T+.1,{...c,spin:0},'out'],[T+.5,{...c,spin:0}]],{sweep:[go,T+.14]});g.run_={t:0,go,T,red};g.goal=face(g)
  fight.later(Math.max(.02,T-.55),()=>{if(on.includes(g)&&k.w)fight.glint(g,red?'red':'blue')})}
 // ---- he himself: out, and in again somewhere else ----
 const out=()=>{ash(k.chest(e),PALE,50);ash(k.chest(e,.6),'#59636a',26);k.w.gone=true;e.hide(true)}
 const back=(p,stand)=>{e.pos.set(p.x,k.H(p.x,p.z),p.z);e.sure=null;for(const c of e.cloths)c.first=true;const d=k.to();e.yaw=e.headYaw=e.goal=Math.atan2(d.x,d.z);k.act([[0,stand],[.4,stand]]);e.fade=e.turnBack=0;e.from_=null;e.key_=stand;e.trail.list.length=0;e.hide(false);k.w.gone=false;e.fx.gone.value=0;ash(k.chest(e),WHITE,34);sfx.play('appear',{at:e,volume:.5,rate:1.25})}
 // ---- his sword, on its own ----
 const fly={m:new THREE.Group(),p:new V(),spin:0,is:'gone',t:0},arcs=[crescent(WHITE),crescent(WHITE)];fly.m.visible=false;box.add(fly.m);arcs.forEach((m,i)=>{m.visible=true;m.scale.setScalar(.42);m.position.z=.97*(i?-1:1);m.rotation.y=i?PI:0;fly.m.add(m)})
 const steel=()=>{if(fly.s)return;fly.s=e.sword.clone();fly.s.position.set(0,0,-.46);fly.s.visible=true;fly.m.add(fly.s)}
 const lost=on_=>{e.sword.visible=!on_;fly.m.visible=on_;if(!on_)fly.is='gone'}
 // ---- the five ----
 const DO={
  *chain(n){
   const N=[4,5,6][n-1],W=[.62,.57,.52][n-1];yield*k.come(6.4);k.light(.32,.45);k.act([[0,POSE.risenside],[.3,POSE.risentail,'io'],[.8,{...POSE.risentail,drop:.32}]]);yield*k.wait(.5,dt=>k.gather(dt,WHITE,1.1))
   for(let i=0;i<N;i++){
    const last=i===N-1;out();sfx.play('vanish',{at:e,volume:.55,rate:1.2});yield*k.wait(i?.13:.2);const p=k.near(k.angle()+(i%2?-1:1)*rnd(1.25,2.5),last?5.4:2.6,last?4:2.2)
    if(last){back(p,POSE.risenhigh);k.tint(RED);yield*k.blows(special.charge(.84,{run:9.5,stick:0,big:true}));k.tint(k.ink)}
    else{back(p,CUT[i%2?'back':'kesa'](two)[0]);yield*k.blows([(i%2?cutB:cutA)(W,{weak:.7})],{tail:.12})}}
   yield*k.wait(.1)},
  *rings(n){
   const N=[2,3,4][n-1],v=[7,7.6,8.2][n-1],gap=[[1.05],[1,.72],[.95,.62,.95]][n-1];yield*k.room(5);yield*k.come(7.2);k.light(.36,.45)
   for(let i=0;i<N;i++){
    const T=i?.5:.95;k.soon(true,T+Math.max(0,k.far()-1.2)/v);k.act([[0,i?PICS.plant1:POSE.risenside],[T-.24,PICS.plant0,'io'],[T-.13,PICS.plant0],[T,PICS.plant1,'in'],[T+1.6,PICS.plant1]]);if(!i)e.heat_=1.8
    yield*k.wait(Math.max(.05,T-.42),dt=>k.gather(dt,WHITE,1));fight.glint(e,'red');yield*k.wait(Math.min(.42,T-.05))
    const at=k.e.pos.clone();sfx.play('slam',{at:e,volume:.8,rate:.85});sfx.play('boss_wave',{at:e,volume:.9,rate:.8});fight.shake=Math.max(fight.shake,.2);fx.burst(at.clone().setY(at.y+.2),{count:54,color:WHITE,speed:6,up:2.4,fall:2,life:.7,size:.14})
    const q=ring.go(at,{speed:v,far:Math.min(10.5,(e.arena?.r||9)+3)});k.shoot({p:at,red:true,big:true,k:.85,life:10.5/v,when:()=>{const d=Math.hypot(P.pos.x-at.x,P.pos.z-at.z)-q.r;return d<-.8?9:(d-.4)/v}})
    yield*k.wait(i<N-1?gap[i]-(i+1<N?.5:0)+.1:Math.min(1,k.far()/v+.1))}
   e.heat_=1},
  *three(n){
   while(men.length<2){more();yield}
   const R=[1,1,2][n-1],T=[.86,.78,.7][n-1];yield*k.come(6);k.light(.24,.5);k.act([[0,POSE.risenside],[.5,PIC.apart,'io'],[1.3,PIC.apart]]);yield*k.room(4.4);yield*k.wait(.32,dt=>k.gather(dt,WHITE,.9))
   sfx.play('vanish',{at:e,volume:.8,rate:.75});const at=k.round(2,4,3);men.forEach((g,i)=>{const from=e.pos.clone();enter(g,from,{stand_:'risenside',slip_:{from,to:at[i].p,t:-.08*i}})});yield*k.wait(.75)
   for(let r=0;r<R;r++){
    // Up, all three, and down, all three. One breath.
    const L=.46,A=.8,T0=L+A,w0=k.w.t+T0,all=[...men,e];k.soon(true,T0);k.tint(RED);for(const g of men)g.stand_='risenhigh'
    const spot=i=>{const a=k.angle()+[2.09,-2.09,0][i],d=1.35;return new V(P.pos.x+Math.sin(a)*d,P.pos.y,P.pos.z+Math.cos(a)*d)},goal=all.map((g,i)=>spot(i)),C=CUT.cleave(two)
    const keys=[[0,POSE.risenhigh],[L-.06,{...PIC.sink,wide:.36}],[L+.18,PIC.aloft,'out'],[T0-.15,{...PIC.aloft,lean:-.32},'io'],[T0,C[1],'in'],[T0+.1,C[2],'out'],[T0+.55,C[2]]]
    men.forEach((g,i)=>{keyed(g,keys,{sweep:[T0-.16,T0+.1]});g.leap_={t:0,L,A,from:g.pos.clone(),to:goal[i]}});k.act(keys,{sweep:[T0-.16,T0+.1]})
    k.shoot({p:P.pos.clone(),red:true,big:true,life:T0/.9+.4,when:()=>(w0-k.w.t)/.9});const from=e.pos.clone();let t=0,sky=false
    while(t<T0){const dt=yield;t+=dt;const u=Math.max(0,(t-L)/A);if(u>0&&!sky){sky=true;sfx.play('boss_leap',{at:e});fight.shake=Math.max(fight.shake,.1);for(const g of all)fx.burst(g.pos.clone().setY(g.pos.y+.2),{count:20,color:'#cfd9de',speed:4,up:2,life:.6,size:.13})}
     if(t<T0-.32)all.forEach((g,i)=>goal[i].copy(spot(i)));if(u>.3&&u<.36)fight.glint(e,'red')
     const q=ease(u);e.pos.x=from.x+(goal[2].x-from.x)*q;e.pos.z=from.z+(goal[2].z-from.z)*q;e.sure=null;e.lift=2.6*4*Math.min(1,u)*(1-Math.min(1,u))}
    e.lift=0;sfx.play('boss_land',{at:e});sfx.play('slam',{at:e,volume:.8});fight.shake=.36;for(const g of all)fx.burst(g.pos.clone().setY(g.pos.y+.2),{count:40,color:WHITE,speed:6,up:3,fall:4,life:.7,size:.14});k.tint(k.ink);yield*k.wait(.42)
    // And away from each other again.
    const o=k.round(2,4.2,3);men.forEach((g,i)=>{g.leap_=null;g.lift=0;g.move=null;g.stand_='risentail';g.slip_={from:g.pos.clone(),to:o[i].p,t:0}});const p=k.near(k.angle(),4.2,3);yield*k.travel(p,.45,{up:.4,keys:[[0,C[2]],[.45,POSE.risentail]]});yield*k.wait(.25)}
   // The point, and the point, and the point.
   k.light(.3,.45);const list=[...men].sort(()=>Math.random()-.5);for(const g of list){cross(g,T,false,CUT.tsuki({lean:.4}),POSE.risenpoint);yield*k.wait(T+.1)}
   k.tint(BLUE);yield*k.blows([thrust(T+.1,{red:false,parry:true,reach:5.4,rush:9,big:false})]);k.tint(k.ink);yield*k.wait(.1)},
  *thrown(n){
   const L=[1,1,2][n-1],V1=[11,11.5,12][n-1],V2=[11.5,12.5,13.5][n-1];steel();yield*k.room(5.2);yield*k.come(7.4);k.light(.36,.4)
   k.act([[0,POSE.risenside],[.4,PICS.hurl0,'io'],[.62,{...PICS.hurl0,lean:-.28}],[.76,PICS.hurl1,'in'],[.98,PICS.open,'io'],[12,PICS.open]],{grip:0,sweep:[.62,.82]});k.soon(false,.74+Math.max(0,k.far()-1.6)/V1);yield*k.wait(.26);fight.glint(e,'blue');yield*k.wait(.48)
   // It leaves his hand. Your steel turns it, but it has not finished.
   lost(true);fly.is='out';fly.t=0;sfx.play('swing_heavy',{at:e,volume:1,rate:.7});const s=k.throwAt(e.steelAt().at.setY(P.pos.y+1.15),V1,{home:1.4,front:.9,wide:1.1,life:2.4,k:.8});fly.p=s.p;let dir=s.v.clone().normalize();const t0=k.w.t
   while(!(s.done&&k.w.t-t0>.1&&s.p.clone().sub(P.pos).setY(0).dot(dir)>2.6)&&k.w.t-t0<1.6){yield;dir.copy(s.v).normalize()}
   for(let i=0;i<L+1;i++){
    if(i===L)break
    const red=i===0,T=[.72,.66,.6][n-1],A=fly.p.clone(),a0=k.angle(),side=Math.random()<.5?1:-1,b=k.spot(a0+PI-side*rnd(.2,.9),5,3.4)||k.near(a0+PI,5,3),B=b.clone().setY(P.pos.y+1.15),C=A.clone().addScaledVector(dir,3.4).addScaledVector(new V(dir.z,0,-dir.x),side*3.2);for(const q of k.air)if(!q.when)q.gone=true
    // Round, over the edge of the court and back over it.
    fly.is='round';k.soon(red,T+3.9/V2);let t=0;while(t<T){t+=yield;const u=Math.min(1,t/T),m=1-u;fly.p=A.clone().multiplyScalar(m*m).addScaledVector(C,2*m*u).addScaledVector(B,u*u);fly.p.y=P.pos.y+1.15+.7*Math.sin(PI*u)}
    fly.is=red?'red':'out';sfx.play('swing_heavy',{at:fly.p,volume:1,rate:red?.62:.75});const q=k.throwAt(fly.p,V2,{red,big:red,home:red?.9:1.5,front:.9,wide:1.1,life:2,k:.9});fly.p=q.p;const t1=k.w.t
    while(!(q.done&&q.p.clone().sub(P.pos).setY(0).dot(q.v)>0&&q.p.distanceTo(P.pos)>2.6)&&k.w.t-t1<1.3)yield
    dir=q.v.clone().normalize();q.gone=true}
   // Home.
   for(const q of k.air)if(!q.when)q.gone=true;fly.is='home';let v=V2;for(let t=0;t<1;){const dt=yield;t+=dt;v+=dt*30;const h=e.steelAt().at.clone().sub(fly.p),l=h.length();if(l<v*dt+.35)break;fly.p.addScaledVector(h.normalize(),v*dt)}
   lost(false);sfx.play('deflect',{at:e,volume:.8,rate:.8});fight.shake=Math.max(fight.shake,.1);fx.burst(e.steelAt().at,{count:40,color:WHITE,speed:5,up:1,life:.5,size:.13});k.act([[0,PICS.open],[.16,POSE.risentail,'out'],[.5,POSE.risentail]]);yield*k.wait(.12);k.tint(BLUE);yield*k.blows(special.pass([.92,.86,.8][n-1],{run:9,stick:0,big:false}));k.tint(k.ink);yield*k.wait(.1)},
  *echoes(n){
   while(seven.length<sins.length){more();yield}
   const N=k.few||[4,5,5][n-1],T=[.92,.84,.78][n-1];yield*k.come(6.6);yield*k.room(5.4);k.light(.2,.6);k.act([[0,POSE.risenside],[.5,PICS.plant0,'io'],[.62,PICS.plant0],[.74,PICS.plant1,'in'],[30,PICS.plant1]]);yield*k.wait(.74);sfx.play('slam',{at:e,volume:.8,rate:.8});sfx.play('boss_rain',{at:e,volume:.5,rate:.7});fight.shake=Math.max(fight.shake,.2);e.heat_=1.7;fx.burst(e.pos.clone().setY(e.pos.y+.15),{count:60,color:WHITE,speed:6,up:1.4,fall:1.4,life:.8,size:.13});yield*k.wait(.5)
   let a=k.angle();const turn=Math.random()<.5?1:-1
   for(let i=0;i<N;i++){
    if(!who.length)who=[...seven].sort(()=>Math.random()-.5);const g=who.pop(),red=i===N-1||n===3&&i===2,s=SCHOOLS[g.schoolName];a+=turn*rnd(1.1,1.9);const p=k.near(a,5,3.6);a=Math.atan2(p.x-P.pos.x,p.z-P.pos.z);enter(g,p,{stand_:s[red?'high':'tail']});sfx.play('appear',{at:g,volume:.5,rate:.8});for(let j=0;j<3;j++)fx.burst(p.clone().setY(p.y+.3+.5*j),{count:12,color:g.ink_,speed:2,up:1.6,fall:-1,life:.8,size:.14})
    yield*k.wait(.12);cross(g,T,red,s.charge[0](),POSE[s[red?'high':'tail']]);yield*k.wait(T+.14)}
   e.heat_=1;yield*k.wait(.25)}
 }
 return {
  *run(n){const fresh=part!==n;part=n;if(fresh)deck=[];let key=e.next_||(fresh?FIRST[n-1]:null);e.next_=null;if(!key){if(!deck.length)deck=DECK[n-1].filter(q=>q!==e.lastGreat_).sort(()=>Math.random()-.5);key=deck.pop()}e.lastGreat_=key;if(fresh)fight.onGreat?.(e);yield*DO[key](n)},
  draw(dt){
   ring.update(dt,fx,k.H);if(!k.w&&e.aware&&e.dead===undefined&&(more.at=(more.at||0)+dt)>.7){more.at=0;more()}
   for(const g of [...men,...seven])if(!on.includes(g))g.trail.update(dt)
   for(const g of [...on]){const r=g.run_,s=g.slip_,l=g.leap_;g.fx.gone.value+=((r?.12:g.want)-g.fx.gone.value)*Math.min(1,dt*7);g.speed=0
    if(r){r.t+=dt
     if(r.t<r.go){g.goal=face(g);r.d=new V(Math.sin(g.goal),0,Math.cos(g.goal));r.from=g.pos.clone();r.L=Math.hypot(P.pos.x-g.pos.x,P.pos.z-g.pos.z)+2.4;r.v=r.L/.2}
     else{if(!r.shot){sfx.play('boss_charge',{at:g,volume:.7,rate:1.2});r.shot=k.shoot({p:g.pos.clone(),v:r.d.clone().multiplyScalar(r.v),who:g,red:r.red,big:r.red,k:.8,front:.9,wide:1,life:.6})}
      const u=Math.min(1,(r.t-r.go)/.2);g.pos.copy(r.from).addScaledVector(r.d,r.L*u);g.sure=null;fx.burst(k.chest(g,rnd(.3,1.5)),{count:1,color:g.ink_||PALE,speed:.5,up:.3,fall:0,life:.6,size:.13});if(u>=1&&r.t>r.T+.12){if(men.includes(g)||seven.includes(g))leave(g);continue}}}
    else if(l){l.t+=dt;const u=Math.max(0,Math.min(1,(l.t-l.L)/l.A)),q=ease(u);g.pos.x=l.from.x+(l.to.x-l.from.x)*q;g.pos.z=l.from.z+(l.to.z-l.from.z)*q;g.sure=null;g.lift=2.6*4*u*(1-u);g.goal=face(g)}
    else if(s){s.t+=dt;const u=ease(s.t/.55);if(u<1||!s.there){g.pos.x=s.from.x+(s.to.x-s.from.x)*u;g.pos.z=s.from.z+(s.to.z-s.from.z)*u;g.sure=null;s.there=u>=1}g.goal=face(g)}
    else g.goal=face(g)
    g.look(dt,.06);g.tick(dt);g.animate(dt,k.wind,k.time)}
   if(fly.is!=='gone'){fly.t+=dt;fly.spin+=dt*19;fly.m.position.copy(fly.p);fly.m.rotation.set(0,fly.spin,0);for(const m of arcs){m.material.color.set(fly.is==='red'?'#ff6a55':WHITE);m.material.opacity=.8}
    const d=new V(Math.sin(fly.spin),0,Math.cos(fly.spin)),hot=fly.is==='red';fx.flame(fly.p.clone().addScaledVector(d,.55),dt,{color:hot?'#ff3a22':'#b9cbd8',core:WHITE,size:.6,rate:40});if((fly.w=(fly.w||0)-dt)<0){fly.w=.19;sfx.play('swing_light',{at:fly.p,volume:.4,rate:.72})}}},
  clear(){for(const g of [...on])leave(g);lost(false);ring.clear();if(e.hid&&!e.away_)e.hide(false);e.heat_=1;e.lift=0},
  gone(){for(const g of [...men,...seven])g.remove();men.length=seven.length=on.length=0}}
}
