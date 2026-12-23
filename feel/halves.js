// Past half health every commander changes one rule of his own ground. What he does is always shown before it lands.
import * as THREE from 'three'
import {special} from './heaven.js'
import {Builder} from './structures.js'
import {move} from './fighter.js'
import {POSE} from './stances.js'
import {CUT} from './schools.js'
const V=THREE.Vector3,PI=Math.PI,rnd=(a,b)=>a+(b-a)*Math.random()
const flip=move([[.5,'OverhandThrow',.1,.8],[.25,'Sword_Idle',0,.25]],{grip:0,fade:.12}),strike=move([[.4,'Sword_Regular_C',.25,.545],[.15,'Sword_Regular_C',.56,.75],[.35,'Sword_Idle',0,.35]],{fade:.15})
// The same made of his own pictures (schools.js): the thumb of his free hand sends the coin up; both blades go up and come down.
const drawn=(e,L,keys)=>({segments:[[L,'Sword_Idle',0,L]],length:L,fade:.08,grip:0,pair:!!e.school.pair,sweep:null,keys})
const flips=e=>{const g=POSE[e.school?.side];return !g?flip:drawn(e,.8,[[0,g],[.13,{...g,left:[.2,-.62,.34],lean:.08},'out'],[.2,{...g,left:[.26,-.06,.5],lean:-.12},'out'],[.5,{...g,left:[.28,-.1,.48],lean:-.1}],[.8,g]])}
const strikes=e=>{const s=e.school,g=POSE[s?.side];if(!g)return strike;const [a,b,c]=CUT.cleave({wide:.42,len:.6});return drawn(e,.95,[[0,g],[.38,a,'out'],[.5,b,'in'],[.62,c,'out'],[.95,g]])}
const up=(p,y=.1)=>p.clone().setY(p.y+y)
// Each one returns what runs every frame while he is low, and what puts the world back.
const turns={
 // The coin decides. Wherever it lands, the blow falls.
 Greed(c,e,k){
  const {fight,P,fx,scene,H}=k;let coins=[],n=0;const gold=new THREE.MeshBasicMaterial({color:'#ffd45a'}),disc=new THREE.CylinderGeometry(.17,.17,.04,14)
  const toss=late=>{const m=new THREE.Mesh(disc,gold),a=rnd(0,6.283),r=rnd(.2,1.5),x=P.pos.x+P.vel.x*.5+Math.sin(a)*r,z=P.pos.z+P.vel.z*.5+Math.cos(a)*r;scene.add(m);coins.push({m,t:-late,from:fight.chest(e),to:new V(x,H(x,z)+.06,z),beat:0})}
  return {
   choose(){if(++n%2)return false;const far=e.hp<e.max*.28?2:1;e.play(flips(e));e.wait=3;for(let i=0;i<far;i++)toss(.16+i*.35);return true},
   tick(dt){for(const q of coins){q.t+=dt;const T=.95,u=Math.min(1,Math.max(0,q.t/T));q.m.visible=q.t>0;q.m.position.lerpVectors(q.from,q.to,u);q.m.position.y+=4.2*4*u*(1-u)*.5;q.m.rotation.x+=dt*(u<1?22:0);if(u>=1)q.m.rotation.x=0
     if(q.t>0){q.beat-=dt;if(q.beat<=0){q.beat=.07;fx.burst(up(u<1?q.m.position:q.to,.12),{count:u<1?2:3,color:'#ffd45a',speed:u<1?.3:.8,up:u<1?0:1.6,fall:u<1?.5:.2,life:.5,size:.11})}}
     if(u>=1&&!q.down){q.down=true;fx.burst(up(q.to,.1),{count:26,color:'#ffd45a',speed:3,up:2,life:.5});const go=()=>{if(e.dead!==undefined||P.dead)return;e.begin(special.leap({low:.3,air:.55,up:3.4,reach:2.3,stick:coins.filter(o=>!o.down).length?.2:1.4,at:q.to}))};if(!e.blow)go();else{q.again=go}}
     if(q.again&&!e.blow&&!e.opened){q.again();q.again=null}
     if(q.t>3.2&&!q.again){scene.remove(q.m);q.gone=true}}
    coins=coins.filter(q=>!q.gone)},
   busy:()=>coins.length>0,
   off(){for(const q of coins)scene.remove(q.m);coins=[]}}
 },
 // He beats the drum and thirty-one graves listen.
 Wrath(c,e,k){
  const {fight,fx}=k,at=new V(c.X-4.6,0,c.Z-7.2);at.y=k.H(at.x,at.z);let men=[],clock=24,beats=0,next=0,calls=0
  const alive=()=>men.filter(m=>m.dead===undefined&&fight.enemies.includes(m))
  return {
   tick(dt){clock+=dt;if(clock>24&&!beats&&calls<3&&alive().length<1&&!e.blow){clock=0;beats=3;next=.1;calls++;if(!e.move)e.play(strikes(e))}
    if(beats&&(next-=dt)<=0){next=.62;beats--;for(let j=0;j<44;j++){const w=j/44*6.283;fx.burst(up(at,1.1),{count:1,color:j%3?'#c9a078':'#ff8a5c',speed:2,dir:new V(Math.sin(w)*6.4,.3,Math.cos(w)*6.4),up:0,fall:.4,life:.7,size:.13})}fight.shake=Math.max(fight.shake,.14)
     const i=Math.floor(rnd(0,30)),s=i%2?1:-1,row=i>>1,x=c.X+s*(6+1.7*(row%3)),z=c.Z-6.6+Math.floor(row/3)*2.4+.9,m=fight.spawn('Hollow Guard',x,z,{aware:true,danger:0});m.emerge();m.group='dead';m.wait=1.6+(2-beats)*1.1;fx.burst(new V(x,k.H(x,z)+.2,z),{count:34,color:'#8a7253',speed:3,up:3,life:.8});men.push(m)}},
   busy:()=>beats>0,
   off(){for(const m of alive())m.die();men=[];beats=0;clock=24;calls=0}}
 },
 // He wears you. So do three others. The grass only bends for one of them.
 Envy(c,e,k){
  const {fight,P,fx,world}=k,trace=world.u.unseen.value;let clock=99,on=0,others=[],hp=0,hit=0
  const shed=()=>{for(const o of others)if(fight.enemies.includes(o)){fight.puff(o,36);o.remove();fight.enemies.splice(fight.enemies.indexOf(o),1)}others=[];if(on){on=0;trace.y=0;e.untold=0;e.redress(e.rank.look);fight.puff(e,50);clock=0}}
  const become=()=>{
   on=11;hp=e.hp;hit=0;e.untold=.5;fight.puff(e,80);e.redress({...P.look_});const a=rnd(0,6.283),mine=Math.floor(rnd(0,4))
   for(let i=0;i<4;i++){const b=a+i*PI/2,x=P.pos.x+Math.sin(b)*4.4,z=P.pos.z+Math.cos(b)*4.4;if(i===mine){if(world.open(x,z)){e.pos.set(x,k.H(x,z),z);e.sure=null;for(const q of e.cloths)q.first=true}e.wait=rnd(2.6,4);continue}
    const o=fight.spawn({...e.rank,boss:false,skilled:false,armored:false,sin:null,hp:.1,look:{...P.look_}},x,z,{aware:true,danger:0});o.fake=true;o.name=e.name;o.wait=999;o.onDeath=()=>{fight.puff(o,60);o.dead=9;e.wait=Math.min(e.wait,.25);const d=e.pos.distanceTo(P.pos);if(d>3.5)e.pos.lerp(P.pos,1-3.2/d)};others.push(o)}
  }
  return {
   hold:()=>on>0&&e.wait>0,
   tick(dt){clock+=dt;if(!on){if(clock>15&&!e.move&&!P.dead)become();return}
    on-=dt;trace.set(e.pos.x,e.move?.9:1,e.pos.z);e.foot_=(e.foot_||0)-dt;if(e.foot_<=0){e.foot_=.3;fx.ring(up(e.pos,.07),'#c4cfa8',.95,.45);fx.burst(up(e.pos,.06),{count:5,color:'#a9bd7c',speed:1.1,up:1,fall:2.2,life:.6,size:.11,spread:.35})}
    if(e.hp<hp||e.opened||on<=0)shed()},
   busy:()=>on>0,
   off(){shed();trace.y=0;clock=99}}
 },
 // Every time he comes down, the stage gets smaller.
 Gluttony(c,e,k){
  const {fight,P,fx,world}=k,W=17/6,D=14/5,cells=[];for(let i=0;i<6;i++)for(let j=0;j<5;j++)cells.push({x:c.X-8.5+W*(i+.5),z:c.Z-7+D*(j+.5),far:Math.hypot((i-2.5)/2.5,(j-2)/2),state:0,t:0});const Y=k.H(c.X,c.Z)
  const inside=p=>Math.abs(p.x-c.X)<8.4&&Math.abs(p.z-c.Z)<6.9,of=p=>cells[Math.max(0,Math.min(5,Math.floor((p.x-c.X+8.5)/W)))*5+Math.max(0,Math.min(4,Math.floor((p.z-c.Z+7)/D)))],safe=p=>cells.filter(q=>q.state<2).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0]
  const hole=q=>{q.state=2;const b=new Builder(world,'hole'+cells.indexOf(q));b.frame(q.x,q.z,0,Y);for(let i=0;i<7;i++)for(const s of [-1,1]){const l=rnd(.15,.6);b.box(-W/2+.2+i*.4,-.1,s*(D/2-l/2),.36,.1,l,i%3?'#7a4e3d':'#5d4632',[s*rnd(.1,.35),0,0])}b.finish()
   const m=new THREE.Mesh(new THREE.PlaneGeometry(W-.04,D-.04).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:'#000'}));m.position.set(0,Y+.015,0).add(new V(q.x,0,q.z));b.group.add(m);q.b=b
   fx.burst(new V(q.x,Y+.2,q.z),{count:50,color:'#a97a5c',speed:4,up:4,life:.9,spread:1.2,size:.13});fight.shake=Math.max(fight.shake,.16)}
  const contact=e.onContact;let on=false;e.onContact=m=>{contact(m);if(!on||!(m.slam||m.quake))return
   // Never under your feet: the cell you stand on and the ones touching it stay whole for this slam.
   const left=cells.filter(q=>q.state===0&&Math.hypot(q.x-P.pos.x,q.z-P.pos.z)>3.1),n=Math.min(2,left.length-10);left.sort((a,b)=>b.far*3-Math.hypot(b.x-e.pos.x,b.z-e.pos.z)*.35-(a.far*3-Math.hypot(a.x-e.pos.x,a.z-e.pos.z)*.35)).slice(0,Math.max(0,n)).forEach((q,i)=>{q.state=1;q.t=1.3+.25*i})}
  return {
   start(){on=true;e.pits_=cells;const l=cells.filter(q=>q.state===0&&q.far>1.3&&Math.hypot(q.x-P.pos.x,q.z-P.pos.z)>3.1);l.slice(0,4).forEach((q,i)=>{q.state=1;q.t=1.3+.2*i})},
   tick(dt){
    for(const q of cells)if(q.state===1){q.t-=dt;if(Math.random()<dt*40)fx.burst(new V(q.x+rnd(-1.3,1.3),Y+.1,q.z+rnd(-1.3,1.3)),{count:2,color:'#d9b48a',speed:1,up:1.6,fall:2,life:.5});if(Math.floor(q.t*7)!==q.beat){q.beat=Math.floor(q.t*7);fx.ring(new V(q.x,Y+.06,q.z),'#ff3326',1.35,.16)}if(q.t<=0)hole(q)}
    const deep=p=>{if(!inside(p))return null;const q=of(p);return q.state===2&&Math.abs(p.x-q.x)<W/2-.3&&Math.abs(p.z-q.z)<D/2-.3?q:null}
    const g=e.pos,q=deep(g);if(q&&!(e.lift>.3)){const s=safe(g),d=new V(s.x-g.x,0,s.z-g.z);g.addScaledVector(d.normalize(),dt*7)}
    if(!P.dead&&!(P.dashing>0)&&!(P.safe>0)&&deep(P.pos)){const s=safe(P.pos);fx.burst(up(P.pos,.2),{count:40,color:'#5d4632',speed:3,up:3,life:.6});fight.hurt({pos:P.pos.clone(),rank:{}},.8);if(!P.dead){P.pos.set(s.x,Y,s.z);P.sure=null;P.safe=1.3;for(const k_ of P.cloths)k_.first=true}}},
   always:true,
   off(){on=false;for(const q of cells){q.b?.remove();q.b=null;q.state=0}}}
 },
 // The sea comes in over the sand. He is somewhere in it, and the water moves first.
 Sloth(c,e,k){
  const {world,fx}=k,tide=world.u.tide;let drop=0,lv=0
  return {
   tick(dt){lv=Math.min(1,lv+dt/5);tide.value=k.high*lv*lv*(3-2*lv);const b=e.blow,show=e.opened||e.move&&!b||(b&&e.t>b.contact-.1),want=lv>.75&&!show&&!(e.fx.flash.value>.3)?.95:0;e.fx.gone.value+=(want-e.fx.gone.value)*Math.min(1,dt*(want?9:22));e.untold=lv>.75?.3:0
    drop-=dt;if(lv>.5&&drop<=0){const draw=b&&e.t<b.contact;drop=draw?.1:.85;world.ripple(e.pos.x+(draw?rnd(-.5,.5):0),e.pos.z+(draw?rnd(-.5,.5):0));if(draw)fx.burst(new V(e.pos.x,tide.value+.05,e.pos.z),{count:5,color:'#dff4ff',speed:1.4,up:1.4,life:.4,size:.09})}},
   rest(){e.untold=0},
   off(){lv=0;tide.value=0;e.fx.gone.value=0;e.untold=0}}
 },
 // She puts her hand over the lantern. What is left of her is on the snow.
 Lust(c,e,k){
  const {world,fx,fight}=k;let dark=0,rest=1.5,hp=0,flat=null;const ink=new THREE.MeshBasicMaterial({color:'#000000',side:THREE.DoubleSide,fog:false})
  // The light comes from behind her, so she lies on the snow pointing at you. Every limb and the blade are in it.
  const draw=()=>{if(!flat){flat=new THREE.InstancedMesh(new THREE.CircleGeometry(1,12).rotateX(-PI/2),ink,90);flat.frustumCulled=false;flat.renderOrder=2;k.scene.add(flat)}
   const B=e.bone,p=n=>B[n]?.getWorldPosition(new V()),L=[['head','neck',.17,.1],['neck','spine003',.1,.2],['spine003','spine001',.22,.2],['spine001','hips',.2,.24],['hips','thighL',.24,.22],['hips','thighR',.24,.22],['thighL','shinL',.2,.22],['thighR','shinR',.2,.22],['shinL','footL',.2,.16],['shinR','footR',.2,.16],['upper_armL','forearmL',.11,.1],['forearmL','handL',.12,.07],['upper_armR','forearmR',.11,.1],['forearmR','handR',.12,.07]],m=new THREE.Matrix4();let n=0
   const dot=(v,r)=>{if(n>=90)return;const y=e.pos.y,h=Math.max(0,v.y-y),x=v.x+h*.75,z=v.z+h*.95,g=k.H(x,z);m.makeScale(r,1,r*1.15).setPosition(x,g+.05,z);flat.setMatrixAt(n++,m)}
   for(const [a,b,r,q] of L){const A=p(a),C=p(b);if(!A||!C)continue;for(let i=0;i<4;i++){const t=i/4;dot(A.clone().lerp(C,t),r+(q-r)*t)}}
   const s=e.sword?.parent;if(s)for(let i=0;i<14;i++)dot(new V(0,0,.1+i*.075).applyQuaternion(s.quaternion).add(s.position),.045)
   flat.count=n;flat.instanceMatrix.needsUpdate=true;flat.visible=true}
  const bare=()=>{if(!dark)return;dark=0;rest=8;e.hide(false);if(flat)flat.visible=false;world.flood=1;e.untold=0;fx.ring(up(e.pos),'#ffcf8a',4,.5);fx.burst(fight.chest(e),{count:40,color:'#ffcf8a',speed:2.5,life:.7})}
  return {
   tick(dt){if(!dark){rest-=dt;e.fx.gone.value*=1-Math.min(1,dt*14);if(rest<=0&&!e.move){dark=13;hp=e.hp;world.flood=1.5;fx.burst(fight.chest(e),{count:30,color:'#ffcf8a',speed:1,fall:2,life:.5})}return}
    dark-=dt;e.untold=.45;e.fx.gone.value+=(1-e.fx.gone.value)*Math.min(1,dt*5);e.hush_=dark<12.5;if(e.hush_){e.hide(true);draw()}if(e.opened||e.hp<hp||dark<=0){e.hush_=false;bare()}},
   busy:()=>dark>0,
   off(){bare();e.hush_=false;if(flat){k.scene.remove(flat);flat.geometry.dispose();flat=null}e.fx.gone.value=0;world.flood=1;rest=1.5}}
 },
 // The same cut. He shows you the same sign first.
 Pride(c,e,k){
  const {fight,fx,world}=k;let t=-1,n=0
  return {
   choose(){if(n++%4)return false;t=0;e.wait=9;return true},
   tick(dt){if(t<0)return;t+=dt;e.wait=9;if(e.move&&!e.blow&&!e.opened)t=Math.min(t,.1);e.still_=true;e.raised=Math.min(1,(e.raised||0)+dt*2);fight.hold=true;if(t<.5&&e.pos.distanceTo(k.P.pos)<5.5){const d=e.pos.clone().sub(k.P.pos).setY(0).normalize(),q=e.pos.clone().addScaledVector(d,dt*7);if(world.open(q.x,q.z)&&q.distanceTo(e.home)<11)e.pos.copy(q)}
    if(t>1.25){t=-1;e.raised=0;e.still_=false;fight.hold=false;e.wait=1;e.begin(special.charge(.75,{run:10,parry:true}))}},
   busy:()=>t>=0,
   off(){if(t>=0){fight.hold=false;e.still_=false;e.raised=0}t=-1;n=0}}
 }
}
export function half(land,c,e,s){
 const {fight,player:P,effects:fx,world}=land,H=(x,z)=>world.height(x,z),k={fight,P,fx,world,scene:land.scene,H,high:H(c.X,c.Z)+.42},make=turns[s.sin];if(!make)return
 const it=make(c,e,k),first=e.choose?.bind(e)||(()=>e.begin()),step=e.update,gone=e.remove;let on=false
 const off=()=>{if(on){on=false;it.off()}}
 e.choose=p=>{if(on&&it.hold?.())return;if(on&&it.choose?.(p))return;first(p)}
 e.update=(dt,...a)=>{const want=!!e.low&&e.aware&&e.dead===undefined&&!P.dead;if(want&&!on){on=true;it.start?.()}else if(!want)off();if(on){if(!e.sig_||it.always)it.tick(dt);else it.rest?.(dt)}step(dt,...a)}
 // A great attack (signature.js) and a trick of his never run into each other.
 e.trick_=()=>on&&!!it.busy?.()
 e.remove=()=>{off();gone()}
 return it
}
