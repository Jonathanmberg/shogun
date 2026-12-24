// The Blind Bell. A monk with a temple bell where his head should be. He sees nothing and hears everything: a step, a cut, steel on steel.
// Stand still or creep for a breath and he has lost you. Then he strikes at the last place he heard you, and his back is yours: a cut that he did not hear coming counts twice.
// His great attack is the bell itself. The sound runs out from him in rings. Whoever moves while one passes is found by it.
import * as THREE from 'three'
import {blows} from './enemy.js'
import {wear} from './regalia.js'
import {glyphs} from './ascii.js'
import {S,CUT,SCHOOLS,teach} from './schools.js'
import {POSE} from './stances.js'
import {special,RED,BLUE} from './heaven.js'
import {lone,melt,keep} from './lone.js'
import * as sfx from './sfx.js'
const V=THREE.Vector3,PI=Math.PI,TAU=PI*2,rnd=(a,b)=>a+(b-a)*Math.random(),flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),{cutA,cutB,over,thrust}=blows
export const EARS={loud:2.4, // faster than this and he hears your feet (creeping never)
 quiet:1.05,                 // so long without a sound, and he has lost you
 back:2,                     // what a cut is worth that he did not hear coming
 ring:[7,8,9.2]}             // how fast the sound runs, in each part of the fight
const BRONZE='#6f7a55',GOLD='#ffd98a'
// ---------------- the bell ----------------
const shell=()=>{
 const l=[[.236,0],[.24,.012],[.232,.034],[.219,.05],[.213,.12],[.207,.2],[.198,.27],[.18,.33],[.142,.376],[.07,.4],[0,.404]].map(p=>new THREE.Vector2(...p)),body=new THREE.LatheGeometry(l,30)
 const rib=(y,r)=>new THREE.TorusGeometry(r,.0085,5,30).rotateX(PI/2).translate(0,y,0),studs=[];for(let j=0;j<3;j++)for(let i=0;i<24;i++){if(i%6===5)continue;const a=i/24*TAU+.13,y=.262+.03*j,r=.2-.0085*j*1.3;studs.push(new THREE.SphereGeometry(.0105,6,5).translate(Math.sin(a)*r,y,Math.cos(a)*r))}
 return [melt([body]),melt([rib(.05,.222),rib(.108,.216),rib(.238,.205),rib(.345,.172),...studs,...[0,PI].map(a=>new THREE.CylinderGeometry(.043,.043,.02,14).rotateX(PI/2).translate(0,.142,.214).rotateY(a)),new THREE.TorusGeometry(.058,.017,7,14,PI).translate(0,.395,0),...[1,-1].map(s=>new THREE.SphereGeometry(.026,8,6).translate(s*.062,.4,0))])]}
wear['set:Bell']=(K,f)=>{
 f.hat.visible=false;const [a,b]=shell(),at=[0,-.105,.004],bell=K.put('head',a,K.mat(BRONZE,{gap:.26,cell:[.02,.034]}),at,[.04,0,0]);K.put('head',b,K.glow('#b9a869',.4),[0,0,0],0,bell);f.bell_=bell
 // The torn end of the rope he hung on, and the beads of a man who prayed.
 K.strip('head',[.02,.33,-.02],.07,.62,'#8f7f58',{flare:.8,rows:9,a:.5});const bead=new THREE.SphereGeometry(.036,9,7),m=K.mat('#5b3a22',{gap:.2,cell:[.013,.022]});for(let i=0;i<19;i++){const u=i/19*TAU,x=Math.sin(u)*.2,z=Math.cos(u);K.put('spine003',bead,m,[x,.2-.2*Math.max(0,z)**1.2-.03*(1-Math.abs(z)),z*(z>0?.2:.15)+.012])}
 K.put('spine003',new THREE.TorusGeometry(.245,.05,5,26,PI*1.05).scale(1,1,.72),K.mat('#6b5527',{gap:.26}),[.02,-.05,.02],[0,.15,.75]);K.strip('spine003',[.13,.2,.13],.17,.66,'#6b5527',{flare:1.12,rows:9,a:.35});K.strip('hips',[-.08,.08,.14],.09,.6,'#4a3a1a',{flare:1.2,rows:9})
}
// ---------------- how he moves ----------------
const cup={left:[.24,-.05,.1]},O=(k,o)=>()=>CUT[k](o)
Object.assign(POSE,{
 // The cane feels the ground in front of him, and a hand lies on the bell to hear with.
 bellside:S([-.24,-.62,.34],[.02,-.62,.78],{drop:.05,turn:-.14,lean:.12,len:.24,wide:.16,...cup}),
 belltail:S([-.44,-.44,-.3],[.12,.02,1],{drop:.18,turn:-.9,lean:.14,len:.5,lead:'L',left:[.16,-.16,.42]}),
 bellhigh:S([-.24,.42,-.02],[-.08,.34,-.94],{drop:.09,turn:-.3,lean:-.1,lead:'L',len:.42,left:[.2,-.3,.4]}),
 bellpoint:S([-.36,-.2,-.24],[.09,-.05,1],{drop:.24,turn:-1,lean:.12,len:.56,lead:'L',left:[.2,-.18,.48]}),
 bellclash:S([-.3,-.4,.24],[-.1,.42,.9],{drop:.12,turn:-.35,len:.42,...cup}),
 belltalk:S([-.03,-.56,.34],[0,-1,.05],{drop:.02,lean:.12,len:.1,wide:.15,left:[.05,-.54,.33]}),
 // Lost: he stands bent over the cane and turns the bell.
 belllisten:S([-.16,-.58,.36],[0,-.9,.3],{drop:.1,turn:.1,lean:.3,len:.2,wide:.18,left:[.26,.0,.06]})})
SCHOOLS.Bell={clash:'bellclash',high:'bellhigh',side:'bellside',tail:'belltail',point:'bellpoint',one:true,away:'hop',
 a:[O('tsuki',{left:[.3,-.4,-.2]}),O('rise',{left:[.4,-.4,0]}),O('kesa',{left:[.34,-.5,.1]})],b:[O('liftL',{left:[.3,-.5,-.1]}),O('flat',{left:[.4,-.4,0]})],over:[O('men')],thrust:[O('reach')],charge:[O('tsuki',{left:cup.left})],
 walk:(e,dt,k)=>k.t%1.5<.95?{dir:k.round(e.side).addScaledVector(k.to,(k.far-3.9)*.5),speed:1.25}:null,sway:[.05,.8]}
const PIC={up:S([-.34,-.12,.12],[.16,.86,.5],{drop:.03,lean:-.06,len:.24,wide:.18,left:[.24,-.1,.1]}),far:S([-.6,.0,.06],[-.4,.9,.2],{drop:.05,turn:-.45,lean:-.06,len:.3,wide:.2,left:[.22,-.06,.1]}),hit:S([-.24,.06,.16],[.62,.7,.1],{drop:.1,turn:.12,lean:.1,len:.3,wide:.2,left:[.24,-.04,.1]})}
// ---------------- the sound ----------------
const TALL=.95
class Toll{
 constructor(scene,n=5){this.scene=scene;this.l=Array.from({length:n},()=>{const u={now:{value:0},rad:{value:1},k:{value:0}},m=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,90,1,true),glyphs(new THREE.MeshBasicMaterial({color:GOLD,side:THREE.DoubleSide,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}),{cell:[.085,.14],exact:true,gap:.1,uniforms:u,vertexHead:'uniform float rad;',vertex:`vSheet=vec2(uv.x*6.28318*rad,(uv.y-.5)*${TALL});`,fragmentHead:'uniform float now,k;',
   fragment:`{float y_=abs(vSheet.y)/${TALL/2};float w_=.5+.5*sin(vSheet.y*26.-now*30.);outgoingLight*=k*smoothstep(1.,.15,y_)*(.35+.9*w_*w_);if(hash(id+floor(now*14.))<.18)discard;}`}));m.visible=false;m.frustumCulled=false;scene.add(m);return {m,u,r:0,on:false}})}
 go(at,speed,far=15){const q=this.l.find(q=>!q.on)||this.l[0];Object.assign(q,{on:true,at:at.clone(),r:.3,speed,far,past:false});return q}
 // passed(q): it is going through you now.
 update(dt,P,passed){for(const q of this.l){if(!q.on)continue;q.r+=q.speed*dt;const d=flat(q.at,P.pos);if(!q.past&&q.r>=d){q.past=true;passed(q)}q.u.now.value+=dt;q.u.rad.value=q.r;q.u.k.value=Math.min(1,q.r*.9)*Math.min(1,(q.far-q.r)*.35);q.m.scale.set(q.r,TALL,q.r);q.m.position.set(q.at.x,q.at.y+1.15,q.at.z);q.m.visible=q.on=q.r<q.far}}
 clear(){for(const q of this.l)q.on=q.m.visible=false}
 dispose(){for(const q of this.l){this.scene.remove(q.m);q.m.geometry.dispose();q.m.material.dispose()}}
}
// ---------------- his ears ----------------
function ears(e,h){
 const {fight,P,fx,land}=h,ear={pos:P.pos.clone()},last=P.pos.clone(),toll=h.toll=new Toll(land.scene);let v=0,quiet=0,lost=false,miss=0,sway=0,swing=0,tap=0,seen=null,still=0
 const strike=(power=1)=>{swing=1.5*power;sfx.play('bell',{at:e,volume:.5+.45*power,rate:.62});fx.burst(new V(e.pos.x,e.pos.y+1.72,e.pos.z),{count:Math.round(18*power),color:GOLD,speed:3,fall:0,life:.4,size:.09})}
 const hear=()=>{ear.pos.copy(P.pos);quiet=0;if(!lost)return;lost=false;e.aimAt=null;e.stand_=null}
 const loud=()=>P.dead||!!h.noise||v>EARS.loud&&!P.crouch||!!P.move&&!(P.bite_>0)
 Object.assign(h,{strike,loud,hear,lost:()=>lost,speed:()=>v})
 // A cut out of the silence.
 const struck=e.struck;e.struck=function(d,from,o={}){if(!lost||o.lethal||this.dead!==undefined)return struck.call(this,d,from,o);hear();const r=struck.call(this,d*EARS.back,from,{...o,pierce:true});if(r==='hit'){fight.freeze=Math.max(fight.freeze,.09);fx.burst(fight.chest(this),{count:40,color:GOLD,speed:6,life:.5});this.stun(1)}return r}
 const pace=e.pace_;e.pace_=dt=>!lost||e.gathering?pace?.(dt):e.stand_==='belllisten'?{dir:e.dir,speed:0}:pace?.(dt)
 const choose=e.choose;e.choose=(p,f)=>{if(still>0)return;choose(p,f)}
 const update=e.update.bind(e);e.update=(dt,...a)=>{
  if(dt>0){v+=(Math.min(9,flat(P.pos,last)/dt)-v)*Math.min(1,dt*9);last.copy(P.pos)}
  const live=e.aware&&e.dead===undefined&&!e.kneels&&!P.dead,b=e.blow
  if(live&&!e.sig_){
   if(loud())hear();else if((quiet+=dt)>EARS.quiet&&!lost&&!e.attacking&&!e.opened){lost=true;e.aimAt=ear;miss=0;still=0}
   if(lost){
    // He struck at a noise that was not there any more, and the cane is in the ground.
    if(seen&&!b&&!e.pattern&&!e.opened){seen=null;if(flat(ear.pos,P.pos)>1.1){miss++;e.stun(1.35);still=0}}
    if(b)seen=b
    // Then he stands and listens, and asks the bell.
    if(miss&&!e.opened&&!e.move&&!e.gathering&&!(still>0)){still=1.7;miss=0;e.asks_=.75}
    if(still>0){still-=dt;e.stand_='belllisten';e.wait=Math.max(e.wait,.3);if(e.asks_>0&&(e.asks_-=dt)<=0){strike(.8);toll.go(e.pos,EARS.ring[(e.phase_||1)-1])}if(still<=0){e.stand_=null;const a=Math.atan2(P.pos.x-e.pos.x,P.pos.z-e.pos.z)+rnd(-1,1),r=rnd(2,4.5);ear.pos.set(e.pos.x+Math.sin(a)*r,P.pos.y,e.pos.z+Math.cos(a)*r)}}
   }else{seen=null;still=0}
  }else if(lost){lost=false;e.aimAt=null;still=0}
  h.noise=false;toll.update(dt,P,q=>{if(!live)return;const l=loud()||v>.9;if(l){hear();if(e.sig_)e.found_=true;sfx.play('bell',{volume:.55,rate:.9});fight.shake=Math.max(fight.shake,.16);fx.burst(fight.chest(P),{count:34,color:GOLD,speed:5,life:.5,size:.1});if(q.hurt)fight.hurt(e,e.damage({})*.8)}else sfx.play('soot_hum',{volume:.35,rate:1.6})})
  // The bell on his shoulders: it swings when it is struck and turns when he listens.
  if(e.bell_){sway+=dt*11;swing*=Math.exp(-dt*1.9);tap+=dt;e.bell_.rotation.x=.04+.2*swing*Math.sin(sway)+(lost?.12:0);e.bell_.rotation.z=.14*swing*Math.cos(sway*.8);e.bell_.rotation.y=lost?.85*Math.sin(tap*1.5):0}
  update(dt,...a)}
 const hurt=e.struck;e.struck=function(...a){const r=hurt.apply(this,a);if(r==='hit'||r==='killed')swing=Math.max(swing,1.1),sfx.play('bell',{at:this,volume:.4,rate:.8+Math.random()*.1});return r}
}
// ---------------- his great attack ----------------
const toll=h=>k=>{const {e,P,fx,fight}=k
 return {*run(n){
  yield*k.come(7.2);yield*k.room(5.6);k.light(.24,.45);h.land.trial('Stand still while the sound passes','He is blind. He hears you.')
  const list=[[1,1,'pass'],[1,1,1,'pass','ram'],[1,1,'pass',1,1,'ram']][n-1];let left=2
  for(const q of list){
   if(q===1){k.act([[0,PIC.up],[.2,PIC.far,'io'],[.42,PIC.hit,'in'],[.6,PIC.up,'out'],[6,PIC.up]],{grip:0});yield*k.wait(.4);h.strike(1.15);fight.shake=Math.max(fight.shake,.08);h.toll.go(e.pos,EARS.ring[n-1]).hurt=true;yield*k.wait(.72);continue}
   // It is over the ground now. Whoever moved, he knows where. Whoever did not: he runs at nothing.
   yield*k.wait(.55);const red=q==='ram',found=e.found_||h.speed()>1.2,run=red?1:.92
   if(!found&&!red){const a=k.angle()+PI+rnd(.7,1.1)*(Math.random()<.5?-1:1),p=k.near(a,3.6,2.4);e.aimAt={pos:p.clone()}}
   e.found_=false;k.tint(red?RED:BLUE);k.soon(red,run,null);if(!found&&!red&&k.w)k.w.soon=null
   yield*k.blows(red?special.charge(run,{run:11,big:true}):special.pass(run,{run:9,stick:0}),{tail:.3});e.aimAt=null;k.tint(k.ink)
   if(red){h.strike(1.3);fx.burst(k.chest(e,1.7),{count:40,color:GOLD,speed:6,life:.6})}}
  yield*k.wait(.1)},
  clear(){e.aimAt=null;e.found_=false},gone(){}}}
// ---------------- where he stands ----------------
function ground(c,h){
 const {land,P}=h,b=c.b,R=h.d.r-1.4,W='#4a3b2b',r=k=>{const n=Math.sin(k*91.7+c.X)*43758.5453;return n-Math.floor(n)}
 // The house the bell hung in. Nothing hangs in it now but the rope.
 c.at(0,-5.2,0);for(const x of [-1.7,1.7])for(const z of [-1.3,1.3]){b.box(x,0,z,.24,3.5,.24,W,[z*.05,0,-x*.03]);b.round?.(x,z,.2)}for(const y of [1.1,3.2])for(const z of [-1.3,1.3])b.box(0,y,z,3.9,.16,.16,W);for(const x of [-1.7,1.7])b.box(x,3.2,0,.16,.16,3,W);b.box(0,3.42,0,.26,.26,3.2,W)
 for(let i=0;i<4;i++){const s=i%2?1:-1;b.add(new THREE.BoxGeometry(4.9,.13,1.15),'#3b3a34',0,3.75+.3*(i>1),s*(.95-.5*(i>1)),[s*.55,0,0],.7)}b.add(new THREE.CylinderGeometry(.035,.03,.9,6),'#8f7f58',0,3,0,[.08,0,.05]);b.add(new THREE.CylinderGeometry(1.5,1.65,.24,18),'#57564e',0,.02,0,[0,0,0],.7)
 // Small bells all round on low strings: walk into them and he hears that too.
 const posts=[];for(let i=0;i<9;i++){const a=i/9*TAU+.35,x=Math.sin(a)*R,z=Math.cos(a)*R;if(Math.abs(x)<2.6&&z<-3)continue;c.at(x,z,a).post(0,0,1.25+.3*r(i),.05,W);posts.push([x,z,a]);for(let j=0;j<3;j++)b.add(new THREE.ConeGeometry(.06,.1,8,1,true),'#a8934f',-.28+.28*j,.86-.05*j,0,[0,0,0],.4,b.lit)}
 c.at(4.6,-6.6,.4).stoneLamp?.(true);c.at(-4.8,-6.4,-.3).stoneLamp?.(true);for(let i=0;i<5;i++){const a=2.2+i*.42;c.at(Math.sin(a)*(R+1.2),Math.cos(a)*(R+1.2),a+PI).add(new THREE.CapsuleGeometry(.16,.34,4,8),'#6c6a61',0,.3,0,[0,0,0],.7).add(new THREE.SphereGeometry(.14,9,7),'#6c6a61',0,.68,.02,[0,0,0],.7)}
 let t=0;h.tick=dt=>{t-=dt;if(!h.open||t>0||P.speed<.5)return;for(const [x,z] of posts)if(Math.hypot(P.pos.x-c.X-x,P.pos.z-c.Z-z)<.85){t=.7;h.noise=true;sfx.play('bell',{at:P,volume:.3,rate:2.4+.4*r(x)})}}
 h.gone=()=>{h.toll?.dispose();h.toll=null;land.trial(null)}
}
const LOOK={robe:'#2d2415',body:'#15110b',accent:'#6b5527',hat:'#4f5a3f',rim:'#b9a869',steel:'#f1e9cf',trail:'#e6cf8c',sleeve:1.1,set:'Bell',weapon:'katana',size:1}
export const bell={id:'bell',name:'The Blind Bell',sign:'梵鐘',land:'plains',r:13,points:4,from:0,task:'Find the blind bell',why:'On a hill in the plains, where nobody goes.',keep:'bell',
 letter:{title:'A torn page',to:'To whoever still walks at night',text:'There is a bell house on the hill where no road goes. The bell is not in it any more.\n\nHe has no eyes. He does not need them. My brother ran, and he had him after three steps. I stood still, and he walked past me so close that I could smell the bronze.\n\nWalk softly there.'},
 guard:'bellclash',pose:'belltalk',way:'neck',build:ground,
 make:h=>{const n=h.level(),e=h.fight.spawn({name:'The Blind Bell',hp:38+8*n,rest:[.6,1.15],pace:2.5,boss:true,skilled:true,armored:true,elite:true,look:LOOK,
   patterns:[[thrust(.66,{red:false,parry:false,reach:3.4,next:.3}),cutA(.5)],[cutB(.56,{next:.3}),thrust(.62,{red:false,parry:true,reach:3.5})],[cutA(.56,{next:.26}),cutB(.48,{next:.26}),cutA(.5)],[cutB(.54,{next:.3}),over(.82,{red:true,big:true})]]},h.c.X,h.c.Z,{aware:false,danger:0,yaw:0});e.home=new V(h.c.X,e.pos.y,h.c.Z);teach(e,'Bell');e.kuso_=true;return e},
 begin:(e,h)=>{const n=h.level();lone(e,h.fight,{school:'Bell',n,hard:.1+.05*n,haste:1+.02*n,strings:[1,2],tired:1,great:toll(h),first:[7,9],gap:[12,16],hurt:[.95,1.3]});ears(e,h);h.land.trial('Be quiet and he loses you','He is blind. He hears you.')},
 prize:h=>{h.land.trial(null);keep('bell')}}
