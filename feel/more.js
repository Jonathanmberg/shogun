// More to do, everywhere on the map. Nothing here has to be done, and nobody asks for it.
//  · Eight masters, one in every land (eight.js: who they are and what only they can do). You choose one on the map and look for him. Beat all eight: Mumei.
//  · Twenty-four swords in the ground. Pull one and the man it belonged to wants it back. All of them: Yonaki.
//  · The Hundred: a ring of dead men's swords and a bell. Ring it and they come, more every time, until you fall or walk away.
//  · Five new things on the road: a prison cart, two swordsmen, an old battlefield, somebody crying, a small burial.
//  · When the Shogun is dead: walk it all again, with everything you own, against harder men.
import * as THREE from 'three'
import {state,save,wipe,changed,grantPoint,note,give} from './state.js'
import {ranks,kind,blows,bow} from './enemy.js'
import {wear} from './regalia.js'
import {special,heaven} from './heaven.js'
import {teach} from './schools.js'
import {EIGHT,GROUND,HP,master,Downpour} from './eight.js'
import {hint} from './clans.js'
import {level} from './bounty.js'
import {danger,lands} from './territories.js'
import {RING} from './lonely.js'
import {COLORS} from './points.js'
import {CLANS} from './clanmen.js'
import {dress} from './people.js'
import {rand} from './world.js'
import * as sfx from './sfx.js'
import {glyphs} from './ascii.js'
const V=THREE.Vector3,PI=Math.PI,{cutA,cutB,over,thrust}=blows,f=()=>state.flags,flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),rnd=(a,b)=>a+(b-a)*Math.random(),pick=a=>a[Math.floor(Math.random()*a.length)]
COLORS['clan:Master']='#fff4d8';for(let i=0;i<8;i++)COLORS['clan:Master:'+i]='#fff4d8';COLORS['clan:Hundred']='#c0cad6';COLORS['clan:Swords']='#9fd8ff'
// ---------------- the eight ----------------
// end: how the last cut takes him (lastcut.js).
const A={pass:()=>special.pass(1.05),ring:()=>special.ring(1.05),wave:()=>special.wave(1),slam:()=>special.slam(1.05),flurry:()=>special.flurry(4,.37),leap:()=>special.leap({low:.55,air:.75,up:4}),waves:()=>special.waves(.95,.65),charges:()=>special.charges(1,.8),leaps:()=>special.leaps(),rush:()=>special.flurry(6,.33)}
export const MASTERS=[
 {land:'plains',name:'The Basket',end:'neck',school:'River',guard:'side',look:{robe:'#8a8168',body:'#3a3529',accent:'#d9c48a',hat:'#8a7446',rim:'#d9c48a',steel:'#fff6df',trail:'#ffe9b0'}},
 {land:'war',name:'Ten Swords',end:'cleave',school:'Mountain',guard:'high',look:{robe:'#5a3a30',body:'#1d1614',accent:'#c85a3a',hat:'#3a2e2a',rim:'#c85a3a',steel:'#ffe6dc',trail:'#ff9a7c',size:1.16}},
 {land:'cedar',name:'The Antlers',end:'through',school:'Snake',guard:'point',look:{robe:'#3f5a44',body:'#1b261e',accent:'#8fd6a0',hat:'#2c3a30',rim:'#8fd6a0',steel:'#e6ffee',trail:'#9af0b4'}},
 {land:'blossom',name:'The Umbrella',end:'across',school:'Wind',guard:'lustclash',look:{robe:'#8a3f5a',body:'#2b1620',accent:'#ffb0cc',hat:'#7a2f4a',rim:'#ffb0cc',steel:'#ffeaf2',trail:'#ffb0cc'}},
 {land:'shore',name:'The Oar',end:'rise',school:'Mountain',guard:'side',look:{robe:'#4b5a66',body:'#1c2329',accent:'#9fb8c8',hat:'#6b6248',rim:'#9fb8c8',steel:'#b99a6a',trail:'#bcd8ea',size:1.12}},
 {land:'snow',name:'The White Breath',end:'kesa',school:'River',guard:'tail',look:{robe:'#c9d6e2',body:'#5b6a78',accent:'#e6f4ff',hat:'#c9d6e2',rim:'#ffffff',steel:'#ffffff',trail:'#dff2ff'}},
 {land:'west',name:'The Bandaged',end:'through',school:'Snake',guard:'point',look:{robe:'#b8ad94',body:'#8d836c',accent:'#8a2f28',hat:'#5a5346',rim:'#8a2f28',steel:'#fff3e2',trail:'#ff8a78'}},
 {land:'shogun',name:'The Gold Face',end:'neck',school:'Wind',guard:'prideclash',look:{robe:'#2c2a33',body:'#131218',accent:'#ffd86a',hat:'#2c2a33',rim:'#ffd86a',steel:'#fff2c2',trail:'#ffd86a',size:1.1}}
]
wear['set:Master']=(K,f)=>{
 const n=f.look_.no,m=(c,g=.25)=>K.mat(c,{gap:g}),g=(c,k=.6)=>K.glow(c,k),often=()=>{let d=0;return (dt,r,h)=>{d+=dt*r;while(d>1){d--;h()}}},air=(rate,o,y=[.3,1.8])=>{const q=often();f.haunt=(dt,fx)=>q(dt,rate,()=>fx.burst(new V(f.pos.x+rnd(-.6,.6),f.pos.y+rnd(...y),f.pos.z+rnd(-.6,.6)),{count:1,...o()}))}
 if(n===0){f.hat.visible=false;K.put('head',new THREE.CylinderGeometry(.13,.185,.4,18,1),m('#b89a5c',.2),[0,.1,.01]);for(let i=0;i<5;i++)K.put('head',new THREE.TorusGeometry(.14+.012*i,.007,5,22),m('#6d5730'),[0,.26-.08*i,.01],[PI/2,0,0]);K.put('head',new THREE.BoxGeometry(.13,.035,.02),g('#050505',1),[0,.13,.155]);K.put('hips',new THREE.CylinderGeometry(.022,.026,.6,8),m('#8d6b3a'),[-.2,.02,.05],[.3,0,.5])}
 if(n===1){for(let i=0;i<9;i++){const a=(i-4)*.22;K.put('spine003',new THREE.CylinderGeometry(.013,.013,.3,6),m('#c9c6ba'),[Math.sin(a)*.62,.32+.42*Math.cos(a)-.1,-.2],[0,0,-a]);K.put('spine003',new THREE.BoxGeometry(.028,.74,.01),g('#dfe6ea',.45),[Math.sin(a)*.18,.02+.1*Math.cos(a)-.12,-.2],[0,0,-a])}K.cuirass('#3b2a26','#c85a3a',1.04,1.04);K.skirt('#3b2a26','#c85a3a',7,3);K.shoulders('#3b2a26','#c85a3a',.25,4)}
 if(n===2){f.hat.visible=false;K.put('head',new THREE.SphereGeometry(.14,16,12),m('#2b3a2e'),[0,.11,-.02]);K.put('head',new THREE.ConeGeometry(.085,.3,8).rotateX(PI/2+.35),g('#e9e2cc',.45),[0,.06,.15]);for(const s of [1,-1]){K.put('head',new THREE.SphereGeometry(.022,8,6),g('#050505',1),[s*.055,.11,.16]);const b=(x,y,l,r,z=0)=>K.put('head',new THREE.CylinderGeometry(.008,.016,l,5).translate(0,l/2,0),g('#e9e2cc',.4),[s*x,y,.02+z],[0,0,-s*r]);b(.07,.2,.34,.55);b(.24,.48,.3,-.1);b(.15,.33,.2,-.25);b(.25,.5,.18,.9);b(.24,.66,.16,.6)}for(const s of [1,-1])K.strip('neck',[s*.1,-.04,-.1],.22,.9,'#4a5c44',{flare:1.4,rows:10})}
 if(n===3){const G=K.steady('spine003',[0,.1,-.2]);f.hat.visible=false;K.put('head',new THREE.SphereGeometry(.142,16,12),m('#1c1418'),[0,.12,-.02]);K.put('head',new THREE.TorusGeometry(.05,.03,6,12),m('#1c1418'),[0,.29,-.05]);K.add(G,new THREE.CylinderGeometry(.014,.014,1.5,6),m('#4a2c36'),[0,.35,0]);K.add(G,new THREE.ConeGeometry(.78,.26,14,1,true),g('#d8547e',.45),[0,1.12,.12]);for(let i=0;i<14;i++){const a=i/14*PI*2;K.add(G,new THREE.CylinderGeometry(.007,.007,.8,4),m('#ffd0e0'),[Math.sin(a)*.39,1.12,.12+Math.cos(a)*.39],[1.24*Math.cos(a),0,-1.24*Math.sin(a)])}air(7,()=>({color:pick(['#ffb0cc','#ff86ad','#ffe0ea']),speed:.4,up:-.05,fall:.25,life:2,size:.09}),[1,2.4])}
 if(n===4){f.sword.children[0].visible=false;const o=new THREE.Mesh(new THREE.CylinderGeometry(.024,.028,1.1,8).rotateX(PI/2),m('#8a6a42'));o.position.z=.6;const p=new THREE.Mesh(new THREE.BoxGeometry(.05,.2,.6),g('#b99a6a',.35));p.position.z=1.36;f.sword.add(o,p);for(let i=0;i<20;i++){const a=i/20*PI*2;K.put('neck',new THREE.CylinderGeometry(.006,.006,.6,4),m(i%3?'#8d8a70':'#5d7078'),[Math.sin(a)*.24,-.26,Math.cos(a)*.2],[.18*Math.cos(a)*-1,0,.18*Math.sin(a)])}air(4,()=>({color:'#bcd8ea',speed:.05,fall:2.2,life:.6,size:.06}))}
 // Those without eyes: something opens in there when the fight gets to them.
 const O=[['#ffd98a',[0,.13,.168],.034,0],['#ff7a4a',[0,.088,.13],.036,.22],['#a8ffc4',[.0,.11,.18],.026,.2],['#ff9ec4',[0,.125,.122],.036,.3],['#bfe4ff',[0,.088,.13],.036,.12],,,['#ff4a34',[0,.112,.158],.046,.1]][n];if(O)K.asleep(...O)
 if(n===5){f.hat.visible=false;K.hood('#dbe6f0','#ffffff',{mantle:true});K.eyes('#bfe6ff',[0,.1,.12],.03,.3);for(const s of [1,-1])K.strip('spine003',[s*.12,.1,-.16],.2,1,'#eef6ff',{flare:1.5,rows:11});air(12,()=>({color:'#ffffff',speed:.15,up:0,fall:.12,life:1.8,size:.06}),[.1,2]);const h=f.haunt;let b=0;f.haunt=(dt,fx,t)=>{h(dt,fx,t);if((b-=dt)<0){b=2.4;fx.burst(new V(f.pos.x+Math.sin(f.yaw)*.35,f.pos.y+1.5,f.pos.z+Math.cos(f.yaw)*.35),{count:14,color:'#e6f4ff',speed:.7,dir:new V(Math.sin(f.yaw),.1,Math.cos(f.yaw)),fall:-.1,life:1.2,size:.12})}}}
 if(n===6){f.hat.visible=false;K.put('head',new THREE.SphereGeometry(.137,16,12),m('#cfc4a8',.15),[0,.1,0]);for(let i=0;i<5;i++)K.put('head',new THREE.TorusGeometry(.13-.006*Math.abs(i-2),.013,5,20),m('#a8997a'),[0,.03+.045*i,0],[PI/2+.25*Math.sin(i*2),.2*Math.cos(i*3),0]);K.eyes('#ff4a38',[0,.11,.135],.028,.15);for(const [b,x] of [['upper_armL',.12],['upper_armR',-.12],['forearmL',.12],['forearmR',-.12]])for(let i=0;i<3;i++)K.put(b,new THREE.TorusGeometry(.055,.012,5,12).rotateY(PI/2),m('#cfc4a8'),[x*(.4+.6*i),0,0],[.2*i,0,0]);for(const [x,l] of [[-.13,.7],[.05,.95],[.14,.55]])K.strip('spine003',[x,.08,-.16],.05,l,'#cfc4a8',{flare:1.1,rows:12})}
 if(n===7){f.hat.visible=false;K.hood('#1d1b23','#ffd86a',{mantle:true});K.put('head',new THREE.SphereGeometry(.128,18,14,0,PI*2,0,PI*.5).rotateX(PI/2).scale(1,1.2,1),g('#ffd86a',.55),[0,.085,.028]);for(const s of [1,-1])K.put('head',new THREE.BoxGeometry(.045,.012,.02),g('#050505',1),[s*.05,.11,.148],[0,s*.3,0]);K.put('head',new THREE.BoxGeometry(.05,.01,.02),g('#050505',1),[0,.015,.15]);K.cuirass('#1d1b23','#ffd86a',1,1);K.sode('#1d1b23','#ffd86a',{w:.26,rows:5});K.skirt('#1d1b23','#ffd86a',7,3);air(5,()=>({color:'#ffd86a',speed:.2,up:.4,fall:-.2,life:1.2,size:.06}))}
}
MASTERS.forEach((m,i)=>{m.look={...m.look,lite:true,set:'Master',no:i,weapon:'katana',size:m.look.size||1.08}})
export const masterRank=(i,n)=>{const k=1-.017*n,m=MASTERS[i];return {name:m.name,hp:HP[Math.min(9,n)],rest:[.55,1.1],pace:2.8,skilled:true,armored:true,elite:true,spirit:false,look:m.look,
 patterns:[[cutA(.5*k,{next:.22}),cutB(.44*k,{next:.22}),cutA(.46*k)],[cutB(.52*k,{next:.75}),cutA(.44*k,{next:.22}),cutB(.46*k,{big:true})],[cutA(.48*k,{next:.2}),over(.72*k,{red:true,big:true})],[cutB(.52*k,{next:.3}),thrust(.68*k,{red:false,parry:true,reach:3.6})]]}}
// The owner of a sword in the ground.
const fallen=(n,i)=>({name:'The Sword’s Owner',hp:Math.round(10+2*n),rest:[.7,1.3],pace:2.6,skilled:true,armored:true,elite:true,spirit:true,patterns:[[cutA(.52,{next:.24}),cutB(.46)],[over(.76,{red:true,big:true})],[cutB(.5,{next:.7}),cutA(.44)],[thrust(.7,{red:false,parry:true,reach:3.5})]],look:{robe:'#3d5a6e',body:'#1c2c38',accent:'#9fd8ff',hat:'#2b4252',rim:'#9fd8ff',steel:'#e6f8ff',trail:'#9fd8ff',lite:true,ghost:1.05,scars:1+i%3,bare:i%3===0,hair:'#22333f'}})
const LYING={...bow(900),segments:[[900,'Death01',2.38,2.39]],length:900,stay:true,bow:false,grip:0,fade:0}

export function more(land){
 const {fight,player:P,effects:fx,hud,map}=land,E=land.encounters,B=E.build,C=land.clans,W=()=>land.world,live=()=>!!f().prologue&&!land.quiet&&!land.apart&&!land.staged
 const gone=e=>{const i=fight.enemies.indexOf(e);if(i>=0){e.remove();fight.enemies.splice(i,1)}}
 const M=state=>(state.masters||=[]),beaten=i=>(state.masters||[]).includes(i),pulled=()=>state.pulled||[]
 // ---------------- where ----------------
 const spots=MASTERS.map(m=>C.find(m.land,9,46)||C.find(m.land,8,18)||C.find(m.land,6.5,8)||C.find(m.land,5,0)||C.find('cedar',8,30)),hundred=RING,blades=[]
 for(let k=0;k<3;k++)for(const l of lands){const at=C.find(l.id,4,36)||C.find(l.id,3.5,13);if(at)blades.push(at)}
 for(const s of [...spots.map(s=>s&&[...s,10]),hundred&&[...hundred,15]])if(s)W().clearings.push({x:s[0],y:s[1],r:s[2]})
 const nextMaster=()=>{const l=MASTERS.map((m,i)=>i).filter(i=>spots[i]&&!beaten(i));return l.length?l.reduce((a,b)=>danger(...spots[a])<=danger(...spots[b])?a:b):-1}
 // How far you are with each of them. 0: you look for the place, or for the one thing he answers to. 2: his student. 3: he is there.
 // (Jonathan, 2026-12-24: "you should have to search for him for them to come up. like have that mission active and cant just stumble upon them".)
 const stage=MASTERS.map(()=>0),thing=MASTERS.map(()=>null),who=i=>'clan:Master:'+i,sought=i=>state.track===who(i)||state.track==='clan:Master'&&nextMaster()===i
 // On the map, once the first Sin is dead: the next of them, and those whose ground you have seen. The ring once you have seen it.
 {const {points,mission}=C,cl=points,ms=mission,dot=i=>['more:master'+i,'clan',spots[i],MASTERS[i].name+' · '+EIGHT[i].title.replace('Master','master'),[who(i)]]
  C.points=()=>{const out=cl();if(state.sins>0){const i=nextMaster();for(let j=0;j<8;j++)if(spots[j]&&!beaten(j)&&(j===i||f()['seen:master'+j]||state.track===who(j)))out.push(dot(j))}
   if(hundred&&f().hundredSeen)out.push(['more:hundred','clan',hundred,'The Hundred',['clan:Hundred']]);return out}
  C.mission=m=>{const q=/^clan:Master(?::(\d))?$/.exec(m)
   if(q){const i=q[1]?+q[1]:nextMaster();if(i<0||beaten(i)||!spots[i])return null
    const n=MASTERS[i].name,the=n.replace(/^The/,'the'),E=EIGHT[i],s=stage[i],near=thing[i]&&flat(P.pos,{x:spots[i][0],z:spots[i][1]})<20
    const [text,why,at]=s===3?['Beat '+the,(state.masters||[]).length+' of 8 masters are dead.']:s===2?['Beat '+(E.she?'her':'his')+' student',n+' can hear it.']:near?[E.order,E.why,thing[i]]:['Find '+the,E.where]
    return {id:'more:master'+i,at:at||spots[i],color:COLORS['clan:Master'],text,why,name:n}}
   if(m==='clan:Hundred')return hundred&&{id:'more:hundred',at:hundred,color:COLORS[m],text:'Ring the bell of the Hundred',why:'The furthest you came is '+(state.hundred||0)+'.'};return ms(m)}}
 // ---------------- the masters ----------------
 const again_=()=>{land.lastGoal=null;land.goalNow()},pause=s=>new Promise(r=>land.timers.push({t:s,r}))
 // The one thing each of them answers to. p: where it is.
 const CALL=[
  async p=>{sfx.play('stab_out',{at:P,volume:.8});fx.burst(p,{count:50,color:'#e6cf8c',speed:2.4,up:1,fall:-.4,life:1.2,size:.12})},
  async p=>{for(let i=0;i<3;i++){sfx.play('wood',{at:P,volume:.9,rate:.8-.06*i});if(i<1)sfx.play('clash',{at:P,volume:.6,rate:.7});fx.burst(p,{count:14,color:'#c9a878',speed:3,life:.5});fight.shake=.08;await pause(.42)}},
  async p=>{sfx.play('horn',{at:P,volume:1,jitter:0});await pause(3.4);sfx.play('gallop',{at:{pos:new V(p.x*2-P.pos.x,p.y,p.z*2-P.pos.z)},volume:.5,rate:.9})},
  async p=>{sfx.play('snap',{at:P,volume:.9,rate:.8});fx.burst(p,{count:30,color:'#ffb0cc',speed:1.6,up:.6,fall:.3,life:1.4,size:.1})},
  async p=>{for(let i=0;i<3;i++){sfx.play('wood',{at:P,volume:1,rate:.62});fx.burst(p,{count:8,color:'#9a7a52',speed:1.6,life:.4});await pause(.5)}},
  async p=>{sfx.play('swish',{at:P,volume:.6,rate:.6});fx.burst(p.clone().setY(p.y+.8),{count:60,color:'#f4fbff',speed:1.8,up:.4,fall:1.4,life:1.1,size:.12})},
  async p=>{sfx.play('rip',{at:P,volume:1});fx.burst(p.clone().setY(p.y+.9),{count:26,color:'#cfc4a8',speed:1.6,fall:1.6,life:1,size:.1})},
  async p=>{if(state.coins>0)state.coins--;sfx.play('coins',{at:P,volume:.8});fx.burst(p,{count:20,color:'#ffd86a',speed:2,up:1.2,fall:5,life:.6,size:.09})}]
 MASTERS.forEach((m,i)=>{const at=spots[i];if(!at)return
  land.add('master '+i,at[0],at[1],11,c=>{
   const {X,Z,b}=c,S=EIGHT[i],r=k=>rand(X|0,Z|0,k),mine=()=>state.sins>0&&!beaten(i)&&sought(i);if(state.sins>0)f()['seen:master'+i]=f().masterSeen=true
   const [dx,dz]=GROUND[i](c,b,r);if(beaten(i)){c.at(.4,0,r(3)*6).grave(.8);return}
   thing[i]=[X+dx,Z+dz];if(state.sins>0)hint(land,c,mine,who(i));if(stage[i]===2)stage[i]=0
   let kid=null,comes=stage[i]===3,busy=false,play=6,rain=null
   // His student gets up first.
   const rise=()=>{
    const n=level(),a=Math.atan2(P.pos.x-X-dx,P.pos.z-Z-dz),x=X+dx-Math.sin(a)*2.4,z=Z+dz-Math.cos(a)*2.4,free=W().open(x,z),l=m.look
    const e=kid=fight.spawn({...fallen(n,i),name:S.she?'Her student':'His student',hp:Math.round(15+3.2*n),look:{robe:l.robe,body:l.body,accent:l.accent,hat:l.hat,rim:l.rim,steel:l.steel,trail:l.trail,lite:true,ghost:1.05,scars:1+i%3,bare:i%2===0,hair:'#22333f'}},free?x:X,free?z:Z,{aware:true,danger:0})
    teach(e,m.school);heaven(e,fight);e.fadeIn=.9;e.wait=1.2;e.noCounter=true;e.damage=q=>(q?.big?1.3:1)*(.85+.05*n);land.lastcut?.arm(e,{quick:true});let k=0;e.choose=()=>{++k%4===0?e.begin(A.pass()):e.begin()}
    e.onFall=()=>{kid=null;land.timers.push({t:1.6,r:come})};stage[i]=2;again_()}
   const come=()=>{if(P.dead||beaten(i))return;stage[i]=3;again_();if(i===0)sfx.play('flute',{at:{pos:new V(X,P.pos.y,Z)},volume:1.4,jitter:0,near:14});land.timers.push({t:1.8,r:()=>{comes=true}})
    if(!f().eightTold){f().eightTold=true;note('The eight','Eight masters taught the sword, one in every land. The Shogun took their students. Each of them wants to die by somebody who is better.');changed();save()}}
   c.use({dx,dz,r:2.3,label:()=>S.call,when:()=>mine()&&stage[i]<2&&!busy&&!fight.near(P.pos,14),act:async()=>{busy=true;const p=new V(X+dx,W().height(X+dx,Z+dz)+.6,Z+dz);P.goal=Math.atan2(p.x-P.pos.x,p.z-P.pos.z);await CALL[i](p);await pause(1);busy=false;if(P.dead||!mine())return;S.kid?rise():come()}})
   const off=c.onLeave;c.onLeave=()=>{off?.();if(kid&&kid.dead===undefined)gone(kid);kid=null;if(stage[i]===2)stage[i]=0;rain?.dispose();rain=null}
   c.tick(dt=>{
    // You turned round, or he got you: his student lies down again.
    if(kid&&kid.dead===undefined&&(P.dead||!mine()||flat(kid.pos,P.pos)>44)){gone(kid);kid=null;stage[i]=0;again_()}
    // The Basket plays. You hear him long before you see where he is.
    if(i===0&&mine()&&stage[0]===0&&!fight.near(P.pos,16)&&!land.staged&&(play-=dt)<0){const d=flat(P.pos,{x:X,z:Z});if(d<75&&d>12){play=26;sfx.play('flute',{at:{pos:new V(X,P.pos.y,Z)},volume:1.2,near:26,range:95,jitter:0})}else play=1}
    // Hers comes with rain, and it stops with her.
    if(i===3){const on=comes&&!beaten(3)&&mine()?1:0;if(on&&!rain)rain=new Downpour(land.scene);if(rain){rain.update(dt,P.pos,on,(x,z)=>W().height(x,z));sfx.bed('amb_paper',.8*rain.k,{at:man.e&&man.e.dead===undefined?man.e:null,fade:.8});if(!on&&rain.k<.02){rain.dispose();rain=null;sfx.bed('amb_paper',0)}}}})
   const man=C.stander(c,{x:X,z:Z,id:null,guard:m.guard,far:44,when:()=>mine()&&comes,from:13,mid:{x:X,z:Z},face:{key:'master'+i,sign:land.stare.SIGN['m'+i],name:m.name,title:S.title,lines:S.lines,far:[1,1,1.35,1.3][i]||1},
    make:()=>{const n=level(),e=fight.spawn(masterRank(i,n),X,Z,{aware:false,danger:0,yaw:0});teach(e,m.school);e.worn_=.15;e.air_='m'+i;e.damage=q=>(q?.big?1.4:1.05)*(.95+.05*n);e.word=l=>{const k=l.indexOf(': ');hud.sub(l.slice(0,k),l.slice(k+2),3.6)};land.lastcut?.arm(e,{way:m.end,words:[S.last]});return e},
    begin:e=>master(i,e,fight,level(),m),
    end:()=>{const his=sought(i);M(state).push(i);if(his)state.track=null;const n=state.masters.length;grantPoint(2,m.name+' is dead.');if(give('Star Iron'))hud.float('Star Iron');land.dread?.add(8,'master')
     if(n===8){state.swords.push('Mumei');hud.float('Mumei');hud.toast('All eight made this sword, for whoever beats all eight.')}changed();save();again_()}})})})
 // ---------------- the swords in the ground ----------------
 blades.forEach(([x,z],i)=>land.add('blade '+i,x,z,4,c=>{
  if(pulled().includes(i)||spots.some((s,j)=>s&&!beaten(j)&&Math.hypot(s[0]-x,s[1]-z)<24))return
  const g=new THREE.Group(),y=W().height(x,z);c.at(0,0,0);const B1=c.b;B1.box(0,-.08,0,.9,.14,.7,'#6b675c');B1.add(new THREE.DodecahedronGeometry(.2),'#6b675c',.5,.06,.25)
  const parts=[[new THREE.BoxGeometry(.035,.85,.012).translate(0,.42,0),'#dff4ff',1],[new THREE.CylinderGeometry(.05,.05,.015,10).translate(0,.86,0),'#c7a15a',.7],[new THREE.CylinderGeometry(.017,.017,.26,8).translate(0,1,0),'#c9c6ba',.5]];for(const [q,col,k] of parts)g.add(new THREE.Mesh(q,glowMat(col,k)))
  g.position.set(x,y+.02,z);g.rotation.set(.1,rand(i,3,1)*6,.12);land.scene.add(g);const was=c.onLeave;c.onLeave=()=>{was?.();land.scene.remove(g);for(const m of g.children)m.geometry.dispose();if(e&&e.dead===undefined)gone(e)}
  let e=null,mote=0
  c.tick(dt=>{if(g.visible&&(mote-=dt)<0&&P.pos.distanceTo(g.position)<45){mote=.28;fx.burst(g.position.clone().add(new V(rnd(-.25,.25),rnd(.1,.9),rnd(-.25,.25))),{count:1,color:'#9fd8ff',speed:.12,up:.35,fall:-.15,life:1.5,size:.08})}
   if(e&&e.dead===undefined&&flat(e.pos,P.pos)>44){gone(e);e=null;g.visible=true}})
  c.use({dx:0,dz:0,r:2,label:()=>'Pull the sword out',when:()=>g.visible&&!fight.near(P.pos,14),act:async()=>{
   sfx.play('stab_out',{at:P,volume:.8});g.visible=false;fx.burst(new V(x,y+.5,z),{count:60,color:'#9fd8ff',speed:2.4,up:1,fall:-.4,life:1.2,size:.12});fight.shake=.1;await new Promise(r=>land.timers.push({t:.9,r}));if(P.dead)return
   const a=P.yaw+PI,X=P.pos.x+Math.sin(a)*3.6,Z=P.pos.z+Math.cos(a)*3.6;e=fight.spawn(fallen(level(),i),W().open(X,Z)?X:x,W().open(X,Z)?Z:z,{aware:true,danger:0});teach(e,['River','Mountain','Wind','Snake'][i%4]);heaven(e,fight);e.fadeIn=.9;e.wait=1.1;e.noCounter=true;e.damage=q=>(q?.big?1.3:1)*(.85+.05*level());land.lastcut?.arm(e,{quick:true})
   {const l=['pass','wave','ring','flurry','leap'],own=l[i%5];let k=0;e.choose=()=>{++k%4===0?e.begin(A[own]()):e.begin()}}
   e.onFall=()=>{(state.pulled||=[]).push(i);const n=state.pulled.length;hud.toast(n+' of '+blades.length+' swords. He can lie down now.');if(n%3===0)grantPoint(1);if(n===Math.min(24,blades.length)){state.swords.push('Yonaki');hud.float('Yonaki');hud.toast('The last one stays in your hand.')}changed();save()}}})}))
 // ---------------- the Hundred ----------------
 if(hundred)land.add('the hundred',hundred[0],hundred[1],15,c=>{
  const {X,Z,b}=c;f().hundredSeen=true;for(let k=0;k<100;k++){const a=k*2.39996,d=11.6+2.6*rand(k,1,1);c.at(Math.cos(a)*d,Math.sin(a)*d,a);const h=.8+.4*rand(k,2,2);b.box(0,-.1,0,.035,h,.012,k%7?'#8f99a2':'#dfe6ea',[.25*Math.sin(k),0,.25*Math.cos(k*3)]);b.box(0,h-.12,0,.1,.02,.045,'#8d6b3a');b.box(0,h-.1,0,.028,.24,.028,'#2f2723')}
  for(let k=0;k<6;k++){const a=k*1.047+.5;c.at(Math.cos(a)*10.4,Math.sin(a)*10.4).stoneLamp(true)}c.at(0,-8.4,0).bell(3.2)
  let on=0,wait=0,mine=[],best=state.hundred||0
  const who=n=>{const l=['Recruit','Spearman','Duelist','Knife Thrower','Heavy',...Object.values(CLANS).flatMap(k=>k.kinds)],top=Math.min(l.length,3+n);return kind[l[Math.floor(Math.random()*top)]]!==undefined?l[Math.floor(Math.random()*top)]:'Duelist'}
  const wave=()=>{on++;hud.toast(String(on));sfx.play('sword_draw',{at:P,volume:.7});const n=Math.min(8,2+Math.floor(on*.55)),L=Array.from({length:n},()=>who(on));if(on%5===0)L[0]=CLANS[pick(Object.keys(CLANS))].champion;if(on%10===0)L[1]='Captain'
   L.forEach((k,i)=>{const a=i/n*6.283+Math.random(),e=fight.spawn(k,X+Math.sin(a)*9.6,Z+Math.cos(a)*9.6,{aware:true,danger:Math.min(1.6,.06*on)});e.fadeIn=.8;e.wait=1+i*.3;e.group='hundred';e.hundred_=true;mine.push(e)})}
  const stop=lost=>{if(!on)return;const n=on-(mine.some(e=>e.dead===undefined)?1:0);for(const e of mine)if(e.dead===undefined)gone(e);mine=[];on=0;if(n>best){for(let k=Math.floor(best/5)+1;k<=Math.floor(n/5);k++)grantPoint(2,k*5+' rings of the bell.');state.hundred=best=n;save()}hud.toast(n+(n===1?' wave.':' waves.')+' The furthest you came is '+best+'.')}
  c.use({dx:0,dz:-7,r:2.6,label:()=>'Ring the bell',when:()=>!on&&!fight.near(P.pos,14),act:()=>{sfx.play('bell',{at:P});wait=2.4;on=0;wait_=true}});let wait_=false
  c.tick(dt=>{if(!live())return;if(wait_&&(wait-=dt)<0){wait_=false;wave();return}if(!on)return
   if(P.dead||flat(P.pos,{x:X,z:Z})>26){stop();return}
   if(mine.every(e=>e.dead!==undefined||e.fleeing>0)){if(wait<=0)wait=3;if((wait-=dt)<=0){mine=[];P.hp=Math.min(P.maxHp,P.hp+1);wave()}}})
  const was=c.onLeave;c.onLeave=()=>{was?.();stop()}
  // The war is over. It can be walked again.
  c.at(6.5,-6.5,.6).statue();c.use({dx:6.5,dz:-5.4,r:2.2,label:()=>'Walk it all again',when:()=>f().shogun==='dead'&&!on,act:async()=>{const i=await hud.ask('','Everything you own and everything you know stays with you. The dead get up again, and they are stronger.',['Walk it all again','Not yet']);if(i===0)again()}})})
 const KEEP=['skills','points','coins','bag','armor','sword','armors','swords','rites','bank','art','artN','temper','plated','mastery','slots','hundred','journal','kills','pulled','stance','shogunLook','played'],again=()=>{
  const k={};for(const n of KEEP)if(state[n]!==undefined)k[n]=structuredClone(state[n]);const n=(state.again||0)+1,F=Object.fromEntries(Object.entries(f()).filter(([q])=>/^(final:|cutair|rift|thing:|bound|debt|hint|stance)/.test(q)));wipe();Object.assign(state,k,{again:n});Object.assign(state.flags,F);save();land.clear();P.reset();land.refreshLook();land.begin()}
 land.more={spots,hundred,blades,again,masters:MASTERS,stage,thing}
 {const spawn=fight.spawn;fight.spawn=function(...a){const e=spawn.apply(this,a);const n=state.again||0;if(n&&!e.again_){e.again_=true;e.hp=e.max=Math.round(e.max*(1+.35*n)*10)/10;if(!e.rank.boss)e.haste=(e.haste||1)*(1+.05*n)}return e}}
 // ---------------- on the road ----------------
 const LOOKS2=[{robe:'#4c5a6e',body:'#1a1f27',accent:'#b9d0ea',hat:'#38434f',rim:'#b9d0ea',steel:'#eef6ff',trail:'#b9d0ea'},{robe:'#6e4c3c',body:'#241a15',accent:'#f0b488',hat:'#4f382d',rim:'#f0b488',steel:'#fff0e2',trail:'#f0b488'}]
 const people=(c,n,fn)=>Array.from({length:n},(_,i)=>{const k=pick(['man','woman','old','man','child']),o=fn(i),q=B.villager(c,k,i+Math.floor(Math.random()*5),o);q.bound=true;q.k_=k;return q})
 Object.assign(B,{
  // A cart of people on its way to somewhere they do not come back from. It stands: the road is bad, and the men are arguing with the wheel.
  cart(c,ev){const a=ev.a+PI/2,s=[Math.cos(a),-Math.sin(a)],w=[Math.sin(a),Math.cos(a)],at=(u,v)=>[s[0]*u+w[0]*v,s[1]*u+w[1]*v];c.at(0,0,a).cart();const b=c.b;for(const x of [-.62,-.2,.2,.62])for(const z of [-1.05,1.05])b.box(x,1,z,.05,1.25,.05,'#4a3a2f');for(const z of [-.5,0,.5])for(const x of [-.64,.64])b.box(x,1,z,.05,1.25,.05,'#4a3a2f');b.box(0,2.2,0,1.4,.07,2.2,'#4a3a2f');b.wall(0,0,.8,1.2)
   const who=people(c,3,i=>{const [x,z]=at([-.25,.28,0][i],[-.55,0,.6][i]);return {dx:x,dz:z,at_:[x,z],yaw:a+i,work:'Sitting_Idle_Loop'}}),y=W().height(c.X,c.Z);for(const q of who){const [x,z]=q.at_;q.pos.set(c.X+x,y,c.Z+z);q.lift=.72;q.home.copy(q.pos)}
   const pool=B.pool(c.X,c.Z),g=c.group(ev.gid,[[pool[0],...at(1.9,1),{yaw:a+PI/2*3}],[pool[1%pool.length],...at(-1.9,.6),{yaw:a+PI/2}],['Spearman',...at(.6,2.6),{yaw:a}],['Duelist',...at(-.5,-2.7),{yaw:a+PI}],...(Math.random()<.4?[['Captain',...at(2.4,-1.6),{yaw:a}]]:[])],{again:0,reward:()=>{open=true}});let open=!g
   c.use({dx:at(0,-1.7)[0],dz:at(0,-1.7)[1],r:2.4,label:()=>'Break the cage',when:()=>open&&!ev.done,act:()=>{ev.done=true;sfx.play('punch',{at:P});fx.burst(new V(c.X,y+1.6,c.Z),{count:40,color:'#8a6f52',speed:4,life:.7});who.forEach((q,i)=>land.timers.push({t:.2+i*.7,r:()=>{const [x,z]=at([-1.6,1.6,.5][i],[-2,-1.6,-3][i]);q.lift=0;q.pos.set(c.X+x,W().height(c.X+x,c.Z+z),c.Z+z);q.home.copy(q.pos);if(i)B.flee(q,q.k_);else B.thank(q,q.k_)}}));land.dread?.add(-2,'cart')}})},
  // Two swordsmen, and neither of them looks at you. The one who is left does.
  pair(c,ev){const s=ev.a,e=[1,-1].map((k,i)=>{const q=fight.spawn({name:'A swordsman',hp:5+level(),rest:[.8,1.5],pace:2.6,skilled:true,armored:true,elite:true,patterns:[[cutA(.5,{next:.24}),cutB(.46)],[cutB(.5)],[cutA(.48,{next:.2}),over(.7,{red:true,big:true})]],look:{...LOOKS2[i],lite:true}},c.X+Math.sin(s)*1.9*k,c.Z+Math.cos(s)*1.9*k,{aware:false,danger:0,yaw:s+(k>0?PI:0)});teach(q,i?'Wind':'River');q.draw(true);q.awareSeen_=q.engaged_=q.war_=true;return q})
   const P0=e.map(q=>q.patrol);for(const q of e)q.patrol=function(dt){this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},this.yaw,.2)};let t=null,won=null,out=0
   c.tick(dt=>{if(!live())return;const d=flat(P.pos,{x:c.X,z:c.Z});if(t===null){if(d<30)t=2.6;return}if((t-=dt)>0&&e.every(q=>q.dead===undefined&&q.hp>=q.max-.01))return
    if(!e.on_){e.on_=true;e.forEach((q,i)=>{q.patrol=P0[i];q.aware=true;q.foe=e[1-i];q.wait=.3+i*.4;q.hp=Math.min(q.hp,q.max)})}
    for(const [i,q] of e.entries()){const o=e[1-i];if(q.dead!==undefined)continue;if(o.dead===undefined){if(flat(q.pos,P.pos)<3&&q.hp<(q.last_??q.hp)-.01&&P.move)q.mad_=true;q.last_=q.hp;q.foe=q.mad_?null:o;if(q.foe&&!q.move&&q.wait<=0&&flat(q.pos,o.pos)<3.2){q.begin();q.wait=1+Math.random()}}
     else if(!won){won=q;land.lastcut?.arm(q,{quick:true});q.foe=null;q.hp=q.max;q.wait=3;ev.done=true;if(!q.mad_&&d<26){q.pattern=null;q.stop(.2);land.timers.push({t:.7,r:()=>{if(q.dead===undefined&&!q.aware_)q.play(bow(1.6))}});q.onFall=()=>grantPoint(1,'He was the better of the two.')}}}
    if(won&&won.dead===undefined&&d>50)gone(won)});const was=c.onLeave;c.onLeave=()=>{was?.();for(const q of e)if(q.dead===undefined)gone(q)}},
  // A battle nobody buried. Somebody is going through their pockets; or nobody is, and one of them gets up.
  field(c,ev){const r=k=>rand(c.X|0,c.Z|0,k);for(let i=0;i<9;i++){const a=i*2.4,d=1.4+.75*i*.8,q=c.person({name:'',look:dress(i%4?'man':'hat',i,i%2?{robe:'#363b47',body:'#17181d'}:{}),dx:Math.cos(a)*d,dz:Math.sin(a)*d,yaw:i*2.1,brave:true});q.bound=true;q.dead=9;q.play(LYING);if(i<6)fx.pool(q.pos.x,q.pos.y,q.pos.z,.8)}
   for(let i=0;i<8;i++){const a=i*1.9+1,d=2+r(i)*5;c.at(Math.cos(a)*d,Math.sin(a)*d,a).post(0,0,1.5+r(i+9),.025,'#6b5136');c.b.box(0,1.45+r(i+9),0,.05,.24,.012,'#aab4bd')}c.at(3.4,-3,1).cart();c.at(-3,3.4,0).banner('#4a2a2a',3)
   const loot=()=>{const n=8+Math.floor(Math.random()*16);state.coins+=n;hud.float('+'+n+' coins');const it=pick(['Linen Bandage','Whetstone','Ash Powder','Prayer Tag']);if(give(it))hud.float(it);changed();save()},thieves=Math.random()<.55;let g=null,took=false
   if(thieves)g=c.group(ev.gid,[['Recruit',1.4,.6,{yaw:2}],['Knife Thrower',-1.8,1.2,{yaw:5}],['Recruit',-.6,-2.4,{yaw:1}],['Heavy',2.6,-1.6,{yaw:3}]],{again:0,reward:()=>{ev.done=true}})
   c.use({dx:0,dz:0,r:2.6,label:()=>'Search the dead',when:()=>!took&&(!g||g.done),act:()=>{took=true;ev.done=true;loot();if(!thieves&&Math.random()<.7){hud.toast('One of them holds on.');const e=fight.spawn(fallen(level(),1),c.X+1.6,c.Z+1.4,{aware:true,danger:0});teach(e,'Mountain');e.fadeIn=1;e.wait=1.2;e.noCounter=true;land.lastcut?.arm(e,{quick:true});e.onFall=()=>{const k=20+Math.floor(Math.random()*20);state.coins+=k;hud.float('+'+k+' coins')}}}})},
  // Somebody on her knees in the road, crying. Sometimes that is all it is.
  lure(c,ev){const ids=C.IDS.filter(i=>!C.settled(i)),trap=ids.length&&Math.random()<.65,q=B.villager(c,pick(['woman','child','woman']),3,{dx:0,dz:0,yaw:ev.a+PI,work:'Fixing_Kneeling'});q.bound=true;let sprung=false
   c.tick(()=>{if(sprung||!live())return;const d=flat(P.pos,q.pos);if(d>5.2)return;sprung=true;ev.done=true
    if(!trap){land.timers.push({t:.6,r:()=>B.thank(q,'woman')});return}
    const id=ids.includes('Fox')?'Fox':pick(ids),at=q.pos.clone();fx.burst(at.clone().setY(at.y+.7),{count:90,color:'#efe7d8',speed:3,fall:-.3,life:1,size:.15});sfx.play('knife',{at:P,volume:.7});q.root.visible=false;for(const m of [...q.props,...q.cloths.map(x=>x.mesh)])m.visible=false
    const n=4,L=C.men(id,n);if(Math.random()<.4)L[0]=CLANS[id].champion;const g=c.group(ev.gid,L.map((k,i)=>i?[k,Math.cos(i*2.1)*6,Math.sin(i*2.1)*6,{aware:true}]:[k,0,0,{aware:true}]),{again:0});for(const [i,e] of (g?.members||[]).entries()){e.fadeIn=.7;e.wait=.5+i*.4}C.meet(id)})},
  // Somebody small went into the ground here. She does not say anything, and neither do you.
  burial(c,ev){c.at(0,0,ev.a).box(0,-.05,0,.6,.24,1.1,'#5d5344');c.b.post(0,-.75,.8,.05,'#8a7a5c');c.b.lamp(.45,.12,-.5,'#ffb070');const w=pick(['woman','old','man']),q=B.villager(c,w,Math.floor(Math.random()*8),{dx:Math.sin(ev.a)*1.5,dz:Math.cos(ev.a)*1.5,yaw:ev.a+PI,work:Math.random()<.5?'Fixing_Kneeling':'Idle_No_Loop'});q.bound=true
   c.use({dx:Math.sin(ev.a+.7)*1.9,dz:Math.cos(ev.a+.7)*1.9,r:2.2,label:()=>'Bow',when:()=>!ev.done,act:async()=>{ev.done=true;P.draw(false);P.goal=Math.atan2(c.X-P.pos.x,c.Z-P.pos.z);P.play(bow(2.4));land.timers.push({t:1.3,r:()=>{q.stop?.(.3);q.play(bow(2))}});await new Promise(r=>land.timers.push({t:2.5,r}));P.hp=P.maxHp;f().buried=(f().buried||0)+1;changed()}})}
 })
 const rows={cart:.2,pair:.13,field:.16,lure:.12,burial:.08};for(const k in rows)E.types.push([k,rows[k]])
}
const MAT={}
const glowMat=(c,k)=>MAT[c]||=glyphs(new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k)}),{cell:[.035,.06],space:'rest',gap:.7})
