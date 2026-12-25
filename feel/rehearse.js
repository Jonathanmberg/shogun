// Every skill, shown instead of explained. A small copy of the real fight runs in the dark beside the text.
import {onPad,keyCap} from './keys.js'
import * as THREE from 'three'
import {Fighter,follow,move} from './fighter.js'
import {glyphs} from './ascii.js'
import {Player,moves,tune} from './player.js'
import {Fight,grand} from './fight.js'
import {Effects} from './effects.js'
import {skills,skillOf} from './data.js'
import {inside} from './state.js'
import {need} from './charge.js'
import {mark} from './prompt.js'
import {shoulder,chiburi,flickTarget} from './techniques.js'
import {Thread} from './thread.js'
import {ORDER,FOCUS,DOUBLE,STEP,begin,deathStep} from './forms.js'
const V=THREE.Vector3,PI=Math.PI,E=PI/2,X=new V(1,0,0),rise=move([[1.5,'LayToIdle',0,1.53]],{grip:0,fade:.2})
const mat=(c,cell=[.05,.08])=>glyphs(new THREE.MeshStandardMaterial({color:c,roughness:1}),{cell,space:'rest',gap:.3})
// A script is a list of waits. A number waits seconds, a function waits until it is true.
const guard=function*(s,e){if(!e.attacking)e.begin();s.prompt=e;yield()=>!e.attacking||e.left<.17;s.key('F');s.F.block();s.prompt=null},
 cut=(s,e,k='Click')=>{s.key(k);s.P.press(s.F,s.to(e));s.P.release()},
 stance=function*(s,e,full=true){s.key('Hold right click',true);s.aim=s.to(e);s.P.poise(true,s.F);yield full?()=>s.P.gather>=1:.6;yield .12;s.key('Click');s.P.cut(s.F,s.to(e));s.P.poise(false)},
 reed=(s,e)=>{s.low=true;s.key('Shift + click');s.P.crouch=true;s.P.cut(s.F,s.to(e))},
 kill=function*(s,e){s.key('Q');s.F.execute();yield 1.1},
 row=(s,n,o={})=>Array.from({length:n},(_,i)=>s.foe('Recruit',-.2+i*1.75,(i%2?.55:-.35),{aware:false,yaw:E,facing:E,...o})),
 silent=n=>function*(s){s.place(-2.6,0);s.span=n>3?6.4:5;s.look.set(n>2?.9:0,.8,0);const l=row(s,n);s.low=true;s.walk(1,0);yield()=>s.P.pos.x>-1.7;s.walk();yield .25;for(const e of l){yield()=>!s.P.move||s.P.t>=(s.P.move.chain||9);cut(s,e);yield .2}yield .4;yield 1.2}
// Any skill without its own scene: a man steps in, two cuts, he falls. Never an empty frame.
const generic=function*(s){const e=s.foe('Duelist',1.3,0,{hp:2,max:2});yield .6;cut(s,e);yield .45;cut(s,e);yield 1.6}
const acts={
 *'Timed Block'(s){const e=s.foe('Recruit',1,0);yield .6;yield*guard(s,e);yield 2},
 *'Perfect Counter'(s){const e=s.foe('Recruit',1,0);yield .5;yield*guard(s,e);yield 1.5;const c=s.foe('Captain',s.P.pos.x+1.6,s.P.pos.z+.6);yield .3;c.begin([c.rank.patterns[3][0]]);yield*guard(s,c);yield 1.9},
 *'Shoulder Break'(s){s.place(-2.8,0);const e=s.foe('Duelist',.4,0,{hp:3,max:3});yield .7;s.key('Space');s.P.dash(new V(1,0,0));yield()=>s.P.pos.distanceTo(e.pos)<1.7;shoulder(s.F,e);yield .5;cut(s,e);yield .45;cut(s,e);yield 1.4},
 *'Chiburi'(s){const a=s.foe('Recruit',.9,-.4,{hp:.3,max:.3}),e=s.foe('Duelist',2.6,.6);yield .4;cut(s,a);yield .45;chiburi(s.F,flickTarget(s.F,a)||e);yield 2.6},
 *[FOCUS](s){const e=s.foe('Heavy',1,0,{hp:5,max:5});yield .6;s.key('1');begin(s.F,FOCUS);yield .6;for(let i=0;i<3;i++){e.stun(1.4);cut(s,e);yield .5}yield 1.2},
 *[DOUBLE](s){s.span=6;s.place(-1.6,0);const l=[s.foe('Recruit',0,0,{hp:3.9,max:3.9}),s.foe('Recruit',1.8,.4,{hp:1.9,max:1.9})];yield .5;s.key('1');begin(s.F,DOUBLE);yield .6;for(const e of [l[0],l[0],l[1]]){cut(s,e);yield .7}yield 1.2},
 *[STEP](s){s.span=8.5;s.place(-1.2,.4);const e=s.foe('Recruit',3.2,-.4);yield .5;s.key('1');for(let i=0;i<12;i++){e.fx.hunt.value=Math.min(1,i/3);yield .06}s.key('Click');e.fx.hunt.value=0;deathStep(s.F,e);yield 2.4},
 *'Mangekyō Sharingan'(s){s.span=6;s.place(-2.4,0);const l=[[-.4,-.7],[1,.7],[2.2,-.5]].map(([x,z])=>s.foe('Duelist',x,z,{hp:.5,max:.5}));yield .7;s.key('1');s.ground('#7a1712');for(const e of l)e.rate=.14;s.fx.ring(s.P.pos.clone().setY(.1),'#ff3a26',7,.9);yield .5;for(const e of l){s.walk(...s.to(e).normalize().toArray().filter((_,i)=>i!==1));yield()=>s.P.pos.distanceTo(e.pos)<1.7;s.walk();cut(s,e);yield .38}yield 1.4},
 *'Return Cut'(s){const e=s.foe('Recruit',1,0,{hp:4,max:4});yield .5;yield*guard(s,e);yield .42;cut(s,e);yield .25;s.say(e,'+1');yield 1.4},
 *'Between Blows'(s){s.mark=.76;const e=s.foe('Captain',1.1,0);yield .4;e.begin(e.rank.patterns[0]);yield*guard(s,e);yield()=>!e.attacking;yield()=>e.attacking;yield*guard(s,e);yield 1.6},
 *'Still Point'(s){const e=s.foe('Recruit',1,-.35);s.foe('Recruit',1.1,1);yield .5;yield*guard(s,e);yield 2},
 *'Return the Knife'(s){s.place(-2,0);const e=s.foe('Knife Thrower',2.2,0);yield .4;e.begin();yield()=>s.F.shots.some(k=>k.mesh.position.distanceTo(s.P.pos)<2.6);s.key('F');s.F.block();yield 2},
 *'Iron Wrist'(s){const e=s.foe('Heavy',1,0,{hp:9,max:9});yield .4;e.begin(e.rank.patterns[0]);yield*guard(s,e);yield .12;const t=s.t;while(e.opened){s.say(e,'open '+(s.t-t).toFixed(1));yield .05}yield 1},
 *'Flowing Cut'(s){s.place(0,0);const l=[[1.3,0],[-.7,1.35],[-.7,-1.35]].map(([x,z])=>s.foe('Recruit',x,z,{hp:7,max:7}));yield .5;for(let i=0;i<4;i++){cut(s,l[0]);yield i<2?.45:.68}yield 1.4},
 *'Last Stand'(s){s.show='hp lives';s.P.hp=1;s.P.exec=3;const l=[s.foe('Recruit',.9,0,{hp:.5,max:.5}),s.foe('Recruit',2.4,.4,{hp:.5,max:.5})];yield .7;cut(s,l[0]);yield .9;s.walk(1,.2);yield()=>s.P.pos.distanceTo(l[1].pos)<1.7;s.walk();cut(s,l[1]);yield 1.9},
 *'High Stance'(s){s.place(-2.6,0);const e=s.foe('Heavy',1.4,0);yield .3;yield*stance(s,e);yield 1.6},
 *'Reed Cutter'(s){s.place(-3,0);const l=[s.foe('Recruit',-.4,0,{hp:1.2}),s.foe('Recruit',1.4,.2,{hp:1.2})];s.low=true;yield .6;reed(s,l[0]);yield 1.8},
 *'Falling Sky'(s){const l=[s.foe('Recruit',1,0),s.foe('Recruit',.8,1.2),s.foe('Recruit',.8,-1.2)];yield .3;yield*stance(s,l[0]);yield 1.8},
 // One falls, then through the others, and all of them fall when you stand still.
 *'Red Thread'(s){s.span=7.4;s.place(-3,.1);s.look.set(.1,.8,0);const a=s.foe('Recruit',-1.9,0,{hp:.4,max:.4});for(const [x,z] of [[.2,-1.1],[1.5,.9],[2.9,-.7]])s.foe('Recruit',x,z,{hp:1.6,max:1.6});yield .6;cut(s,a);yield()=>s.thread.on;yield .25
  for(let i=0;i<3;i++){const e=s.thread.on?.next;if(!e)break;s.say(e,onPad()?keyCap('Click'):'Click');yield .3;s.speech.delete(e);s.key('Click');s.thread.go();yield .32}yield 3.1},
 *'Second Reed'(s){s.place(-2.4,0);const e=s.foe('Heavy',0,0,{hp:6,max:6});s.low=true;yield .5;reed(s,e);yield .62;reed(s,e);yield 1.6},
 *'Unbroken Circle'(s){s.place(0,0);const l=[[1.5,0],[-.9,1.3],[-.9,-1.3]].map(([x,z])=>s.foe('Recruit',x,z));yield .5;for(const e of l)e.begin();yield*guard(s,l[0]);yield 2},
 *'Ground Execution'(s){s.show='lives';s.P.exec=6;const a=s.foe('Recruit',.7,-.5,{hp:.5,max:.5});s.foe('Heavy',1.5,.6);yield .6;cut(s,a);yield 1;yield*kill(s);yield 1.2},
 *'Combat Execution'(s){s.show='lives';s.P.exec=5;const a=s.foe('Recruit',.7,-.5,{hp:.5,max:.5});s.foe('Spearman',1.5,.6);yield .6;cut(s,a);yield 1;yield*kill(s);yield 1.2},
 *'Brutal Execution'(s){s.P.exec=8;s.foe('Recruit',.6,0);s.foe('Duelist',1.7,1.2);s.foe('Duelist',1.7,-1.2);yield .6;yield*kill(s);yield 1.6},
 *'Chain Execution'(s){s.P.exec=8;s.foe('Recruit',.6,0);s.foe('Recruit',1.8,.9);yield .6;yield*kill(s);yield 1.6},
 *'Decapitation'(s){s.show='lives';s.P.exec=4;const a=s.foe('Recruit',.7,-.5,{hp:.5,max:.5});s.foe('Recruit',1.5,.6);yield .6;cut(s,a);yield 1;yield*kill(s);yield 1.5},
 *'Cold Stare'(s){s.P.exec=8;s.foe('Duelist',.4,0);const l=[s.foe('Recruit',3,1),s.foe('Recruit',3,-1)];yield .5;s.key('Q');s.F.execute();yield .55;for(const e of l){e.still_=false;e.ring=3.6;s.say(e,'...')}yield 2.2},
 *'Borrowed Blade'(s){s.P.exec=8;s.foe('Recruit',-.2,0);s.foe('Recruit',3,0);yield .6;yield*kill(s);yield 1.4},
 *'Clean Hands'(s){s.show='hp';s.P.hp=2;s.P.exec=8;s.foe('Recruit',.7,0);yield .8;yield*kill(s);yield 1.5},
 *'No Witnesses'(s){s.show='lives';s.P.exec=8;s.foe('Recruit',.7,0);yield .8;yield*kill(s);yield 1.7},
 *'Five Graves'(s){s.P.exec=8;s.foe('Recruit',.5,0);s.foe('Recruit',1.7,1);s.foe('Recruit',1.7,-1);yield .6;yield*kill(s);yield 1.6},
 *'Carrion'(s){s.place(-2.6,0);const e=s.foe('Heavy',.6,0,{hp:6,max:6});yield .6;s.key('Space');s.P.dash(new V(1,0,0));yield .3;cut(s,e);yield .2;s.say(e,'+40%');yield 1.6},
 *'Black Feathers'(s){const l=[s.foe('Duelist',1,0),s.foe('Recruit',1.6,1.3),s.foe('Recruit',1.6,-1.3)];yield .5;l[0].begin();yield()=>!l[0].attacking||l[0].left<.2;s.key('Space');s.P.dash(new V(-1,0,.4));yield .3;for(const e of l)s.say(e,'slow');yield 2},
 *'The Last Shovel'(s){s.place(0,0);s.foe('Recruit',1.2,0,{hp:.5,max:.5});const l=[[1.6,1],[-.9,1.2],[-.9,-1.2]].map(([x,z])=>s.foe('Recruit',x,z,{hp:.5,max:.5}));yield .6;cut(s,s.F.enemies[0]);yield .6;cut(s,l[0]);yield 1.8},
 *'Thick Hide'(s){s.show='hp';const e=s.foe('Recruit',1,0);yield .6;e.begin();yield()=>!e.attacking;yield 1.6},
 *'Iron Rhythm'(s){s.show='stamina';s.P.stamina=.5;const e=s.foe('Captain',1.1,0);yield .4;e.begin(e.rank.patterns[0]);yield*guard(s,e);yield()=>!e.attacking;yield 1.8},
 *'Anvil'(s){const l=[s.foe('Recruit',1,0),s.foe('Recruit',-.4,1.8),s.foe('Recruit',-.4,-1.8)];s.span=6;yield .3;yield*stance(s,l[0]);yield 1.8},
 *'Fox Step'(s){const e=s.foe('Recruit',1,0);s.foe('Recruit',2.6,.9);yield .5;yield*guard(s,e);yield 1.9},
 *'Second Face'(s){s.show='hp';const e=s.foe('Recruit',1,0);yield .6;e.begin();yield()=>!e.attacking;yield 1.8},
 *'Nine Tails'(s){const e=s.foe('Heavy',1.1,0,{hp:14,max:14});yield .5;for(let i=0;i<3;i++){cut(s,e);yield .5}yield 1.3},
 *'Undertow'(s){const e=s.foe('Recruit',1.4,0,{hp:4,max:4});yield .5;yield*guard(s,e);yield .3;cut(s,e);yield 1.6},
 *'Still Water'(s){const e=s.foe('Captain',1.1,0);yield .4;for(let i=0;i<3;i++){e.begin([e.rank.patterns[0][0]]);yield*guard(s,e);yield .3;s.say(e,'+'+(i+1)*4+'%');yield .7}yield 1},
 *'The Flood'(s){s.span=9;s.place(-2.6,0);const l=[0,2,3.6].map(x=>s.foe('Recruit',x-1.2,0,{hp:4,max:4}));yield .5;for(let i=0;i<3;i++){cut(s,l[0]);yield .5}yield 1.8},
 'Silent Kill':silent(1),'Second Shadow':silent(2),'Third Shadow':silent(3),'Fourth Shadow':silent(4),'Fifth Shadow':silent(5),
 *'Soft Step'(s){s.place(-3,1.2);s.span=6;s.foe('Recruit',0,-1.2,{aware:false,yaw:PI,facing:PI});s.walk(1,0);let k=0;while(s.P.pos.x<3){if(k++%5===0){s.fx.ring(s.P.pos.clone().setY(.05),'#57534a',3,.8);s.fx.ring(s.P.pos.clone().setY(.06),'#f1e7cf',1.5,.8)}yield .1}s.walk();yield .5},
 *'Straw Man'(s){s.place(0,1);const e=s.foe('Recruit',-2.6,-1.1,{aware:false,yaw:E,facing:E});yield .5;const h=s.P.hat.clone();h.position.set(0,.95,1);s.add(h);s.P.hat.visible=false;s.low=true;s.walk(1,.15);s.F.lure={pos:new V(0,0,.4)};e.still_=false;yield 3.4;s.walk()},
 *'Drag'(s){s.place(-1.9,0);const e=s.foe('Recruit',0,0,{aware:false,yaw:E,facing:E});s.low=true;yield .6;cut(s,e);yield 2.8},
 *'Rope Walker'(s){s.span=6;for(let i=0;i<17;i++)s.box(-4+i*.5,-.02,.6,.44,.06,1.3,'#7a5c3c');s.place(-3,.6);s.foe('Recruit',.4,-1.6,{aware:false,yaw:PI,facing:PI});s.walk(1,0);let k=0;while(s.P.pos.x<3){if(k++%5===0)s.fx.ring(s.P.pos.clone().setY(.08),'#f1e7cf',.8,.7);yield .1}s.walk();yield .4},
 *'No Shadow'(s){s.place(-1.9,0);const e=s.foe('Recruit',0,0,{aware:false,yaw:E,facing:E}),o=s.foe('Recruit',2.3,.7,{aware:false,yaw:-E,facing:-E});s.low=true;yield .5;cut(s,e);yield .7;s.ghost=true;s.say(o,'?');s.walk(.25,1);yield 2.6;s.walk()},
 *'Hard Living'(s){s.show='hp';const e=s.foe('Recruit',1,0);yield .7;e.begin();yield 3},
 *'Deep Breath'(s){s.show='stamina';s.span=7;s.place(-3.2,0);yield .7;for(const d of [1,-1,1,-1]){s.key('Space');s.P.dash(new V(d,0,0));yield .5}yield 1},
 *'Long Step'(s){s.span=8;s.place(-4.2,0);s.box(-4.2+tune.dash,.02,0,.09,.05,2.2,'#a59c88');s.box(-4.2+tune.dash+2,.02,0,.09,.05,2.2,'#ffffff');yield .8;s.key('Space');s.P.dash(new V(1,0,0));yield 2},
 *'Light Step'(s){s.show='stamina';s.span=7;s.place(-3.2,0);yield .8;for(const d of [1,-1]){s.key('Space');s.P.dash(new V(d,0,0));yield .9}yield .8},
 *'Twin Step'(s){s.show='stamina';s.span=7;s.place(-3.2,1);yield .8;s.key('Space');s.P.dash(new V(1,0,0));yield .16;s.key('Space');s.P.dash(new V(-.9,0,-.42));yield 1.9},
 *'Field Dressing'(s){s.show='hp';s.P.hp=2;s.place(-2.6,.4);yield .3;s.walk(1,0);yield .4;s.key('1');s.P.healing=1.5;yield 2.2;s.walk();yield .6},
 *'Mountain Lungs'(s){s.ground('#e8eef0');s.place(-3,.4);s.span=6;s.run=true;s.walk(1,0);while(s.P.pos.x<3.2){s.fx.burst(new V(s.P.pos.x+1.5*Math.random(),2.6,(Math.random()-.5)*3),{count:2,color:'#ffffff',speed:.4,up:0,fall:1.2,life:1.4,size:.07});yield .07}s.walk();yield .3},
 *'Deep Pockets'(s){s.pockets=true;s.place(0,0);yield 3},
 *'Second Wind'(s){s.show='stamina';s.P.stamina=1;const e=s.foe('Spearman',1.5,0);yield .5;e.begin();yield()=>!e.attacking||e.left<.2;s.key('Space');s.P.dash(new V(-.2,0,1));yield 2},
 *'The Debt'(s){s.show='hp';s.P.hp=1;const e=s.foe('Heavy',1.2,0);yield .5;e.begin();yield 3},
 *'Eagle Eye'(s){s.span=7.5;s.place(-1.5,.6);const l=[s.foe('Recruit',2.4,-1.6,{aware:false,hush:true}),s.foe('Recruit',3,1.7,{aware:false,hush:true})];s.dark=l;yield .7;s.key('V');s.fx.ring(s.P.pos.clone().setY(.1),'#e6e3d6',6,.9);yield .4;s.dark=null;s.lit=l;for(const e of l)s.say(e,'◆',true);yield 2.2},
 *'Tracks'(s){s.span=7.5;s.place(-3,.8);const e=s.foe('Recruit',3,-1,{aware:false,hush:true});yield .6;s.key('V');s.fx.ring(s.P.pos.clone().setY(.1),'#e6e3d6',6,.9);const a=s.P.pos.clone(),b=e.pos.clone();for(let k=0;k<26;k++){const n=k%13;s.fx.burst(a.clone().lerp(b,(n+1)/14).setY(.12),{count:2,color:'#f1e7cf',speed:.05,up:.05,fall:0,life:1.1,size:.13});yield .1}s.say(e,'◆',true);yield .9},
 *'Marked Target'(s){const e=s.foe('Recruit',1,0,{hp:4,max:4});yield .5;cut(s,e);yield .35;s.say(e,'◆',true);e.fleeing=1.5;s.span=8.5;s.look.x=2;yield 2.2},
 *'Known Routes'(s){s.span=7.5;s.place(-2.6,1.3);const e=s.foe('Recruit',-.5,-1.2,{aware:false,yaw:E,hush:true});e.posts=[new V(6,0,-1.2)];yield .5;s.key('V');s.fx.ring(s.P.pos.clone().setY(.1),'#e6e3d6',6,.9);s.say(e,'◆ →',true);yield 2.6},
 *'Through Walls'(s){s.span=7.5;s.place(-2.6,.6);for(const z of [-1,1.4])s.box(.4,0,z,.2,2,1.9,'#7a6b52');const l=[s.foe('Recruit',1.7,-1.1,{aware:false,hush:true}),s.foe('Recruit',3.2,1.3,{aware:false,hush:true})];s.dark=l;yield .6;s.key('V');s.fx.ring(s.P.pos.clone().setY(.1),'#e6e3d6',10,1);yield .4;s.dark=null;s.lit=l;for(const e of l)s.say(e,'◆',true);yield 2.2},
 *'Forager'(s){s.place(-2,.2);s.span=4.6;const l=[0,1,2,3,4].map(i=>s.leaf(.6+.12*Math.cos(i*1.3),.2+.12*Math.sin(i*1.3),i,'#8fa86a'));s.walk(1,0);yield()=>s.P.pos.x>-.1;s.walk();yield .2;s.key('E');s.P.reachOut();yield .5;for(const m of l)m.visible=false;s.say({pos:new V(.6,0,.2),size:1.05},'Bitter Root +2');yield 1.8},
 *'Read the Wind'(s){s.span=6;s.place(-2.3,.4);const e=s.foe('Recruit',1.5,-.3,{aware:false});s.dark=[e];s.grass(e);yield 3.4},
 *'Trophy Hand'(s){s.P.exec=8;const e=s.foe('Captain',.8,0,{hp:1,max:1});yield .6;yield*kill(s);s.say({pos:e.pos,size:.6},'Star Iron');s.fx.burst(e.pos.clone().setY(.9),{count:26,color:'#a9c6d6',speed:1.4,up:1.6,fall:-.3,life:1.2,size:.11});yield 2},
 *'Known Habits'(s){const e=s.foe('Captain',1,0);s.say(e,'opens after the last block',true);yield .8;e.begin(e.rank.patterns[0]);yield*guard(s,e);yield()=>!e.attacking;yield()=>e.attacking;yield*guard(s,e);yield .2;cut(s,e);yield 1.6},
 // Crouched by three who have not seen you: Q holds time, a digit flashes over each head, type them back, all three fall.
 *'Multikill'(s){s.span=6.6;s.place(-2.6,.2);s.look.set(.4,.8,0);const l=[[.5,-1.3],[1.5,.2],[.3,1.5]].map(([x,z])=>s.foe('Recruit',x,z,{aware:false,yaw:E,facing:E,hush:true}));s.low=true;s.P.crouch=true;s.walk(1,0);yield()=>s.P.pos.x>-1.3;s.walk();yield .3
  s.key('Q');s.F.slow=3;s.ghost=true;yield .5;const d=['2','3','1'];for(let i=0;i<3;i++){s.say(l[i],onPad()?keyCap(d[i]):d[i]);yield .5}yield .35;for(const k of ['2','3','1']){s.key(k);yield .3}s.ghost=false
  for(const e of l){s.P.press(s.F,s.to(e));s.P.release();yield .12;if(e.dead===undefined)try{e.struck(9,s.F,{lethal:true})}catch{}s.fx.burst(e.pos.clone().setY(1.1),{count:22,color:'#e9e4d6',speed:2,up:1,fall:-.5,life:.6,size:.09});yield .22}s.P.crouch=false;yield 1.6},
 *'Borrowed Eyes'(s){s.span=5;s.place(-4.5,0);s.look.set(-4.5,.8,0);const e=s.foe('Recruit',5,0,{aware:false,yaw:-E,facing:-E});yield .6;s.key('V');s.fx.ring(s.P.pos.clone().setY(.1),'#e6e3d6',6,.9);yield .3;s.look.set(5,.8,0);yield 2.4;s.look.set(-4.5,.8,0);yield 1}
}
export class Rehearsal{
 constructor(scene,kit){
  Object.assign(this,{scene,kit,look:new V(),eye:new V(),span:5,size:5,t:0,tags:[],bits:[],wind:new V(.6,0,-.2),input:new V(),aim:X.clone(),speech:new Map()})
  this.reach={value:1};this.floor=new THREE.Mesh(new THREE.CircleGeometry(13,60).rotateX(-E),glyphs(new THREE.MeshStandardMaterial({color:'#7d7a70',roughness:1}),{cell:[.07,.1],space:'rest',gap:.2,exact:true,line:0,fragment:'float far=length(vWorld.xz*vec2(.72,1.2));if(hash(id+9.)<smoothstep(1.2,4.6,far))discard;outgoingLight*=.5*smoothstep(5.,.6,far);'}));this.floor.receiveShadow=true;this.floor.visible=false;scene.add(this.floor)
  this.white=new THREE.Color('#7d7a70');const was=Fighter.world;Fighter.world=null
  this.state={skills:['Timed Block'],points:0,coins:0,bag:{},armor:'Akatsuki',sword:'Akatsuki',rites:[],given:null,tally:{heads:0,sam:0},art:null,bank:0,flags:{},rivals:[],marked:{},kills:0,charge:0,trust:{},cheap:{},temper:{},plated:{}}
  inside(this.state,()=>{this.P=new Player(scene,kit);this.fx=new Effects(scene);this.F=new Fight(scene,kit,this.P,this.fx);this.F.hold=true;this.thread=new Thread({fight:this.F,player:this.P,effects:this.fx,land:{},scene,grand,free:()=>true})});Fighter.world=was;this.hide(true)
 }
 // ---- what the scripts use ----
 place(x,z){this.P.at(x,z,E)}
 to(e){return e.pos.clone().sub(this.P.pos).setY(0)}
 foe(kind,x,z,o={}){const e=this.F.spawn(kind,x,z,{danger:0,yaw:-E,...o});e.still_=true;e.wait=99;if(o.aware===false){e.draw(false);e.guard=0}return e}
 key(text,hold){this.pressed={text,t:hold?9:.7}}
 say(e,text,stay){this.speech.set(e,{text,t:stay?99:1.1})}
 walk(x=0,z=0){this.input.set(x,0,z);if(x||z){this.input.normalize();this.aim.copy(this.input)}}
 add(m){this.scene.add(m);this.bits.push(m);return m}
 box(x,y,z,w,h,d,c){const m=this.add(new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c)));m.position.set(x,y+h/2,z);m.castShadow=m.receiveShadow=true;return m}
 leaf(x,z,i,c){const m=this.add(new THREE.Mesh(new THREE.ConeGeometry(.05,.5,4),mat(c,[.03,.05])));m.position.set(x,.22,z);m.rotation.set(.5*Math.sin(i*2),0,.5*Math.cos(i*2));return m}
 ground(c){this.floor.material.color.set(c)}
 grass(e){const n=700,g=new THREE.ConeGeometry(.022,.85,3).translate(0,.42,0),m=this.add(new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({color:'#8b8f72'}),n)),o=new THREE.Object3D(),q=Array.from({length:n},(_,i)=>{const a=i*2.4,r=3.2*Math.sqrt(i/n);return [Math.cos(a)*r*1.25,Math.sin(a)*r*.75]})
  m.frustumCulled=false;this.sway=()=>{q.forEach(([x,z],i)=>{const dx=x-e.pos.x,dz=z-e.pos.z,d=Math.hypot(dx,dz)+.001,k=Math.max(0,1-d/1.15)*(.8+.35*Math.sin(this.t*3+i)),w=.14*Math.sin(this.t*1.6+x*1.4);o.position.set(x,0,z);o.rotation.set(dz/d*k*1.1,0,-dx/d*k*1.1-.18-w);o.scale.setScalar(.75+.4*((i*7)%10)/10);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.instanceMatrix.needsUpdate=true}}
 // ---- running ----
 get parts(){const P=this.P;return [P.root,...P.props,...P.cloths.map(c=>c.mesh),this.floor,this.fx.points,this.fx.blood.mesh]}
 hide(on){if(on){this.clear();for(const m of this.parts)m.visible=false;P_trail(this.P).visible=false}else for(const m of this.parts)m.visible=true;this.on=!on}
 clear(){this.thread.clear();inside(this.state,()=>this.F.reset());for(const m of this.bits){this.scene.remove(m);m.geometry?.dispose()}this.bits=[];this.speech.clear();for(const p of [...this.fx.pools,...this.fx.waves,...this.fx.lines])p.visible=false;for(const s of this.fx.s)s.life=0;this.fx.blood.clear();for(const g of this.P.ghosts)g.mesh.visible=false}
 wear(look){this.dress=look;this.P.redress(look)}
 play(name){this.name=name;this.again()}
 again(){const was=Fighter.world;Fighter.world=null;try{this.begin()}finally{Fighter.world=was}}
 begin(){
  const s=skillOf[this.name]||{},P=this.P,list=[this.name];if(s.branch==='Stealth'&&s.kind==='core')for(let k=s.needs;k;k=skillOf[k]?.needs)list.push(k);else if(s.branch==='Stealth')list.push('Silent Kill');if(!list.includes('Timed Block'))list.push('Timed Block');if(['Still Point','Fox Step','Iron Wrist','Known Habits','Unbroken Circle'].includes(this.name))list.push('Perfect Counter');if(s.branch==='Execution'&&s.kind==='core')for(let k=s.needs;k;k=skillOf[k]?.needs)list.push(k);else if(s.branch==='Execution'||this.name==='Trophy Hand')list.push('Ground Execution','Combat Execution')
  // One skill at a time, so nothing else gets the credit.
  this.state.skills=list;this.state.flags={};this.state.charge=0;this.clear();this.hide(false)
  inside(this.state,()=>{P.reset();P.stop?.(.01);P.draw(false);P.guard=0;P.fx.gone.value=0;P.hat.visible=true;P.crouch=false;this.place(-1.2,0);Object.assign(this.F,{freeze:0,slow:0,shake:0,zoom:0,silents:0,blood:0,tags:0,edge:0})})
  this.walk();this.aim.copy(X);this.low=this.run=this.ghost=this.pockets=false;this.mark=this.prompt=this.dark=this.lit=this.sway=this.pressed=null;this.show='';this.span=5;this.look.set(0,.8,0);this.ground('#7d7a70');this.fade=1
  this.most=inside(this.state,()=>({hp:P.maxHp,stamina:P.maxStamina}));this.script=(acts[this.name]||generic)(this);this.need=0;this.waited=0;this.over=0;if(!this.eyed){this.eyed=true;this.eye.copy(this.look);this.size=this.span}
 }
 go(){for(let i=0;i<40;i++){if(!this.script)return;const r=this.script.next();if(r.done){this.script=null;return}this.need=r.value;this.waited=0;if(typeof r.value==='number'?r.value>0:!r.value())return}}
 step(real){
  if(!this.name)return;this.t+=real;const was=Fighter.world,P=this.P,F=this.F;Fighter.world=null
  try{inside(this.state,()=>{
   if(this.script){this.waited+=real;if(!this.need||(typeof this.need==='number'?this.waited>=this.need:this.need()||this.waited>4))this.go()}else if((this.over+=real)>.7)return this.restart=true
   let dt=F.freeze>0?real*.04:real;F.freeze-=real;P.covered=false;F.update(dt);const w=this.run?99:0;if(w)P.walking=9
   P.update(dt,this.input,this.low,this.t,this.wind,F,this.aim);if(F.slow>0){F.slow-=real;dt*=.35}
   for(const e of [...F.enemies,...F.allies])e.update(dt*this.thread.pace(e),P,this.t,this.wind,F);F.shake=0
   if(this.dark)for(const e of this.dark)e.fx.gone.value=1;if(this.lit)for(const e of this.lit)e.fx.gone.value*=1-follow(.25,real);if(this.ghost)P.fx.gone.value+=(.72-P.fx.gone.value)*follow(.2,real)
   this.blue_=!!this.prompt&&F.blue(this.prompt);this.sway?.();this.fx.floor=.03;P.finish();for(const e of [...F.enemies,...F.allies])e.finish()
   this.lives=[P.exec,need()]
  })}finally{Fighter.world=was}
  if(this.restart){this.restart=false;this.again()}
  if(this.pressed&&(this.pressed.t-=real)<=0)this.pressed=null;for(const [e,s] of this.speech)if((s.t-=real)<=0)this.speech.delete(e)
  this.eye.lerp(this.look,follow(.35,real));this.size+=(this.span-this.size)*follow(.35,real)
 }
 // Camera, then everything that belongs to it.
 shoot(c,at,w,h,scale,dt){
  const unit=this.size/at.h*h,d=unit/(2*Math.tan(c.fov*PI/360)),p=.56,y=.3;c.aspect=w/h;c.near=Math.max(.5,d-14);c.far=d+24;c.position.set(this.eye.x+Math.sin(y)*Math.cos(p)*d,this.eye.y+Math.sin(p)*d,this.eye.z+Math.cos(y)*Math.cos(p)*d);c.lookAt(this.eye);c.setViewOffset(w,h,w/2-at.x,h/2-at.y,w,h);c.updateProjectionMatrix();c.updateMatrixWorld()
  this.scene.fog.near=d+6;this.scene.fog.far=d+20;this.fx.points.material.uniforms.scale.value=scale*.5/Math.tan(c.fov*PI/360);this.fx.update(this.F.freeze>0?dt*.25:dt,c)
 }
 // Prompts and small words over the fighters, in css pixels.
 words(c,w,h,box){
  const list=[];if(this.prompt?.attacking)list.push({e:this.prompt,ring:true});for(const [e,s] of this.speech)list.push({e,text:s.text});for(const e of this.F.alive)if(e.aware&&(e.hp<e.max||e.rank.skilled))list.push({e,bar:'■'.repeat(Math.ceil(Math.max(0,e.hp)))+'□'.repeat(Math.max(0,Math.ceil(e.max-Math.ceil(Math.max(0,e.hp)))))})
  while(this.tags.length<list.length||this.tags[0]?.parentNode!==box&&this.tags.length){if(this.tags.length&&this.tags[0].parentNode!==box){this.tags=[];continue}const t=document.createElement('div');t.className='tag';t.innerHTML='<b></b><span></span><u></u>';box.append(t);this.tags.push(t)}
  const r=box.getBoundingClientRect();this.tags.forEach((t,i)=>{const o=list[i];t.hidden=!o;if(!o)return;const v=o.e.pos.clone();v.y+=2.25*(o.e.size||1);v.project(c);t.style.transform=`translate(${(v.x+1)/2*w-r.left}px,${(1-v.y)/2*h-r.top}px)`
   const [b,s,u]=t.children;mark(b,o.ring&&{key:'F',left:Math.max(0,o.e.left/o.e.window),mark:this.mark||0,blue:this.blue_});s.hidden=!o.bar;u.hidden=!o.text;if(o.bar)s.textContent=o.bar;if(o.text)u.textContent=o.text})
 }
}
const P_trail=p=>p.trail.mesh
export const shown=n=>!!(acts[n]||generic)
