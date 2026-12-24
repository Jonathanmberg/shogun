// The men in the better armors, and the men who carry a piece of one (armorer.js). Jonathan, 2026-12-24: "not even the people youre taking the armor from.
// that should have some more stuff. maybe first you kill someone, then you get something to take back to armorer. then he shows you where the armor guy is."
// So: a thief with his men, a piece of the armor, the armorer, and only then the one who wears the rest. He is a boss like the others: his letters stand
// beside his face, he speaks, and he has one great attack nobody else has.
import * as THREE from 'three'
import {glyphs} from './ascii.js'
import {blows,ranks,kind} from './enemy.js'
import {wear} from './regalia.js'
import {sets} from './sins.js'
import {special,RED} from './heaven.js'
import {CUT} from './schools.js'
import {PIC,front,signature} from './signature.js'
import {crescent,firewall} from './bigfx.js'
import {lone} from './lone.js'
import {GROW} from './early.js'
import * as sfx from './sfx.js'
const V=THREE.Vector3,PI=Math.PI,TAU=PI*2,M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E_=new THREE.Euler(),ONE=new V(1,1,1),{cutA,cutB,over,thrust,throwKnife}=blows
const rnd=(a,b)=>a+(b-a)*Math.random(),clamp=u=>Math.max(0,Math.min(1,u)),smooth=u=>{u=clamp(u);return u*u*(3-2*u)},big={wide:.42,len:.6}
const lit=(color,cell=[.05,.08],gap=.6,o={})=>glyphs(new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide}),{cell,space:'rest',gap,...o})
const dull=(color,cell=[.05,.08],gap=.34)=>glyphs(new THREE.MeshStandardMaterial({color,roughness:.8,side:THREE.DoubleSide}),{cell,space:'rest',gap})
const put=(box,o)=>{o.visible=false;o.frustumCulled=false;box.add(o);return o}
const stands=(k,p)=>{const {e}=k;e.pos.x=p.x;e.pos.z=p.z;e.sure=null;for(const c of e.cloths)c.first=true;const d=k.to();e.yaw=e.headYaw=e.goal=Math.atan2(d.x,d.z)}

// ================= their great attacks (k: signature.js) =================
// The Red Armor. What he throws at you is what the armor drank (block). It does not stay on the ground. It gets up, all round you, and goes home (dash).
const drunk=k=>{
 const {e,fx,fight,box,P}=k,B='#ff3040',arcs=Array.from({length:4},()=>put(box,crescent(B))),N=64,drops=put(box,new THREE.InstancedMesh(new THREE.SphereGeometry(.085,7,5).scale(.8,1.35,.8),lit('#ff3a34',[.035,.055],.55),N))
 const D=Array.from({length:N},(_,i)=>({a:i*2.39996,r:4,y:1,s:1,w:0}));let na=0,q=null
 const fling=i=>{const m=arcs[na++%4],tilt=[.5,-.55,.12,-.3][i%4];sfx.play('swing_heavy',{at:e,volume:.75});sfx.play('blood',{at:e,volume:.55,rate:.9})
  k.throwAt(front(e,1.1,1.2),12,{k:.66,front:.5,wide:1.5,life:1.15,draw(dt,s){m.visible=true;m.position.set(s.p.x,P.pos.y+1.15,s.p.z);m.rotation.set(0,Math.atan2(s.v.x,s.v.z),0);m.rotateZ(tilt);m.scale.setScalar(.8)
    for(let j=0;j<2;j++)if(Math.random()<dt*75)fx.burst(new V(s.p.x+rnd(-1,1),P.pos.y+rnd(.6,1.6),s.p.z+rnd(-1,1)),{count:1,color:B,speed:.5,up:-.3,fall:7,life:.6,size:.11})},
   met(){m.visible=false;this.gone=true;fx.burst(k.chest(),{count:36,color:B,speed:6,up:1.5,fall:8,life:.7,size:.11})},hit(){m.visible=false;this.gone=true},off(){m.visible=false}})}
 // T: seconds until all of it is where you stand now.
 const home=T=>{q={t:0,T,c:P.pos.clone(),to:null};for(const d of D){d.r=rnd(3.2,4.7);d.y=rnd(.2,2.5);d.s=rnd(.6,1.5);d.w=rnd(0,.22)}drops.visible=true;sfx.play('rite_blood',{volume:.5,rate:1.3});let o=null
  o=k.shoot({p:P.pos.clone(),v:new V(0,0,1),red:true,big:true,k:.95,life:T+.1,when:()=>T-(o?o.t:0)})}
 return {
  *run(n){
   yield*k.come(7);yield*k.room(5.2);k.light(.42,.35)
   k.act([[0,PIC.drag],[.35,PIC.pull,'io'],[.8,PIC.pull]]);sfx.play('sword_sheathe',{at:e,volume:.9,rate:.8});yield*k.wait(.5,dt=>k.gather(dt,B,1,1.3))
   for(let i=0;i<[3,4,5][n-1];i++){const t=i?[.58,.5,.42][n-1]:.6;k.soon(false,t+(k.far()-1.6)/12);k.swing(CUT[['kesa','rise','flatL','cleave'][i%4]](big),t);yield*k.wait(t);fling(i);yield*k.wait(.2)}
   yield*k.wait(.35)
   for(let i=0;i<(n>1?2:1);i++){k.light(.2,.55);k.tint(RED);const T=i?.95:1.25;k.act([[0,PIC.stand],[T-.3,{...PIC.stand,lean:.18}],[T-.05,PIC.aloft,'in'],[T+.5,PIC.aloft]]);k.soon(true,T);home(T);yield*k.wait(T+.3)}
   yield*k.wait(.2)},
  draw(dt){if(!q)return;q.t+=dt;const u=q.t/q.T,end=.26/q.T,pull=clamp((u-(1-end))/end);if(pull>0&&!q.to)q.to=P.pos.clone().setY(P.pos.y+1.15)
   for(let i=0;i<N;i++){const d=D[i],r=d.r*(1-.12*u),a=d.a+.7*q.t,y=k.H(q.c.x+Math.sin(a)*r,q.c.z+Math.cos(a)*r)+d.y*smooth((u-d.w)/.42),p=new V(q.c.x+Math.sin(a)*r,y+.04*Math.sin(q.t*23+i),q.c.z+Math.cos(a)*r);if(q.to)p.lerp(q.to,pull*pull*pull);drops.setMatrixAt(i,M.compose(p,Q.identity(),new V(d.s,d.s*(1+2*pull),d.s)))}
   drops.instanceMatrix.needsUpdate=true
   if(u>=1){fx.burst(q.to||q.c,{count:120,color:B,speed:8,up:2.4,fall:9,life:.8,size:.13});sfx.play('blood',{volume:.9,rate:.8});fight.shake=Math.max(fight.shake,.16);q=null;drops.visible=false}},
  clear(){q=null;drops.visible=false;for(const m of arcs)m.visible=false}}}
// The Drowned Armor. The ground is water to him. He goes under, it comes at you from where he is not (block), and then he comes up (dash).
const DEEP={deep:[.01,.07,.13],mid:[.07,.3,.46],core:[.72,1,1.1]}
const under=k=>{
 const {e,fx,fight,box,P}=k,W=Array.from({length:4},()=>{const w=firewall(16,DEEP);put(box,w.m);return w}),RING=Array.from({length:5},()=>put(box,new THREE.Mesh(new THREE.TorusGeometry(1,.05,4,40).rotateX(PI/2),lit('#7fd4ec',[.06,.09],.5))));let nw=0,nr=0,out=0;const live=[]
 const ring=(p,s=1)=>{const m=RING[nr++%5],o={m,t:0,s,p:p.clone()},i=live.findIndex(q=>q.m===m);if(i>=0)live.splice(i,1);live.push(o)}
 const splash=(p,n,up=5)=>{const y=k.H(p.x,p.z)+.1;for(const [c,a] of [['#cdf3ff',n],['#4aa6c8',n>>1]])fx.burst(new V(p.x,y,p.z),{count:a,color:c,speed:3.4,up,fall:9,life:.9,size:.13,spread:.5});ring(p,1.2);sfx.play('step_water',{at:{pos:p},volume:1,rate:.7});sfx.play('surf',{at:{pos:p},volume:.6,rate:1.5})}
 const boil=(dt,p,c)=>{if(Math.random()<dt*46)fx.burst(new V(p.x+rnd(-.7,.7),k.H(p.x,p.z)+.05,p.z+rnd(-.7,.7)),{count:1,color:c,speed:.3,up:rnd(1.2,2.8),fall:4,life:.6,size:.12})}
 const roll=p0=>{const w=W[nw++%4],d=P.pos.clone().sub(p0).setY(0).normalize(),p=p0.clone().addScaledVector(d,.6);w.u.rise.value=0;w.m.scale.set(.62,1,1);sfx.play('surf',{at:{pos:p0},volume:.8,rate:1.25})
  k.throwAt(p,9.5,{k:.68,wide:1.8,front:.5,life:1.1,draw(dt,s){const m=w.m;m.visible=true;m.position.set(s.p.x,k.H(s.p.x,s.p.z)-.05,s.p.z);m.rotation.y=Math.atan2(s.v.x,s.v.z);w.u.now.value+=dt;w.u.rise.value+=((s.t>s.life-.25?0:.44)-w.u.rise.value)*Math.min(1,dt*10);for(let j=0;j<2;j++){const a=rnd(-1.8,1.8);fx.burst(new V(s.p.x+Math.cos(m.rotation.y)*a,s.p.y+rnd(.1,1.2),s.p.z-Math.sin(m.rotation.y)*a),{count:1,color:j?'#e6fbff':'#58b4d2',speed:1.2,up:1.6,fall:7,life:.55,size:.12})}},
   met(){w.m.visible=false;this.gone=true;fx.burst(k.chest(),{count:56,color:'#d6f4ff',speed:7,up:3,fall:9,life:.8,size:.12})},off(){w.m.visible=false}})}
 return {
  *run(n){
   yield*k.come(7);yield*k.room(5);k.light(.34,.42)
   k.act([[0,PIC.stand],[.25,PIC.stand],[.7,{...PIC.stand,drop:.6,lean:.3},'in'],[2,{...PIC.stand,drop:.8,lean:.34}]]);yield*k.wait(.6,dt=>boil(dt,e.pos,'#9fdcee'));splash(e.pos,60);k.w.gone=true;yield*k.wait(.45)
   const N=[2,3,4][n-1];let last=k.angle()
   for(let i=0;i<N;i++){last+=[2.1,-1.7,2.6,-2.2][i%4]*(Math.random()<.5?1:-1);const p=k.near(last,5.6,3.8),T=i?[.6,.52,.44][n-1]:.75;stands(k,p);k.soon(false,T+(k.far()-1.8)/9.5);ring(p,.8);yield*k.wait(T,dt=>boil(dt,p,'#9fdcee'));splash(p,26,3.4);roll(p);yield*k.wait(.26)}
   yield*k.wait(.5)
   for(let i=0;i<(n>2?2:1);i++){
    // Right beside you, with all of it behind him.
    const p=k.near(k.angle()+PI*(i?.7:.95),2.7,2.2),T=i?.6:.85;k.light(.2,.55);k.tint(RED);stands(k,p);k.soon(true,T+.52);ring(p,.7);yield*k.wait(T,dt=>{boil(dt,p,RED);boil(dt,p,'#cdf3ff')});stands(k,p);splash(p,110,8);k.w.gone=false;fight.shake=Math.max(fight.shake,.18);sfx.play('boss_wave',{at:e,volume:.7,rate:.75})
    yield*k.blows([over(.52,{red:true,big:true,reach:3.6})],{tail:.2});if(i<(n>2?1:0)){splash(e.pos,40);k.w.gone=true;yield*k.wait(.35)}}
   yield*k.wait(.1)},
  draw(dt){const w=k.w,want=w?.gone?1:0;if(w||out>.01){out+=(want-out)*Math.min(1,dt*(want?10:26));if(!w&&out<.02)out=0;e.fx.gone.value=out}
   for(let i=live.length-1;i>=0;i--){const o=live[i];o.t+=dt;const u=o.t/.95;if(u>=1){o.m.visible=false;live.splice(i,1);continue}o.m.visible=true;o.m.position.set(o.p.x,k.H(o.p.x,o.p.z)+.1,o.p.z);o.m.scale.setScalar(o.s*(.3+2.1*Math.sqrt(u)));o.m.scale.y=1-u}},
  clear(){out=0;e.fx.gone.value=0;for(const w of W)w.m.visible=false;for(const o of live)o.m.visible=false;live.length=0}}}
// The Burial Armor. He strikes the ground and your stones come up out of it, one for every way you could have died. They fall on you (block).
// The biggest one has no name on it yet. He cuts it loose (dash).
const stones=k=>{
 const {e,fx,fight,box,P}=k,H_=1.65,rock=dull('#8a8496',[.055,.09],.3),cut=lit('#b98cff',[.04,.065],.55)
 const slab=()=>{const g=new THREE.Group(),add=(q,m)=>{const o=new THREE.Mesh(q,m);o.frustumCulled=false;o.castShadow=true;g.add(o)}
  add(new THREE.BoxGeometry(.92,H_,.24).translate(0,H_/2,0),rock);add(new THREE.CylinderGeometry(.46,.46,.24,18,1,false,0,PI).rotateX(PI/2).rotateZ(PI/2).translate(0,H_,0),rock)
  // A name cut into it, top to bottom. Nobody can read it.
  for(const [x,y,w,h] of [[0,1.55,.34,.05],[0,1.42,.05,.24],[-.12,1.32,.05,.14],[.12,1.32,.05,.14],[0,1.08,.4,.05],[0,.94,.28,.05],[-.1,.78,.05,.24],[.1,.78,.05,.24],[0,.62,.36,.05]])add(new THREE.BoxGeometry(w,h,.02).translate(x,y,.125),cut)
  return put(box,g)}
 const S=Array.from({length:7},()=>({g:slab(),is:'',t:0,T:1,a:0,p:new V(),z:1}))
 const rise=(s,p,z=1)=>{Object.assign(s,{is:'up',t:0,p:p.clone(),z});s.p.y=k.H(p.x,p.z);s.a=Math.atan2(P.pos.x-p.x,P.pos.z-p.z);s.g.visible=true;fx.burst(s.p.clone().setY(s.p.y+.15),{count:z>1?60:26,color:'#6b5f50',speed:2.8,up:3,fall:8,life:.8,size:.14});sfx.play('stones_light',{at:{pos:s.p},volume:z>1?1:.6,rate:z>1?.6:.85})}
 const shatter=(s,n=60)=>{const p=s.g.position.clone().lerp(k.chest(),.6);s.is='';s.g.visible=false;for(const [c,a] of [['#b7b0c4',n],['#b98cff',n>>2]])fx.burst(p,{count:a,color:c,speed:6,up:2.4,fall:9,life:.8,size:.15,spread:.5});sfx.play('stones_light',{at:P,volume:1,rate:.75});sfx.play('beam_collapse',{at:P,volume:.4,rate:1.6})}
 const fall=(s,T)=>{Object.assign(s,{is:'fall',t:0,T});let o=null;const d=P.pos.clone().sub(s.p).setY(0).normalize(),who={pos:s.p,size:s.z*1.25,lift:0};o=k.shoot({p:s.p.clone(),v:d,k:.66,life:T+.1,who,when:()=>T-(o?o.t:0),met(){shatter(s)},hit(){shatter(s,40)}})}
 return {
  *run(n){
   yield*k.come(7.4);yield*k.room(5.4);k.light(.4,.38);const N=[3,4,6][n-1]
   k.act([[0,PIC.drag],[.35,PIC.aloft,'io'],[.62,PIC.aloft],[.72,PIC.sink,'in'],[1.5,PIC.sink]]);yield*k.wait(.72,dt=>k.gather(dt,'#b98cff',.7));sfx.play('slam',{at:e,volume:.9});fight.shake=Math.max(fight.shake,.2);fx.burst(front(e,1,.2),{count:60,color:'#8f8296',speed:5,up:3,fall:8,life:.7,size:.14})
   const at=k.round(N,2.7,2.1);for(let i=0;i<N;i++){rise(S[i],at[i].p);yield*k.wait(.11)}
   yield*k.wait(.35)
   for(let i=0;i<N;i++){const T=[.62,.54,.46][n-1];k.soon(false,T);fall(S[i],T);yield*k.wait([.78,.64,.52][n-1])}
   yield*k.wait(.35)
   for(let i=0;i<(n>2?2:1);i++){
    k.light(.22,.55);k.tint(RED);const s=S[6],T=i?.85:1.15,d=k.to();rise(s,e.pos.clone().addScaledVector(d,1.15),1.55);fight.shake=Math.max(fight.shake,.14);k.soon(true,T+(k.far()-2.2)/11);k.swing(CUT[i?'flat':'flatL'](big),T);yield*k.wait(T,dt=>k.gather(dt,RED,.8));sfx.play('clash',{at:e,volume:.7,rate:.6});sfx.play('boss_charge',{at:e,volume:.8,rate:.8})
    const v=P.pos.clone().sub(s.p).setY(0).normalize().multiplyScalar(11);s.is='fly';s.t=0;fx.burst(s.p.clone().setY(s.p.y+.8),{count:50,color:RED,speed:5,up:1.6,life:.6,size:.13})
    k.shoot({p:s.p.clone(),v,red:true,big:true,k:.95,wide:1.7,front:.7,life:1.15,draw(dt,o){s.p.set(o.p.x,k.H(o.p.x,o.p.z),o.p.z);if(Math.random()<dt*60)fx.burst(s.p.clone().setY(s.p.y+rnd(.2,2)),{count:1,color:'#a79db4',speed:1.4,up:1,fall:7,life:.6,size:.14})},hit(){shatter(s,90)},off(){if(s.is==='fly')shatter(s,70)}})
    yield*k.wait(.95)}},
  draw(dt){for(const s of S){if(!s.is)continue;s.t+=dt;const g=s.g,u=s.is==='up'?smooth(s.t/.34):1,shakes=s.is==='up'?0:s.is==='fall'?.02*Math.sin(s.t*60)*(1-clamp(s.t/s.T)):0;g.scale.setScalar(s.z);g.position.set(s.p.x,s.p.y-.12-(1-u)*2.3*s.z,s.p.z)
    // It leans, it leans, and then it is quick.
    const f=s.is==='fall'?clamp(s.t/s.T):0;E_.set(s.is==='fly'?-.25+2.6*s.t:1.12*(f*f*f)+.1*f,s.a+shakes,0,'YXZ');g.quaternion.setFromEuler(E_);if(s.is==='fly')g.position.y+=.25}},
  clear(){for(const s of S){s.is='';s.g.visible=false}}}}
// The Iron Armor. It makes no sound and neither does he: the world goes quiet and black, and two red horns walk round you in it. They come (block), and
// come again, and then they come for good (dash). The bell is the first thing you hear.
const horned=k=>{
 const {e,fx,fight}=k
 return {
  *run(n){
   yield*k.come(7);yield*k.room(5.4);k.act([[0,PIC.stand],[.7,{...PIC.stand,lean:.2}]]);k.light(.03,1,3);yield*k.wait(.45);k.w.hush=true;sfx.still(true);yield*k.wait(.3)
   const N=[2,3,3][n-1];let s=Math.random()<.5?1:-1
   for(let i=0;i<=N;i++){
    // Round you, not a step to be heard.
    e.stand_=e.school?.side||'side';if(e.move)e.stop(.12);k.w.walk=()=>{const d=k.to(),r=k.far();return {dir:new V(d.z*s+d.x*(r>6?.7:r<4.6?-.8:0),0,-d.x*s+d.z*(r>6?.7:r<4.6?-.8:0)).normalize(),speed:6}};yield*k.wait(i?[.5,.42,.34][n-1]:.7);k.w.walk=null;s=-s
    if(i===N){k.tint(RED);break}
    yield*k.blows(special.pass(i?.72:.85,{run:10.5,stick:0,big:false}),{tail:.1});yield*k.wait(.08)}
   yield*k.blows(special.charge(.95,{run:11,stick:0,big:true}),{tail:.05})
   k.w.hush=false;sfx.still(false);sfx.play('bell',{at:e,volume:1,rate:.55,jitter:0});fight.shake=Math.max(fight.shake,.12);k.light(.9,0,6);fx.ring?.(e.pos.clone().setY(e.pos.y+.1),'#e0343a',9,1);yield*k.wait(.15)}}}

// ================= the four of them =================
// near: about where he stands. who: what the armorer says. order, how: the two lines at the top left. sign: his letters. mid, last: what he says in the fight and at the end.
const steps=(n,o)=>e=>{let d=0;e.haunt=(dt,fx)=>{d+=dt*n;while(d>1){d--;const a=rnd(0,TAU),r=rnd(.12,.36);fx.burst(new V(e.pos.x+Math.sin(a)*r,e.pos.y+rnd(.35,1.5)*e.size,e.pos.z+Math.cos(a)*r),{count:1,speed:.06,up:0,life:.7,size:.1,...o,color:o.colors[Math.floor(Math.random()*o.colors.length)]})}}}
export const WEARERS={
 Shinku:{near:[821,611],make:c=>{for(const [x,z] of [[-6.4,-5.4],[6.6,-5.8],[-8,3.4]])c.at(x,z,.06*x).banner('#7b1f28',2.8);c.at(8.2,3.2,.5).cart();for(const x of [-3.2,-1.6,0,1.6,3.2])c.at(x,-8.2).grave(.8,'#70726c',.04*x)},who:'There is a red one. The man inside it stands on the road to the war. He will not take it off.',
  order:'Take the red armor',how:'The man inside will not take it off. Beat him.',name:'The Red Armor',sign:'深紅',lines:['It was white when I put it on.','I do not take it off to sleep.'],mid:'Some of this is mine.',last:'Wash it.',way:'kesa',
  school:'Wind',guard:'lustclash',haste:1.08,hits:1,great:drunk,arts:[()=>special.flurry(3,.38),()=>special.pass(1.05),()=>special.flurry(4,.36),()=>special.charges(1,.78)],haunts:steps(7,{colors:['#c22b35','#7b1f28'],fall:6})},
 Tsukikage:{near:[1064,456],make:c=>{c.at(0,-7.8).well();for(const x of [-5.6,5.6])c.at(x,-6.4).stoneLamp(true)},who:'A black one, with a moon on it. He drowned in it. He still stands by the well.',
  order:'Take the black armor',how:'He stands by the well he drowned in. Beat him.',name:'The Drowned Armor',sign:'月影',lines:['I fell in with it on.','It is very heavy down there.'],mid:'You breathe too loud.',last:'I can breathe.',way:'through',
  school:'River',guard:'tail',haste:1.02,hits:1,great:under,arts:[()=>special.wave(1.05),()=>special.pass(1.1),()=>special.waves(.95,.66),()=>special.ring(1.05,3.6)],haunts:steps(15,{colors:['#7fd8de','#9fc8ff','#dff6ff'],fall:6})},
 Shisha:{near:[1205,620],make:c=>{for(let i=0;i<7;i++){c.at(-6+i*2,-8.4).box(0,0,0,.9,.45,1.9,i===3?'#5d4a70':'#5f5c55');c.b.round(0,0,.5)}for(const x of [-8.6,8.6])c.at(x,-5).banner('#6b4a92',2.6)},who:'A violet one, made for a burial. He dug the graves himself. Yours is there too.',
  order:'Take the burial armor',how:'He stands by the graves he dug. Beat him.',name:'The Burial Armor',sign:'死者',lines:['This is what the dead wear. I put it on early.','The open grave is yours.'],mid:'Not yet. I am still digging.',last:'Right on time.',way:'cleave',
  school:'Mountain',guard:'high',haste:.98,hits:1.12,great:stones,arts:[()=>special.slam(1.05),()=>special.leap({low:.55,air:.75,up:4}),()=>special.ring(1.1),()=>special.charge(1)],haunts:steps(5,{colors:['#6b5f50','#9a62d8'],fall:3.5})},
 Onikiri:{near:[668,849],make:c=>{c.at(0,-8.2).bell(3.4,'#202326');c.at(-6.2,-5.6).anvil();c.at(6.4,-5.8).jars(4,'#3a3d40')},who:'The last one was beaten from a bell. It makes no sound. Neither does he.',
  order:'Take the iron armor',how:'He stands by his bell and says nothing. Beat him.',name:'The Iron Armor',sign:'鬼切',lines:null,way:'neck',
  school:'Ox',guard:'high',haste:1.05,hits:1.15,great:horned,arts:[()=>special.pass(1),()=>special.slam(1),()=>special.charges(.95,.75),()=>special.leap({low:.5,air:.72,up:4})],haunts:steps(4,{colors:['#e0343a','#2b2c33'],fall:-.6,life:1})}
}
// Three of them have no face to see. When the band opens across the screen (glare.js), two lights open in the dark of the hood.
const EYES={Shinku:['#ffb27a',[0,.1,.122],.042,.26],Tsukikage:['#bfe4ff',[0,.108,.122],.04,.16],Shisha:['#d6a8ff',[0,.1,.122],.042,.2]}
export const wearerRank=(a,n)=>{const K=WEARERS[a],S=sets[a],k=1-.016*n;return {name:K.name,hp:Math.round(53+13*n),rest:[.6,1.1],pace:a==='Shisha'?2.4:2.8,skilled:true,armored:true,elite:true,captain:false,
 look:{...S,steel:'#eef4f7',trail:S.rim,weapon:'katana',size:1.12,cape:S.body,lite:true,asleep:EYES[a]},
 patterns:[[cutA(.5*k,{next:.22}),cutB(.44*k,{next:.22}),cutA(.44*k)],[cutB(.52*k,{next:.6}),cutA(.44*k,{next:.22}),cutB(.44*k,{big:true})],[cutA(.48*k,{next:.2}),over(.72*k,{red:true,big:true})],[cutB(.5*k,{next:.26}),thrust(.66*k,{red:false,parry:true,reach:3.7})]]}}
// The duel with him, once the blades have met (lone.js). n: how many bosses are behind you.
export function worn(a,e,fight,n){const K=WEARERS[a]
 lone(e,fight,{school:K.school,n:Math.max(1,n),hard:Math.min(1,.05+.11*n),haste:K.haste+.022*n,strings:n<4?[2,3]:[3,3],tired:.86-.03*n,hold:[Math.max(.25,.52-.03*n),Math.max(.6,1.1-.055*n)],rows:n<3?2:1,turns:Math.min(9,2+n),bite:Math.max(.32,.46-.014*n),guard:.35,
  segs:n<3?4:5,allow:3,every:3,arts:K.arts,hurt:[(.86+.045*n)*K.hits,(1.22+.055*n)*K.hits],lines:K.mid?[K.name+': '+K.mid]:[]})
 signature(e,a,fight,{make:K.great,small:n<2,soft:.75,first:[5,6.5],gap:[Math.max(7.5,10-.3*n),Math.max(10,13-.35*n)]});return e}

// ================= the four who carry a piece =================
// near: about where. order, how: what stands at the top left while you look for him. what: the thing he has. ask: what the armorer says. says: what he says when he sees you.
const LOOK={robe:'#5a4e3e',body:'#221d18',accent:'#8a6a3c',hat:'#3a3128',rim:'#6b563a',steel:'#cfd6d8',trail:'#d8cbb0',weapon:'katana',lite:true}
export const PIECES={
 Shinku:{near:[961,515],order:'Get the red shoulder plate',how:'A thief on the road has it. Kill him.',what:'the red plate',thing:'Red plate',ask:'A thief on the road has a red shoulder plate. Get it.',
  name:'The Plate Thief',says:'I took it off a dead man. You want to ask him?',hp:17,men:[['Duelist',-2.6,1.4],['Recruit',2.7,.8]],more:['Spearman',.4,3.4],
  look:{robe:'#6b5136',body:'#241b14',accent:'#b98a4a',bare:true,hair:'#1c1713',scars:2,set:'PlateThief',size:1.08},patterns:k=>[[cutA(.54*k,{next:.3}),cutB(.48*k,{next:.3}),cutA(.5*k)],[cutB(.54*k,{next:.28}),over(.74*k,{red:true,big:true})],[over(.64*k)]],
  make(c,E){c.at(-3.6,-2.6,.6).cart();c.at(3.4,-2.8,-.3).crates(4);c.at(4.6,.4,.8).crates(2);c.at(-4.6,1.6).jars(3,'#6d5140');c.at(1.2,-4.2,.1).rack();E.fireAt(c,c.X-2.1,c.Z-1.1,{size:.9})}},
 Tsukikage:{near:[702,440],wet:true,order:'Get the black scales',how:'A man by the water sells them. Not to you.',what:'the black scales',many:true,thing:'Black scales',ask:'A man by the water is selling black scales. He will not sell to you.',
  name:'The Scale Seller',says:'You cannot pay for this. Nobody can.',hp:13,men:[['Heavy',-2.3,1.8],['Spearman',2.4,1.8]],more:['Heavy',0,3.6],
  look:{robe:'#26303c',body:'#141a20',accent:'#4f86d8',hat:'#2a3440',rim:'#5f7ea6',weapon:'knives',set:'ScaleSeller',size:1.02},rank:{far:6,near:11,shy:true,pace:2.6,rest:[1,1.7]},patterns:()=>[[throwKnife(.55)],[{...throwKnife(.52),next:.3},throwKnife(.44)],[{...throwKnife(.5),next:.22},{...throwKnife(.4),next:.22},throwKnife(.4)]],
  make(c){c.at(0,-2.4,0).stall('#1f2c40');const b=c.b;for(let i=0;i<9;i++){b.box(-1+(i%3)*.32+.66,1.02+.0*(i/3|0),.34+(i/3|0)*.16,.22,.05,.12,'#14171f');b.box(-1+(i%3)*.32+.66,1.02,.41+(i/3|0)*.16,.23,.055,.02,'#5f96e8')}b.lamp(1.2,1.75,.9,'#8fb8ff');c.at(-4.2,-2.2,.7).crates(3);c.at(4.4,-1.6,-.4).cart();c.at(3.2,2.8,.9).jars(3,'#33404c')}},
 Shisha:{near:[1016,762],order:'Get the burial mask',how:'Somebody dug it up. Kill him for it.',what:'the burial mask',thing:'Burial mask',ask:'Somebody dug up a mask. Get it back.',
  name:'The Mask Thief',says:'He did not need it any more. Neither will you.',hp:19,men:[['Duelist',-2.8,1],['Duelist',2.8,1.2],['Recruit',-.4,3.4]],more:['Spearman',1.6,3.6],
  look:{robe:'#3c3448',body:'#1a1720',accent:'#8f6bc0',bare:true,hair:'#15131a',set:'MaskThief',size:1.06},patterns:k=>[[cutA(.5*k,{next:.22}),cutB(.44*k,{next:.22}),cutA(.44*k)],[thrust(.7*k,{red:false,parry:true,reach:3.6,next:.3}),cutB(.5*k)],[cutB(.5*k,{next:.26}),over(.72*k,{red:true,big:true})]],
  make(c,E){const b=c.b;for(const [i,[x,z,a]] of [[-3.4,-3.2,.1],[0,-4.4,-.06],[3.4,-3.4,.15],[-5.4,.4,1.2],[5.2,.2,-1.1]].entries()){c.at(x,z,a);b.box(0,.02,0,.9,.03,1.8,'#070608');for(const s of [1,-1])b.box(s*.7,0,.05*i,.46,.34,1.9,'#4d4337');b.box(0,0,1.15,1.5,.26,.44,'#4d4337');b.add(new THREE.BoxGeometry(.5,1,.16),'#6d6a70',.1*(i%2?1:-1),.42,-1.15,[.12*(i%3-1),.2*i,.22*(i%2?1:-1)]);b.round(0,-1.1,.3)}
   for(const [x,z,t] of [[-2,-1.8,.2],[1.7,-2.4,-.25]]){c.at(x,z,t);b.post(0,0,1.2,.03,'#7a5f42');b.box(0,-.05,0,.22,.3,.04,'#7f8790')}E.fireAt(c,c.X+2.4,c.Z-1.3,{size:.75})}},
 Onikiri:{near:[659,591],order:'Get the piece of the bell',how:'The man who broke the bell kept it.',what:'the piece of the bell',thing:'Piece of the bell',ask:'The man who broke the bell kept a piece of it.',
  name:'The Bell Breaker',says:'It screamed for three days. You will be quicker.',hp:27,men:[['Heavy',-3,1.6],['Heavy',3,1.6]],more:['Duelist',0,3.8],
  look:{robe:'#3a3230',body:'#6b5548',accent:'#e0343a',bare:true,hair:'#120f0e',scars:3,set:'BellBreaker',size:1.34},rank:{pace:2,rest:[.9,1.6]},patterns:k=>[[over(.84*k,{red:true,big:true})],[cutA(.7*k,{next:.36}),cutB(.62*k,{big:true})],[over(.74*k,{next:.5}),over(.9*k,{red:true,big:true})],[cutB(.72*k,{reach:3.4,spin:true,big:true})]],
  make(c,E){const b=c.b,I='#3f434b',R='#8b3a34';c.at(0,-3.6,.3);for(const x of [-1.6,1.6]){b.post(x,0,3.2,.15,'#2a2320');b.round(x,0,.2)}b.box(0,3.2,0,4,.22,.28,'#2a2320')
   // What is left of it lies on its side with a hole in it you could walk through.
   c.at(-.5,-3.1,.5);b.add(new THREE.CylinderGeometry(.62,1.05,1.7,18,1,true,.6,4.4),I,0,.82,0,[PI/2-.12,0,.35]);b.add(new THREE.TorusGeometry(1.05,.07,6,22,4.4),R,0,.8,.86,[.12,0,.95]);b.round(0,0,1)
   for(const [x,z,s,r] of [[2.1,-1.6,.5,.4],[2.9,-3,.36,1.5],[-2.7,-1.7,.44,2.2],[1,-1.1,.26,.9],[-3.4,-3.4,.32,.2]]){c.at(x,z,r);b.add(new THREE.CylinderGeometry(s*1.4,s*1.5,s*1.5,8,1,true,0,1.1),I,0,s*.35,-s,[1.1,0,.2])}
   c.at(3.9,.2,.4).anvil();E.fireAt(c,c.X-3.6,c.Z+.4,{size:1})}}
}
// He is a captain in everything but name: he kneels, and you choose. n: how many bosses are behind you.
export const pieceRank=(a,n)=>{const K=PIECES[a],k=1-.014*n;return {name:K.name,thief:true,hp:Math.round(K.hp*(1+.22*n)),rest:[.75,1.35],pace:2.6,skilled:true,armored:!K.rank?.shy,captain:true,patterns:K.patterns(k),look:{...LOOK,...K.look},...K.rank}}
// Those who are with him: men of the road, not soldiers. They grow like all the others (early.js).
export const rogue=(name,i,n)=>{const r=ranks[kind[name]],g=Math.min(GROW.most,n);return {...r,name:'Thief',thief:true,hp:Math.round(r.hp*GROW.base*(1+GROW.hp*g)*2)/2,look:{...LOOK,robe:['#4d4537','#5b4a3a','#3f443d','#4a3f45'][i%4],weapon:r.look.weapon||'katana',size:r.look.size||1,bare:i%2===0,hair:'#1d1916',scars:i%3}}}
wear['set:PlateThief']=(K,f)=>{
 // One shoulder of somebody else's armor, tied on with a rope. It is the only thing on him that shines.
 K.sode('#4a1218','#ff4048',{only:1,w:.34,rows:6});K.put('spine003',new THREE.TorusGeometry(.215,.017,5,26),K.mat('#a08457',{gap:.5}),[0,-.01,.01],[PI/2-.12,.55,0]);K.put('head',new THREE.TorusGeometry(.128,.016,6,22),K.mat('#7b1f28',{gap:.4}),[0,.12,0],[PI/2,0,0])
 for(let i=0;i<3;i++)K.put('hips',new THREE.SphereGeometry(.055+.01*i,8,6),K.mat('#8a6a3c',{gap:.4}),[-.16+.09*i,-.05,.15],0)}
wear['set:ScaleSeller']=(K,f)=>{
 // He wears his goods: black scales with a blue edge, in rows across his chest and down one sleeve.
 for(let i=0;i<4;i++)K.rows('spine003',[-.135+.09*i,.1,.165],4,.085,.085,'#14171f','#6aa2ff',{curve:.3,step:.09,out:.004});K.rows('upper_armR',[-.09,.08,0],4,.2,.09,'#14171f','#6aa2ff',{curve:.7,r:[0,-PI/2,0],step:.08,out:.02,board:{s:-1,stand:true}})}
wear['set:MaskThief']=(K,f)=>{
 // A dead man's face. The eyes in it are his own.
 K.menpo('#a577e8','#fff2b0',{full:true}).mask.material=K.glow('#a577e8',.34);K.put('head',new THREE.TorusGeometry(.13,.012,6,24),K.glow('#7d52b8',.5),[0,.115,.005],[PI/2-.2,0,0]);for(const s of [1,-1])K.strip('head',[s*.09,.12,-.12],.05,.5,'#6b4a92',{flare:1.2,a:PI+s*.3,cols:2,rows:8});K.strip('hips',[.16,.05,.06],.12,.55,'#4a3860',{flare:1.4,a:.9})}
wear['set:BellBreaker']=(K,f)=>{
 // A piece of the bell hangs on his back by its own chain.
 const I=K.mat('#33363d',{gap:.3}),R=K.glow('#ff4a4a',.6);K.put('spine003',new THREE.CylinderGeometry(.34,.42,.62,14,1,true,-1.05,2.1),I,[0,-.02,.12],[0,PI,0]);K.put('spine003',new THREE.CylinderGeometry(.425,.43,.025,14,1,true,-1.05,2.1),R,[0,-.33,.12],[0,PI,0]);K.put('spine003',new THREE.TorusGeometry(.235,.02,5,26),K.mat('#6d7077',{gap:.5}),[0,.0,.01],[PI/2-.2,-.5,0])
 for(const s of 'LR')for(let i=0;i<2;i++)K.put('forearm'+s,new THREE.TorusGeometry(.066,.014,5,14).rotateY(PI/2),K.mat('#6d7077',{gap:.5}),[(s==='L'?1:-1)*(.08+.06*i),0,0])}
// What he leaves behind. It lies on the ground, as large as it was on him.
export const relic=a=>{const g=new THREE.Group(),cell=[.028,.045],add=(q,m,x=0,y=0,z=0,r)=>{const o=new THREE.Mesh(q,m);o.position.set(x,y,z);if(r)o.rotation.set(...r);o.frustumCulled=false;g.add(o);return o},iron=c=>dull(c,cell,.3),edge=c=>lit(c,cell,.6)
 if(a==='Shinku'){const m=iron('#241a1d'),l=edge('#ff4048');for(let i=0;i<5;i++){add(new THREE.BoxGeometry(.46,.03,.15),m,0,.05+.022*i,-.24+.11*i,[.16,0,0]);add(new THREE.BoxGeometry(.47,.036,.026),l,0,.045+.022*i,-.165+.11*i,[.16,0,0])}}
 if(a==='Tsukikage'){const m=iron('#1a2130'),l=edge('#6aa2ff');for(let i=0;i<12;i++){const x=-.24+.16*(i%4)+.03*Math.sin(i*5),z=-.2+.2*(i/4|0),r=[.1*Math.sin(i*3),.5*Math.sin(i*7),.1*Math.cos(i*2)];add(new THREE.BoxGeometry(.13,.024,.17),m,x,.04,z,r);add(new THREE.BoxGeometry(.135,.03,.024),l,x,.042,z+.08,r)}}
 if(a==='Shisha'){const m=edge('#a577e8'),d=new THREE.MeshBasicMaterial({color:'#050406'});add(new THREE.SphereGeometry(.19,22,16,0,TAU,0,PI*.5).scale(1,.62,1.28),m,0,.03,0);for(const s of [1,-1])add(new THREE.BoxGeometry(.075,.05,.03),d,s*.07,.135,-.03,[0,s*.25,0]);add(new THREE.BoxGeometry(.09,.05,.02),d,0,.115,.11)}
 if(a==='Onikiri'){const m=iron('#33363d'),l=edge('#ff4a4a');add(new THREE.CylinderGeometry(.42,.5,.6,12,1,true,-.7,1.4),m,0,-.3,0,[-PI/2+.12,0,0]);add(new THREE.CylinderGeometry(.505,.51,.035,12,1,true,-.7,1.4),l,0,-.27,.29,[-PI/2+.12,0,0])}
 return g}
