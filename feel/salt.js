// Under the salt (plan/story-2.md): before Greed. His salt yard has one gate, and one thing goes through it every night: a cart.
// You lie under the load while they stab into it. Inside, you cut loose the men who rake his salt, and you open the gate from within.
import * as THREE from 'three'
import {Builder} from './structures.js'
import {state} from './state.js'
import {dress} from './people.js'
import {move} from './fighter.js'
import {swing,mover,chain,saltMat,under as seen,ragged,friend,brawl,rnd,clamp,smooth,pick} from './talekit.js'
import {glyphs} from './ascii.js'
import * as sfx from './sfx.js'
import * as music from './music.js'
const V=THREE.Vector3,PI=Math.PI,X=714,Z=417,G=Z-2
export const SALT={
 lane:.38,            // meters between the three places you can lie in
 lead:[1.5,1.2,1,.92,.82,.95,.8,.72],  // seconds from the red mark to the spear, one after the other
 hurt:.8,hits:3,      // what a spear takes, and how many of them give you away
 still:2.6,           // seconds a man listens at the salt
 dig:2.1}             // seconds until his hand has found you
// The three places men are chained, what they do there, and who stands over them.
const POSTS=[{at:[-14.5,-13.5],men:[[-1.5,-.7],[1.3,-1.1]],work:'Farm_Harvest'},{at:[12.5,-22],men:[[-1.5,.6],[1.4,.9]],work:'Fixing_Kneeling'},{at:[14.6,-7.6],men:[[-1.2,-1],[.9,1.4]],work:'Farm_Harvest'}]
const stirs=(kit,n)=>move([[kit.clip[n].length*400,n,0,kit.clip[n].length*400]],{loop:true,grip:0,fade:.35,stay:true})

export const salt=land=>{
 const {player:P,fight,effects:fx,world}=land,H=(x,z)=>world.height(x,z),place=()=>land.live.get('The Salt Gate'),gate=()=>place()?.gate
 const inside=(x=P.pos.x,z=P.pos.z)=>Math.abs(x-X)<19.4&&z<G-1&&z>Z-26.4

 // ================= the yard =================
 const build=c=>{
  const b=c.b
  c.at(0,-2).palisade(-20,0,-2.45,0);b.palisade(2.45,0,20,0);b.palisade(-20,0,-20,-24.6);b.palisade(20,0,20,-24.6);b.palisade(-20,-24.6,20,-24.6)
  for(const x of [-2.45,2.45]){b.post(x,0,4.6,.2,'#4a3a2f');b.round(x,0,.27)}b.box(0,4.35,0,5.9,.26,.34,'#4a3a2f');b.box(0,4.75,0,6.9,.16,.5,'#3d3129')
  c.at(-4.8,-.6).banner('#b08a30',4);c.at(4.8,-.6).banner('#b08a30',4);c.at(-5.6,-3.6).poleLamp();c.at(5.8,.6).poleLamp();c.at(-12,-23).poleLamp();c.at(9.4,-12.4).poleLamp();c.at(17.6,-15).poleLamp()
  // The salt: one hill of it, and smaller ones that are still being raked together.
  const white=saltMat({cell:[.05,.08]}),heaps=[[4.6,-16.2,4.1,2.5,3.2],[-6.8,-9.6,2.1,1.2,1.7],[-11.2,-20.4,1.7,.95,1.5],[16.4,-19.4,1.9,1.1,1.6]]
  const spill=saltMat({color:'#c9d2d6',cell:[.045,.075],gap:.05,fragment:'if(hash(id)>.62-.5*smoothstep(.35,1.,length(vRest.xz)/vRest.y))discard;outgoingLight*=.8;'});for(const [x,z,r] of [[4.6,-16.2,6.4],[-6.8,-9.6,3.7],[-11.2,-20.4,3],[16.4,-19.4,3.2],[0,-6.4,3.4],[-14.5,-13.5,2.6],[12.5,-22,2.6],[14.6,-7.6,2.4]]){const m=new THREE.Mesh(new THREE.CircleGeometry(r,40).rotateX(-PI/2).translate(0,r,0),spill);m.position.set(X+x,H(X+x,Z+z)+.03-r,Z+z);b.group.add(m)}
  for(const [x,z,rx,h,rz] of heaps){const m=new THREE.Mesh(new THREE.SphereGeometry(1,30,14,0,6.283,0,1.57).scale(rx,h,rz),white);const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++){const q=Math.sin(p.getX(i)*2.1+x)*Math.cos(p.getZ(i)*1.7);p.setY(i,Math.max(-.2,p.getY(i)*(1+.1*q)))}m.geometry.computeVertexNormals();m.position.set(X+x,H(X+x,Z+z)-.12,Z+z);m.castShadow=m.receiveShadow=true;b.group.add(m);c.at(x,z);b.round(0,0,Math.min(rx,rz)*.93,h<1.6)}
  // Where the sea is boiled down: long iron pans over fire, under a roof that has no walls.
  c.at(-6.4,-18.6,.1);b.shed(6.4,3.6,2.7,'#5b4d3a');for(const z of [-.75,.75]){b.box(0,.42,z,5,.16,1,'#4b4a47');b.box(0,.57,z,4.8,.04,.84,'#aeb9ba');for(const x of [-2.2,0,2.2])b.box(x,0,z,.4,.42,.7,'#6b6157')}b.wall(0,0,2.6,1.3)
  c.fires=[[-7.9,-19.2],[-5.1,-17.8],[-6.6,-19.4]].map(([x,z])=>new V(X+x,H(X+x,Z+z)+.2,Z+z))
  c.at(9.6,-9.2,-.5).crates(3);c.at(-17.6,-6,.4).jars(5,'#8d8f8c');c.at(-9.4,-4.4,.2).crates(2);c.at(8.2,-4.6).rack();c.at(17.4,-10.8,.3).jars(4,'#8d8f8c');c.at(-16.8,-22.6,1.2).cart()
  // The barracks: where his men sleep, beside the gate.
  c.at(14.6,-13.6,-PI/2);b.house({w:5.2,d:3.8,h:2.5,wall:'#6d6456',roof:'#3f4648',inside:false})
  for(const q of POSTS){c.at(...q.at);b.post(0,0,1.7,.15,'#3a2f28');b.round(0,0,.22);b.add(new THREE.TorusGeometry(.2,.04,6,12).rotateX(PI/2),'#6f7274',0,1.35,0)}
  for(let i=0;i<5;i++){c.at(-3.5+i*1.3,-5.4-.3*(i%2));b.post(0,0,1.9,.035,'#6a5340')}
  // The gate: two leaves of wood and a bar as thick as a man.
  const leaves=[-1,1].map(side=>{const l=new Builder(world,'saltleaf'+side);l.frame(X+side*2.3,G,0);for(let i=0;i<7;i++)l.box(-side*(.17+i*.325),.16,0,.3,2.95+.12*Math.sin(i*2.3+side),.13,i%3?'#5c4735':'#6a5340');for(const y of [.75,2.3])l.box(-side*1.12,y,.1,2.22,.2,.08,'#3d3129');for(const y of [.75,2.3])l.box(-side*.2,y,.14,.5,.3,.05,'#55534f');l.finish();return l})
  const beam=new Builder(world,'saltbeam');beam.frame(X,G-.34,0);beam.box(0,1.42,0,4.2,.24,.2,'#6a5340');for(const x of [-1.3,1.3])beam.box(x,1.32,.1,.16,.42,.3,'#55534f');beam.finish()
  const g=c.gate={k:0,want:0,bar:0,set(k,now){this.want=k;if(now)this.k=k;solid()},lift(k){this.bar=k;beam.group.position.y=k*1.1;beam.group.rotation.z=0;beam.group.visible=k<1}}
  let on=null;const solid=()=>{const s=g.want<.4;if(s===on)return;on=s;world.release('saltbar');if(s)world.solid({x:X,z:G,hx:2.35,hz:.24,a:0},'saltbar')}
  const turn=()=>{for(const [i,l] of leaves.entries()){const side=i?1:-1;swing(l.group,X+side*2.3,G,-side*g.k*1.78)}}
  if(c.after){g.k=g.want=1;g.lift(1)}solid();turn()
  c.tick((dt,time)=>{if(Math.abs(g.want-g.k)>.002){g.k+=Math.sign(g.want-g.k)*Math.min(Math.abs(g.want-g.k),dt*.62);turn()}
   if(!c.after)for(const f of c.fires)if(Math.random()<dt*26)fx.flame(f,dt,{color:'#ff8a3c',core:'#ffe2a8',size:.34,rate:9});if(!c.after&&Math.random()<dt*7)fx.puff(new V(X-6.4+rnd(-2.2,2.2),H(X-6.4,Z-18.6)+.8,Z-18.6+rnd(-.8,.8)),'#dfe8ea',.5,2)})
  c.onLeave=()=>{for(const l of [...leaves,beam])l.remove();world.release('saltbar')}
 }

 // ================= people of the yard =================
 // Two men on every post, and the iron that holds them.
 const rakers=s=>POSTS.map((q,i)=>{
  const [px,pz]=q.at,men=q.men.map(([x,z],j)=>{const m=s.person({x:X+px+x,z:Z+pz+z,yaw:Math.atan2(-x,-z)+.7*(j?1:-1),look:ragged(i*2+j,i===2&&!j?{size:.9}:{}),work:q.work});m.boy_=i===2&&!j;return m})
  const iron=s.build(X+px,Z+pz,0,b=>{for(const [x,z] of q.men)chain(b,[0,1.35,0],[x*.82,.28,z*.82],.32)})
  return {i,x:X+px,z:Z+pz,men,iron,free:false}})
 const loose=(s,q,fast)=>{if(q.free)return;q.free=true;world.release(q.iron.owner_);q.iron.group.visible=false
  q.men.forEach((m,j)=>{m.work='Idle_Loop';m.stop?.(.3);const to=[[-15.6,-5.2],[-14.4,-6.4],[-16.6,-7],[-13.4,-4.8],[-17,-5.4],[-15,-8]][q.i*2+j];m.follow_=new V(X+to[0],0,Z+to[1]);m.home.set(X+to[0],0,Z+to[1]);m.onArrive=()=>{m.work='Crouch_Idle_Loop'}
   if(fast)m.at(X+to[0],Z+to[1],0)})}
 // His men in the yard. Nobody is where you come out.
 const watch=s=>{
  const w=[],at=(kind,x,z,o={})=>{const e=s.foe(kind,X+x,Z+z,{danger:.05,...o});w.push(e);return e}
  s.walks(at('Recruit',9.6,-14,{group:'salt heap'}),[[X+9.6,Z-11.6],[X+9.8,Z-20.4],[X+2,Z-21.6,PI],[X+9.8,Z-20.4]])
  s.walks(at('Recruit',-10.6,-12,{group:'salt pans'}),[[X-10.4,Z-15.6],[X-1.4,Z-15,0],[X-1.8,Z-6.6],[X-10.8,Z-6.4]])
  s.still(at('Spearman',-13.2,-10.8,{group:'salt pans',yaw:PI*.9}),PI*.9)
  s.still(at('Duelist',10.2,-20,{group:'salt post',yaw:2.2}),2.2)
  s.still(at('Spearman',12.2,-6.4,{group:'salt gate',yaw:1.9}),1.9)
  s.still(at('Recruit',-1.8,-4.2,{group:'salt gate',yaw:PI}),PI)
  return w}

 // ================= 1 · the cart =================
 const ride=async s=>{
  await s.enter(X+2.5,Z+27,PI);const g=gate();g?.set(0,true);g?.lift(0);s.off(()=>{const q=gate();q?.set(0,true);q?.lift(0)});music.set(null)
  const out=[['Spearman',-3.6,.4],['Spearman',3.6,.2],['Recruit',-9,1.6],['Duelist',7.2,2.4]].map(([k,x,z],i)=>s.still(s.foe(k,X+x,Z+z,{yaw:i>1?(i>2?-.5:.5):0,group:'salt road',danger:.05}),i>1?(i>2?-.5:.5):0,true))
  // The cart is built once where it stands and moved as one piece.
  const x0=X+.4,z0=Z+17.5,cart=s.build(x0,z0,PI,b=>{b.cart();b.box(0,.6,1.5,.08,.08,1.9,'#4a3a2f')});world.release(cart.owner_);const put=mover(cart),sight=seen(),white=sight.mat
  const heap=new THREE.Mesh(new THREE.SphereGeometry(1,26,12,0,6.283,0,1.52).scale(.66,.5,1.12),white);heap.position.set(x0,cart.origin.y+.7,z0);heap.castShadow=true;cart.group.add(heap)
  const pos=new V(x0,0,z0);let yaw=0,hidden=false,hits=0,done='',shown=0,squeeze=0;const man=s.person({name:'the salt carrier',x:x0-.95,z:z0-1.8,yaw:.6,look:dress('old',0),talk:async(t,q)=>t.say(q.name,'They look under everything.')})
  const lie=()=>{const q=s.side();return Math.abs(q)<.4?0:Math.sign(q)}
  const roll=async(path,speed=1.55)=>{man.talk=null;let d=0;const L=[pos.clone(),...path.map(p=>new V(p[0],0,p[1]))];let i=0
   await s.until(dt=>{let go=speed*Math.min(1,.25+d*1.6)*dt;d+=dt;while(go>0&&i<L.length-1){const a=L[i+1],l=Math.hypot(a.x-pos.x,a.z-pos.z);if(l<=go){pos.x=a.x;pos.z=a.z;go-=l;i++}else{const want=Math.atan2(pos.x-a.x,pos.z-a.z),e=Math.atan2(Math.sin(want-yaw),Math.cos(want-yaw));yaw+=e*Math.min(1,dt*2.4);pos.x+=(a.x-pos.x)/l*go;pos.z+=(a.z-pos.z)/l*go;go=0}}
    man.follow_=new V(pos.x-Math.sin(yaw)*3.6-.1,0,pos.z-Math.cos(yaw)*3.6);if(Math.random()<dt*7)fx.puff(new V(pos.x+rnd(-.7,.7),H(pos.x,pos.z)+.1,pos.z+rnd(-.6,.6)),'#c9c2ae',.22,1);return i>=L.length-1})}
  const body=lay()
  s.tick(dt=>{const y=pos.y=H(pos.x,pos.z);put(pos.x,y+(cart.origin.y-H(x0,z0)),pos.z,yaw);if(!hidden)return
   shown+=(lie()*SALT.lane-shown)*(1-Math.exp(-dt*9));P.safe=Math.max(P.safe,.2);P.pos.set(pos.x+Math.cos(yaw)*shown,y,pos.z-Math.sin(yaw)*shown);P.sure=null;P.lift=.72-.1*squeeze;P.yaw=P.goal=yaw;P.speed=0
   sight.u.lane.value=shown;sight.u.breath.value=Math.sin(s.t*2.3)})
  function lay(){return {on(){P.draw(false);P.hide(true);P.noDraw=true;sight.u.there.value=1},off(){P.hide(false);P.lift=0;P.noDraw=false;P.stop(.05);sight.u.there.value=0}}}
  const under=()=>{hidden=true;s.hold(true);body.on()},up=(dx,dz)=>{hidden=false;body.off();s.hold(false);P.at(pos.x+dx,pos.z+dz,PI);P.sure=null;s.shot(null)}
  s.off(()=>{if(hidden)body.off()})
  s.tell('Get through the salt gate','Hide under the salt in the cart.')
  const how=await s.race(Promise.race([s.used({x:x0,z:z0,r:2.6,label:'Climb under the salt',when:()=>out.every(e=>!e.aware)}).then(()=>'salt'),s.until(()=>!s.alive(out).length).then(()=>'blood'),s.until(()=>inside()).then(()=>'in')]))
  if(how==='in')return
  if(how==='blood')return force(s,g)
  s.say('salt_8').catch(()=>{});await s.wait(.4);await s.fade(1);under();pos.set(x0,0,z0);s.tell('Lie still','The cart is going in.');s.shot({pitch:50,yaw:24,distance:8.2,at:pos,ahead:0,fog:[13,38],ease:.6,cut:true,play:true});await s.wait(.5);await s.fade(0)
  // ---- the road, and the two who stop him ----
  const L=out[0],R=out[1],kit=land.knees.kit,stand=(e,side)=>s.sends(e,pos.x+side*1.42,pos.z+.1,{yaw:-side*PI/2,near:.12,speed:1.5})
  await roll([[X,Z+4.6]]);sfx.play('stones_light',{at:man,volume:.3});stand(L,-1);stand(R,1);await s.say('salt_2');await s.until(dt=>L.there&&R.there||(shot_+=dt)>4);await s.say('salt_3')
  // One spear: where it will go in, when, and the man who drives it. Two at once leave you one place.
  const marks=[0,1,2].map(()=>{const m=new THREE.Mesh(new THREE.RingGeometry(.2,.25,28).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:'#ff3326',depthTest:false,transparent:true}));m.renderOrder=9;m.visible=false;m.frustumCulled=false;return s.add(m)})
  const aim=(side,lane,deep)=>{const z=1.42+side*-lane*SALT.lane,h=[-.1,1.62-.52*deep,.42+.2*deep],t=[0,.92,z],d=new V(t[0]-h[0],t[1]-h[1]-.35,t[2]-h[2]).normalize();return {bh:h,bd:d.toArray(),wb:1,bb:[0,.4,.9],hl:[.16,1.2-.4*deep,.5+.1*deep],wl:.9,el:[.8,-.1,.3],er:[-.9,.2,.1]}}
  const hit=()=>{hits++;P.hp=Math.max(.5,P.hp-SALT.hurt);land.hud.pain();sfx.play('stab_in',{at:P,volume:.7});fx.burst(new V(P.pos.x,P.pos.y+1.15,P.pos.z),{count:30,color:'#c22b35',speed:1.7,up:1.2,fall:3,life:.8});white.color.lerp(new THREE.Color('#8e1b22'),.3);land.pad?.rumble?.(1,.6,240)}
  const stab=async(lanes,lead)=>{
   const y=()=>H(pos.x,pos.z)+1.24,men=lanes.map(l=>l<0?L:l>0?R:Math.random()<.5?L:R);if(men.length>1&&men[0]===men[1])men[1]=men[0]===L?R:L
   lanes.forEach((l,i)=>{const m=marks[i];m.visible=true;m.position.set(pos.x+l*SALT.lane,y(),pos.z+.12);const side=men[i]===L?-1:1;if(men[i].dead===undefined)kit.act(men[i],[{t:.22,held:1,lean:-.06,fl:[.16,.09,.16],fr:[-.16,.09,-.2],...aim(side,l,0)},{t:lead-.1,lean:-.1,...aim(side,l,-.12)},{t:lead+.02,hard:true,lean:.34,...aim(side,l,1)},{t:lead+.34,lean:.3,...aim(side,l,.9)},{t:lead+.62,held:0,wb:0,wl:0,lean:0}],[],()=>{})})
   let t=0;await s.until(dt=>{t+=dt;lanes.forEach((l,i)=>marks[i].scale.setScalar(Math.max(.42,1.25-.83*t/lead)));return t>=lead})
   for(const m of marks)m.visible=false;sfx.play('thrust',{at:pos_(),volume:.6});sfx.play('step_snow',{at:pos_(),volume:.9,rate:.7});fight.shake=Math.max(fight.shake,.1);lanes.forEach(l=>fx.burst(new V(pos.x+l*SALT.lane,y(),pos.z+.12),{count:13,color:'#8f9a9f',speed:2.6,up:2.2,fall:7,life:.45}))
   if(lanes.some(l=>Math.abs(shown-l*SALT.lane)<SALT.lane*.62))hit();await s.wait(.42)
   return hits<SALT.hits}
  const pos_=()=>({pos:new V(pos.x,H(pos.x,pos.z)+1,pos.z)})
  const found=async()=>{for(const e of [L,R])land.knees.cast.get(e)?.off();s.say('salt_4').catch(()=>{});await s.wait(.7);up(0,2.1);P.draw(true);P.hp=Math.max(P.hp,Math.min(P.maxHp,2.2));P.safe=1.2;s.tell('Kill the guards','They found you.');s.rouse(out)}
  s.tell('Dodge the spears','Lean left and right.')
  let ok=await stab([0],SALT.lead[0]+.35);if(ok)ok=await stab([-1],SALT.lead[0]);if(ok)ok=await stab([1],SALT.lead[1]);if(ok)ok=await stab([0],SALT.lead[2]);if(ok)ok=await stab(pick([[-1,0],[0,1]]),SALT.lead[1]);
  // ---- he puts his ear to it ----
  if(ok){s.tell('Do not move','He is listening.');const z=1.42;kit.act(R,[{t:.5,held:1,lean:.72,bow:.5,side:.1,look:.5,down:.18,fl:[.16,.09,.3],fr:[-.16,.09,-.24],hl:[.2,1.14,z-.3],hr:[-.2,1.16,z-.34],wl:1,wr:1},{t:.5+SALT.still,lean:.76,look:.6},{t:.9+SALT.still,held:0,lean:0,down:0,wl:0,wr:0,bow:0,look:0}],[],()=>{});await s.wait(.75);let slip=0,quiet=0
   await s.until(dt=>{quiet+=dt;if(Math.abs(s.side())>.3){slip+=dt;if(Math.random()<dt*30)fx.burst(new V(pos.x+Math.sign(s.side())*.5,H(pos.x,pos.z)+1.1,pos.z),{count:3,color:'#f4f8f8',speed:.7,up:.3,fall:6,life:.6})}return slip>.16||quiet>SALT.still-.4})
   if(slip>.16){sfx.play('stones_light',{at:pos_(),volume:.5});ok=await stab([lie(),lie()?0:pick([-1,1])],.5)}else await s.wait(.5)}
  if(ok){s.tell('Dodge the spears','Lean left and right.');for(const [l,i] of [[[1],3],[[0,-1],2],[[0],4],[[-1],4],[[0,1],2],[[-1],6],[[0],7],[[1],7]]){ok=await stab(l,SALT.lead[i]);if(!ok)break}}
  if(!ok){await found();await s.done(out);return force(s,g)}
  await s.wait(.3);s.tell('Lie still','They are letting you in.');await s.say('salt_5');for(const e of [L,R])s.sends(e,e===L?X-3.6:X+3.6,Z+.4,{yaw:0})
  // ---- through the gate, and the one who digs with his hand ----
  g?.lift(1);sfx.play('door_slam',{at:pos_(),volume:.35,rate:.7});g?.set(1);await s.wait(1);await roll([[X,Z-6.6]]);g?.set(0);sfx.play('door_slam',{at:pos_(),volume:.5,rate:.8});await s.wait(.6);g?.lift(0)
  const boss=s.foe('Captain',X+4.6,Z-7.4,{yaw:-PI/2,group:'salt dig',danger:0});boss.rank={...boss.rank,calls:false};s.sends(boss,pos.x+1.28,pos.z+.1,{yaw:-PI/2,near:.12,speed:1.35})
  s.shot({pitch:24,yaw:48,distance:5.6,at:pos,ahead:0,fog:[11,30],ease:1.2});let late=0;await s.until(dt=>boss.there||(late+=dt)>5);if(boss.dead!==undefined)return
  await s.say('salt_9');s.tell('Pull him in','Press when the ring closes.')
  boss.draw(false);kit.act(boss,[{t:.35,held:1,lean:.34,bow:.3,fl:[.17,.09,.3],fr:[-.17,.09,-.26],hl:[.34,1.02,.56],wl:1,el:[.8,.2,-.4],hr:[-.12,1.3,.6],wr:1,er:[-.8,.5,-.3]},{t:.8,lean:.5,hr:[-.02,1.04,.8]},{t:1.15,lean:.44,hr:[-.16,1.1,.72]},{t:1.5,lean:.56,hr:[.05,1,.84]},{t:SALT.dig,hard:true,lean:.68,hr:[.02,.9,.92]},{t:SALT.dig+.5,lean:.68}],[[.4,()=>sfx.play('step_snow',{at:boss,volume:.6,rate:.6})],[1.1,()=>sfx.play('step_snow',{at:boss,volume:.6,rate:.55})]],()=>{})
  await s.wait(.55);const r=await s.ring({key:'finish',seconds:SALT.dig-.5,good:.42,after:.24,at:()=>new V(pos.x+.1,H(pos.x,pos.z)+1.35,pos.z)})
  if(r!=='hit'){boss.dead===undefined&&land.knees.cast.get(boss)?.off();P.hp=Math.max(.5,P.hp-1);land.hud.pain();s.say('salt_4').catch(()=>{});await s.wait(.35);up(-1.9,.6);P.draw(true);P.safe=1;s.tell('Kill the captain','He found you.');s.rouse([boss]);await s.done([boss]);return}
  // You have his arm. Then you have him.
  sfx.play('stab_in',{at:boss,volume:.55});sfx.play('step_snow',{at:boss,volume:1,rate:.5});fight.shake=Math.max(fight.shake,.16);land.pad?.rumble?.(.8,.5,200);squeeze=1
  const from=boss.pos.clone();boss.fixed=true;kit.act(boss,[{t:.16,hard:true,held:1,lean:1.1,tip:.5,hr:[0,.86,1.3],hl:[.3,1,.9],wl:1,wr:1},{t:.42,tip:1.35,lean:.5,down:-.42,fl:[.2,.5,-.7],fr:[-.2,.7,-.66]},{t:2,tip:1.4}],[],()=>{})
  let k=0;await s.until(dt=>{k=Math.min(1,k+dt/.52);boss.pos.x=from.x+(pos.x-from.x)*smooth(k)*.9;boss.pos.z=from.z+(pos.z-from.z)*smooth(k);boss.sure=null;boss.fx.gone.value=clamp((k-.55)/.4);if(Math.random()<dt*50)fx.burst(new V(pos.x+rnd(-.4,.4),H(pos.x,pos.z)+1.1,pos.z+rnd(-.6,.6)),{count:6,color:'#8f9a9f',speed:2.6,up:2,fall:7,life:.5});return k>=1})
  land.knees.cast.get(boss)?.off();s.drop(boss);state.kills++;fx.burst(new V(pos.x,H(pos.x,pos.z)+1.15,pos.z),{count:14,color:'#c22b35',speed:1,up:.8,fall:4,life:.6});white.color.lerp(new THREE.Color('#b0646a'),.25)
  s.tell('Lie still','They are looking for him.');await s.wait(.9);await s.say('salt_6');await s.wait(.25);await s.say('salt_7');s.shot({pitch:46,yaw:20,distance:9.4,at:pos,ahead:0,fog:[13,38],ease:1})
  await Promise.all([roll([[X-3.2,Z-11],[X-9.5,Z-12.4],[X-12.4,Z-15.4]],2),s.wait(4.2).then(()=>s.fade(1))]);up(1.5,1.2);P.at(X-17.6,Z-18.6,2.4);P.sure=null;land.cam?.behind?.(2.4);await s.wait(.3);await s.fade(0)}
 let shot_=0
 // The other way in: nobody left outside. Then they come out themselves, and leave it open behind them.
 const force=async(s,g)=>{
  s.tell('Kill the men who come out','The gate is barred from inside.');await s.wait(2.6);const c=[['Captain',0,-4.4],['Recruit',-1.2,-5.4],['Recruit',1.2,-5.4]].map(([k,x,z])=>s.foe(k,X+x,Z+z,{yaw:0,group:'salt out',danger:0}));c[0].rank={...c[0].rank,calls:false}
  sfx.play('door_slam',{at:c[0],volume:.5,rate:.7});g?.lift(1);g?.set(1);await s.wait(.8);s.rouse(c);await s.done(c);s.tell('Go in through the gate','');await s.until(()=>inside())}

 // ================= 2 · the men who rake =================
 const yard=async s=>{
  await s.enter(X-17.6,Z-18.6,2.4);const men=rakers(s),w=watch(s);music.set(null);let rung=false
  const say=()=>{const n=men.filter(q=>q.free).length;s.tell('Free the chained men',n+' of 3')};say()
  // Somebody shouts: the ones who slept come out too, once.
  s.tick(dt=>{if(rung||!w.some(e=>e.dead===undefined&&e.aware&&(e.shout_=(e.shout_||0)+dt)>6.5))return;rung=true;sfx.play('bell',{at:{pos:new V(X+12,H(X,Z)+3,Z-13)},volume:.45,rate:1.5});const m=[['Recruit',10.6,-11.6],['Recruit',10.6,-15.2],['Spearman',9.8,-13.4]].map(([k,x,z])=>{const e=s.foe(k,X+x,Z+z,{yaw:-PI/2,group:'salt sleepers',danger:0});e.fadeIn=.6;return e});s.rouse(m)})
  const cut=q=>new Promise((ok,no)=>{s.used({x:q.x,z:q.z,r:2.3,label:'Cut the chain',when:()=>!fight.near(P.pos,7)}).then(async()=>{s.hold(true);P.yaw=P.goal=Math.atan2(q.x-P.pos.x,q.z-P.pos.z);P.draw(true);P.play(chop);await s.wait(.34);const at=new V(q.x,H(q.x,q.z)+1.15,q.z);sfx.play('clash',{at:{pos:at},volume:.5});sfx.play('coins',{at:{pos:at},volume:.35,rate:.7});fx.burst(at,{count:26,color:'#ffd9a0',speed:4,up:1,fall:6,life:.4});loose(s,q);await s.wait(.5);s.hold(false);P.draw(false);say();if(men.filter(o=>o.free).length===1)s.say('salt_10').catch(()=>{});ok()}).catch(no)})
  await Promise.all(men.map(cut));s.left=w.filter(e=>e.dead===undefined);s.men_=men}
 const chop=move([[.2,'Sword_Regular_C',.2,.46],[.14,'Sword_Regular_C',.46,.72],[.4,'Sword_Regular_C',.72,1.05]],{fade:.08})

 // ================= 3 · the gate from inside =================
 const master=async s=>{
  await s.enter(X-13.6,Z-7.4,2);const g=gate();let men=s.men_;if(!men){men=rakers(s);for(const q of men)loose(s,q,true)}
  s.tell('Open the gate from inside','Lift the bar.')
  await s.used({x:X,z:G-1.5,r:2.4,label:'Lift the bar',when:()=>!fight.near(P.pos,6)})
  s.hold(true);P.yaw=P.goal=0;P.draw(false);P.play(stirs(land.kit,'Push_Loop'));sfx.play('beam_collapse',{at:P,volume:.25,rate:.8});let k=0;await s.until(dt=>{k+=dt/1.7;g?.lift(Math.min(.98,k*.55));return k>=.75})
  // ---- the one whose salt it is ----
  const X1=X+9.6,Z1=Z-12.6,b=s.foe('Heavy',X1,Z1,{yaw:-2.4,group:'salt master',danger:0,look:{robe:'#cfcac0',body:'#4a4038',accent:'#8a2a2a',hat:'#2a2522',size:1.3,bare:true,hair:'#d8d4cb'}});b.name='the salt master';b.rank={...b.rank,name:'the salt master',captain:true,calls:false,hp:15};b.hp=b.max=15
  const guards=[['Recruit',8.4,-10.2],['Recruit',11.2,-10.6],['Spearman',7.8,-14.4]].map(([k,x,z])=>s.foe(k,X+x,Z+z,{yaw:-2.2,group:'salt master',danger:0}));for(const e of [b,...guards])s.still(e,e.yaw,true)
  sfx.play('door_slam',{at:b,volume:.7});P.stop(.3);P.goal=Math.atan2(X1-P.pos.x,Z1-P.pos.z);await s.say('salt_11');s.hold(false);P.draw(true)
  // The rakers do not run. They have rakes.
  const mates=[];for(const q of men)for(const m of q.men){if(mates.length<4&&!m.boy_){const e=friend(s,m.pos.x,m.pos.z,{look:{...m.look_,unarmed:false,weapon:'spear'},hp:9,yaw:2});s.gone(m);mates.push(e)}}
  const all=[b,...guards,...(s.left||[]).filter(e=>e.dead===undefined)];s.rouse(all);brawl(s,guards,mates,{share:.8});s.tell('Kill the salt master','')
  // A shovel of salt in your eyes: for a breath you see nothing, and he comes out of it.
  let next=5;s.tick(dt=>{if(b.dead!==undefined||b.kneels||!b.aware||b.foe)return;next-=dt;const d=b.pos.distanceTo(P.pos);if(next<=0&&!b.move&&d<6&&d>1.6&&!P.dead){next=rnd(9,13);b.wait=Math.max(b.wait,1.1);b.play(fling);fight.later(.42,()=>{if(b.dead!==undefined||!s.open)return;const a=Math.atan2(P.pos.x-b.pos.x,P.pos.z-b.pos.z);for(let i=0;i<7;i++)fx.puff(new V(b.pos.x+Math.sin(a+rnd(-.3,.3))*(.8+i*.6),b.pos.y+1.2,b.pos.z+Math.cos(a+rnd(-.3,.3))*(.8+i*.6)),'#f2f6f6',.9,3);sfx.play('swish',{at:b,volume:.8});sfx.play('step_snow',{at:b,volume:1,rate:1.3});if(b.pos.distanceTo(P.pos)<6.4&&!(P.safe>.3)){world.white=.82;fight.later(1.5,()=>{world.white=0});b.wait=.55}})}})
  await s.done(all)
  // ---- open ----
  s.tell('Open the gate','Let them out.');await s.used({x:X,z:G-1.5,r:2.6,label:'Open it'});s.hold(true);P.draw(false);P.yaw=P.goal=0;P.play(stirs(land.kit,'Push_Loop'));g?.lift(1);g?.set(1);sfx.play('beam_collapse',{at:P,volume:.35,rate:.7});await s.wait(1.7);P.stop(.4);s.hold(false)
  // They go home. The old man has been standing out there since the cart went in without him.
  const old=s.person({name:'the salt carrier',x:X+.6,z:Z+9,yaw:PI,look:dress('old',0)}),boy=men.flatMap(q=>q.men).find(m=>m.boy_),walk=[...men.flatMap(q=>q.men).filter(m=>s.folk.includes(m)&&m!==boy)]
  for(const e of mates)if(e.dead===undefined){const p=s.person({x:e.pos.x,z:e.pos.z,yaw:e.yaw,look:{...e.look_,weapon:'none',unarmed:true}}),i=fight.allies.indexOf(e);if(i>=0){fight.allies.splice(i,1);e.remove()}walk.push(p)}
  walk.forEach((m,i)=>{m.onArrive=()=>{m.follow_=new V(X+(i%2?34:-34),0,Z+22+i);m.onArrive=null};m.follow_=new V(X+rnd(-1,1),0,Z+5+i)})
  s.tell('','');if(boy){boy.stop?.(.3);boy.work='Idle_Loop';boy.onArrive=()=>{boy.face0=0;boy.home.copy(boy.pos)};boy.follow_=new V(X+.4,0,Z+7.4)}
  await s.wait(3.2);await s.say('salt_12');let t=0;await s.until(dt=>(t+=dt)>9||boy&&!boy.follow_);old.goal=PI;await s.wait(2)}
 const fling=move([[.4,'Sword_Regular_B',0,.2],[.16,'Sword_Regular_B',.2,.46],[.5,'Sword_Regular_B_Rec',.2,.8]],{grip:.4,fade:.1})

 return {id:'salt',sin:'Greed',name:'The Salt Gate',title:'Under the salt',at:[X,Z],r:40,reach:30,back:[X+2,Z+28],text:'Go to the salt yard',why:'Men went in there and did not come out.',clear:[[X-10,Z-14,11.5],[X+10,Z-14,11.5],[X,Z-8,9],[X-16,Z-22,6],[X+16,Z-22,6],[X-16,Z-6,6],[X+16,Z-6,6]],first:'Get through the salt gate first.',
  note:'I went through his gate under a load of salt. The men who raked it walked out the same way.',place:build,parts:[ride,yard,master]}
}
