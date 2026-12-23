// The black rock on the island in the lake. Lay a sword or an armor on it, give what its magic asks for, and take it back changed.
import * as THREE from 'three'
import {Fighter,move} from './fighter.js'
import {look as mine} from './player.js'
import {dress} from './people.js'
import {glyphs} from './ascii.js'
import {blows,ranks,kind} from './enemy.js'
import {sets} from './sins.js'
import {magics,swords,offerings} from './data.js'
import {next as nextArt,ready as artReady,price,pay,PRICE} from './heads.js'
import {ARTS,ABOUT,RIFT,owned} from './arts.js'
import {SECOND} from './letters.js'
import {atlas,ROWS} from './ascii.js'
import {state,note,changed,save,give,take,count,learn,FIRST} from './state.js'
import {riteLight,beckon} from './ritelight.js'
import * as sfx from './sfx.js'
import {held as keyHeld,is as keyIs,name as keyName} from './keys.js'
const V=THREE.Vector3,PI=Math.PI
export const ROCK=[976,845],NAME='The Black Rock'
// Pieces of the dark that come loose from the stone. They hide what is behind them.
const soot=n=>{
 const g=new THREE.BufferGeometry(),a=new Float32Array(n*3);for(let i=0;i<a.length;i++)a[i]=Math.random();g.setAttribute('position',new THREE.BufferAttribute(a,3));g.boundingSphere=new THREE.Sphere(new V(),9)
 const u={time:{value:0},atlas:{value:atlas},scale:{value:1000}},m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:u,
  vertexShader:`uniform float time,scale;varying float vA,vK;void main(){vK=floor(fract(position.x*7.3)*16.);float t=fract(position.y+time*(.07+.07*position.x)),a=position.z*6.283;
   vec3 p=vec3((position.x-.5)*2.9+sin(time*.6+a)*.16*t*4.,.85+t*2.3,(fract(position.z*5.)-.5)*1.2+cos(time*.5+a)*.5*t);p.xz*=1.+.35*t;
   vA=smoothstep(0.,.1,t)*smoothstep(1.,.45,t);vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=scale*(.1+.1*fract(position.x*31.))*(1.-.4*t)/-q.z;}`,
  fragmentShader:'uniform sampler2D atlas;varying float vA,vK;void main(){vec2 c=gl_PointCoord-.5;float ink=texture2D(atlas,vec2((vK+gl_PointCoord.x)/16.,(1.-gl_PointCoord.y)/'+ROWS.toFixed(1)+')).r,s=smoothstep(.5,.12,length(c));gl_FragColor=vec4(vec3(.17,.15,.2)*ink*.55,max(s*.62,ink)*vA);}'})
 const p=new THREE.Points(g,m);p.renderOrder=3;return {p,u}
}
const asks={Blood:'Your blood. Hold E and let it drink.',Death:'A life. Someone is already kneeling.',Darkness:'The light. Put out every lamp.',Fear:'That you stand still.',Curse:'A village. They will not know why.',Torment:'That you come to it, tied.',Possession:'You. Then take yourself back.'}
// What to do, in plain words, at the top left.
const TELL={Blood:['Hold still and bleed','Let go when it bites.'],Death:['Cut the man who kneels','It wants a life.'],Darkness:['Put out the four lamps','Something comes each time.'],Fear:['Do not move','They are not real.'],Curse:['Name a village','It pays for you.'],Torment:['Pull yourself to the rock','Before you bleed out.'],Possession:['Beat the one who gets up','He wears your face.']}
// Darkness is too dark a blue to give light: it takes the color of its point on the map.
export const HUE=m=>m==='Darkness'?'#4f86ff':magics[m].color
const lying=move([[900,'Death01',2.38,2.39]],{stay:true,grip:0,fade:0}),kneeling=move([[900,'Fixing_Kneeling',.5,.5]],{stay:true,grip:0,fade:.3}),crawl=move([[1.5,'Zombie_Walk_Fwd_Loop',0,1.5]],{loop:true,stay:true,grip:0,fade:.3}),kneel=move([[900,'Crouch_Idle_Loop',.4,.4]],{stay:true,grip:0,fade:.3})
export function rock(land){
 const {fight,player:P,effects:fx,hud,world,scene}=land,H=(x,z)=>world.height(x,z),waits=[]
 const until=f=>new Promise(r=>waits.push({r,f})),wait=t=>new Promise(r=>waits.push({t,r}))
 land.systems.push(dt=>{for(let i=waits.length;i--;){const w=waits[i];if(w.f?w.f(dt):(w.t-=dt)<=0)waits.splice(i,1)[0].r()}})
 const keys=new Set();addEventListener('keydown',e=>{keys.add(e.code);if(!e.repeat)land.rockKey?.(e.code)},true);addEventListener('keyup',e=>keys.delete(e.code),true);addEventListener('blur',()=>keys.clear());addEventListener('mousedown',()=>land.rockKey?.('Mouse'),true)
 land.keys=keys
 // ---- what the dead leave behind, once you know the ritual ----
 let T=0,touched=-99;const hurt=fight.hurt.bind(fight);fight.hurt=(...a)=>{touched=T;return hurt(...a)}
 land.systems.push(dt=>{T+=dt;for(const e of fight.enemies)if(e.aware&&e.dead===undefined)e.met??=T;const g=P.grabbed?.e;if(g)g.held_=true})
 const earned={
  Death:e=>e.rank.name==='Hollow Captain'&&!e.fake}
 const killed=fight.onKill;fight.onKill=e=>{killed(e);if(land.staged||e.fake)return;for(const m of state.magics)if(earned[m]?.(e)&&!(count(offerings[m].item)>2)&&give(offerings[m].item)){const at=fight.chest(e);hud.float(offerings[m].item);fx.burst(at,{count:50,color:magics[m].color,speed:1.6,up:2.2,fall:-.8,life:1.4,size:.12});fx.ring(e.pos.clone().setY(e.pos.y+.1),magics[m].color,3,.9);if(!state.flags['gift:'+m]){state.flags['gift:'+m]=true;hud.sub('',offerings[m].item+'. The rock will want it.',3.4)}save()}}
 land.add(NAME,...ROCK,13,c=>{
  const g=c.b,top=H(c.X,c.Z)+.98
  // One slab on three stones, seven thin stones around it. A stone glows once its magic has been paid for.
  // A slab split out of a mountain: flat on top, broken everywhere else.
  const slab=(w,h,d,n)=>{const q=new THREE.BoxGeometry(w,h,d,10,3,6),p=q.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=Math.sin(x*5.1+n)*.09+Math.sin(z*7.3+y*4+n*2)*.08+Math.sin(x*11+z*9)*.04,low=(h/2-y)/h,r=1-.16*Math.pow(Math.abs(x)/(w/2),3)*Math.abs(z)/(d/2);p.setXYZ(i,x*(1-.1*low)*r+f*.8,y+(y<h/2-.01?f:f*.12),z*(1-.25*low)*r+f)}q.computeVertexNormals();return q}
  for(const [x,z] of [[-1,.1],[.95,.2],[.1,-.35]])c.at(x,z).add(slab(.7,.75,.7,x*4),'#5c6064',0,.36,0);c.at(0,0).add(slab(3.1,.36,1.5,2),'#a3a8ab',0,.8,0);c.b.wall(0,0,1.5,.72)
  for(let i=0;i<9;i++){const a=i*2.4,r=1.9+.6*Math.sin(i*5);c.at(Math.cos(a)*r*1.2,Math.sin(a)*r*.8).add(new THREE.DodecahedronGeometry(.16+.09*(i%3)),'#5c6064',0,.06,0,[i,i,0],.6)}
  c.b.lamps.push({p:new V(c.X,H(c.X,c.Z)+2.1,c.Z+1),color:'#8fa0b4',place:c.def.id})
  const names=Object.keys(magics),spot=i=>{const a=PI*(1.16+.114*i*1.18)+.1;return [Math.cos(a)*5.2,Math.sin(a)*5.2]},paid=m=>Object.values(state.onSword).includes(m)||Object.values(state.onArmor).includes(m)
  names.forEach((m,i)=>{const [x,z]=spot(i),on=paid(m);c.at(x,z,-.3+i*.1).box(0,0,0,.5,1.7+.35*(i%3),.3,'#777c80',[.05*(i%2?1:-1),0,.04*(i-3)]);c.b.round(0,0,.34);c.b.box(0,.75,.17,.14,.62,.05,on?magics[m].color:'#1c1e20',undefined,on?c.b.lit:undefined)})
  let laid=null,run=null,gift=null,light=null,fade=0;const dust=soot(90);dust.p.position.set(c.X,H(c.X,c.Z),c.Z);scene.add(dust.p)
  const lay=(blade,suit)=>{
   const parts=[blade&&piece(true,blade),suit&&piece(false,suit)].filter(Boolean),q=parts.find(p=>p.q)?.q;laid={q,sword:blade,armor:suit,at:new V(c.X,top+.2,c.Z),off:()=>parts.forEach(p=>p.off()),show:v=>parts.forEach(p=>p.show(v))}}
  const piece=(sword,name)=>{
   const l={...mine,...(sword?{}:sets[name]),steel:swords[sword?name:'Akatsuki'].color,trail:'#fff',first:sword&&name===FIRST},q=new Fighter(scene,land.kit,l);q.away=true;q.trail.mesh.visible=false
   if(sword){const s=q.sword.parent;scene.remove(s);q.props=q.props.filter(p=>p!==s);q.remove();s.position.set(c.X-.55,top+.05,c.Z+.1);s.rotation.set(0,PI/2,0);s.rotateZ(PI/2);s.children[0].visible=true;scene.add(s);return {off:()=>scene.remove(s),show:v=>s.visible=v}}
   else{q.at(c.X+.75,c.Z,PI/2);q.pos.y=top-.02;for(const k of q.cloths)k.floor=top+.02;q.draw(false);q.sheath.visible=false;for(const m of q.skins)m.visible=false;q.play(lying);return {q,off:()=>q.remove(),show:v=>{for(const o of [...q.coats,...q.props,...q.cloths.map(k=>k.mesh)])o.visible=v}}}
  }
  // What you brought lies at the end of the slab until it is taken.
  const bring=m=>{gift=new THREE.Mesh(new THREE.DodecahedronGeometry(.13),glyphs(new THREE.MeshStandardMaterial({color:magics[m].color,roughness:.7}),{cell:[.03,.05],space:'rest',gap:.3}));gift.scale.set(1.2,.8,1);gift.position.set(c.X-1.15,top+.08,c.Z+.28);gift.castShadow=true;scene.add(gift)}
  const strip=()=>{if(gift){scene.remove(gift);gift=null}if(!laid)return;laid.off();laid=null}
  // Without the piece on the rock you stand in your old company's plain gear.
  const bare=()=>{if(!laid)return;const a=state.armor,s=state.sword;if(laid.armor===a)state.armor='Akatsuki';if(laid.sword===s)state.sword='Akatsuki';land.refreshLook();state.armor=a;state.sword=s}
  const end=text=>{const r=run;if(!r)return;run=null;land.trial(null);light?.end();light=null;r.stop?.();land.rockKey=null;world.flood=1;world.rain=false;hud.timer(null);hud.hint(null);P.noDraw=P.rooted=false;if(!r.q)P.locked=false;if(P.move===crawl||P.move===kneel)P.stop(.3);fight.noDebt=false;for(const e of r.actors)if(fight.enemies.includes(e)&&e.dead===undefined){fight.puff(e,40);e.remove();fight.enemies.splice(fight.enemies.indexOf(e),1)}strip();land.refreshLook();if(text)hud.sub('',text)}
  const win=async()=>{
   const r=run;if(!r||r.won)return;r.won=true;sfx.riteWon(laid.at);land.rockKey=null;hud.timer(null);hud.hint(null);r.stop?.();const color=magics[r.m].color,at=laid.at.clone();laid.show(true)
   for(let i=0;i<4;i++){names.forEach((m,k)=>{const [x,z]=spot(k),p=new V(c.X+x,H(c.X+x,c.Z+z)+1.2,c.Z+z);fx.burst(p.lerp(at,.2+i*.2),{count:6,color,speed:.7,up:.4,fall:-.2,life:.8,size:.1})});await wait(.22)}
   fx.ring(at.clone().setY(H(c.X,c.Z)+.1),color,9,1.2);fx.burst(at,{count:90,color,speed:3.4,up:2.4,fall:-.5,life:1.3,size:.12});hud.pain_=r.m==='Blood'?1:0;await wait(1.3)
   take(offerings[r.m].item);state.onSword[r.sword]=r.m;if(r.armor)state.onArmor[r.armor]=r.m;state.flags['laid:'+r.m]=true;if(r.m==='Blood'&&state.sword===r.sword)fight.power=1;const both=r.sword+' sword'+(r.armor?', '+r.armor+' armor':'');P.hp=Math.max(1,P.hp);note(NAME,r.m+' is in: '+both+'. '+asks[r.m]);hud.title(r.m,both,'sin');end();land.after(3,()=>hud.toast(r.m==='Blood'?'Press '+keyName('magic')+' to use Blood when its bar is full.':'Sword. '+magics[r.m].sword));if(r.armor)land.after(8,()=>hud.toast('Armor. '+magics[r.m].armor));changed();save();land.refresh(NAME)
  }
  const lose=text=>end(text||'The rock gives it back unchanged.')
  const foe=(k,x,z,o={})=>{const p=c.free(c.X+x,c.Z+z),e=fight.spawn(k,p.x,p.z,{aware:true,danger:0,...o});run.actors.push(e);return e}
  const alone=()=>run.actors.every(e=>e.dead!==undefined)
  // ---- what each magic asks for ----
  const rites={
   // It drinks while you hold. When it bites, let go.
   Blood(r){
    let drunk=0,bite=0,next=1.6,warned=0;P.hp=P.maxHp;hud.hint('<b>Hold E</b> Bleed. Let go when it bites')
    r.tick=dt=>{P.locked=true;P.goal=Math.atan2(c.X-P.pos.x,c.Z-P.pos.z);if(P.move!==kneel)P.play(kneel);const on=keyHeld(keys,'interact')&&r.let;if(!keyHeld(keys,'interact'))r.let=true
     if(bite>0){bite-=dt;warned+=dt;fight.shake=.12;if(on&&warned>.55){P.hp-=1;hud.pain();fight.shake=.5;bite=0;next=1.2+Math.random()*1.4;fx.burst(new V(c.X,top+.1,c.Z),{count:50,color:'#c23b3b',speed:4,up:2})}if(bite<=0){hud.hint('<b>Hold E</b> Bleed. Let go when it bites');if(next<=0)next=1.1+Math.random()*1.5}}
     else if(on){drunk+=dt/9;P.hp=Math.max(.06,P.hp-dt*(P.maxHp-1)/9.5);next-=dt;if(Math.random()<dt*34){const p=P.pos.clone().lerp(laid.at,.55+.3*Math.random());fx.burst(p.setY(top+.15),{count:2,color:'#c23b3b',speed:.8,up:.2,fall:1.6,life:.6,size:.09})}if(next<=0){bite=.95;warned=0;hud.hint('<b class="bites">It bites</b> Let go');fx.ring(new V(c.X,H(c.X,c.Z)+.1,c.Z),'#c23b3b',3,.4)}}
     r.p=drunk;hud.timer('The rock drinks',Math.min(1,drunk));if(P.hp<=.07){P.hp=1;lose('It took too much.')}else if(drunk>=1)win()}
   },
   // Somebody has to stay behind. He knows it.
   Death(r){
    const q=r.man=c.person({name:'him',look:dress('man',2,{robe:'#57524a'}),dx:2.6,dz:3.4,yaw:PI*.25,brave:true});q.bound=true;q.play(kneeling);let said=0
    const u=c.use({x:q.pos.x,z:q.pos.z,r:2.6,label:()=>'Cut',when:()=>run===r&&!r.done,act:async()=>{r.done=true;r.p=.99;P.goal=Math.atan2(q.pos.x-P.pos.x,q.pos.z-P.pos.z);P.draw(true);P.calmFor=0;P.play(land.moves.fall);await wait(.2);q.dead=0;q.play(move([[1.35,'Death01',.15,2.39]],{stay:true,grip:0,fade:.08}));const at=q.pos.clone().setY(q.pos.y+1);fx.slash(at,1.4,{length:5,width:.16,life:.35});fx.burst(at,{count:60,color:'#a3201c',speed:4,up:1.6});fight.shake=.3;await wait(.5);fx.pool(q.pos.x,q.pos.y,q.pos.z,1.1);await wait(1.2);win()}})
    beckon(land,c,q.pos.x,q.pos.y+.8,q.pos.z,'#e8f0f4',()=>run===r&&!r.done,2.4,2.6);r.tick=()=>{r.p=Math.max(r.p||0,.15);if(!said&&P.pos.distanceTo(q.pos)<3.2){said=1;hud.sub('','He does not look up.',3)}}
    r.stop=()=>{land.uses=land.uses.filter(o=>o!==u);if(!r.done){q.dead=99;q.remove();land.people=land.people.filter(p=>p!==q);c.people=c.people.filter(p=>p!==q)}}
   },
   // Every lamp you kill lets something closer.
   Darkness(r){
    const spots=[[-6.2,2.2],[5.8,3.4],[-3.2,7.4],[3.6,8.2]],lamps=spots.map(([x,z])=>{const y=H(c.X+x,c.Z+z),m=new THREE.Mesh(new THREE.BoxGeometry(.3,.42,.3),glyphs(new THREE.MeshBasicMaterial({color:'#ffd9a0'}),{cell:[.05,.085],space:'rest',gap:.62})),p=new THREE.Mesh(new THREE.CylinderGeometry(.04,.05,1.1,6),glyphs(new THREE.MeshStandardMaterial({color:'#6a503a'}),{cell:[.05,.085],space:'rest'}));m.position.set(c.X+x,y+1.25,c.Z+z);p.position.set(c.X+x,y+.55,c.Z+z);scene.add(m,p);return {m,p,on:true,x:c.X+x,z:c.Z+z,lamp:{p:new V(c.X+x,y+1.25,c.Z+z),color:'#ffcf8a',place:c.def.id}}})
    for(const l of lamps)c.b.lamps.push(l.lamp);const was=state.clock;const us=lamps.map(l=>c.use({x:l.x,z:l.z,r:1.7,urgent:true,label:()=>'Put out the lamp',when:()=>run===r&&l.on,act:async()=>{l.on=false;l.m.visible=false;c.b.lamps.splice(c.b.lamps.indexOf(l.lamp),1);const n=lamps.filter(k=>!k.on).length;world.flood=[1,.62,.4,.24,.1][n];r.p=n/4;if(n===4)land.trial('Touch the rock','In the dark.');fx.burst(new V(l.x,l.lamp.p.y,l.z),{count:24,color:'#8d8a80',speed:.6,up:1,fall:-.8,life:1.2});const a=Math.random()*6.28,e=foe(n>2?'Masked':'Hollow Guard',(l.x-c.X)+Math.cos(a)*4.5,(l.z-c.Z)+Math.sin(a)*4.5);e.emerge?.()}}))
    const back=c.use({dx:0,dz:1.1,r:2.2,urgent:true,label:()=>'Touch the rock',when:()=>run===r&&!r.won&&lamps.every(l=>!l.on),act:async()=>{win()}})
    r.tick=()=>{hud.timer('Lamps burning '+lamps.filter(l=>l.on).length,lamps.filter(l=>l.on).length/4)}
    r.stop=()=>{for(const l of lamps){scene.remove(l.m,l.p);const i=c.b.lamps.indexOf(l.lamp);if(i>=0)c.b.lamps.splice(i,1)}land.uses=land.uses.filter(u=>u!==back&&!us.includes(u));state.clock=was}
   },
   // They run at you. They are not there. Probably.
   Fear(r){
    const here=P.pos.clone();let t=0,k=0,hits=0;P.draw(false);P.noDraw=true;hud.hint('Do not move');const broke=()=>{if(run===r&&!r.won&&t>1.2)lose('You moved.')};land.rockKey=k=>{if(!['Tab','Escape','KeyC'].includes(k))broke()}
    r.tick=dt=>{t+=dt;P.safe=1;P.calmFor=9;if(t<1.2)here.copy(P.pos);else if(P.pos.distanceTo(here)>.35)return broke()
     const n=12;if(k<n&&t>1.8+k*(1.25-.05*k)){const a=P.yaw+(k%3-1)*.9+(k>6?PI*(k%2):0),d=13,x=P.pos.x+Math.sin(a)*d,z=P.pos.z+Math.cos(a)*d,e=fight.spawn(k%4===3?'Heavy':'Hatamoto',x,z,{aware:true,danger:0});r.actors.push(e);e.wait=999;e.draw(true);e.guard=1;k++
      e.update=function(dt,p,time,wind){const to=p.pos.clone().sub(this.pos).setY(0),far=to.length();this.away=true;this.pos.y+=(H(this.pos.x,this.pos.z)-this.pos.y)*.3
       if(!this.cut&&far<3.1){this.cut=true;this.play(blows.over(.42,{reach:0,red:true}));this.t=.1}if(this.move){this.tick(dt);this.look(dt);if(this.t>.4&&!this.gone_){this.gone_=true;hits++;fight.shake=.35;hud.pain_=.35;fight.puff(this,110);this.dead=3;this.gone=1;this.hide(true);return}}else this.locomote(dt,{dir:to.normalize(),speed:8.6,run:1,sneak:0});this.animate(dt,wind,time)}}
     r.p=hits/n;hud.timer('',1-Math.min(1,hits/n));if(hits>=n)win()}
    r.stop=()=>{P.noDraw=false;hud.hint(null)}
   },
   // It does not cost you anything. That is the curse.
   Curse:async(r,t)=>{
    const list=state.found.filter(n=>{const s=land.map.site(n);return s&&['village','port'].includes(s.icon)&&!state.flags['cursed:'+n]});if(!list.length){lose('You know nobody it could take.');return}
    const i=await t.ask('','Say the name of a village.',[...list.slice(0,8),'No']);if(i>=Math.min(8,list.length)){lose('');return}const v=list[i];state.trust[v]=0;state.flags['cursed:'+v]=true;delete state.cheap[v];land.trial('They come to the rock','Let them pass.');sfx.play('bell',{volume:.4,rate:.6})
    // The ones who lived there. They walk out of the grass, past you, into the stone.
    const n=7;let gone=0;for(let k=0;k<n;k++){const a=PI*.5+(k-3)*.42+.2*Math.sin(k*3),R=9.5+1.1*(k%3),e=fight.spawn('Mourner',c.X+Math.cos(a)*R,c.Z+Math.sin(a)*R,{aware:true,danger:0});r.actors.push(e);e.fake=true;e.wait=999;e.draw(false);e.fadeIn=1.5
     e.update=function(dt,p,time,wind){this.away=true;const to=new V(c.X-this.pos.x,0,c.Z-this.pos.z),far=to.length();this.pos.y+=(H(this.pos.x,this.pos.z)-this.pos.y)*.3;if(far<1.7){if(!this.gone_){this.gone_=true;gone++;r.p=gone/n;fx.burst(this.pos.clone().setY(this.pos.y+1),{count:70,color:magics.Curse.color,speed:1.4,up:1.8,fall:-.6,life:1.5,size:.12});this.dead=3;this.gone=1;this.hide(true)}return}this.locomote(dt,{dir:to.normalize(),speed:1.75,run:0,sneak:0});this.animate(dt,wind,time)}}
    let left=14;await until(dt=>gone>=n||run!==r||(left-=dt)<0);if(run===r)win()
   },
   // Cords around your legs. A and D, one after the other.
   Torment(r){
    const a=[c.X+.2,c.Z+12.5],end_=c.Z+1.7;let z=a[1],last='',pace=0,pulled=0;P.hp=P.maxHp;P.at(...c.free(a[0],a[1])&&a,PI);P.draw(false);hud.hint('<b>A</b><b>D</b> Pull yourself forward')
    const posts=[-2.6,2.6].map(s=>new V(c.X+s,H(c.X+s,c.Z+13.6)+.7,c.Z+13.6)),cords=posts.map(()=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.022,.022,1,5),glyphs(new THREE.MeshBasicMaterial({color:'#b7a04a'}),{cell:[.04,.06],space:'rest',gap:.6}));scene.add(m);return m}),stakes=posts.map(p=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.08,.1,1.5,7),glyphs(new THREE.MeshStandardMaterial({color:'#6a503a'}),{cell:[.05,.085],space:'rest'}));m.position.copy(p);scene.add(m);return m})
    land.rockKey=k=>{if(k!==last&&(keyIs(k,'left')||keyIs(k,'right'))){last=k;pace=Math.min(3.1,pace+.78);pulled++;if(pulled%3===0)fx.burst(P.pos.clone().setY(P.pos.y+.3),{count:8,color:'#a3201c',speed:1.4,up:.6})}}
    r.tick=dt=>{P.locked=P.away=true;if(P.move!==crawl)P.play(crawl);const drag=.55+.95*(1-(z-end_)/11);pace=Math.max(-1.1,pace-dt*(2.2+1.5*drag));z=Math.min(a[1],z-pace*dt*.95);P.goal=PI;P.lean=.75;P.pos.set(a[0],H(a[0],z),z);P.hp=Math.max(.05,P.hp-dt*(P.maxHp-.4)/24);if(Math.random()<dt*2)fx.pool(P.pos.x,P.pos.y,P.pos.z,.18)
     cords.forEach((m,i)=>{const from=posts[i],to=P.pos.clone().setY(P.pos.y+.35+.45*i),d=to.clone().sub(from),l=d.length();m.position.copy(from).addScaledVector(d,.5);m.scale.y=l;m.quaternion.setFromUnitVectors(new V(0,1,0),d.normalize())});r.p=1-Math.max(0,(z-end_)/(a[1]-end_));hud.timer('',r.p)
     if(P.hp<=.06){P.hp=1;lose('The cords hold.')}else if(z<=end_)win()}
    r.stop=()=>{P.away=false;P.lean=0;P.sure=null;P.stop(.3);P.locked=false;for(const m of [...cords,...stakes])scene.remove(m)}
   },
   // What you laid down gets up.
   Possession(r){
    const l={...mine,...(r.armor?sets[r.armor]:{}),steel:swords[r.sword].color,trail:swords[r.sword].color};laid.show(false);const base=ranks[kind.Duelist],{cutA,cutB,over,thrust}=blows
    const e=foe({...base,name:'You',hp:9,rest:[.7,1.3],pace:2.6,skilled:true,armored:true,elite:true,patterns:[[cutA(.52,{next:.3}),cutB(.48)],[cutB(.5,{next:.28}),cutA(.46,{next:.5}),over(.62)],[thrust(.78)]],look:l},0,-2.2);e.name='You';e.noCounter=true;e.emerge();r.tick=()=>{r.p=1-Math.max(0,e.hp/e.max);hud.timer('',1-r.p);if(Math.random()<.2&&e.dead===undefined)fx.burst(e.pos.clone().setY(e.pos.y+2.6),{count:1,color:'#59a89a',speed:.2,fall:1.4,life:.7,size:.08,up:0});if(alone()&&!r.won)win()}
   }
  }
  c.begin=async(sword,armor,m,t)=>{if(run)end();lay(sword,armor);bring(m);sfx.rite(m,laid.at);run={sword,armor,m,actors:[]};land.trial(...TELL[m]);light=riteLight(land,c,{color:HUE(m),magic:m,top,slots:names.map((n,k)=>[...spot(k),-.3+k*.1])});if(m!=='Darkness')world.flood=.5;c.run_=run;bare();fight.noDebt=true;await (t?t.say('',asks[m]):0);if(run)await rites[m](run,t);if(run)hud.close()}
  // ---- a combat art, for what you cut from people (heads.js) ----
  let paying=false
  const thing=k=>{const o=new THREE.Group(),m=(g,color,y=0,cell=[.03,.05])=>{const q=new THREE.Mesh(g,glyphs(new THREE.MeshStandardMaterial({color,roughness:.8}),{cell,space:'rest',gap:.25}));q.position.y=y;q.castShadow=true;o.add(q);return q}
   if(k==='sword'){m(new THREE.BoxGeometry(.05,.02,.95),'#b9c4ca',.02);m(new THREE.CylinderGeometry(.024,.024,.26,6).rotateX(PI/2).translate(0,0,-.58),'#2b2521',.02);m(new THREE.CylinderGeometry(.06,.06,.02,8).rotateX(PI/2).translate(0,0,-.46),'#6a5a3a',.02)}
   else if(k==='knot'){m(new THREE.CylinderGeometry(.03,.045,.2,7).rotateZ(PI/2),'#17130f',.04);m(new THREE.CylinderGeometry(.05,.05,.03,8).rotateZ(PI/2),'#a3322a',.04)}
   else{m(new THREE.SphereGeometry(.115,12,10).scale(.88,1.1,1),'#b08f78',.12);m(new THREE.SphereGeometry(.122,12,8,0,PI*2,0,PI*.5).scale(.9,1.05,1.02).rotateX(-.35),'#14100d',.14);m(new THREE.CylinderGeometry(.03,.04,.12,6).rotateX(-.7),'#14100d',.28);m(new THREE.CylinderGeometry(.06,.075,.05,9),'#8c1d17',.015);if(k==='captain')m(new THREE.TorusGeometry(.108,.014,5,16).rotateX(PI/2-.2),'#c9a24a',.17)}
   if(k!=='sword')o.scale.setScalar(1.45)
   return o}
  const teach=async n=>{
   if(!artReady(n)||paying)return;paying=true;const p=PRICE[n],laidOut=[],hue=n===RIFT?'#ffffff':p.k==='captain'?'#ff3b2a':'#e8e2d2';land.busy=true;P.locked=true;P.calmFor=9;P.goal=Math.atan2(c.X-P.pos.x,c.Z-P.pos.z);P.play(kneel);const flood=world.flood;world.flood=.45
   try{
    await wait(.7)
    for(let i=0;i<p.n;i++){const o=thing(p.k),row=p.n>5?5:p.n,x=(i%row-(row-1)/2)*(p.k==='sword'?.5:.52),z=p.n>5?(i<5?-.22:.24):.05;o.position.set(c.X+x,top+.01,c.Z+z);o.rotation.y=p.k==='sword'?.12*Math.sin(i*3):.35*Math.sin(i*5);scene.add(o);laidOut.push(o);sfx.play(p.k==='sword'?'sword_drop':'body_fall',{at:o.position,volume:.4,rate:1.25+.1*Math.random()});if(p.k!=='sword')fx.burst(o.position.clone(),{count:5,color:'#a3201c',speed:.6,up:.5,fall:2,life:.6,size:.07});await wait(p.n>5?.22:.38)}
    await wait(.8);sfx.play('soot_hum',{at:laid?.at||new V(c.X,top,c.Z),volume:.6})
    // The slab drinks them, one by one, and gives something back.
    for(const o of laidOut){const at=o.position.clone();at.y+=.1;fx.burst(at,{count:26,color:hue,speed:.9,up:1.6,fall:-.6,life:1.1,size:.09});scene.remove(o);await wait(p.n>5?.09:.16)}
    const from=new V(c.X,top+.6,c.Z);for(let i=0;i<9;i++){fx.burst(from.clone().lerp(fight.chest(P),i/8),{count:12,color:hue,speed:.5,up:.2,fall:-.2,life:.7,size:.1});await wait(.05)}
    fx.ring(P.pos.clone().setY(P.pos.y+.1),hue,7,.9);fight.shake=Math.max(fight.shake,.12)
    pay(n);if(n===RIFT)state.flags.rift=true;else learn(n,true)
    const s=state.slots||(state.slots=[null,null,null]);if(n!==RIFT&&!s.includes(n)&&s.includes(null)){s[s.indexOf(null)]=n;state.flags['slot:'+n]=true}
    P.stamina=P.maxStamina;sfx.play('skill',{volume:.8});hud.title(n,'','sin');note(n,ABOUT[n]);changed();save();land.lastGoal=null;land.goalNow()
    const i=(state.slots||[]).indexOf(n),k=n===RIFT?land.tech?.riftKey:null;land.after(3,()=>hud.toast(n===RIFT?(k?'Press '+keyName(k)+' for the Rift in the Void.':'Put it on a key on the Arts page.'):i>=0?'Press '+keyName('tech'+(i+1))+' to use '+n+'.':'Put it on a key on the Arts page.'))
   }finally{for(const o of laidOut)scene.remove(o);world.flood=flood;land.busy=false;P.locked=false;P.stop(.4);paying=false}}
  c.teach=teach
  // ---- what there is to ask it for ----
  // A magic is laid on a sword and an armor at once, and then it is gone from the rock (Jonathan, 2026-12-22). One that is only in half of
  // that (an older game, or no armor to spare that day) takes the other half later, for nothing.
  const spare=sword=>{const map=sword?state.onSword:state.onArmor;return [...new Set(sword?state.swords:state.armors)].filter(n=>n!==FIRST&&!map[n])}
  const inSword=m=>Object.values(state.onSword).includes(m),inArmor=m=>Object.values(state.onArmor).includes(m)
  const lacks=m=>!state.magics.includes(m)?null:!inSword(m)&&!inArmor(m)?(state.flags['laid:'+m]?null:'both'):!inArmor(m)&&spare(false).length?'armor':!inSword(m)&&spare(true).length?'sword':null
  const wants=m=>'It wants a '+offerings[m].item.toLowerCase()+'. '+(SECOND[m]?.find&&!count(offerings[m].item)?SECOND[m].again:m==='Death'?'From a Hollow Captain, in the ruined castle.':m==='Darkness'?'From the dead at the last lamp. Put it out again.':'')
  const pick=async(t,sword)=>{let own=spare(sword);const map=sword?state.onSword:state.onArmor,all=[...new Set(sword?state.swords:state.armors)].filter(n=>n!==FIRST);if(!own.length)own=all
   const cur=sword?state.sword:state.armor;own.sort((a,b)=>(b===cur)-(a===cur));if(own.length<2)return own[0]||null;const i=await t.ask('',sword?'Which sword?':'Which armor?',[...own.map(n=>n+(map[n]?' · '+map[n]+' leaves it':'')),'Nothing']);return i>=own.length?undefined:own[i]}
  const half=(m,what,name)=>{lay(what==='sword'?name:null,what==='armor'?name:null);const color=HUE(m),at=laid.at.clone();(what==='sword'?state.onSword:state.onArmor)[name]=m;sfx.play('offering',{at,volume:.7});fx.ring(at.clone().setY(H(c.X,c.Z)+.1),color,6,1);fx.burst(at,{count:70,color,speed:2.4,up:2,fall:-.5,life:1.2,size:.11});hud.title(m,name+' '+what,'sin');changed();save();land.after(2,()=>{if(!run)strip()});land.after(3,()=>hud.toast(magics[m][what]))}
  c.lacks=lacks
  c.use({dx:0,dz:1.3,r:2.4,label:()=>'Kneel at the rock',when:()=>!run&&!paying,act:async t=>{
   const arts=ARTS.filter(artReady),list=state.magics.filter(lacks).sort((a,b)=>(lacks(b)!=='both'||!!count(offerings[b].item))-(lacks(a)!=='both'||!!count(offerings[a].item)))
   const next=ARTS.find(n=>!owned(n)&&!artReady(n)),row=[...arts.map(n=>({text:n+' · '+price(n),go:()=>teach(n)})),
    ...list.map(m=>{const w=lacks(m),it=offerings[m].item;return w!=='both'?{text:m+' · lay an '+(w==='armor'?'armor':'other sword')+' too',go:async()=>{const n=await pick(t,w==='sword');if(n)half(m,w,n)}}:
     {text:m+(count(it)?' · a sword and an armor':' · needs a '+it.toLowerCase()),go:async()=>{if(!count(it)){hud.toast(wants(m));land.choose?.(m);return}
      const b=await pick(t,true);if(b===undefined)return;const a=await pick(t,false);if(a===undefined)return;await c.begin(b,a,m,t)}}})]
   if(!row.length){hud.toast(next?price(next)+' for '+next+'. '+PRICE[next].how:state.magics.length?'It wants nothing more from you.':'Cold, and very old.');return}
   const i=await t.ask('','What do you ask for?',[...row.map(r=>r.text),'Nothing']);if(i<row.length)await row[i].go()
  }})
  // You carry what it wants: the slab breathes in that color.
  beckon(land,c,c.X,top+.3,c.Z,'#fff',()=>{if(run||paying)return false;const m=state.magics.find(m=>lacks(m)==='both'&&count(offerings[m].item));return m?HUE(m):nextArt()?'#ff4a3a':false},4.8,2.8)
  c.tick(dt=>{
   if(run)light?.tick(dt,run.won?1:run.p||0,run.won)
   dust.u.time.value+=dt*(run?2.2:1);dust.u.scale.value=innerHeight*Math.min(2,devicePixelRatio)*1.87
   if(laid?.q)laid.q.animate(dt,new V(.25,0,0),performance.now()/1000),laid.q.finish()
   if(laid&&run&&Math.random()<dt*9)fx.burst(laid.at.clone().add(new V((Math.random()-.5)*2,.1,(Math.random()-.5)*.7)),{count:1,color:magics[run.m].color,speed:.15,fall:-.7,life:1.2,size:.08,up:.2})
   if(!run||run.won)return
   if(P.dead){P.dead=false;P.move=null;P.hp=1;P.safe=1.5;return lose('You were allowed to stand up. It was not mercy.')}
   if(Math.hypot(P.pos.x-c.X,P.pos.z-c.Z)>24)return lose()
   if(!land.busy||run.m==='Blood'||run.m==='Torment')run.tick?.(dt)
  })
  c.onLeave=()=>{end();strip();scene.remove(dust.p);dust.p.geometry.dispose()}
 })
 // A village that was named. Three new graves by the road, and nobody says whose.
 const enter=land.onEnter;land.onEnter=(c,def)=>{enter?.call(land,c,def);if(state.flags['cursed:'+def.id]){for(let i=0;i<5;i++)c.at(-7+i*1.3,9.5+.3*(i%2)).grave(.8+.2*(i%2),undefined,.05*(i%3-1))}}
}
