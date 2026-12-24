// The black rock in the middle of the lake: the only place magic and arts come from (Jonathan, 2026-12-24).
// After every Sin it wants heads (heads.js). Bring them and kneel: they lie round the stone, it drinks them, and one more magic goes into your sword
// and your armor at once, for good. Besides that it teaches arts: you choose one from the list, fetch what it wants, and come back. Nothing can fail here.
import {remember} from './memory.js'
import * as THREE from 'three'
import {Fighter,move} from './fighter.js'
import {look as mine} from './player.js'
import {glyphs,atlas,ROWS} from './ascii.js'
import {sets} from './sins.js'
import {magics,swords} from './data.js'
import {RITES,PRICE,rite,asked,tally,full,paid,art,artFull,open,choose,learned,price} from './heads.js'
import {ARTS,ABOUT,RIFT,owned} from './arts.js'
import {state,note,changed,save,learn,FIRST} from './state.js'
import {riteLight,beckon} from './ritelight.js'
import {monolith} from './monolith.js'
import {dress} from './people.js'
import {say,speaking} from './voice.js'
import * as sfx from './sfx.js'
import {name as keyName} from './keys.js'
import {lines} from './lines.js'
const V=THREE.Vector3,PI=Math.PI
export const ROCK=[832,769],NAME='The Black Rock'
// Pieces of the dark that come loose from the stone. They hide what is behind them.
const soot=n=>{
 const g=new THREE.BufferGeometry(),a=new Float32Array(n*3);for(let i=0;i<a.length;i++)a[i]=Math.random();g.setAttribute('position',new THREE.BufferAttribute(a,3));g.boundingSphere=new THREE.Sphere(new V(),9)
 const u={time:{value:0},atlas:{value:atlas},scale:{value:1000}},m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:u,
  vertexShader:`uniform float time,scale;varying float vA,vK;void main(){vK=floor(fract(position.x*7.3)*16.);float t=fract(position.y+time*(.07+.07*position.x)),a=position.z*6.283;
   vec3 p=vec3((position.x-.5)*2.9+sin(time*.6+a)*.16*t*4.,.85+t*2.3,(fract(position.z*5.)-.5)*1.2+cos(time*.5+a)*.5*t);p.xz*=1.+.35*t;
   vec4 q=modelViewMatrix*vec4(p,1.);vA=smoothstep(0.,.1,t)*smoothstep(1.,.45,t)*smoothstep(3.,8.,-q.z);gl_Position=projectionMatrix*q;gl_PointSize=scale*(.1+.1*fract(position.x*31.))*(1.-.4*t)/-q.z;}`,
  fragmentShader:'uniform sampler2D atlas;varying float vA,vK;void main(){vec2 c=gl_PointCoord-.5;float ink=texture2D(atlas,vec2((vK+gl_PointCoord.x)/16.,(1.-gl_PointCoord.y)/'+ROWS.toFixed(1)+')).r,s=smoothstep(.5,.12,length(c));gl_FragColor=vec4(vec3(.17,.15,.2)*ink*.55,max(s*.62,ink)*vA);}'})
 const p=new THREE.Points(g,m);p.renderOrder=3;return {p,u}
}
// Darkness is too dark a blue to give light: it takes a brighter one.
export const HUE=m=>m==='Darkness'?'#4f86ff':magics[m].color
const lying=move([[900,'Death01',2.38,2.39]],{stay:true,grip:0,fade:0}),kneel=move([[900,'Crouch_Idle_Loop',.4,.4]],{stay:true,grip:0,fade:.3})
const NTH=['first','second','third','fourth','fifth','sixth','seventh']
export function rock(land){
 const {fight,player:P,effects:fx,hud,world,scene}=land,H=(x,z)=>world.height(x,z),wait=t=>new Promise(r=>land.timers.push({t,r}))
 land.add(NAME,...ROCK,44,c=>{
  const g=c.b,top=H(c.X,c.Z)+.98,ground=(x,z)=>H(c.X+x,c.Z+z)
  // You come over the bridge from the north: first the slab on its three stones, and behind it the rock (monolith.js), the highest thing on the island.
  // A slab split out of a mountain: flat on top, broken everywhere else.
  const slab=(w,h,d,n)=>{const q=new THREE.BoxGeometry(w,h,d,10,3,6),p=q.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=Math.sin(x*5.1+n)*.09+Math.sin(z*7.3+y*4+n*2)*.08+Math.sin(x*11+z*9)*.04,low=(h/2-y)/h,r=1-.16*Math.pow(Math.abs(x)/(w/2),3)*Math.abs(z)/(d/2);p.setXYZ(i,x*(1-.1*low)*r+f*.8,y+(y<h/2-.01?f:f*.12),z*(1-.25*low)*r+f)}q.computeVertexNormals();return q}
  for(const [x,z] of [[-1,-.1],[.95,-.2],[.1,.35]])c.at(x,z).add(slab(.7,.75,.7,x*4),'#5c6064',0,.36,0);c.at(0,0).add(slab(3.1,.36,1.5,2),'#a3a8ab',0,.8,0);c.b.wall(0,0,1.5,.72)
  for(let i=0;i<9;i++){const a=i*2.4,r=1.9+.6*Math.sin(i*5),x=Math.cos(a)*r*1.2,z=-Math.sin(a)*r*.8;if(Math.abs(x)>.9||z>-.6)c.at(x,z).add(new THREE.DodecahedronGeometry(.16+.09*(i%3)),'#3a3e44',0,.06,0,[i,i,0],.6)}
  c.b.lamps.push({p:new V(c.X,H(c.X,c.Z)+2.1,c.Z-1),color:'#8fa0b4',place:c.def.id})
  const names=RITES.map(r=>r.m),BACK=2.95,stone=monolith(scene,{x:c.X,y:H(c.X,c.Z+BACK)-.1,z:c.Z+BACK,order:names,hue:HUE})
  c.at(0,BACK);c.b.round(0,.1,1.72);for(const [x,z,r] of [[1.85,.75,.95],[-1.85,.5,.75],[-2.4,-.55,.5],[2.6,-.35,.45]])c.b.round(x,z,r)
  let laid=null,light=null,run=null,called=0,hue='#fff';const dust=soot(130);dust.p.position.set(c.X+.3,H(c.X,c.Z)+.6,c.Z+BACK-.4);dust.p.scale.set(1.25,2.5,1.5);scene.add(dust.p)
  const lay=(blade,suit)=>{
   const parts=[blade&&piece(true,blade),suit&&piece(false,suit)].filter(Boolean),q=parts.find(p=>p.q)?.q;laid={q,sword:blade,armor:suit,at:new V(c.X,top+.2,c.Z),off:()=>parts.forEach(p=>p.off()),show:v=>parts.forEach(p=>p.show(v))}}
  const piece=(sword,name)=>{
   const l={...mine,...(sword?{}:sets[name]),steel:swords[sword?name:'Akatsuki'].color,trail:'#fff',first:sword&&name===FIRST},q=new Fighter(scene,land.kit,l);q.away=true;q.trail.mesh.visible=false
   if(sword){const s=q.sword.parent;scene.remove(s);q.props=q.props.filter(p=>p!==s);q.remove();s.position.set(c.X-.55,top+.05,c.Z-.1);s.rotation.set(0,PI/2,0);s.rotateZ(PI/2);s.children[0].visible=true;scene.add(s);return {off:()=>scene.remove(s),show:v=>s.visible=v}}
   else{q.at(c.X+.75,c.Z,PI/2);q.pos.y=top-.02;for(const k of q.cloths)k.floor=top+.02;q.draw(false);q.sheath.visible=false;for(const m of q.skins)m.visible=false;q.play(lying);return {q,off:()=>q.remove(),show:v=>{for(const o of [...q.coats,...q.props,...q.cloths.map(k=>k.mesh)])o.visible=v}}}
  }
  const strip=()=>{laid?.off();laid=null}
  // Without the pieces on the rock you stand there in your old company's plain gear.
  const bare=()=>{const a=state.armor,s=state.sword;state.armor=state.sword='Akatsuki';land.refreshLook();state.armor=a;state.sword=s}
  // ---- a head, cut off at the neck. An officer's has a gold ring round the brow ----
  const thing=officer=>{const o=new THREE.Group(),m=(g,color,y=0)=>{const q=new THREE.Mesh(g,glyphs(new THREE.MeshStandardMaterial({color,roughness:.8}),{cell:[.03,.05],space:'rest',gap:.25}));q.position.y=y;q.castShadow=true;o.add(q)}
   m(new THREE.SphereGeometry(.115,12,10).scale(.88,1.1,1),'#b08f78',.12);m(new THREE.SphereGeometry(.122,12,8,0,PI*2,0,PI*.5).scale(.9,1.05,1.02).rotateX(-.35),'#14100d',.14);m(new THREE.CylinderGeometry(.03,.04,.12,6).rotateX(-.7),'#14100d',.28);m(new THREE.CylinderGeometry(.06,.075,.05,9),'#8c1d17',.015);if(officer)m(new THREE.TorusGeometry(.108,.014,5,16).rotateX(PI/2-.2),'#c9a24a',.17)
   o.scale.setScalar(1.45);return o}
  // You kneel, it gets darker, nobody can touch you, and in the end the world is as it was.
  const kneeling=async f=>{
   if(run)return;run={p:0,won:false,out:[],shot:null};land.busy=true;P.locked=true;P.release?.();P.draw(false);P.goal=Math.atan2(c.X-P.pos.x,c.Z-P.pos.z);P.play(kneel);const flood=world.flood;world.flood=.45
   try{await wait(.7);await f(run)}finally{back();for(const o of run.out)scene.remove(o);light?.end();light=null;strip();land.refreshLook();world.flood=flood;land.busy=false;P.locked=false;if(P.move===kneel)P.stop(.4);run=null}}
  // The camera steps back for it, a little to the side of you, and comes home before your name for it is written.
  const show=o=>{run.shot=land.shot=c.view(o);document.body.classList.add('scene')},back=()=>{if(!run?.shot)return;if(land.shot===run.shot)land.shot=null;run.shot=null;document.body.classList.remove('scene')}
  const drop=(o,x,y,z,yaw)=>{o.position.set(c.X+x,y,c.Z+z);o.rotation.y=yaw;scene.add(o);run.out.push(o);sfx.play('body_fall',{at:o.position,volume:.35,rate:1.25+.15*Math.random()});fx.burst(o.position.clone(),{count:5,color:'#a3201c',speed:.6,up:.5,fall:2,life:.6,size:.07})}
  const stream=(from,to,color,n)=>{for(let i=0;i<=n;i++)fx.burst(from.clone().lerp(to,i/n),{count:3,color,speed:.45,up:.35,fall:-.4,life:.7,size:.09})}
  // ---- magic: sword and armor on the slab, the heads in a ring round it ----
  const offer=r=>kneeling(async q=>{q.m=r.m;show({yaw:200,distance:17.5,ease:1.1})
   const color=HUE(r.m),at=new V(c.X,top+.2,c.Z),me=Math.atan2(P.pos.x-c.X,P.pos.z-c.Z)
   lay(state.sword,state.armor);bare();sfx.play('sword_drop',{at,volume:.5});light=riteLight(land,c,{color,magic:r.m,top});await wait(.8)
   // In two arcs to the left and the right of you. Behind the slab stands the rock.
   for(let i=0;i<r.n;i++){const half=Math.ceil(r.n/2),n=i%half,far=r.n>14?.3*(n%2):0,a=me+(i<half?1:-1)*PI*(.17+.5*(n+.5)/half),x=Math.sin(a)*(2.75+far),z=Math.cos(a)*(2.4+far);drop(thing(r.sam&&i===r.n>>1),x,ground(x,z),z,a+PI+.3*Math.sin(i*5));await wait(1.7/r.n)}
   await wait(.6);sfx.play('soot_hum',{at,volume:.6})
   for(const [i,o] of [...q.out].entries()){const from=o.position.clone();from.y+=.2;stream(from,at,color,7);scene.remove(o);q.p=(i+1)/r.n;await wait(2.6/r.n)}
   q.won=true;stone.burn(r.m);sfx.riteWon(at);fight.shake=Math.max(fight.shake,.12);fx.ring(at.clone().setY(H(c.X,c.Z)+.1),color,9,1.2);fx.burst(at,{count:90,color,speed:3.4,up:2.4,fall:-.5,life:1.3,size:.12});await wait(1.5)
   // And it takes something for it (memory.js). You see it once more, and then you do not have it any more. Nobody says so.
   await remember(land,r.m);hud.fade(0);await wait(.55)
   // It is yours: the light goes over into you, and the blade comes out in its color.
   paid(r);if(state.track==='rock')state.track=null;strip();land.refreshLook();stream(at,fight.chest(P),color,9);fx.burst(fight.chest(P),{count:60,color,speed:2.6,up:1.4,fall:-.6,life:1.1,size:.11});fx.ring(P.pos.clone().setY(P.pos.y+.1),color,6,.9)
   P.hp=P.maxHp;P.stamina=P.maxStamina;P.stop(.4);P.calmFor=0;P.draw(true);await wait(.9);back();hud.title(r.m,'You are now infused with the magic of','sin',HUE(r.m));note(r.m,magics[r.m].set);changed();save();await wait(.9)
  }).then(()=>{land.after(2.2,()=>hud.toast(magics[r.m].set));land.refresh(NAME);land.lastGoal=null;land.goalNow()})
  // ---- an art, for what you cut from people ----
  const teach=n=>kneeling(async q=>{
   const p=PRICE[n],caps=p.k==='captain',color=n===RIFT?'#ffffff':caps?'#ff3b2a':'#e8e2d2',rows=Math.ceil(p.n/5),per=Math.min(5,p.n)
   for(let i=0;i<p.n;i++){const row=Math.floor(i/5);drop(thing(caps),(i%5-(per-1)/2)*.52,top+.01,(row-(rows-1)/2)*(rows>2?.38:.46),.35*Math.sin(i*5));await wait(p.n>5?1.9/p.n:.38)}
   await wait(.7);sfx.play('soot_hum',{at:new V(c.X,top,c.Z),volume:.6})
   for(const o of [...q.out]){const at=o.position.clone();at.y+=.1;fx.burst(at,{count:26,color,speed:.9,up:1.6,fall:-.6,life:1.1,size:.09});scene.remove(o);await wait(p.n>5?.09:.16)}
   const from=new V(c.X,top+.6,c.Z);for(let i=0;i<9;i++){fx.burst(from.clone().lerp(fight.chest(P),i/8),{count:12,color,speed:.5,up:.2,fall:-.2,life:.7,size:.1});await wait(.05)}
   fx.ring(P.pos.clone().setY(P.pos.y+.1),color,7,.9);fight.shake=Math.max(fight.shake,.12)
   learned();if(state.track==='rock')state.track=null;if(n===RIFT)state.flags.rift=true;else learn(n,true)
   const s=state.slots||(state.slots=[null,null,null]);if(n!==RIFT&&!s.includes(n)&&s.includes(null)){s[s.indexOf(null)]=n;state.flags['slot:'+n]=true}
   P.stamina=P.maxStamina;sfx.play('skill',{volume:.8});hud.title(n,'','sin');note(n,ABOUT[n]);changed();save();land.lastGoal=null;land.goalNow()
   const i=(state.slots||[]).indexOf(n),k=n===RIFT?land.tech?.riftKey:null;land.after(3,()=>hud.toast(n===RIFT?(k?'Press '+keyName(k)+' for the Rift in the Void.':'Put it on a key on the Arts page.'):i>=0?'Press '+keyName('tech'+(i+1))+' to use '+n+'.':'Put it on a key on the Arts page.'))
  })
  // ---- everything it has. What you got is gone from the list, what is not open yet is crossed out ----
  // Only the line through the name. Why it is not open yet is said when somebody presses it (Jonathan, 2026-12-24).
  const LATER=k=>'This can be unlocked after you '+(state.sins<k?'kill the '+NTH[k-1]+' Sin.':'bring the rock what it wants now.')
  const offers=()=>{const now=rite(),t=tally(),a=art(),L=RITES.filter(r=>!state.rites.includes(r.m)),A=ARTS.filter(n=>PRICE[n]&&!owned(n)),l=[
    ...L.map((r,i)=>({magic:r.m,head:i?'':'Magic',text:r.m,...(r!==now?{off:true,why:LATER(RITES.indexOf(r)+1)}:{small:state.given===r.m?t.heads+' of '+r.n+' heads':r.n+' heads'})})),
    ...A.map((n,i)=>({art:n,head:i?'':'Arts',text:n,...(!open(n)?{off:true,why:LATER(PRICE[n].sins)}:{small:a?.name===n?a.n+' of '+price(n):price(n)})})),{text:'Nothing',back:true}]
   const at=l.findIndex(o=>o.art&&o.art===a?.name),first=at>=0?at:l.findIndex(o=>!o.off);l[first].at=true;return l}
  c.use({dx:0,dz:-1.3,r:2.4,label:()=>'Kneel at the rock',when:()=>!run,act:async t=>{
   if(full())return offer(asked());if(artFull())return teach(art().name)
   const l=offers(),q=land.shot=c.view({yaw:196,distance:17.5,ease:.8});let o;try{o=l[await t.ask('','',l)]}finally{if(land.shot===q)land.shot=null}state.flags['arts:'+state.sins]=true
   if(o?.art){choose(o.art);state.track=state.mark=null}else if(o?.magic){const s=land.step?.();state.mark=null;state.track=s?.at&&art()?s.id:null}
   changed();save();land.lastGoal=null;land.goalNow()
  }})
  // The voice has spoken (path.js): the stone breathes in the color of what it will give.
  c.call=m=>{called=10;hue=HUE(m);sfx.play('soot_hum',{at:new V(c.X,top,c.Z),volume:.5})}
  beckon(land,c,c.X,top+.3,c.Z,'#fff',()=>run?false:full()?HUE(asked().m):artFull()?'#ff4a3a':called>0?hue:false,4.8,2.8)
  // A look at all of it from the side you came from: you small at its foot, the signs above you.
  c.view=({low=0,...o}={})=>({pitch:2.5,yaw:180,distance:18.5,at:new V(c.X+.2,H(c.X,c.Z)+2.95+low,c.Z+1.6),fog:[26,64],ease:.9,pull:.5,...o})
  // Somebody stands by it who only ever says one thing (Jonathan, 2026-12-24).
  const ghost=c.person({name:'a dead man',look:{...dress('old',4),robe:'#9fb4bd',body:'#66777f',accent:'#cddde4',hat:'#8799a2',rim:'#d5e4ea',hair:'#dce6ea',ghost:true,lite:true},dx:-4.7,dz:-1.9,yaw:PI*.8,work:'Idle_No_Loop',brave:true}),LINE=lines.find(l=>l.id==='rock_ghost');let met=false,spark=0
  const tell=()=>LINE&&say({who:LINE.who,text:LINE.en,file:LINE.id});ghost.verb='Talk to';ghost.talk=async()=>{met=true;ghost.goal=Math.atan2(P.pos.x-ghost.pos.x,P.pos.z-ghost.pos.z);await tell()};ghost.talk.does_=true;ghost.fx.gone.value=.25
  c.tick((dt,time)=>{
   ghost.fx.gone.value=.2+.08*Math.sin(time*1.9)+(Math.random()<.03?.3:0);if((spark-=dt)<0){spark=.2;fx.burst(ghost.pos.clone().setY(ghost.pos.y+.4+Math.random()*1.4),{count:1,color:'#bcd6e2',speed:.2,up:.5,fall:-.3,life:1.7,size:.07,spread:.4})}
   // Once each time you come: he says it by himself when you walk past him.
   if(!met&&!run&&!land.busy&&!land.staged&&!land.quiet&&!hud.talking&&!speaking()&&Math.hypot(P.pos.x-ghost.pos.x,P.pos.z-ghost.pos.z)<6.5){met=true;ghost.goal=Math.atan2(P.pos.x-ghost.pos.x,P.pos.z-ghost.pos.z);tell()}
   {const r=asked(),t=tally(),w=rite(),part=r?Math.min(1,t.heads/r.n):0,last=state.rites[state.rites.length-1]
    stone.tick(dt,run?.m?{to:run.won?1:.08+.92*run.p,how:run.won?1.7:1.1,tint:HUE(run.m),mine:state.rites,soon:run.won?null:run.m}:r?{to:.16+.84*part,how:full()?1.05+.25*Math.sin(time*2.3):called>0?1.2:.6,tint:HUE(r.m),mine:state.rites,soon:r.m}:{to:last?.42:.2,how:called>0?1.1:.34,tint:called>0?hue:last?HUE(last):'#7d8894',mine:state.rites,soon:w?.m})}
   called-=dt;if(run){P.safe=Math.max(P.safe||0,.4);P.calmFor=Math.max(P.calmFor,0);light?.tick(dt,run.p,run.won)}
   dust.u.time.value+=dt*(run?2.2:1);dust.u.scale.value=innerHeight*Math.min(2,devicePixelRatio)*1.87
   if(laid?.q)laid.q.animate(dt,new V(.25,0,0),performance.now()/1000),laid.q.finish()
  })
  Object.assign(c,{offer,teach,offers,get rite_(){return run}})
  const left=c.onLeave;c.onLeave=()=>{left?.();light?.end();light=null;strip();stone.remove();scene.remove(dust.p);dust.p.geometry.dispose()}
 })
 // A village that was named. Three new graves by the road, and nobody says whose.
 const enter=land.onEnter;land.onEnter=(c,def)=>{enter?.call(land,c,def);if(state.flags['cursed:'+def.id]){for(let i=0;i<5;i++)c.at(-7+i*1.3,9.5+.3*(i%2)).grave(.8+.2*(i%2),undefined,.05*(i%3-1))}}
}
