// The eight masters. There was one of them in every land once, and each of them had students. The Shogun took the students. The masters are still
// standing where their schools stood, and each of them waits for somebody who is better (Jonathan, 2026-12-24: "why doesnt he have a voice or whatever
// right. must be some story to it so you know hes different", "you should have to search for him for them to come up").
// So: you choose him on the map, you find what is left of his school, you do the one thing he answers to, and he comes. He says who he is, the blades
// meet, and he has one great attack nobody else has. Who they look like and where they stand is in more.js.
import * as THREE from 'three'
import {glyphs} from './ascii.js'
import {charger} from './charger.js'
import {crescent,firewall} from './bigfx.js'
import {special,RED} from './heaven.js'
import {CUT,S} from './schools.js'
import {PIC,front} from './signature.js'
import {lone} from './lone.js'
import * as sfx from './sfx.js'
const V=THREE.Vector3,PI=Math.PI,TAU=PI*2,Z=new V(0,0,1),Y=new V(0,1,0),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),ONE=new V(1,1,1),NONE=new THREE.Matrix4().makeScale(0,0,0)
const rnd=(a,b)=>a+(b-a)*Math.random(),clamp=u=>Math.max(0,Math.min(1,u)),smooth=u=>{u=clamp(u);return u*u*(3-2*u)},big={wide:.42,len:.6}
const lit=(color,cell=[.05,.08],gap=.6,o={})=>glyphs(new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide}),{cell,space:'rest',gap,...o})
const put=(box,o)=>{o.visible=false;o.frustumCulled=false;box.add(o);return o}
// ---------------- the great attacks (k: signature.js) ----------------
// The Basket. He plays. Every note is a ring that comes at you (block), in the time he plays them in. Then he breathes in, and the last note is a long one (dash).
const PLAY=S([-.5,-.78,.06],[-.25,-.9,.3],{drop:.02,turn:.05,lean:.1,len:.14,wide:.12,left:[.06,-.32,.3]})
const flute=k=>{
 const {e,fx,box,P}=k,R=Array.from({length:8},()=>put(box,crescent(k.ink))),pipe=put(box,new THREE.Mesh(new THREE.CylinderGeometry(.017,.024,.64,8),lit('#c9a05a',[.03,.05])));let nr=0,on=false
 const lips=(r=.24)=>front(e,r,1.42*(e.size||1))
 const ring=(red,rate)=>{
  const l=(red?[-.32,0,.34]:[0]).map(y=>({m:R[nr++%8],y})),d=k.to(),p=lips(.6);sfx.play(red?'note_long':'note',{at:e,volume:red?1.1:.9,rate,jitter:0});fx.burst(lips(.5),{count:red?40:16,color:red?RED:k.ink,speed:2.6,up:.5,fall:0,life:.6,size:.12,dir:d})
  const o={k:red?.95:.7,red,big:red,front:.5,wide:red?2.6:1.5,life:red?1.35:1.2,draw(dt,s){const g=.55+s.t*(red?1.5:.75);for(const q of l){q.m.visible=true;q.m.material.color.set(red?RED:k.ink);q.m.position.set(s.p.x,P.pos.y+1.15+q.y+.04*Math.sin(s.t*30),s.p.z);q.m.rotation.y=Math.atan2(s.v.x,s.v.z);q.m.scale.setScalar(g)}},
   met(){for(const q of l)q.m.visible=false;this.gone=true},hit(){for(const q of l)q.m.visible=false;this.gone=true},off(){for(const q of l)q.m.visible=false}}
  return red?k.shoot({p,v:d.multiplyScalar(10),...o}):k.throwAt(p,10,o)}
 return {
  *run(n){
   yield*k.come(7.6);yield*k.room(6);k.light(.38,.35);k.act([[0,PLAY],[.35,PLAY],[14,{...PLAY,lean:.16}]],{grip:0});on=true;const fly=()=>(k.far()-1.2)/10
   // The gaps between his notes. The same song every time, a little longer in every part.
   const song=[[.75,.68,.68,1.1],[.7,.6,.6,.95,.6],[.65,.55,.55,.85,.42,.42]][n-1],pitch=[.62,.7,.62,.78,.7,.62]
   for(const [i,t] of song.entries()){k.soon(false,t+fly());yield*k.wait(t);ring(false,pitch[i%6])}
   yield*k.wait(.55)
   for(let i=0;i<(n>2?2:1);i++){k.light(.24,.55);k.tint(RED);const t=i?.8:1.15;k.soon(true,t+fly());yield*k.wait(t,dt=>{const a=rnd(0,TAU),q=lips(.3).add(new V(Math.sin(a)*1.5,rnd(-.6,.9),Math.cos(a)*1.5));if(Math.random()<dt*50)fx.burst(q,{count:1,color:RED,speed:.1,dir:lips(.3).sub(q).multiplyScalar(26),up:0,fall:0,life:.4,size:.13})});ring(true,.5)}
   yield*k.wait(.75);on=false},
  draw(){pipe.visible=on&&!!k.w;if(!pipe.visible)return;const p=lips(.2),d=new V(Math.sin(e.yaw),-.75,Math.cos(e.yaw)).normalize();pipe.position.copy(p).addScaledVector(d,.3);pipe.quaternion.setFromUnitVectors(Y,d.negate())},
  clear(){on=false;pipe.visible=false}}}
// Ten Swords. The nine on his back go up, and come down all round you. He goes from one to the next and throws them (block). Then he comes with his own (dash).
const ten=k=>{
 const {e,fx,fight,box}=k,steel=lit('#eef4f7',[.035,.06],.7),dark=lit('#8d6b3a',[.03,.05],.5),B=Array.from({length:9},()=>{const g=new THREE.Group();g.add(new THREE.Mesh(new THREE.BoxGeometry(.045,1.05,.014).translate(0,.52,0),steel),new THREE.Mesh(new THREE.BoxGeometry(.13,.02,.06).translate(0,1.05,0),dark),new THREE.Mesh(new THREE.BoxGeometry(.034,.28,.03).translate(0,1.2,0),dark));for(const m of g.children)m.frustumCulled=false;return {g:put(box,g),is:'',t:0,to:new V(),a:0}})
 return {
  *run(n){
   yield*k.room(5.6);k.light(.38,.35);k.act([[0,PIC.drag],[.3,PIC.drag],[.55,PIC.aloft,'in'],[1.6,PIC.aloft]]);yield*k.wait(.5)
   const N=[4,6,8][n-1],at=k.round(N,4.5,3.1)
   for(let i=0;i<N;i++){const b=B[i],q=at[i].p;b.is='up';b.t=-.05*i;b.a=rnd(-.3,.3);b.to.copy(q);b.g.position.set(e.pos.x-Math.sin(e.yaw)*.3,e.pos.y+1.2,e.pos.z-Math.cos(e.yaw)*.3)}
   for(let i=0;i<3;i++)sfx.play('sword_draw',{at:e,volume:.8,rate:1.1+.12*i,delay:.07*i});fx.burst(k.chest(e),{count:40,color:k.ink,speed:5,up:4,life:.6,size:.12});yield*k.wait(.95+.07*N)
   const list=B.slice(0,N),times=Math.min(N,[3,4,6][n-1])
   for(let i=0;i<times;i++){
    // The one that is furthest from where he is now, so you have to look for him.
    const l=list.filter(b=>b.is==='in').sort((x,y)=>y.to.distanceTo(e.pos)-x.to.distanceTo(e.pos)),b=l[Math.min(l.length-1,i%2)];if(!b)break
    const T=i?.3:.42,t=.4;k.soon(false,T+t+3.2/15);sfx.play('boss_leap',{at:e,volume:.45,rate:1.3});yield*k.travel(k.good(b.to.x,b.to.z)?b.to:e.pos.clone(),T,{up:.55,keys:[[0,PIC.sink],[T*.5,PIC.over],[T,PIC.drag]]})
    k.swing(CUT[i%2?'flatL':'cleave'](big),t);sfx.play('stab_out',{at:e,volume:.6,rate:1.2});b.is='held';fx.burst(b.to.clone().setY(b.to.y+.2),{count:16,color:'#cbb48c',speed:2.4,up:2,life:.5,size:.1});yield*k.wait(t)
    b.is='shot';sfx.play('knife',{at:e,volume:1,rate:.75})
    k.throwAt(front(e,1,1.25),15,{k:.75,front:.6,wide:1.2,life:1,draw(dt,s){b.g.visible=true;b.g.position.set(s.p.x,s.p.y,s.p.z);b.g.quaternion.setFromUnitVectors(Y,s.v.clone().normalize().negate());b.g.rotateX(s.t*26)},met(){this.gone=true;fx.burst(k.chest(),{count:26,color:'#ffffff',speed:7,up:2,life:.5,size:.1})},hit(){this.gone=true},off(){b.is='';b.g.visible=false}})
    yield*k.wait([.3,.24,.18][n-1])}
   k.light(.24,.5);k.tint(RED);yield*k.come(7);k.soon(true,1.5);yield*k.wait(.3,dt=>k.gather(dt,RED,.9));yield*k.blows(special.leap({low:.5,air:.72,up:3.4,reach:3}));yield*k.wait(.1)},
  draw(dt){for(const b of B){if(!b.is){b.g.visible=false;continue}b.t+=dt
   if(b.is==='up'){b.g.visible=b.t>0;if(b.t>0){b.g.position.y+=dt*(5+34*b.t);b.g.rotation.set(0,b.a,b.a);if(b.t>.55){b.is='down';b.t=0}}}
   else if(b.is==='down'){const u=clamp(b.t/.3);b.g.visible=true;b.g.position.set(b.to.x,b.to.y-.28+(1-u*u)*11,b.to.z);b.g.rotation.set(b.a,b.a*3,b.a*.6);if(u>=1){b.is='in';sfx.play('sword_drop',{at:{pos:b.to},volume:.8,rate:.8});fx.burst(b.to.clone().setY(b.to.y+.15),{count:18,color:'#cbb48c',speed:3,up:2.4,life:.5,size:.11});fight.shake=Math.max(fight.shake,.05)}}
   else if(b.is==='held')b.g.visible=false}},
  clear(){for(const b of B)if(b.is){if(b.g.visible)fx.burst(b.g.position.clone().setY(b.g.position.y+.6),{count:14,color:'#dfe9ee',speed:3,up:.6,life:.5,size:.1});b.is='';b.g.visible=false}}}}
// The Antlers. He blows the horn, and what was hunted in this wood comes out of the dark (block). The last one is red, and it does not stop for a sword (dash).
const antler=(()=>{let g=null;return ()=>{if(g)return g;const l=[],up=(x,y,z,len,rz,rx=0,r=.016)=>{const c=new THREE.CylinderGeometry(r*.55,r,len,5).translate(0,len/2,0);c.applyMatrix4(new THREE.Matrix4().compose(new V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,0,rz)),ONE));l.push(c)}
 for(const s of [1,-1]){up(.05*s,0,0,.34,-.55*s,-.25,.022);up(.225*s,.28,-.08,.42,-.12*s,-.1,.02);up(.27*s,.66,-.13,.3,.35*s,.1);up(.14*s,.16,-.04,.26,-.05*s,.75);up(.245*s,.42,-.1,.28,-.85*s,.35);up(.26*s,.6,-.13,.24,-.7*s,-.3)}return g=l}})()
const herd=k=>{
 const {e,fx,box,P}=k,D=[];let nd=0
 const make=()=>{const pale=lit(k.ink,[.036,.058],.42),h=charger(box,{size:.96}),[tr,cl,sa,neck,tail]=h.root.children[0].children;cl.visible=sa.visible=neck.children[1].visible=neck.children[2].visible=false;tail.scale.setScalar(.34);h.root.traverse(o=>{if(o.isMesh){o.material=pale;o.castShadow=o.receiveShadow=false;o.frustumCulled=false}})
  for(const g of antler()){const m=new THREE.Mesh(g,pale);m.frustumCulled=false;m.position.set(0,.76,.42);neck.add(m)}h.root.visible=false;h.pale=pale;D.push(h)}
 const send=(red,a)=>{const h=D[nd++%D.length],p=new V(P.pos.x+Math.sin(a)*14.5,P.pos.y+1,P.pos.z+Math.cos(a)*14.5),v=13;h.pale.color.set(red?RED:k.ink);h.root.scale.setScalar(red?1.22:.96);h.p=Math.random();sfx.play('gallop',{at:{pos:p.clone().lerp(P.pos,.45)},volume:red?1.3:1,rate:red?.85:1.05})
  k.throwAt(p,v,{red,big:red,k:red?1:.75,front:1,wide:red?1.3:1.1,life:2.1,home:1.1,draw(dt,s){h.root.visible=true;h.speed=9.4;h.at(s.p.x,k.H(s.p.x,s.p.z),s.p.z,Math.atan2(s.v.x,s.v.z));h.tick(dt);if(Math.random()<dt*70)fx.burst(new V(s.p.x+rnd(-.3,.3),s.p.y+rnd(-.8,.8),s.p.z+rnd(-.3,.3)),{count:1,color:red?RED:k.ink,speed:.4,up:.4,fall:-.2,life:.6,size:.12})},
   // Met with the blade it comes apart, and what is left runs on through you.
   met(){fx.burst(k.chest(),{count:70,color:k.ink,speed:8,up:2,fall:1,life:.8,size:.12,spread:.6});h.root.visible=false;this.gone=true},hit(){fx.burst(k.chest(),{count:40,color:red?RED:k.ink,speed:6,up:2,life:.7,size:.12})},off(){h.root.visible=false}});return 13.3/v}
 return {
  *run(n){
   while(D.length<4){make();yield}
   yield*k.room(6);k.light(.3,.5);k.act([[0,PIC.stand],[.5,{...PIC.stand,lean:-.24}],[9,{...PIC.stand,lean:-.2}]]);sfx.play('horn',{at:e,volume:.8,near:12,rate:.92});yield*k.wait(1.05,dt=>k.gather(dt,k.ink,.5))
   const N=[3,4,5][n-1],gap=[.95,.8,.66][n-1];for(let i=0;i<N;i++){const a=k.angle()+[.5,-.7,1.5,-1.4,.1][i%5]*(Math.random()<.5?1:-1);k.soon(false,13.3/13);send(false,a);yield*k.wait(gap)}
   yield*k.wait(.45);k.light(.22,.6);k.tint(RED);k.act([[0,PIC.stand],[.3,PIC.aloft,'io'],[4,PIC.aloft]]);
   for(let i=0;i<(n>2?2:1);i++){k.soon(true,.5+13.3/13);yield*k.wait(.5,dt=>k.gather(dt,RED,.9));send(true,k.angle()+rnd(-.3,.3));yield*k.wait(i<(n>2?1:0)?.55:1.35)}},
  // Built before he needs them, one at a time.
  draw(){if(D.length<4&&e.aware&&!k.w)make()},
  clear(){for(const h of D)h.root.visible=false}}}
// The Umbrella. She goes up under it and comes down slowly, and all the way the rain falls sideways: needles, one fan after the other (block). Then she shuts it (dash).
const FLOAT=S([-.62,-.34,.12],[-.85,-.1,.5],{drop:-.02,turn:-.1,lean:-.06,len:.16,wide:.05,left:[.1,.32,.02]})
const needles=k=>{
 const {e,fx,box,P}=k,N=26,F=Array.from({length:5},()=>{const m=put(box,new THREE.InstancedMesh(new THREE.BoxGeometry(.02,.02,.7),lit(k.ink,[.02,.09],.8),N));return {m,o:Array.from({length:N},()=>new V(rnd(-1.3,1.3),rnd(-.7,.8),rnd(-1.4,.9)))}});let nf=0
 const fan=()=>{const q=F[nf++%5],y0=e.pos.y+(e.lift||0)+1.2,p=front(e,.9,1.2),far=k.far(),p_=new V();q.m.visible=true;sfx.play('knife',{at:e,volume:.9,rate:1.35});sfx.play('swing_light',{at:e,volume:.8})
  k.throwAt(p,14,{k:.62,front:.7,wide:1.5,life:1.05,draw(dt,s){const u=clamp(s.t*14/Math.max(3,far)),y=y0+(P.pos.y+1.15-y0)*u,d=new V(s.v.x,(P.pos.y+1.15-y0)*14/Math.max(3,far),s.v.z).normalize();Q.setFromUnitVectors(Z,d);for(let j=0;j<N;j++){const o=q.o[j],w=.25+.95*Math.min(1,s.t*3.2);q.m.setMatrixAt(j,M.compose(p_.set(o.x*w,o.y*w,o.z).applyQuaternion(Q).add(new V(s.p.x,y,s.p.z)),Q,ONE))}q.m.instanceMatrix.needsUpdate=true},
   met(){q.m.visible=false;this.gone=true;fx.burst(k.chest(),{count:44,color:k.ink,speed:7,up:2,fall:5,life:.6,size:.09})},hit(){q.m.visible=false;this.gone=true},off(){q.m.visible=false}})}
 return {
  *run(n){
   const T=[2.5,3,3.5][n-1],times=[[.55,1.15,1.75],[.5,1.02,1.5,2.2],[.45,.9,1.35,1.95,2.5]][n-1],W=v=>v*.9
   yield*k.come(7.4);k.light(.36,.4);k.act([[0,PIC.sink],[.34,PIC.sink]]);yield*k.wait(.3);sfx.play('boss_leap',{at:e,volume:.6,rate:1.15});fx.burst(e.pos.clone().setY(e.pos.y+.2),{count:44,color:k.ink,speed:4,up:3,fall:1,life:.8,size:.12})
   let t=0,i=0;k.soon(false,times[0]+.45);const p=k.near(k.angle()+rnd(-.5,.5),6.2,4.6)
   yield*k.travel(p,T,{up:2.5,curve:u=>u,keys:[[0,PIC.sink],[.3,FLOAT,'out'],[T-.3,FLOAT],[T,{...FLOAT,drop:.3,lean:.2}]],o:{grip:0},each(dt){t+=dt;if(Math.random()<dt*26)fx.burst(e.pos.clone().add(new V(rnd(-1,1),(e.lift||0)+rnd(.2,2.4),rnd(-1,1))),{count:1,color:k.ink,speed:.3,up:-.4,fall:.6,life:1,size:.09})
    if(i<times.length&&t>=times[i]){fan();i++;if(i<times.length)k.soon(false,times[i]-t+.45)}}})
   k.light(.24,.5);k.tint(RED);sfx.play('sword_sheathe',{at:e,volume:1,rate:.8});k.act([[0,PIC.drag],[.4,PIC.pull,'io'],[2,PIC.pull]]);k.soon(true,1.3);yield*k.wait(.42,dt=>k.gather(dt,RED,.9));yield*k.blows(n>2?special.charges(.86,.7):special.charge(.86,{run:9,stick:0,big:true}));yield*k.wait(.1)},
  clear(){for(const q of F)q.m.visible=false}}}
// The Oar. Short waves, one stroke each (block). Then he puts the whole oar under it and turns the sea over (dash).
const WATER={deep:[.01,.06,.14],mid:[.07,.4,.66],core:[.85,1.1,1.2]}
export const flood=k=>{
 const {e,fx,fight,box}=k,W=Array.from({length:4},()=>{const w=firewall(20,WATER);put(box,w.m);return w});let nw=0
 const roll=(red)=>{const w=W[nw++%4],d=k.to(),p=e.pos.clone().addScaledVector(d,1.2),tall=red?1.05:.36,v=red?10:9;w.u.rise.value=0;w.m.scale.set(red?1:.62,1,1);sfx.play('surf',{at:e,volume:red?1.5:.7,rate:red?.85:1.35});if(red){sfx.play('boss_wave',{at:e,rate:.6,volume:.8});fight.shake=.26}
  fx.burst(p.clone().setY(p.y+.3),{count:red?90:34,color:'#bfe6f4',speed:red?7:4,up:red?6:3,fall:8,life:.8,size:.13})
  const o={red,big:red,k:red?.95:.68,wide:red?3:1.9,front:.5,life:red?1.35:1.1,draw(dt,s){const m=w.m;m.visible=true;m.position.set(s.p.x,k.H(s.p.x,s.p.z)-.05,s.p.z);m.rotation.y=Math.atan2(s.v.x,s.v.z);w.u.now.value+=dt;w.u.rise.value+=((s.t>s.life-.28?0:tall)-w.u.rise.value)*Math.min(1,dt*10);for(let j=0;j<(red?4:2);j++){const a=rnd(-2.9,2.9)*(red?1:.62);fx.burst(new V(s.p.x+Math.cos(m.rotation.y)*a,s.p.y+rnd(.1,red?3:1.1),s.p.z-Math.sin(m.rotation.y)*a),{count:1,color:j%2?'#e6fbff':'#6fc4dc',speed:1.4,up:1.6,fall:7,life:.6,size:.13})}},
   met(){w.m.visible=false;this.gone=true;fx.burst(k.chest(),{count:60,color:'#d6f4ff',speed:7,up:3,fall:9,life:.8,size:.12})},off(){w.m.visible=false}}
  return red?k.shoot({p,v:d.multiplyScalar(v),...o}):k.throwAt(p,v,o)}
 return {
  *run(n){
   yield*k.come(7);yield*k.room(5.4);k.light(.4,.35)
   for(let i=0;i<[3,4,5][n-1];i++){const t=i?[.62,.54,.46][n-1]:.8;k.soon(false,t+(k.far()-1.7)/9);k.swing(CUT[['flat','flatL'][i%2]](big),t);yield*k.wait(t);sfx.play('swing_heavy',{at:e,volume:.8});roll(false);yield*k.wait(.24)}
   yield*k.wait(.3)
   for(let i=0;i<(n>1?2:1);i++){k.light(.26,.5);k.tint(RED);const t=i?.8:1.05;k.soon(true,t+(k.far()-1.7)/10);k.act([[0,PIC.drag],[t*.55,{...PIC.drag,drop:.42,lean:.62}],[t-.14,PIC.heave,'in'],[t+.05,PIC.aloft,'out'],[t+.8,PIC.aloft]]);yield*k.wait(t,dt=>{if(Math.random()<dt*60)fx.burst(front(e,rnd(.6,2.4),.1),{count:1,color:'#9fdcee',speed:.8,up:2.6,fall:4,life:.7,size:.13})});roll(true);yield*k.wait(.5)}
   yield*k.wait(.5)},
  clear(){for(const w of W)w.m.visible=false}}}
// The White Breath. He breathes out (block). Then what he breathed on the ground stands up, and it runs at you (dash).
const frost=k=>{
 const {e,fx,fight,box,P}=k,R=Array.from({length:4},()=>put(box,crescent('#eaf6ff'))),N=26,L=Array.from({length:3},()=>({m:put(box,new THREE.InstancedMesh(new THREE.ConeGeometry(.17,1.5,5).translate(0,.75,0),lit('#e2f3ff',[.05,.085],.55),N)),l:[],d:0,t:9}));let nr=0,nl=0
 const gust=()=>{const m=R[nr++%4],p=front(e,.7,1.35),d=k.to();sfx.play('white_magic',{at:e,volume:.35,rate:1.5});fx.burst(p,{count:70,color:'#ffffff',speed:5.5,up:.4,fall:-.2,life:.9,size:.14,spread:.5,dir:d});k.throwAt(p,9.5,{k:.68,front:.5,wide:1.6,life:1.15,draw(dt,s){m.visible=true;m.position.set(s.p.x,P.pos.y+1.15,s.p.z);m.rotation.set(0,Math.atan2(s.v.x,s.v.z),0);m.rotateZ(.25*Math.sin(s.t*9));m.scale.setScalar(.7+s.t*.9);for(let j=0;j<3;j++)fx.burst(new V(s.p.x+rnd(-.9,.9),P.pos.y+rnd(.4,1.9),s.p.z+rnd(-.9,.9)),{count:1,color:'#f4fbff',speed:.8,up:.2,fall:-.1,life:.8,size:.14})},met(){m.visible=false;this.gone=true},hit(){m.visible=false;this.gone=true},off(){m.visible=false}})}
 const line=()=>{const q=L[nl++%3],d=k.to(),a=e.pos.clone().addScaledVector(d,1),s_=new V(d.z,0,-d.x);q.d=0;q.t=0;q.m.visible=true;q.l=Array.from({length:N},(_,i)=>{const p=a.clone().addScaledVector(d,i*.44).addScaledVector(s_,rnd(-.45,.45)*(i%3?1:1.7));return {p,h:rnd(.55,1.15)*(i%3?1:.7),x:rnd(-.35,.35),z:rnd(-.35,.35),w:0,s:i*.44}});sfx.play('crack',{at:e,volume:1,rate:.8});sfx.play('crack',{at:e,volume:.8,rate:1.2,delay:.12});sfx.play('slam',{at:e,volume:.5,rate:1.3});fight.shake=Math.max(fight.shake,.16)
  k.shoot({p:a.clone(),v:d.multiplyScalar(11),red:true,big:true,k:.9,wide:1.35,front:.3,life:1.05,draw(dt,s){q.d=s.t*11;fx.burst(s.p.clone().setY(k.H(s.p.x,s.p.z)+.2),{count:3,color:'#ffffff',speed:3,up:3,fall:6,life:.6,size:.12})}})}
 return {
  *run(n){
   yield*k.come(7.6);yield*k.room(5.6);k.light(.5,.3);k.act([[0,PIC.stand],[.5,{...PIC.stand,lean:-.2}],[9,{...PIC.stand,lean:.12}]])
   for(let i=0;i<[3,4,4][n-1];i++){const t=i?[.72,.6,.52][n-1]:.9;k.soon(false,t+(k.far()-1.9)/9.5);yield*k.wait(t,dt=>{if(i===0||Math.random()<.5)k.gather(dt,'#eaf6ff',.5,1.6)});gust()}
   yield*k.wait(.6)
   for(let i=0;i<n;i++){k.light(.3,.45);k.tint(RED);const t=i?.72:1;k.soon(true,t+(k.far()-1.4)/11);k.act([[0,PIC.stand],[t*.6,PIC.aloft,'io'],[t-.1,PIC.aloft],[t,{...PIC.stand,drop:.34,lean:.5},'in'],[t+.9,{...PIC.stand,drop:.34,lean:.5}]]);yield*k.wait(t,dt=>k.gather(dt,RED,.7));line();yield*k.wait(.35)}
   yield*k.wait(.6)},
  draw(dt){for(const q of L){if(!q.m.visible)continue;q.t+=dt;let live=false;for(let i=0;i<N;i++){const o=q.l[i],out=q.t>1.15+.012*i;o.w+=((o.s<q.d&&!out?1:0)-o.w)*Math.min(1,dt*(out?7:22));if(o.w>.02)live=true;Q.setFromEuler(new THREE.Euler(o.x,0,o.z));q.m.setMatrixAt(i,o.w>.02?M.compose(new V(o.p.x,k.H(o.p.x,o.p.z)-.1,o.p.z),Q,new V(o.h,o.h*o.w,o.h)):NONE)}q.m.instanceMatrix.needsUpdate=true;if(!live&&q.t>.5)q.m.visible=false}},
  clear(){for(const m of R)m.visible=false}}}
// The Bandaged. He lets go of himself: strips off both his arms, one crack after the other (block). Then he winds one round you and pulls himself in along it (dash).
const strips=k=>{
 const {e,fx,box,P}=k,n_=22,mat=lit('#e6dcc0',[.045,.07],.45),X=new V(),A=new V(),B=new V(),D=new V()
 const R=Array.from({length:4},()=>{const g=new THREE.BufferGeometry(),ix=[],uv=[];for(let i=0;i<=n_;i++){uv.push(0,i*.22,.12,i*.22);if(i<n_){const b=i*2;ix.push(b,b+1,b+2,b+2,b+1,b+3)}}const p=new THREE.Float32BufferAttribute(new Float32Array((n_+1)*6),3),nn=new Float32Array((n_+1)*6);for(let i=1;i<nn.length;i+=3)nn[i]=1;g.setAttribute('position',p);g.setAttribute('normal',new THREE.Float32BufferAttribute(nn,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);return {m:put(box,new THREE.Mesh(g,glyphs(new THREE.MeshBasicMaterial({color:'#e6dcc0',side:THREE.DoubleSide}),{cell:[.04,.066],gap:.4}))),p,on:0,t:0,arm:0,tip:new V(),back:false}});let nr=0
 const hand=s=>{const b=e.bone?.[s>0?'handL':'handR']||e.bone?.[s>0?'hand_l':'hand_r'];if(b){b.getWorldPosition(A).add(e.pos).sub(e.root.position);return A.clone()}const q=front(e,.45,1.15);return q.add(new V(Math.cos(e.yaw)*.4*s,0,-Math.sin(e.yaw)*.4*s))}
 const lash=(s_,red)=>{const q=R[nr++%4],p=hand(s_);q.on=1;q.t=0;q.arm=s_;q.back=false;q.m.visible=true;q.m.material.color.set(red?RED:'#e6dcc0');q.tip.copy(p);return q}
 return {
  *run(n){
   yield*k.come(7.4);yield*k.room(5.2);k.light(.38,.4);k.act([[0,PIC.cross],[.35,PIC.cross],[.7,PIC.apart,'out'],[1.4,PIC.apart]],{grip:0});sfx.play('rip',{at:e,volume:.9});yield*k.wait(.7)
   for(let i=0;i<[4,5,7][n-1];i++){
    const s_=i%2?1:-1,t=i?[.46,.4,.34][n-1]:.6;k.soon(false,t+(k.far()-1.2)/18);k.act([[0,s_>0?PIC.wings:PIC.pull],[t-.1,{...(s_>0?PIC.wings:PIC.pull),turn:s_*.7}],[t+.03,{...PIC.ask1,turn:-s_*.5,left:[s_>0?.2:.5,-.2,.6]},'in'],[t+.4,PIC.apart]],{grip:0});yield*k.wait(t)
    const q=lash(s_);sfx.play('swing_light',{at:e,volume:.8,rate:.8})
    k.throwAt(hand(s_),18,{k:.55,front:.4,wide:1.25,life:.75,draw(dt,s){if(!q.back)q.tip.set(s.p.x,P.pos.y+1.2,s.p.z)},met(){q.back=true;sfx.play('snap',{at:P,volume:1});fx.burst(k.chest(),{count:18,color:'#e6dcc0',speed:5,up:1,life:.4,size:.1})},hit(){q.back=true;sfx.play('snap',{at:P,volume:1.2})},off(){q.back=true}})
    yield*k.wait([.2,.16,.12][n-1])}
   yield*k.wait(.35)
   for(let i=0;i<(n>2?2:1);i++){
    // Round your arm. It does not hurt. What comes along it does.
    k.light(.24,.55);k.tint(RED);k.act([[0,PIC.pull],[.3,PIC.point,'in'],[1,PIC.point]],{grip:0});const q=lash(1,true);q.hold=1.2;sfx.play('snap',{at:P,volume:1.2,rate:.8});k.soon(true,1.32);yield*k.wait(.45,dt=>k.gather(dt,RED,1));yield*k.blows(special.charge(.86,{run:9.5,stick:0,big:true}),{tail:.15})}
   yield*k.wait(.12)},
  draw(dt){for(const q of R){if(!q.on){q.m.visible=false;continue}q.t+=dt;const a=hand(q.arm);if(q.hold){q.tip.lerp(k.chest(),Math.min(1,dt*16));if((q.hold-=dt)<=0){q.hold=0;q.back=true}}else if(q.back){q.tip.lerp(a,Math.min(1,dt*11));if(q.tip.distanceTo(a)<.35||q.t>1.6){q.on=0;continue}}
   const L=a.distanceTo(q.tip);D.copy(q.tip).sub(a);X.set(D.z,0,-D.x).normalize();const slack=q.hold?.05:q.back?.34:.2
   for(let i=0;i<=n_;i++){const u=i/n_,w=Math.sin(PI*u)*slack*Math.min(1.4,L*.3),x=Math.sin(u*11-q.t*26)*w,y=Math.cos(u*8-q.t*19)*w*.6;B.copy(a).addScaledVector(D,u).addScaledVector(X,x);B.y+=y;const h=.06*(1-.5*u);q.p.setXYZ(i*2,B.x,B.y+h,B.z);q.p.setXYZ(i*2+1,B.x,B.y-h,B.z)}q.p.needsUpdate=true}},
  clear(){for(const q of R){q.on=0;q.hold=0;q.m.visible=false}}}}
// The Gold Face. He takes it off, and there is another one under it, and each of them bites (block). Then the one he is really wearing gets up behind him (dash).
const faces=k=>{
 const {e,fx,fight,box,P}=k,GOLD='#ffd86a'
 const face=(z,cell,color=GOLD)=>{const g=new THREE.Group(),skin=lit(color,cell,.42,{fragment:'outgoingLight*=.5+.75*clamp(vRest.z/'+(.14*z).toFixed(3)+',0.,1.);'}),dark=new THREE.MeshBasicMaterial({color:'#050403'}),add=(q,m)=>{const o=new THREE.Mesh(q,m);o.frustumCulled=false;g.add(o);return o};add(new THREE.SphereGeometry(.128*z,28,20,0,TAU,0,PI*.52).rotateX(PI/2).scale(1,1.28,1),skin);add(new THREE.ConeGeometry(.02*z,.07*z,5).rotateX(-.35).translate(0,.0,.13*z),skin)
  for(const s of [1,-1]){add(new THREE.BoxGeometry(.046*z,.013*z,.03*z).rotateZ(s*.28).translate(s*.05*z,.042*z,.108*z),dark)}g.jaw=add(new THREE.SphereGeometry(.04*z,12,8).scale(1.15,1,.5).translate(0,-.075*z,.098*z),dark);return put(box,g)}
 const F=Array.from({length:6},()=>({g:face(2.6,[.05,.082]),is:'',t:0,a:0})),G=face(19,[.17,.28],'#ff5a34');let up=0,gone=false
 return {
  *run(n){
   yield*k.come(7.6);yield*k.room(6);k.light(.34,.45);const N=[4,5,6][n-1]
   k.act([[0,PIC.ask0],[.35,PIC.ask0],[.8,PIC.ask1,'io'],[9,PIC.ask1]],{grip:0});sfx.play('bell',{at:e,volume:.8,rate:.55})
   for(let i=0;i<N;i++){const f=F[i];f.is='out';f.t=0;f.a=(i-(N-1)/2)*.62;f.g.position.copy(front(e,.2,1.5));sfx.play('coins',{at:e,volume:.5,rate:.8+.08*i});yield*k.wait(.13)}
   yield*k.wait(.3)
   const order=[...Array(N).keys()].sort(()=>Math.random()-.5)
   for(const [j,i] of order.entries()){const f=F[i],t=j?[.56,.48,.4][n-1]:.6;k.soon(false,t+(k.far()-.6)/12.5);f.is='ask';f.t=0;yield*k.wait(t);f.is='shot';const from=f.g.position.clone();sfx.play('swish',{at:{pos:from},volume:1,rate:.6})
    k.throwAt(from.clone().setY(P.pos.y+1.2),12.5,{k:.68,front:.55,wide:1.2,life:1.2,draw(dt,s){f.g.position.set(s.p.x,from.y+(P.pos.y+1.25-from.y)*clamp(s.t*2.2),s.p.z);f.g.rotation.set(0,Math.atan2(s.v.x,s.v.z),.25*Math.sin(s.t*14));f.g.jaw.scale.set(1,1+1.6*clamp(s.t*3),1);if(Math.random()<dt*70)fx.burst(f.g.position.clone(),{count:1,color:GOLD,speed:.5,up:.2,fall:1,life:.6,size:.12})},met(){this.gone=true;fx.burst(k.chest(),{count:46,color:GOLD,speed:8,up:2,fall:7,life:.7,size:.12});sfx.play('coins',{at:P,volume:.9,rate:1.2})},hit(){this.gone=true},off(){f.is='';f.g.visible=false}})}
   yield*k.wait(.6);k.light(.2,.6);k.tint(RED);k.act([[0,PIC.ask0],[.4,PIC.sink],[1.1,PIC.aloft,'io'],[3,PIC.aloft]],{grip:0});G.visible=true;up=0;gone=false;sfx.play('boss_quake',{at:e,volume:.6,rate:.7});sfx.play('bell',{at:e,volume:1,rate:.4})
   const fly=()=>(k.far()+1.2)/11;k.soon(true,1.2+fly());yield*k.wait(1.2,dt=>{up=Math.min(1,up+dt/1);fight.shake=Math.max(fight.shake,.03);k.gather(dt,RED,.7)})
   gone=true;const d=k.to(),p=e.pos.clone().addScaledVector(d,-1.6);sfx.play('boss_charge',{at:e,volume:1.1,rate:.6});k.shoot({p,v:d.multiplyScalar(11),red:true,big:true,k:1,wide:2.4,front:1.2,life:1.7,draw(dt,s){G.position.set(s.p.x,k.H(s.p.x,s.p.z)+1.7,s.p.z);G.rotation.set(0,Math.atan2(s.v.x,s.v.z),0);G.jaw.scale.y=1+1.5*clamp(s.t*2.5);G.scale.setScalar(1-.9*smooth((s.t-1.35)/.35));for(let j=0;j<3;j++)fx.burst(G.position.clone().add(new V(rnd(-2,2),rnd(-2,2),rnd(-1,1))),{count:1,color:j?GOLD:RED,speed:.6,up:.2,fall:1,life:.7,size:.16})},off(){G.visible=false;gone=false}})
   yield*k.wait(1.15)},
  draw(dt){
   const s=Math.sin(e.yaw),c=Math.cos(e.yaw)
   for(const f of F){if(!f.is){f.g.visible=false;continue}f.t+=dt;f.g.visible=true;if(f.is==='shot')continue;const u=smooth(f.t/.4),r=1.35,q=new V(e.pos.x+c*Math.sin(f.a)*r+s*.25,e.pos.y+1.35+Math.cos(f.a)*.95+.05*Math.sin(f.t*3+f.a),e.pos.z-s*Math.sin(f.a)*r+c*.25);if(f.is==='ask')q.add(new V(s*.4*u,.1,c*.4*u));f.g.position.lerp(q,Math.min(1,dt*9));f.g.rotation.set(0,Math.atan2(P.pos.x-f.g.position.x,P.pos.z-f.g.position.z),f.is==='ask'?.18*Math.sin(f.t*40)*(1-u*.4):0);f.g.jaw.scale.y=f.is==='ask'?1+u:1}
   if(G.visible&&!gone){const d=k.to();G.scale.setScalar(1);G.position.set(e.pos.x-d.x*1.6,e.pos.y-2.6+4.3*smooth(up),e.pos.z-d.z*1.6);G.rotation.set(-.12*(1-up),Math.atan2(d.x,d.z),0);G.jaw.scale.y=1+.5*up}},
  clear(){for(const f of F){f.is='';f.g.visible=false}G.visible=false;gone=false}}}
export const GREATS=[flute,ten,herd,needles,flood,frost,strips,faces]
// ---------------- who they are ----------------
// where: what the corner says until you are there. order, why: the one thing to do there. call: the words on the key. kid: one of his students gets up first.
// lines: filmed before the blades meet. mid: in the middle of the fight. last: before he falls. she: a woman.
export const EIGHT=[
 {title:'Master of the plains',where:'His school stood in the plains.',order:'Pull a sword out of the ground',why:'They belonged to his students.',call:'Pull the sword out',kid:true,
  lines:['The Basket: I had forty students. The Shogun hanged them at this gate.','The Basket: I wear this so that I do not see their faces.','You: Then look at me.'],mid:'The Basket: None of them ever learned that.',last:'The Basket: Forty-one.'},
 {title:'Master of the war lands',where:'His school stood by the war.',order:'Strike the empty sword rack',why:'He will hear it.',call:'Strike the rack',
  lines:['Ten Swords: Nine students. One night they all came to kill me.','You: Who paid them?','Ten Swords: The Shogun. I still carry their swords.'],mid:'Ten Swords: The sixth one was better.',last:'Ten Swords: Carry them. They are heavy.'},
 {title:'Master of the cedars',where:'He hunts in the cedar forest.',order:'Blow the hunting horn',why:'He comes when he hears it.',call:'Blow the horn',
  lines:['The Antlers: The Shogun let his dogs loose on my students. In this wood.','The Antlers: Now I am the one who hunts.'],mid:'The Antlers: Run. They all ran.',last:'The Antlers: I do not hear the dogs.'},
 {title:'Master of the blossoms',she:true,where:'Her school burned down there.',order:'Pick up the umbrella',why:'She will want it back.',call:'Pick it up',
  lines:['The Umbrella: The Shogun burned my school with everyone inside.','The Umbrella: The rain came one hour too late.'],mid:'The Umbrella: You are getting wet.',last:'The Umbrella: Is it raining?'},
 {title:'Master of the shore',where:'He waits by the water.',order:'Knock on the boat',why:'He will hear it.',call:'Knock on the boat',
  lines:['The Oar: The Shogun made me row my students out. One at a time.','The Oar: Nobody told me to bring them back.'],mid:'The Oar: The water is deep here.',last:'The Oar: Row me out.'},
 {title:'Master of the snow',where:'His students are still in the snow.',order:'Wipe the snow off a face',why:'They are all still standing.',call:'Wipe the snow off',kid:true,
  lines:['The White Breath: I told them to wait here for me. I came one day late.','The White Breath: They were still standing.'],mid:'The White Breath: You are still warm.',last:'The White Breath: Put me next to them.'},
 {title:'Master of the west',where:'They took his skin in the west.',order:'Pull a strip off the post',why:'It is his.',call:'Pull it off',
  lines:['The Bandaged: One strip of skin for every student I would not name.','The Bandaged: Count them.'],mid:'The Bandaged: I felt that one.',last:'The Bandaged: I never gave him one name.'},
 {title:'Master of the Shogun',where:'He stands in the Shogun’s own land.',order:'Put a coin in the bowl',why:'He always comes for gold.',call:'Put a coin in the bowl',
  lines:['The Gold Face: There were eight of us. I sold the Shogun the other seven.','The Gold Face: He paid me in gold. He poured it over my face.'],mid:'The Gold Face: It is still hot.',last:'The Gold Face: The sword has no name. Give it one.'}]
// Health by how many of the seven are dead: a little less than the next of the seven has.
export const HP=[40,54,62,74,86,100,116,128,138,148]
const ARTS=[
 n=>[()=>special.flurry(n<3?3:4,.37),()=>special.pass(1.05),()=>special.wave(1),()=>special.ring(1.05)],
 n=>[()=>special.slam(1.05),()=>special.charges(1,.8),()=>special.ring(1.05),()=>special.flurry(4,.37)],
 n=>[()=>special.leap({low:.5,air:.75,up:4}),()=>special.pass(1.05),()=>special.flurry(4,.36),()=>special.waves(.95,.65)],
 n=>[()=>special.leaps(),()=>special.waves(.95,.65),()=>special.flurry(4,.36),()=>special.pass(1)],
 n=>[()=>special.wave(1),()=>special.ring(1.05,3.9),()=>special.slam(1.05),()=>special.waves(.95,.65)],
 n=>[()=>special.waves(.95,.65),()=>special.pass(1.05),()=>special.leap({low:.5,air:.75,up:4}),()=>special.flurry(4,.36)],
 n=>[()=>special.flurry(6,.33),()=>special.pass(1),()=>special.charges(1,.8),()=>special.leap({low:.5,air:.75,up:4})],
 n=>[()=>special.flurry(6,.33),()=>special.leaps(),()=>special.waves(.95,.65),()=>special.charges(1,.78)]]
// The fight, once the blades have met. n: how far you are (bounty.js level).
export function master(i,e,fight,n,m){
 lone(e,fight,{school:m.school,n,hard:Math.min(1,.05+.11*n),haste:1.07+.022*n,strings:n<2?[2,2]:n<5?[2,3]:[3,3],tired:.86-.03*n,hold:[Math.max(.25,.52-.03*n),Math.max(.6,1.1-.055*n)],rows:n<3?2:1,turns:Math.min(9,2+n),bite:Math.max(.32,.46-.014*n),guard:.35,
  segs:n<3?4:5,allow:3,every:3,arts:ARTS[i](n),hurt:[.84+.05*n,1.2+.06*n],great:GREATS[i],first:[4.5,6],gap:[Math.max(7.5,10-.3*n),Math.max(10,13-.35*n)],lines:[EIGHT[i].mid],
  leave:i===1||i===4?undefined:{ash:m.look.body,pale:m.look.trail,ring:m.look.trail,first:15,gap:[20,28],away:[1,2]}})
 e.worn_=.15;return e}
// ---------------- what is left of their schools ----------------
// c: the place, b: its builder, r: a fixed dice. Each of them leaves the middle free and gives back where the one thing is that he answers to.
const blade=(b,r,k)=>{b.box(0,-.2,0,.03,1.1,.012,'#aab4bd',[.2*Math.sin(k*1.7),0,.18*Math.cos(k*2)]);b.box(0,.62,0,.12,.02,.05,'#c7a15a');b.box(0,.64,0,.03,.26,.03,'#3a2f2a')}
const parasol=(b,x,z,c,lie)=>{b.add(new THREE.ConeGeometry(.8,.28,14,1,true),c,x,lie?.42:1.5,z,lie?[1.9,0,lie]:[0,0,0]);b.add(new THREE.CylinderGeometry(.016,.016,1.4,6),'#5a4632',x,lie?.25:.75,lie?z+.4:z,lie?[1.9,0,lie]:[0,0,0])}
export const GROUND=[
 // The gate they were hanged from. The ropes are cut. One sword for every one of them that somebody found.
 (c,b,r)=>{c.at(0,-8.2,0).torii(5,3.7,'#4d4234');for(let i=0;i<7;i++){const h=.35+.5*r(i);b.box(-2.1+.7*i,3.05-h,.02,.035,h,.035,'#b5a276')}for(let i=0;i<22;i++){const s=i%2?1:-1,k=i>>1;c.at(s*(4.9+.9*(k%3))+.3*r(i+9),-6.4+1.15*Math.floor(k/3)*2.1+.4*r(i),i);blade(b,r,i)}c.at(0,-6.1,0);blade(b,r,.2);return [0,-5.4]},
 // Nine places, all of them empty, and nine graves behind it.
 (c,b,r)=>{c.at(0,-7,0);for(const x of [-1.9,1.9])b.post(x,0,1.5,.07,'#4a3a2f');b.box(0,1.36,0,4,.09,.09,'#4a3a2f');b.box(0,.3,.05,4,.08,.3,'#4a3a2f');for(let i=0;i<9;i++){b.box(-1.6+.4*i,1.42,.06,.03,.1,.12,'#6b5a45');b.box(-1.6+.4*i,.37,.1,.03,.1,.12,'#6b5a45')}b.wall(0,0,2,.2);for(let i=0;i<9;i++)c.at(-5.2+1.3*i,-9.3-.5*Math.sin(i*2.1),0).grave(.55+.25*r(i),undefined,.12*Math.sin(i*3));return [0,-5.9]},
 // Skulls on posts, a chain for the dogs, and the horn they blew.
 (c,b,r)=>{for(const [i,[x,z]] of [[-4.6,-6.2],[4.8,-6],[-6.6,-1.6],[6.9,-1.2],[0,-8.4]].entries()){c.at(x,z,-Math.atan2(x,-z)).post(0,0,2.3+.3*r(i),.06,'#4c3d30');const y=2.35+.3*r(i);b.add(new THREE.ConeGeometry(.1,.36,7).rotateX(PI/2+.5),'#d9d2bd',0,y,.12);for(const s of [1,-1]){b.box(s*.18,y+.05,-.02,.03,.5,.03,'#d9d2bd',[0,0,-s*.7]);b.box(s*.36,y+.32,-.02,.025,.4,.025,'#d9d2bd',[0,0,s*.15]);b.box(s*.3,y+.2,.02,.02,.26,.02,'#d9d2bd',[.5,0,-s*.2])}b.round(0,0,.12)}
  c.at(1.7,-6.2,0).post(0,0,1.7,.055,'#5a4836');b.box(-.14,1.5,0,.34,.05,.05,'#5a4836');b.add(new THREE.ConeGeometry(.09,.46,9,1,true).rotateZ(2.1),'#cbb98d',-.32,1.12,0);b.box(-.28,1.2,0,.015,.32,.015,'#8a7a5a');b.round(0,0,.1);return [1.4,-5.4]},
 // What the fire left standing: four corners and a doorway. Umbrellas nobody came back for.
 (c,b,r)=>{for(const [i,[x,z,h]] of [[-4.4,-9,2.6],[4.4,-9,1.7],[-4.4,-5.6,1.4],[4.4,-5.6,2.9],[-1.1,-5.6,2.4],[1.1,-5.6,2.4]].entries()){c.at(x,z,0).post(0,0,h,.1,'#1c1614');b.round(0,0,.14)}c.at(0,-5.6,0).box(0,2.35,0,2.7,.14,.14,'#1c1614');c.at(-2,-9,0).box(0,0,0,4.4,.5,.16,'#241b18',[0,.08,.05]);c.at(2.6,-7.4,.7).box(0,.08,0,3.4,.13,.13,'#1c1614',[0,0,.16]);for(let i=0;i<14;i++){c.at(-4+8*r(i),-8.8+3*r(i+20),i).box(0,-.03,0,.3+.4*r(i+3),.1,.14,'#15100f')}
  c.at(0,0,0);parasol(b,-3.1,-6.8,'#7a3a50',.4);parasol(b,3.4,-4.4,'#8a4a60',-.8);parasol(b,.9,-8,'#6d3348',1.3);return [3.3,-3.9]},
 // Seven oars in the sand like seven graves, and the boat.
 (c,b,r)=>{c.at(2.6,-7,1.1).boat(4.6);for(let i=0;i<7;i++){c.at(-6.2+1.15*i,-8.2-.7*Math.sin(i*1.3),.3*Math.sin(i*4)).post(0,0,1.9+.2*r(i),.03,'#7a5f40');b.box(0,1.75+.2*r(i),0,.2,.62,.04,'#8a6d4a',[0,0,.06*Math.sin(i*5)])}return [2.6,-5.5]},
 // They are still standing where he told them to.
 (c,b,r)=>{for(let i=0;i<9;i++){const a=PI+(i-4)*.36,d=7.2+.9*(i%2);c.at(Math.sin(a)*d,Math.cos(a)*d,a+PI+.3*Math.sin(i*3));b.add(new THREE.CylinderGeometry(.2,.4,1.25,10),'#aebccb',0,.6,0);b.add(new THREE.SphereGeometry(.27,10,8).scale(1.25,.55,1),'#eef5fb',0,1.24,0);b.add(new THREE.SphereGeometry(.15,10,8),'#b9c6d3',0,1.42,.02);b.add(new THREE.SphereGeometry(.17,10,6,0,TAU,0,1.3),'#f4f9fd',0,1.47,0);b.round(0,0,.36)}return [0,-6.1]},
 // What they cut off him still hangs where they cut it.
 (c,b,r)=>{for(const [i,[x,z]] of [[0,-7],[-3.6,-6.2],[3.7,-6.3],[-6.4,-3],[6.5,-2.8]].entries()){c.at(x,z,.3*Math.sin(i*4)).post(0,0,2.5,.1,'#5a4738');b.box(0,2.1,0,1.5,.1,.1,'#5a4738');b.round(0,0,.16);for(let j=0;j<6;j++){const h=.5+.8*r(i*7+j);b.box(-.62+.25*j,2.1-h,.04*Math.sin(j*3),.07,h,.012,j%3?'#cfc4a8':'#b59a80',[.08*Math.sin(i+j*2),0,.07*Math.cos(j*2+i)])}}return [0,-5.9]},
 // Seven stones for the seven he sold, and a bowl that somebody keeps filling.
 (c,b,r)=>{c.at(0,-8.4,0).statue('#6a6250');for(let i=0;i<7;i++){const a=PI+(i-3)*.42;c.at(Math.sin(a)*7,Math.cos(a)*7,a+PI).grave(.7);b.box(0,.5,.125,.3,.06,.02,'#ffd86a')}c.at(0,-5.2,0).add(new THREE.CylinderGeometry(.3,.36,.55,10),'#5c564a',0,.27,0);b.add(new THREE.CylinderGeometry(.34,.2,.16,12),'#c9a24a',0,.62,0);b.add(new THREE.CylinderGeometry(.28,.28,.03,12),'#ffd86a',0,.7,0);b.round(0,0,.36);return [0,-4.3]}]
// The rain that came too late. It falls round you as long as she is there.
export class Downpour{
 constructor(scene,n=230){this.scene=scene;this.n=n;this.m=new THREE.InstancedMesh(new THREE.BoxGeometry(.012,.62,.012),lit('#8fa6bd',[.02,.09],.75),n);this.m.frustumCulled=false;this.p=new Float32Array(n*3).fill(1e9);this.k=0;scene.add(this.m)}
 update(dt,at,want,H){
  this.k+=(want-this.k)*Math.min(1,dt*.7);this.m.visible=this.k>.02;if(!this.m.visible)return;const live=this.n*this.k
  for(let i=0;i<this.n;i++){const j=i*3;if(i>live){this.m.setMatrixAt(i,NONE);continue}let y=this.p[j+1]-dt*13;if(y<at.y-.3||Math.abs(this.p[j]-at.x)>13||Math.abs(this.p[j+2]-at.z)>13){const a=rnd(0,TAU),r=13*Math.sqrt(Math.random());this.p[j]=at.x+Math.sin(a)*r;this.p[j+2]=at.z+Math.cos(a)*r;y=at.y+rnd(.5,9)}this.p[j+1]=y;this.m.setMatrixAt(i,M.makeTranslation(this.p[j],y,this.p[j+2]))}
  this.m.instanceMatrix.needsUpdate=true}
 dispose(){this.scene.remove(this.m);this.m.geometry.dispose();this.m.dispose()}
}
