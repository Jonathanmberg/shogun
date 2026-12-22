// The islands. An old man who teaches what nobody else can (forms.js), a woman who knows the seven magics,
// a ring of stones where somebody always waits, warm black water, and three bells that want to be rung in their own order.
import * as THREE from 'three'
import {state,has,learn,give,save,changed,now} from './state.js'
import {magics} from './data.js'
import {dress} from './people.js'
import {glyphs} from './ascii.js'
import {solidMaterial,glow} from './structures.js'
import {ORDER,FOCUS,DOUBLE,STEP} from './forms.js'
import {EYE,eye} from './sharingan.js'
import {ABOUT,EYENAME} from './arts.js'
import {ISLES} from './territories.js'
import {LETTERS} from './letters.js'
import {say as voice,voiced} from './voice.js'
import {nextMagic,done as bound} from './strength.js'
import {move} from './fighter.js'
import * as sfx from './sfx.js'
const V=THREE.Vector3,PI=Math.PI,f=()=>state.flags,flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const REST=1200 // seconds of play between two techniques: twenty minutes
export const ISLE_LETTERS=['isle_master','isle_witch','isle_ring','isle_bells','isle_spring']
Object.assign(LETTERS,{
 isle_master:{color:'#e8d9a8',site:ISLES.master[0],title:'A page torn from a ledger',to:'Paid out, this month',
  text:'Eleven men sent to the old man on the eastern island. Eleven names struck.\n\nHe is no bigger than a boy. He was sitting down when they found him. He was sitting down when they were finished.\n\nSend no more. He is not in our way. He only teaches.',sign:'the paymaster',find:'the old man',line:'Row to the island where the old man teaches'},
 isle_witch:{color:'#9ad6b4',site:ISLES.witch[0],title:'Wrapped round a finger bone',to:'You asked what it is',
  text:'There are seven. They are not gifts. Somebody died badly in seven places, and the places did not forget.\n\nThe woman on the far southwest island knows all of them by name. She gives them out one at a time, to whoever comes by canoe.\n\nTake nothing she offers you to drink.',sign:'[no name]',find:'the woman who knows',line:'Row to the far southwest island'},
 isle_ring:{color:'#cfd4da',site:ISLES.ring[0],title:'A wager',to:'To every man with a sword',
  text:'Nine stones on the northern island, east of the mountains. Stand among them and somebody will come.\n\nHe who walks out keeps what the other carried.\n\nI have walked out four times.',sign:'[the paper is cut through, once, cleanly]',find:'the nine stones',line:'Row to the nine stones in the northeast'},
 isle_bells:{color:'#c9b27a',site:ISLES.bells[0],title:'Instructions for the bell keeper',to:'Learn this. Then burn it.',
  text:'Three bells on the south island. The strokes are cut in the posts.\n\nFewest first. Most last.\n\nGet it wrong and they will think it is time to come up.',sign:'[burned along one edge]',find:'the three bells',line:'Row to the three bells in the south'},
 isle_spring:{color:'#a9b7bd',site:ISLES.spring[0],title:'A soldier to nobody',to:'If you are hurt,',
  text:'There is warm water on the small island in the southern sea. It is black. Do not mind that.\n\nI went in with a hole in my side. I came out without it.\n\nI did not ask where it went.',sign:'[no name]',find:'the black water',line:'Row to the warm black water in the south'}
})
const LADY='The Lady'
const speak=(who,text)=>voiced(text,who)?voice({who,text}):Promise.resolve()
export function isles(land){
 const {map,fight,player:P,effects:fx,hud}=land,W=()=>land.world,E=land.encounters
 const put=(key,r,build)=>{const [name,,x,z]=ISLES[key];W().clearings.push({x,y:z,r:r+1});land.add('isle '+key,x,z,r,build)}
 const lantern=(c,x,z)=>c.at(x,z,0).stoneLamp(true)

 // ================= the old man =================
 // Small, bent, older than anyone. He shows you once. Then the straw men are yours.
 const strawLook={robe:'#9c8650',body:'#8a7646',accent:'#5d4a2a',hat:'#8a7a54',rim:'#b8a36a',steel:'#9c8650',trail:'#9c8650',weapon:'none',lite:true}
 const STRAW={name:'Straw man',hp:.2,rest:[99,99],pace:0,jerks:true,patterns:[],look:strawLook}
 let school=null
 const left=()=>{const m=f().master;return !m||!m.at&&m.at!==0||state.sins>6?0:Math.max(0,REST-((state.played||0)-m.at))}
 // Three forms, then the eye. He will not open that for a man who has not killed five Sins.
 const next=()=>ORDER.find(n=>!has(n))||(has(EYENAME)?undefined:EYENAME),early=()=>next()===EYENAME&&state.sins<EYE.sins
 // A lesson left half way is not learned.
 const undo=()=>{const n=f().trial;if(!n)return;delete f().trial;state.skills=state.skills.filter(s=>s!==n);state.slots=(state.slots||[]).map(s=>s===n?null:s);if(f().trialSlot){state.slots[2]=f().trialSlot;delete f().trialSlot}delete f()['slot:'+n];changed();save()}
 land.isles={left,next,get school(){return school},undo}
 put('master',10,c=>{
  const {X,Z,b}=c;undo()
  c.at(-5.2,-4.6,.75).shed(3.6,2.8,2.2,'#6d6450');c.at(-5.4,-4.4,.75).bedrolls?.(1);c.at(-1.6,-6.6,.1).spears?.(4);lantern(c,3.4,-5.8);lantern(c,-6.4,1.6)
  E.fireAt(c,X-3.1,Z-1.6,{size:.7})
  // Eleven swords in the ground, in a row. He did not keep the men.
  for(let i=0;i<11;i++){const x=-3.6+i*.72,z=7.1+.25*Math.sin(i*2.1);c.at(x,z,.2*Math.sin(i)).add(new THREE.BoxGeometry(.045,1,.02),'#aab4b8',0,.42,0,[.12*Math.sin(i*3),0,.14*Math.cos(i*2)]);b.add(new THREE.CylinderGeometry(.09,.09,.03,8),'#3d3129',0,.86,0);b.add(new THREE.CylinderGeometry(.025,.025,.26,6),'#2b2521',0,1,0)}
  const man=c.person({name:'the old man',look:dress('old',1,{size:.66,robe:'#8f8467',body:'#4a4438',accent:'#c9c2ae',hair:'#e6e4dc'}),dx:-1.7,dz:-.6,yaw:.5,brave:true,work:'Sitting_Idle_Loop'})
  extras(man,{staff:true,beard:true})
  const spots=[[2.6,1.4],[4.6,-.6],[3.2,-2.6]],men=[null,null,null]
  const straw=i=>{const [x,z]=spots[i],e=fight.spawn(STRAW,X+x,Z+z,{aware:false,danger:0,yaw:Math.atan2(P.pos.x-X-x,P.pos.z-Z-z)});e.straw_=true;if(school?.n===DOUBLE)e.hp=e.max=fight.damage*1.6;e.draw(false);e.guard=0;e.keep=1.2;e.patrol=function(dt){this.speed=0;this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},this.goal,.2)};e.perceive_=false
   e.onFall=()=>{men[i]=null;if(school&&(school.t-school.used<2.2||school.n===EYENAME&&eye.on||school.n===FOCUS&&fight.focus>0||school.n===DOUBLE&&fight.double>0))school.hits++;if(school)land.timers.push({t:2,r:()=>{if(school&&!men[i])men[i]=straw(i)}})};return e}
  const stop=()=>{for(const e of men)if(e&&fight.enemies.includes(e)){e.remove();fight.enemies.splice(fight.enemies.indexOf(e),1)}men.fill(null)}
  const teach=async()=>{
   const n=next();if(!n)return
   const s=state.slots||(state.slots=[null,null,null]);f().trial=n;if(!s.includes(null)){f().trialSlot=s[2];s[2]=null}const i=s.indexOf(null);s[i]=n;f()['slot:'+n]=true;learn(n,true);changed()
   school={n,i,hits:0,t:0,used:-9,beat:0};land.tech.cool[n]=0
   man.work='Idle_Loop';man.stop(.4);man.lift=0;await land.after_(1);await speak('The old man','Watch once.')
   for(let k=0;k<3;k++)men[k]=straw(k)
   // He shows it: one turn of the stick, and the straw man nearest him comes apart.
   man.face0=man.goal=Math.atan2(men[2].pos.x-man.pos.x,men[2].pos.z-man.pos.z);man.work=n===STEP?'Sword_Regular_C':'Sword_Regular_B';man.stop(.1)
   await land.after_(.45);const e=men[2];if(e&&e.dead===undefined&&n!==EYENAME){const h=school?.used;school.used=-9;fx.slash(fight.chest(e),.2,{length:4,width:.12,color:'#f6eccb',life:.3});sfx.play('cut_deep',{at:e,volume:.6});e.die(new V(1,0,0));void h}
   await land.after_(.9);man.work='Idle_FoldArms_Loop';man.stop(.3)
  }
  const done=()=>{const n=school.n;school=null;hud.hint(null);stop();delete f().trial
   if(f().trialSlot){hud.toast('Choose what goes on 1, 2 and 3 in Arts.');delete f().trialSlot}
   const m=f().master||{n:0};f().master={n:m.n+1,at:state.played||0};sfx.play('skill',{volume:.8});hud.title('Learned: '+n,ABOUT[n],'land');changed();save()
   man.work='Yes';man.stop(.3);land.timers.push({t:1.8,r:()=>{man.work='Sitting_Idle_Loop';man.stop(.5);speak('The old man','Enough. Come back when it has healed.')}})}
  c.use({x:man.pos.x,z:man.pos.z,r:2.6,label:()=>{const l=left();return !next()?'Bow to him':early()?'He will teach again when five Sins are dead':l>0?'He will teach again in '+Math.ceil(l/60)+' min':'Learn from him'},when:()=>!school&&!fight.hostile.length,
   act:async()=>{if(!next()||early()||left()>0){man.work='Yes';man.stop(.3);await speak('The old man',next()?'Not yet.':'I have nothing left. Go.');land.timers.push({t:1.6,r:()=>{man.work='Sitting_Idle_Loop';man.stop(.5)}});return}teach()}})
  c.tick(dt=>{
   if(!school)return;const s=school,p=P;s.t+=dt;p.resolve=5;p.resolveAge=0;p.stamina=p.maxStamina;const T=land.tech
   if(T.cool[s.n]>1)T.cool[s.n]=1;if(T.used===s.n){T.used=null;s.used=s.t}
   if(!hud.talking)hud.hint('<b>'+(s.i+1)+'</b> '+s.n+(s.n===STEP?', look at one, click':', then cut')+' · '+Math.min(3,s.hits)+' of 3')
   if(s.hits>=3)done()
   else if(flat(p.pos,{x:X,z:Z})>19||p.dead){school=null;hud.hint(null);stop();undo();man.work='Sitting_Idle_Loop'}
  })
  const was=c.onLeave;c.onLeave=()=>{was?.();if(school){school=null;hud.hint(null);undo()}stop()}
 })
 land.after_=t=>new Promise(r=>land.timers.push({t,r}))
 // The stick he leans on and the beard he has had for longer than you have lived. Hung on the bones like the bundles people carry.
 const wood=new THREE.MeshStandardMaterial({color:'#7a6044',roughness:1}),hairM=glyphs(new THREE.MeshStandardMaterial({color:'#e9e7df',roughness:1}),{cell:[.022,.036],space:'rest',gap:.2})
 function extras(q,{staff,beard,hair,hump}={}){
  const hang=(m,bone,o)=>{const g=new THREE.Group();g.add(m);g.bone=bone;g.offset=new V(...o).multiplyScalar(q.size);g.scale.setScalar(q.size);m.castShadow=true;q.scene.add(g);q.props.push(g)}
  if(staff)hang(new THREE.Mesh(new THREE.CylinderGeometry(.028,.034,1.75,7).rotateX(PI/2).translate(0,0,.28),wood),'handR',[0,0,0])
  if(beard)hang(new THREE.Mesh(new THREE.ConeGeometry(.095,.42,9).rotateX(PI),hairM),'head',[0,-.2,.1])
  if(hair)hang(new THREE.Mesh(new THREE.CylinderGeometry(.13,.24,.85,12,1,true),hairM),'head',[0,-.3,-.05])
  if(hump)hang(new THREE.Mesh(new THREE.SphereGeometry(.2,10,8),glyphs(new THREE.MeshStandardMaterial({color:'#2f3a38',roughness:1}),{cell:[.03,.05],space:'rest'})),'spine003',[0,.05,-.14])
 }

 // ================= the woman who knows =================
 const SAYS={first:'You want to be stronger. Good. One flame at a time.',not:'You are not ready yet.',finish:'You know its name. Now finish it.',all:'All seven burn. I have nothing left to give you.'}
 const wadeIn=move([[1.1,'Walk_Loop',0,1.07]],{loop:true,stay:true,grip:0,fade:.2}),under=move([[900,'Crouch_Idle_Loop',.4,.4]],{stay:true,grip:0,fade:.6})
 const TOLD={Death:'Death hits harder than you do. It sleeps in the old castle.',Darkness:'Darkness hides you. Three lamps hold it down. Put them out.',Blood:'Blood gives back what you spill. The sea is red there.',Fear:'Fear empties a road. Listen for a bell nobody rings.',Curse:'A curse goes straight through a raised blade. Two shadows, one lantern.',Torment:'Torment lets him pay for your wounds. It grows in the thorns.',Possession:'Possession moves your arm faster than you can. The masks know how.'}
 put('witch',9,c=>{
  const {X,Z,b}=c,names=Object.keys(magics)
  c.at(0,-5.4,0).shed(4.4,3,2.3,'#3e4a44');for(const [x,z] of [[-3.8,-4.2],[3.9,-4],[-5.4,-.6],[5.5,-.2]]){c.at(x,z,x).thorns()}
  c.at(-1.6,-5.2,0).jars(4,'#3c4a44');c.at(1.5,-5.4,.3).jars(3,'#4a3d44')
  // Masks and charms hung on crooked poles. They turn when there is no wind.
  const hung=[];for(let i=0;i<9;i++){const a=PI*.62+i*.6,x=Math.sin(a)*6.4,z=Math.cos(a)*6.4;c.at(x,z,a).post(0,0,2.3+.5*(i%3),.05,'#2f2823');b.box(.25,2.15+.5*(i%3),0,.6,.05,.05,'#2f2823')
   const g=new THREE.Group(),m=new THREE.Mesh(i%3?new THREE.PlaneGeometry(.2,.62):new THREE.SphereGeometry(.17,10,8,0,PI*2,0,PI*.6).rotateX(PI/2),new THREE.MeshStandardMaterial({color:i%3?'#d8d0b4':'#b9d2ae',roughness:1,side:THREE.DoubleSide}));glyphs(m.material,{cell:[.03,.05],space:'rest'});m.position.y=-.35;g.add(m);const p=b.to(.5,0);g.position.set(p.x,W().height(p.x,p.z)+2.15+.5*(i%3),p.z);land.scene.add(g);hung.push(g)}
  // Seven stones round her, one for each magic. They burn for the ones you have.
  const flames=names.map((n,i)=>{const a=-1.45+i*.483,x=Math.sin(a)*3.5,z=Math.cos(a)*3.5;c.at(x,z,a).box(0,0,0,.5,.42,.5,'#5d5a55');b.round(0,0,.32);const m=new THREE.Mesh(new THREE.ConeGeometry(.12,.5,6),new THREE.MeshBasicMaterial({color:magics[n].color}));m.position.set(X+x,W().height(X+x,Z+z)+.68,Z+z);land.scene.add(m);b.lamps.push({p:new V(X+x,m.position.y,Z+z),color:state.magics.includes(n)?magics[n].color:'#4f8f78'});return {n,m,i}})
  const her=c.person({name:'the Lady of Seven Flames',look:dress('woman',2,{size:.9,robe:'#26302f',body:'#141a19',accent:'#7fc4a4',hair:'#c9cfc6',cape:'#1d2625'}),dx:0,dz:-.4,yaw:0,brave:true,work:'Sitting_Idle_Loop'});extras(her,{hair:true,hump:true})
  let t=0;c.tick(dt=>{t+=dt;hung.forEach((g,i)=>{g.rotation.y=Math.sin(t*.5+i*1.7)*1.4;g.rotation.z=Math.sin(t*1.1+i)*.12});for(const q of flames){const on=state.magics.includes(q.n);q.m.scale.set(1,on?1+.25*Math.sin(t*9+q.i):.22,1);q.m.material.color.set(on?magics[q.n].color:'#2f3432');if(on&&Math.random()<dt*3)fx.burst(q.m.position.clone().setY(q.m.position.y+.3),{count:1,color:magics[q.n].color,speed:.2,up:.8,fall:-.5,life:1.4,size:.06})}
   if(Math.random()<dt*2.5){const a=Math.random()*6.283;fx.burst(new V(X+Math.sin(a)*4.5,her.pos.y+.4,Z+Math.cos(a)*4.5),{count:1,color:'#7fd6ad',speed:.2,up:.5,fall:-.3,life:2.4,size:.07})}})
  const was=c.onLeave;c.onLeave=()=>{was?.();for(const g of [...hung,...flames.map(q=>q.m)])land.scene.remove(g)}
  // One at a time (Jonathan, 2026-12-22): she names the next only when the last one is in your steel. Until then: not yet.
  c.use({x:her.pos.x,z:her.pos.z,r:2.6,label:()=>'Ask to be stronger',when:()=>!talking,act:async()=>{talk()}})
  let talking=false
  const talk=async()=>{talking=true;try{await answer()}catch(e){console.error(e)}finally{talking=false}}
  const answer=async()=>{
   const F=f(),n=nextMagic();if(!n)return speak(LADY,SAYS.all)
   const again=F.lady===n;F.lady=n;F['clue:'+n]=true;const q=flames.find(q=>q.n===n);fx.burst(q.m.position.clone(),{count:again?14:50,color:magics[n].color,speed:1.6,up:1.4,fall:-.4,life:1.3,size:.09})
   if(state.magics.includes(n))await speak(LADY,SAYS.finish)
   else if(again)await speak(LADY,SAYS.not)
   else{if(!F.ladyMet)await speak(LADY,SAYS.first);F.ladyMet=true;await speak(LADY,TOLD[n]);await land.after(0,h=>h.letter(n,'On a sword. '+magics[n].sword+'\n\nIn armor. '+magics[n].armor))}
   land.choose?.(n);changed();save()}
  // A boat back, for whoever let the ferryman bring them.
  {let p=null;for(let r=7;r<20&&!p;r++)for(let k=0;k<16&&!p;k++){const x=X+Math.sin(k*.393)*r,z=Z+Math.cos(k*.393)*r,y=map.height(x,z);if(y>-.25&&y<.25)p=[x-X,z-Z]}if(p){c.at(p[0],p[1],.4).boat();c.use({dx:p[0],dz:p[1],r:2.8,label:()=>'Take the boat',act:t=>land.dock(t)})}}
 })

 // ================= the nine stones =================
 put('ring',9,c=>{
  const {X,Z,b}=c;for(let i=0;i<9;i++){const a=i/9*6.283,h=1.7+.7*Math.sin(i*2.3);c.at(Math.sin(a)*7.6,Math.cos(a)*7.6,a).add(new THREE.CylinderGeometry(.3,.5,h,6),'#7b7a74',0,h/2,0,[.08*Math.sin(i),i,.1*Math.cos(i*2)],.6);b.round(0,0,.5)}
  for(let i=0;i<14;i++){const a=i*2.4,r=1.5+(i%5)*1.1;c.at(Math.sin(a)*r,Math.cos(a)*r,i).add(new THREE.BoxGeometry(.05,.02,.8),i%3?'#7f8a8f':'#5b4a3a',0,.04,0)}
  lantern(c,-6,5.6);lantern(c,6,5.6);for(const [x,z] of [[3.1,2.2],[-2.7,3.1]])fx.pool?.(X+x,W().height(X+x,Z+z),Z+z,.7)
  c.use({dx:0,dz:0,r:2.4,label:()=>'Stand among the stones',when:()=>!land.bounty.on&&!fight.hostile.length&&(f().ringAt||-9)<now()-.5,act:async()=>{f().ringAt=now();const a=Math.random()*6.283;let e=null;for(let k=0;k<10&&!e;k++){const q=a+k*.63,x=X+Math.sin(q)*11,z=Z+Math.cos(q)*11;if(W().open(x,z)&&map.height(x,z)>.3)e=land.bounty.come(x,z)}if(!e)land.bounty.come(X+4,Z+4);save()}})
 })

 // ================= warm black water =================
 put('spring',8,c=>{
  const {X,Z,b}=c,y=W().height(X,Z);for(let i=0;i<16;i++){const a=i/16*6.283,r=3+.25*Math.sin(i*2.7);c.at(Math.sin(a)*r,Math.cos(a)*r,i).add(new THREE.DodecahedronGeometry(.42+.16*Math.sin(i*1.9)),'#6b6a66',0,.12,0,[i,i*2,0],.6)}
  const pool=new THREE.Mesh(new THREE.CircleGeometry(2.9,36).rotateX(-PI/2),glyphs(new THREE.MeshBasicMaterial({color:'#1c3a40',transparent:true,opacity:.92}),{cell:[.09,.13],space:'rest',gap:.1}));pool.position.set(X,y+.13,Z);land.scene.add(pool)
  lantern(c,-3.9,-2.6);lantern(c,4,-2.2);c.at(3.4,3.2,.6).cairn(1)
  // Somebody's armor, folded, and nobody in it.
  for(let i=0;i<4;i++){c.at(-4.3+i*.9,3.7+.3*(i%2),.3*i).box(0,0,0,.5,.22,.42,['#5e6a70','#6b3a34','#4f4a40','#5a5148'][i]);b.add(new THREE.SphereGeometry(.17,10,6,0,6.3,0,1.6),'#4a4f54',0,.24,0)}
  let t=0;c.tick(dt=>{t+=dt;if(Math.random()<dt*12){const a=Math.random()*6.283,r=Math.sqrt(Math.random())*2.7;fx.burst(new V(X+Math.sin(a)*r,y+.3,Z+Math.cos(a)*r),{count:1,color:'#8fa3a8',speed:.12,up:.55,fall:-.5,life:3,size:.13})}})
  const was=c.onLeave;c.onLeave=()=>{was?.();land.scene.remove(pool);pool.geometry.dispose()}
  // He walks in to the middle and goes under. What was wrong with him comes out red, and the water takes it.
  // The first time it leaves you one more health for good. Every time it will give you back once (fight.js hurt).
  const cold=new THREE.Color('#1c3a40'),red=new THREE.Color('#7a1414'),lit=new THREE.Color('#2f8f8a');let bath=null
  const puff=(n,color,o={})=>{for(let i=0;i<n;i++){const a=Math.random()*6.283,r=.5+Math.random()*(o.r||1.6);fx.burst(new V(X+Math.sin(a)*r,y+.2,Z+Math.cos(a)*r),{count:1,color,speed:.3,up:.5,fall:-.3,life:1.8,size:.14,...o})}}
  const leave=()=>{if(!bath)return;const b=bath;bath=null;P.locked=P.rooted=P.noDraw=false;P.lift=0;P.stop(.3);pool.material.color.copy(cold);b.r()}
  c.tick(dt=>{const b=bath;if(!b)return;b.t+=dt;const t=b.t,u=(a,z)=>{const k=Math.max(0,Math.min(1,(t-a)/(z-a)));return k*k*(3-2*k)}
   if(P.dead||!b.r)return leave()
   P.locked=true;P.safe=Math.max(P.safe||0,.5);const k=Math.min(1,t/1.9);P.pos.x=b.x+(X-b.x)*k;P.pos.z=b.z+(Z-b.z)*k;P.goal=b.yaw
   if(k<1){if(P.move!==wadeIn)P.play(wadeIn);if((b.s-=dt)<0){b.s=.32;sfx.play('wade',{at:P,volume:.35});fx.ring(new V(P.pos.x,y+.16,P.pos.z),'#8fd6d2',1.5,.8)}}else if(P.move!==under)P.play(under)
   P.lift=-.38*u(.6,1.9)-1.15*u(2,3.1)+1.3*u(5,6)
   pool.material.color.copy(cold).lerp(red,u(2.9,3.6)*(1-u(4.2,4.9))).lerp(lit,u(4.3,4.9)*(1-u(5.6,6.6)))
   if(t>2.9&&t<4.2&&Math.random()<dt*50)puff(2,'#c22a22')
   if(t>3&&P.hp<P.maxHp)P.hp=Math.min(P.maxHp,P.hp+dt*P.maxHp/1.6)
   if(t>3.05&&!b.a){b.a=1;sfx.play('wade',{at:P,volume:.7,rate:.7});fx.ring(new V(X,y+.18,Z),'#c22a22',3,1.4);puff(24,'#8fd6d2',{speed:1.4,up:1.6,fall:3,life:.7})}
   if(t>4.6&&!b.b){b.b=1;sfx.play('bell',{at:P,volume:.3,rate:.55});for(const s of [3,5,8])fx.ring(new V(X,y+.18,Z),'#5fd0c8',s,1.6);puff(50,'#5fd0c8',{r:2.4,up:1.8,fall:-.6,size:.12,life:2.2});P.hp=P.maxHp}
   if(t>6.5)leave()})
  {const was=c.onLeave;c.onLeave=()=>{was?.();leave()}}
  c.use({dx:0,dz:0,r:4.4,label:()=>'Go into the water',when:()=>!bath&&!fight.near(P.pos,25),act:async()=>{
   P.release();P.draw(false);P.stop(.1);const first=!f().soaked;await new Promise(r=>bath={t:0,s:0,x:P.pos.x,z:P.pos.z,yaw:Math.atan2(X-P.pos.x,Z-P.pos.z)||0,r});if(P.dead)return
   f().soaked=f().spring=f().water=true;P.hp=P.maxHp;P.stamina=P.maxStamina;P.resolve=5
   hud.title('The black water',first?'One more health. And it will bring you back from death once.':'It will bring you back from death once.','land');changed();save()}})
 })

 // ================= three bells =================
 put('bells',9,c=>{
  const {X,Z,b}=c,strokes=[2,3,1],at=[[-4.6,-1.4,.5],[0,-4.4,0],[4.6,-1.4,-.5]];let rung=[],swing=[0,0,0]
  at.forEach(([x,z,a],i)=>{c.at(x,z,a).bell(2.7,'#7a7256');for(let k=0;k<strokes[i];k++)b.box(-1.2,1.05+k*.24,.16,.34,.07,.05,'#e2cf9a');
   c.use({dx:x,dz:z,r:2.6,label:()=>'Ring it',when:()=>!f().bells&&!fight.hostile.length,act:async()=>{
    if(rung.includes(i))return;rung.push(i);sfx.play('bell',{at:P,volume:.55,rate:[1,.82,1.25][i]});fx.ring(new V(X+x,P.pos.y+1.6,Z+z),'#e2cf9a',5,.9);P.play_?.()
    if(rung.length<3)return;const ok=rung.join()==='2,0,1';rung=[]
    await land.after_(1.6)
    if(ok){f().bells=true;give('Star Iron');give('Lacquer Plate');hud.float('Star Iron');hud.float('Lacquer Plate');hud.toast('The bells are quiet now.');fx.ring(new V(X,P.pos.y+.2,Z),'#e2cf9a',9,1.4);changed();save();return}
    // It was not time. They come up anyway.
    for(let k=0;k<4;k++){const a=k*1.57+.4,p=c.free(X+Math.sin(a)*7,Z+Math.cos(a)*7),e=fight.spawn('Drowned',p.x,p.z,{aware:true,group:'bells'});e.wait=1.5+k*.4;fx.burst(e.pos.clone().setY(e.pos.y+.3),{count:30,color:'#4d7a66',speed:2.4,up:1,life:1})}
   }})})
  lantern(c,-2.6,3.4);lantern(c,2.6,3.4);lantern(c,0,-1.4);for(let i=0;i<5;i++)c.at(-3+i*1.5,5.4+.3*Math.sin(i*2),0).grave(.7+.2*(i%2),'#6c6b66',.08*Math.sin(i))
 })
}
