// Side stories, armor hunts, magic trials and duels. Each is a short script.
import {half} from './halves.js'
import * as THREE from 'three'
import {dress} from './people.js'
import {move} from './fighter.js'
import {state,save,note,give,take,count,befriend,has,changed,now,tier,learn,armorTier} from './state.js'
import {magics,skills,offerings} from './data.js'
import {sins,rankOf,rouse} from './sins.js'
import {kind,ranks,blows,bow} from './enemy.js'
const V=THREE.Vector3,PI=Math.PI
const sitting=move([[900,'Sitting_Idle_Loop',0,900]],{loop:true,grip:0,stay:true,fade:.4}),eating=move([[900,'Consume',0,900]],{loop:true,grip:0,stay:true,fade:.4}),counting=move([[900,'PickUp_Table',0,900]],{loop:true,grip:0,stay:true,fade:.4}),brushing=move([[900,'Farm_Watering',0,900]],{loop:true,grip:0,stay:true,fade:.4}),waiting=move([[900,'Idle_Loop',0,900]],{loop:true,grip:0,stay:true,fade:.4}),folded=move([[900,'Idle_FoldArms_Loop',0,900]],{loop:true,grip:0,stay:true,fade:.4})
export function stories(land){
 const {fight,hud,player:P,map,effects:fx}=land,site=n=>map.site(n)
 const far=(c,dx=0,dz=0)=>Math.hypot(P.pos.x-c.X-dx,P.pos.z-c.Z-dz)
 const cheap=(v,d=3)=>{state.cheap[v]=now()+d;changed()}
 const wait=s=>new Promise(r=>land.timers.push({t:s,r}))
 const over=id=>state.quests[id]==='done'
 const finish=(id,text,points=1)=>{state.quests[id]='done';if(points)land.point(text,points);else hud.toast(text);save()}
 land.kill=p=>{p.dead=0;p.bound=false;p.play(move([[1.35,'Death01',.15,2.39]],{stay:true,grip:0,fade:.08}));setTimeout(()=>fx.pool(p.pos.x,p.pos.y,p.pos.z,.8),500)}
 // ================= armor hunts =================
 const hunt=(armor,flag)=>({on:()=>state.flags['lead:'+armor],has:()=>state.armors.includes(armor)})
 const claim=(armor,text)=>async t=>{state.armors.push(armor);await t.say('',text);const i=await t.ask(armor+' armor','It is heavier than it looks.',['Put it on','Carry it']);if(i===0)state.armor=armor;note(armor,text);land.point(armor+' armor is yours.');land.refreshLook()}
 land.hunts={
  dyer:async(t,q)=>{
   if(!state.flags['lead:Shinku']||state.flags.shinku1)return t.say(q.name,state.flags.shinku1?'Did the net mender still have it?':'Blue takes nine dips. Red takes one. People find that strange.')
   await t.say(q.name,'The red sash? My son’s. He said to leave it out until he came back for it.');await t.say(q.name,'There is a letter under the indigo vat. I have not read it. I know what it says.')
   await t.letter('Letter under the vat','Mother, I cut the prisoners loose. My sash went with the last boat to Kiyomi. Ask the man who mends the nets what he found in the knot.');state.flags.shinku1=true;note('The last delivery','Mother, I cut the prisoners loose. My sash went with the last boat to Kiyomi. Ask the man who mends the nets what he found in the knot.')},
  nets:async(t,q)=>{
   if(!state.flags.shinku1||state.flags.shinku2)return t.say(q.name,'A net is mostly holes. That is what makes it work.')
   await t.say(q.name,'Took me a year to untie that knot. I tied it again after. Seemed wrong to leave it.');await t.letter('Waxed note in the sash','North along the cliff, the stream splits in two. Take the dry bed. Where the red cords vanish into the spray, step through.');state.flags.shinku2=true;note('The last delivery','North along the cliff from Kiyomi. Take the dry bed. Where the red cords vanish into the spray, step through.');land.refresh('Red Thread Falls')},
  shells:async(t,q)=>{
   if(!state.flags['lead:Tsukikage']||state.flags.tsuki1)return t.say(q.name,state.flags.tsuki1?'The northern island. It greets the moon first.':'I keep the blue glass. It is the only thing the sea gives back nicer.')
   await t.say(q.name,'Blue glass. There was a bottle below the south pier. Still corked. I did not like the sound it made.');await t.letter('Message in blue glass','I sank the prison barge after the last man swam clear. I left the crossing drawn on the back of a prayer, where the northern island greets the moon.');state.flags.tsuki1=true;note('The moon below','I left the crossing drawn on the back of a prayer, where the northern island of Tsukimi greets the moon.')},
  plaque:c=>{for(let i=0;i<5;i++){c.at(9+i*1.2,-9+i*1.2).post(0,0,1.1,.04);c.b.box(0,.8,0,.5,.35,.05,i===3?'#3c68a8':'#8c7350')}c.use({dx:12.6,dz:-5.4,label:()=>'Turn the blue plaque',when:()=>state.flags.tsuki1&&!state.flags.tsuki2,act:async t=>{await t.letter('Back of the blue prayer','Stand between the halves. Look down for the moon.');state.flags.tsuki2=state.flags.moonwell=true;note('The moon below','A southern island with a split rock. Stand between the halves. Look down for the moon. My boat can take me to the Moonwell Grotto.')}})},
  bell:async(t,q)=>{
   if(!state.flags['lead:Shisha']||state.flags.shisha1)return t.say(q.name,state.flags.shisha1?'A child. All these years I rang for six because I could not write seven.':'Six. Every evening six. Do not ask me again.')
   await t.say(q.name,'You counted too. Nobody counts.');await t.letter('Letter inside the bell rope','I copied seven names. The seventh man was a child, alive and hiding in my cart. Look for the grave without a name on Enoshima.');state.flags.shisha1=true;note('The missing name','The seventh was a child, alive. Look for the grave without a name on Enoshima Island.')}
 }
 const guardian=(id,x,z,r,flag,armor,spawnAt,list,build,text)=>land.add(id,x,z,r,c=>{
  build(c);c.b;const ready=()=>state.flags[flag]&&!state.armors.includes(armor)
  if(ready()){const g=c.group('guard '+id,list,{again:999});c.beaten=()=>!g||g.done}else c.beaten=()=>false
  c.use({dx:spawnAt[0],dz:spawnAt[1],r:2.2,label:()=>'Open it',when:()=>ready()&&c.beaten(),act:claim(armor,text)})
 })
 const rename=(name,extra)=>({name,...extra})
 const s1=site('Red Thread Falls'),s2=site('Moonwell Grotto'),s3=site('Empty Graves')
 guardian('Red Thread Falls',s1.x,s1.y,11,'shinku2','Shinku',[0,-5],[['Captain',1,-1,{onFall:()=>hud.toast('The Bounty Captain is dead. Cut down the crate.')}],['Spearman',-3,2]],c=>{for(let i=0;i<3;i++)c.at(6-i*3,7).post(0,0,3,.1,'#4a3a31');for(let i=0;i<9;i++)c.at(-4+i,-6).box(0,0,0,1.02,5.5+.5*Math.sin(i*2),.5,i%2?'#8fb0ba':'#a9c6cd');for(let i=0;i<6;i++)c.at(-5+i*2,-4.6).cloth(['#a3202a'],1.2,2.4);c.at(0,-5).box(0,.5,0,1,.7,.7,'#7b2029')},'Shinku. Crimson bands over black. Someone has sewn a red sash inside the collar.')
 guardian('Moonwell Grotto',s2.x,s2.y,11,'tsuki2','Tsukikage',[0,-3],[['Captain',0,1,{onFall:()=>hud.toast('The Tide Keeper is dead. Turn the winch.')}]],c=>{for(const x of [-3.4,3.4]){c.at(x,-3).box(0,0,0,2.6,4,3,'#5b6064',[0,.3,x>0?.16:-.16]);c.b.round(0,0,1.6)}c.at(0,-3).well();c.at(6,6,.4).boat();c.use({dx:6,dz:6,r:2.6,label:()=>'Sail back to Tsukimi',act:async()=>{const s=land.landing(site('Tsukimi Islands'));await land.sail('Tsukimi Islands',...s)}})},'Tsukikage. Black plates, a silver moon, still dripping. The winch rope was cut and mended many times.')
 guardian('Empty Graves',s3.x,s3.y,12,'shisha2','Shisha',[0,-4],[['Duelist',-2,0],['Knife Thrower',5,-3]],c=>{for(let i=0;i<7;i++){c.at(-6+i*2,-4).box(0,0,0,.9,.45,1.9,i===3?'#5d4a70':'#5f5c55');c.b.round(0,0,.5)}for(let i=0;i<5;i++)c.at(-8+i*4,4).banner('#6b4a92',2.6);c.at(7,7).boat();c.use({dx:7,dz:7,r:2.6,label:()=>'Row back to Enoshima',act:async()=>{const s=land.landing(site('Enoshima Island'));await land.sail('Enoshima Island',...s)}})},'Shisha. A black hood and violet edging, folded inside a burial cloth that was never needed.')
 land.add('Enoshima cemetery',849,1206,9,c=>{for(let i=0;i<12;i++)c.at(-5+(i%4)*3.2,-4+Math.floor(i/4)*3).grave(.7+.3*(i%3),i===6?'#b4b1a6':undefined,.05*(i%3-1));c.use({dx:1.4,dz:-1,r:1.5,label:()=>'Lift the loose tile',when:()=>state.flags.shisha1&&!state.flags.shisha2,act:async t=>{await t.letter('A child’s drawing','The little island east of here has no road. Father left the oars under the boat.');state.flags.shisha2=state.flags.skiff=true;note('The missing name','A row of empty graves on a small island east of Enoshima. The oars are under the violet skiff.');land.refresh('Enoshima cemetery')}});if(state.flags.skiff){c.at(8,0,.3).boat(4,'#5d4a70');c.use({dx:8,dz:0,r:2.6,label:()=>'Row the violet skiff',act:async()=>land.sail('Isle of Empty Graves',...land.landing(s3))})}})
 // The fourth set. A smith's letter, a mold in a cave and a forge nobody heard.
 const warden={name:'Iron Warden',hp:13,rest:[1.1,1.8],pace:1.5,skilled:true,armored:true,captain:true,near:4.8,patterns:[[blows.over(1.05,{big:true})],[blows.over(.85,{next:.7}),blows.over(1.05)],[blows.cutA(.7,{next:.5}),blows.over(1,{red:true,slam:true,reach:2.7,stick:1.4})]],look:{rim:'#6d7276',steel:'#b9c2c6',trail:'#d9b48a',lite:true,robe:'#33363a',body:'#1c1d20',accent:'#7a3a2c',hat:'#26282c',size:1.15,helmet:true,crest:'#8d9296'}}
 const s4=site('Black Bell Forge')
 guardian('Black Bell Forge',s4.x,s4.y,12,'oni3','Onikiri',[0,-3.4],[[warden,0,0,{name:'Iron Warden',onFall:()=>hud.toast('The Iron Warden is dead. Open the vault under the anvil.')}]],c=>{
  for(const [x,z] of [[6,7],[-5.5,7.5],[6.5,0]])c.at(x,z).cairn(1.2)
  if(!state.flags.oni3){c.at(0,-5).box(0,0,0,6,3.4,.7,'#2b2e31');c.b.wall(0,0,3,.5);c.use({dx:0,dz:-4,r:2,label:()=>state.flags.oni2?'Strike the iron':'Look at the slab',act:async t=>{if(!state.flags.oni2)return t.say('','Black iron, standing in the rock as if it had grown there.');await t.say('','You strike it with the pommel. It should ring. It does not even make the sound of being struck.');await t.say('','Something behind it lets go of a chain.');state.flags.oni3=true;save();await t.fade(1);land.refresh('Black Bell Forge');P.at(c.X,c.Z+6,PI);await t.fade(0)}})}
  else{c.at(-3.4,-6).box(0,0,0,1.4,4,1.2,'#2b2e31',[0,0,.1]);c.at(3.4,-6).box(0,0,0,1.4,4,1.2,'#2b2e31',[0,0,-.1]);c.at(0,-7).bell(3.6,'#202326');c.at(0,-4.4).anvil();c.at(-4,-3).jars(4,'#3a3d40');c.at(4.5,-3,-.6).rack()}
  c.use({dx:0,dz:8,r:2.4,label:()=>'Climb back down the vent',when:()=>state.flags.oni2,act:async()=>land.sail('Tensui Cave',...land.landing(site('Tensui Cave')))})},'Onikiri. Plates beaten from a bell that was meant to start a massacre. Tap it anywhere and it makes no sound.')
 // ================= duels =================
 const opens={Greed:'Shinku',Envy:'Tsukikage',Sloth:'Shisha',Lust:'Onikiri'}
 sins.forEach(s=>{
  const extra={Greed:c=>{c.at(-6,-5,.5).palisade(-3,0,3,0);c.at(5,-5).banner('#b08a30',4);c.at(4,-2).box(0,0,0,1,.8,.7,'#6b4e22');c.b.round(0,0,.6);c.at(-4,6).banner('#b08a30',4)},Lust:c=>{for(let k=0;k<7;k++){const a=k/7*6.283;c.at(Math.cos(a)*10,Math.sin(a)*10).stoneLamp(true)}},
   Gluttony:c=>{c.at(0,0).platform(17,14,.7,'#7a4e3d');for(const x of [-7.5,7.5])for(const z of [-6,6])c.at(x,z).post(0,0,5,.16,'#7d2f2a');c.at(3,-4).jars(6)},Sloth:c=>{c.at(-6,-4).cairn();c.at(7,4).stoneLamp(false);for(let k=0;k<6;k++)c.at(-9+k*3.4,8).post(0,0,1.2+.4*(k%3),.07,'#4d4a40')},Envy:c=>{for(let k=0;k<9;k++){const a=k/9*6.283;c.at(Math.cos(a)*13.5,Math.sin(a)*13.5).post(0,0,7,.45,'#4a342b');c.b.round(0,0,.55)}c.at(0,-5).post(0,0,.8,.7,'#6a4a3a')},
   // A field hospital with nobody left in it. Its gate was broken outward.
   Wrath:c=>{c.at(0,-9).palisade(-13,0,-2.4,0);c.b.palisade(2.4,0,13,0);for(const x of [-2.4,2.4])c.b.post(x,0,4.2,.2,'#4a3a2f');{const d=c.at(-4.6,-7.2);d.add(new THREE.CylinderGeometry(.62,.62,.8,18).rotateX(PI/2),'#6e2a22',0,1.15,0);d.add(new THREE.CircleGeometry(.58,18),'#d8ccb0',0,1.15,.41);for(const x of [-.5,.5])d.box(x,0,0,.12,1.2,.7,'#4a3a2f');d.round(0,0,.7);c.at(0,-9)}c.b.box(-.8,0,1.6,3.4,.16,1.5,'#5c4735',[0,.5,.06]);c.b.box(2.9,.5,1,2.6,.14,1.4,'#5c4735',[.2,-.4,.9]);c.b.box(0,4.1,0,5.6,.22,.3,'#4a3a2f',[0,0,.09])
    for(let k=0;k<31;k++){const side=k%2?1:-1,row=k>>1;c.at(side*(6+1.7*(row%3)),-6.6+Math.floor(row/3)*2.4).grave(.5+.12*(k%3),'#7c6a52',.05*(k%3-1))}
    c.at(-6.6,10,.2).shed(4,2.6,2);c.at(6.5,10).jars(4,'#8a8474');c.at(3.6,11,.4).cart();c.at(3.2,-6.5).post(0,0,1.5,.07,'#8a7a5c');c.b.box(0,1.05,.05,.5,.34,.05,'#b9ad8c')},
   // The last island. Sand, two lamps and a gate with nothing behind it but the sea.
   Pride:c=>{c.at(0,-13).torii(5,4.6,'#3a2c2a');for(const x of [-9,9])c.at(x,-9).stoneLamp(true);for(let k=0;k<5;k++)c.at(-12.5,-5+k*2.6).grave(.5+.1*(k%3),'#6a675f',.04*(k%3-1))}}[s.sin]
  land.add('sin:'+s.sin,s.at[0],s.at[1],15,c=>{
   extra(c);const key='sin:'+s.sin
   if(state.flags[key]&&!state.swords.includes(s.sword))return drop(c,0,0)
   function drop(c,dx,dz){c.use({dx,dz,r:2,label:()=>'Take '+s.sword,when:()=>!state.swords.includes(s.sword),act:async t=>{state.swords.push(s.sword);const k=await t.ask(s.sword,'It is lighter than the last one who held it.',['Wear it','Carry it']);if(k===0)state.sword=s.sword;note(s.name+', '+s.title,s.lead);const l=opens[s.sin];if(l&&!state.armors.includes(l)){state.flags['lead:'+l]=true;state.track='armor:'+l}await t.say('',s.lead);land.refreshLook()}})}
   if(state.flags[key])return
   let seen=false,begun=false,e=null
   const bring=(x,z)=>{
   e=fight.spawn(rankOf(s),x,z,{aware:false,yaw:s.sin==='Lust'?PI:0,fixed:!s.walks});e.word=l=>{const [who,...r]=l.split(': ');hud.sub(who,r.join(': '),3.6)};e.patrol=function(dt){if(!this.move)this.play({Greed:counting,Gluttony:eating,Sloth:sitting,Lust:brushing,Envy:folded,Pride:waiting}[s.sin]);this.tick(dt)}
   rouse(e,s,fight);half(land,c,e,s);e.struckWas=e.struck;e.struck=function(...a){return this.aware?this.struckWas(...a):'blocked'};c.boss=e;e.onFall=fell}
   const gone=()=>{if(e&&fight.enemies.includes(e)){e.remove();fight.enemies.splice(fight.enemies.indexOf(e),1)}hud.boss(null)}
   c.onLeave=()=>{land.world.hush=false;gone()}
   // False when the player would rather leave.
   const dressed=async t=>{
    if(armorTier()<s.tier){const want=['Akatsuki','Shinku','Tsukikage','Shisha','Onikiri'][s.tier-1],k=await t.ask(s.sin+' · '+want+' recommended','Wearing '+state.armor+'. A heavy blow can kill you in one hit.',[...(state.armors.includes(want)?['Equip '+want]:['Fight anyway']),...(state.armors.includes(want)?['Fight anyway']:[]),'Leave']),o=state.armors.includes(want)?k:k+1;if(o===2)return false;if(o===0){state.armor=want;land.refreshLook()}}
    return true
   }
   const begin=()=>{begun=true;e.stop(.3);e.aware=true;e.fixed=false;e.wait=.8;hud.boss(e,s);land.trail_=P.pos.clone()}
   const start=async t=>{
    if(!await dressed(t))return
    for(const l of s.lines){const [who,...r]=l.split(': ');await t.say(who,r.join(': '))}
    if(s.sin==='Pride'){
     e.stop(.2);e.play(bow(2.2));const k=await t.ask('','He bows. He did not, the last time.',['Bow','Draw'])
     if(k===0){P.draw(false);P.play(bow(1.7));await wait(1.8);P.hp=P.maxHp;await t.say(s.name,'Polite. It will not help you.')}else await t.say(s.name,'Good.')
    }
    begin()
   }
   if(s.walks){
    // Nobody waits here. Read the names and he comes up the road.
    c.use({dx:3.2,dz:-5.9,r:2.2,label:()=>'Read the names',when:()=>!e,act:async t=>{
     if(!state.flags.isamu2){await t.letter('The board','Goro, left leg. Shiro, fever. Little Matsu, who sang. Kenta. Both Saburos. Thirty-one names in the same patient hand. At the bottom there is room for one more.');state.flags.isamu2=true;note('Thirty-one names','Isamu was told to hold this gate. Nobody came to help. He buried thirty-one of his own and wrote down every name.')}
     if(!await dressed(t))return
     await t.say('','You read all of them. It takes a while. When you look up, someone is on the road.')
     bring(c.X+1,c.Z-32);let said=0;seen=true;hud.sin(s.name+', '+s.title,s.habit);land.glance(e.pos,5)
     e.patrol=function(dt){
      const to=P.pos.clone().sub(this.pos).setY(0),D=to.length(),outside=this.pos.z<c.Z-8.2&&P.pos.z>c.Z-9,g=outside?new V(c.X-this.pos.x,0,c.Z-7.5-this.pos.z):to
      this.locomote(dt,{dir:g.normalize(),speed:1.7,run:0,sneak:0},undefined,.2);for(const [k,at] of [25,18,11].entries())if(said===k&&D<at){said++;this.word(s.lines[k])}
      if(D<5.5)begin()
     }
    }})
   }else{bring(c.X,c.Z-1);c.use({dx:0,dz:-1,r:3.4,label:()=>'Face '+s.name,when:()=>!begun&&e.dead===undefined,act:start})}
   c.tick(dt=>{
    const d=far(c);land.world.hush=d<26&&!!e&&e.dead===undefined;if(!e)return
    if(!seen&&d<19){seen=true;hud.sin(s.name+', '+s.title,s.habit);land.glance(e.pos,3.2);if(s.sin==='Pride')e.play(bow(2.4))}
    if(s.walks&&e.dead===undefined&&(P.dead||d>38)){begun=false;gone();e=null;return}
    if(begun&&e.dead===undefined&&(P.dead||d>30)){begun=false;e.hp=e.max;e.low=false;e.pattern=null;e.stop(.2);e.aware=false;e.fixed=true;e.pos.set(c.X,e.pos.y,c.Z-1);e.sure=null;for(const k of e.cloths)k.first=true;hud.boss(null)}
   })
   function fell(){land.world.hush=false;e.keep=60;hud.boss(null);state.flags[key]=true;state.sins=sins.filter(o=>state.flags['sin:'+o.sin]).length;if(state.track===s.sin||state.sins>6)state.track=null;drop(c,e.pos.x-c.X+1,e.pos.z-c.Z+.6);save();land.after(1.5,async t=>{for(const l of s.end){const [who,...r]=l.split(': ');await hud.say(who,r.join(': '))}hud.sin(s.name+' is dead',state.sins<7?'Far away, one color goes out.':'Far away, the last color goes out.');land.point(s.name+' is dead.',2);if(state.sins===7)land.after(5,async t=>{await t.say('','Seven commanders. Seven swords. The temple steps are open.')})})}
  })
 })
 // ================= magic trials =================
 const learned=(m,t)=>{if(!state.magics.includes(m)){state.magics.push(m);note('The ritual of '+m,'Bring a '+offerings[m].item+' to the black rock on Mizu island. '+offerings[m].how+' '+offerings[m].where+' On armor: '+magics[m].armor+' On a sword: '+magics[m].sword);land.point('You know the ritual of '+m+'. It wants a '+offerings[m].item+'.');land.ritual?.(m)}changed();save()}
 // Runs a trial once for the magic, and again as the ritual of the sealed skill.
 const rite=(c,m,o,run)=>{
  const s=skills.find(s=>s.kind==='sealed'&&s.magic===m),ready=()=>!state.magics.includes(m)||(s&&!has(s.name)&&has(s.needs))||(!s&&!state.flags['final:'+m])
  c.use({r:2.4,...o,label:()=>state.magics.includes(m)?'Begin the ritual':o.label,when:()=>!c.running&&ready(),act:async t=>{
   const hard=state.magics.includes(m);if(hard){if(await t.ask(s?s.name:m,s?s.rite:'The final form of '+m+'. You begin with one health.',['Begin','Not yet']))return;if(m==='Death'&&!take('Old Name Tag',5))return t.say('','You need five Old Name Tags. The Hollow Guard carry them.')}
   c.running=true;c.hard=hard;const hp=P.hp;if(hard)P.hp=1;fight.noDebt=true
   c.win=async()=>{if(!c.running)return;c.running=false;fight.noDebt=false;P.hp=P.maxHp;hud.timer(null);fight.charm=null;if(hard){if(s){learn(s.name,true);land.point(s.name+' is yours. '+s.text,0)}else{state.flags['final:'+m]=true;hud.toast(m+' has reached its final form. Its sword power now lasts twenty-five seconds.')}changed();save()}else learned(m)}
   c.lose=text=>{if(!c.running)return;c.running=false;fight.noDebt=false;fight.charm=null;hud.timer(null);P.hp=Math.max(P.hp,hp);if(P.hp<=0)P.hp=1;hud.toast(text||'The trial ends. Try again when you are ready.');for(const e of c.actors||[])if(fight.enemies.includes(e)&&e.dead===undefined){fight.puff(e,30);e.hp=0;e.dead=3;e.play(move([[1,'Death01',2,2.39]],{stay:true,grip:0}))}}
   c.actors=[];await run(c,t,hard)
  }})
  c.tick(dt=>{if(!c.running)return;if(P.dead){P.dead=false;P.move=null;P.hp=1;P.safe=1.5;c.lose('You were allowed to stand up again. This once.');return}if(far(c)>34)c.lose('You walked away from the trial.');c.every?.(dt)})
 }
 const actor=(c,k,dx,dz,o)=>{const p=c.free(c.X+dx,c.Z+dz),e=fight.spawn(k,p.x,p.z,{aware:true,...o});c.actors.push(e);return e}
 const gone=c=>c.actors.every(e=>e.dead!==undefined||e.ally)
 land.trials={Death:c=>rite(c,'Death',{dx:0,dz:1,label:'Ring the courtyard bell'},async(c,t,hard)=>{
  fx.ring(new V(c.X,land.world.height(c.X,c.Z)+.1,c.Z+1),'#b7c4c9',16,1.6);await t.say('','It should not ring. It has no clapper. Somewhere a roll call begins.')
  for(let i=0;i<(hard?4:2);i++){const e=actor(c,'Hollow Guard',Math.cos(i*2)*6,Math.sin(i*2)*6);e.emerge()}
  let time=hard?70:50;c.every=dt=>{time-=dt;hud.timer('The bell',time/50);if(gone(c)){c.every=null;hud.timer(null);hud.toast('Return their tags to the armor stands.');c.tags=2}else if(time<=0)c.lose('The bell goes quiet before they do.')}
  c.use({dx:12,dz:11,r:3.4,label:()=>'Hang the name tags',when:()=>c.tags&&c.running,act:async t=>{c.tags=0;await t.say('','The plates straighten. Two men who are not there kneel beside you.');c.win()}})
 })}
 const isle=(name,m,build)=>{const s=site(name);land.add(name,s.x,s.y,14,c=>{c.village=name;c.at(-7,6,.5).boat();c.use({dx:-7,dz:6,r:2.6,label:()=>'Take the boat',when:()=>!c.running,act:async t=>{const home={'Blind Reef':'Sazanami Harbor','Red Basin':'Tsukimi Islands','White Bell':'Kiyomi Harbor','Split Lantern':'Kiyomi Harbor','Briar Isle':'Kiyomi Harbor','Puppet Isle':'Kiyomi Harbor'}[name];await land.sail(home,...land.landing(site(home)))}});build(c)})}
 isle('Blind Reef','Darkness',c=>{
  c.at(0,-9).lighthouse(6);const hulls=[[-4,4],[3,1],[-5,-2],[4,-5],[0,6]];hulls.forEach(([x,z],i)=>{c.at(x,z,i*1.1).boat(3.6,'#2e2926');c.b.box(0,.4,0,2.6,1.5,.3,'#2e2926')})
  const beams=[0,1,2].map(()=>{const g=new THREE.CircleGeometry(18,14,-.13,.26).rotateX(-PI/2),m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:'#e8e3b8',transparent:true,opacity:.22,depthWrite:false,blending:THREE.AdditiveBlending}));m.visible=false;c.b.group.add(m);return m})
  rite(c,'Darkness',{dx:-5,dz:8,label:'Wait for the light to pass'},async(c,t,hard)=>{
   await t.say('','A lighthouse with no flame. Something inside it still turns. Keep the wrecks between you and the light.')
   let a=0;const start=P.pos.clone();c.every=dt=>{a+=dt*(hard?.55:.4);const eye=new V(c.X,0,c.Z-9);beams.forEach((b,i)=>{const A=a*(i===1?-1:1)+i*2.1;b.visible=true;b.position.set(eye.x,land.world.height(P.pos.x,P.pos.z)+.25,eye.z);b.rotation.y=A
     const dx=P.pos.x-eye.x,dz=P.pos.z-eye.z,d=Math.hypot(dx,dz),off=Math.atan2(Math.sin(Math.atan2(-dz,dx)-A),Math.cos(Math.atan2(-dz,dx)-A));if(d<18&&d>3&&Math.abs(off)<.13&&!land.world.hidden(eye,P.pos)&&!(P.sneak>.5&&hulls.some(h=>Math.hypot(c.X+h[0]-P.pos.x,c.Z+h[1]-P.pos.z)<1.8))){P.at(start.x,start.z,PI);hud.toast('It saw you.');hud.pain()}})
    if(Math.hypot(P.pos.x-eye.x,P.pos.z-eye.z)<3){beams.forEach(b=>b.visible=false);c.every=null;c.win()}}
   c.down=()=>beams.forEach(b=>b.visible=false)})
  c.tick(()=>{if(!c.running)beams.forEach(b=>b.visible=false)})
 })
 isle('Red Basin','Blood',c=>{c.at(0,-2).well();c.b.add(new THREE.CircleGeometry(3.4,22).rotateX(-PI/2),'#5d1614',0,.04,0);for(let i=0;i<6;i++)c.at(Math.cos(i)*7,Math.sin(i)*7-2).cairn(.8)
  rite(c,'Blood',{dx:0,dz:0,label:'Put your hand in the dry spring'},async(c,t,hard)=>{await t.say('','The stone opens your palm. Three shapes get up out of the stain.');P.hp=1;for(let i=0;i<3;i++)actor(c,'Hollow Guard',Math.cos(i*2.1)*5,Math.sin(i*2.1)*5-1).emerge();c.every=()=>{if(gone(c)){c.every=null;c.win()}}})})
 isle('White Bell','Fear',c=>{c.at(0,-3).bell(4,'#d9d7cd')
  rite(c,'Fear',{dx:0,dz:-2,label:'Stand under the white bell'},async(c,t,hard)=>{await t.say('','A line of masks walks out of the snow. They are all the same height. Do not step back.');const here=P.pos.clone(),want=fight.blocks||0,n=hard?7:3;const cap=actor(c,'Captain',0,7);cap.rank={...cap.rank,calls:false,captain:false};cap.hp=cap.max=99;cap.noCounter=true;for(let i=0;i<4;i++){const m=actor(c,'Masked',-5+i*3.4,9);m.wait=999}
   c.every=()=>{const b=(fight.blocks||0)-want;hud.timer('Blows blocked '+Math.min(b,n)+' of '+n,b/n);if(P.pos.distanceTo(here)>5)return c.lose('You stepped back.');if(b>=n){c.every=null;for(const e of c.actors){e.hp=1;e.pattern=null;e.stop(.2);e.fleeing=5;e.wait=999}setTimeout(()=>{for(const e of c.actors)if(e.dead===undefined)e.dead=3.5},4000);c.win()}}})})
 isle('Split Lantern','Curse',c=>{c.at(0,0).stoneLamp();c.at(5,-4,1).torii(2.6,3,'#3d3350');c.at(-6,-4).post(0,0,2.4,.1);c.b.cloth(['#5a3d7a'],1.2,2.2)
  rite(c,'Curse',{dx:0,dz:1,label:'Take the cracked charm'},async(c,t,hard)=>{await t.say('','One lantern. Two shadows. The second one is holding a sword.');await t.say('','The charm will carry one death for you. Let the shadow strike. Then cut its cord before it swings again.');const e=actor(c,'Hollow Captain',0,-5);e.rank={...e.rank,splits:false};e.hp=e.max=99;let hit=false,time=hard?6.5:8;P.hp=1
   fight.charm=()=>{if(hit)return false;hit=true;hud.toast('The charm breaks. Cut the cord!');fx.ring(P.pos.clone(),'#8a5bb0',7);e.pattern=null;e.stop(.4);e.wait=99;return true}
   c.use({dx:-6,dz:-4,r:2.3,label:()=>'Cut the cord',when:()=>c.running&&hit,act:async()=>{e.dead=.02;fight.puff(e);c.win()},urgent:true})
   c.every=dt=>{if(hit){time-=dt;hud.timer('The shadow lifts its sword',time/8);if(time<=0){hit=false;c.lose('It swings again. There is no second charm.')}}}})})
 isle('Briar Isle','Torment',c=>{const posts=[[-5,-3],[5,-3],[0,-8]];posts.forEach(([x,z])=>c.at(x,z).thorns());c.at(0,-11).torii(3,3.4,'#3b2f2c')
  rite(c,'Torment',{dx:0,dz:0,label:'Touch the gate of thorns'},async(c,t,hard)=>{await t.say('','Three posts, three locks. He is too strong to fight. Stand where you want him to hit.');const e=actor(c,'Heavy',0,-5),big=blows.over(hard?.75:1,{red:true,slam:true,reach:2.4});e.name='the Gatekeeper';e.rank={...e.rank,patterns:[[big]],rest:[.8,1.4],boss:true};e.hp=e.max=99;e.noCounter=true;const left=new Set([0,1,2]),was=e.onContact
   e.onContact=m=>{was(m);const x=e.pos.x+Math.sin(e.goal)*1.6,z=e.pos.z+Math.cos(e.goal)*1.6;posts.forEach(([px,pz],i)=>{if(left.has(i)&&Math.hypot(c.X+px-x,c.Z+pz-z)<2.1){left.delete(i);fx.burst(new V(c.X+px,e.pos.y+1,c.Z+pz),{count:60,color:'#8f9a4a',speed:6});e.stun(1.6);hud.toast(left.size?left.size+' locks left.':'The gate opens.')}});if(!left.size){e.rank={...e.rank,boss:false};e.hp=1;e.die();c.every=null;c.win()}}
   c.every=()=>hud.timer('Locks broken '+(3-left.size)+' of 3',(3-left.size)/3)})})
 isle('Puppet Isle','Possession',c=>{c.at(0,0).post(0,0,6,.2,'#4c3a2a');c.b.box(0,4.6,0,4,.12,.12);for(let i=0;i<7;i++)c.b.box(-1.8+i*.6,3.7,0,.3,.42,.08,i%2?'#d9c29a':'#f5f2e6');c.at(0,0).palisade(-5,-9,5,-9,3)
  rite(c,'Possession',{dx:0,dz:1.5,label:'Take down a mask'},async(c,t,hard)=>{await t.say('','It is warm on the inside. Wound the gatekeeper, then put it on.');const e=actor(c,'Captain',2,-5);e.rank={...e.rank,calls:false};e.name='the Gatekeeper';e.hp=e.max=hard?10:6;for(let i=0;i<(hard?3:1);i++)actor(c,'Puppet',-4+i*3,-5)
   const was=e.struck;e.struck=function(d,f,o){const r=was.call(this,Math.min(d,Math.max(0,this.hp-1)),f,{...o,lethal:false});return r}
   c.use({dx:0,dz:1.5,r:99,label:()=>'Wear the mask',urgent:true,when:()=>c.running&&e.hp<=2&&!c.worn,act:async t=>{c.worn=true;hud.vista(1);fight.turn(e,30);await t.say('','You see yourself from across the yard. You look tired. His hand pulls the lever.');fx.ring(e.pos.clone(),'#59a89a',9);for(const a of c.actors)if(a!==e&&a.dead===undefined)a.die();hud.vista(0);c.win();c.worn=false}})
  })})
 // ================= roadside stories =================
 const R=site('The Rope')
 land.stories={}
 land.add('The Rope',R.x,R.y,14,c=>{
  if(over('rope')){c.at(0,-3).platform(4.6,3.4,.7);if(state.flags.rope==='died')c.person({name:'the widow',look:dress('woman',0,{robe:'#6f6a64'}),dx:3,dz:1,yaw:PI,talk:async t=>t.say('','She looks at the sword, then at you. She has nothing to say about either.')});return}
  c.at(0,-3).platform(4.6,3.4,.7);c.at(1.9,-4.2).post(0,0,3.2,.12);c.at(-4,-5).banner();c.at(4.5,-5).banner()
  const man=c.person({name:'Haru',look:dress('man',1),dx:0,dz:-3,yaw:0,work:'Fixing_Kneeling',bound:true,brave:true}),wife=c.person({name:'Aki',look:dress('woman',0),dx:-2.6,dz:2.2,yaw:PI*.9,work:'Fixing_Kneeling',carry:'child',brave:true})
  man.pos.y=land.world.height(man.pos.x,man.pos.z);man.work='kneel';man.play(move([[900,'Crouch_Idle_Loop',0,900]],{loop:true,grip:0,stay:true}))
  for(const [x,z,k,i] of [[4,4,'man',0],[5.4,3,'woman',3],[-5,4.6,'old',0],[6,5,'hat',2],[-6.4,3.4,'woman',4]])c.person({name:'a villager',look:dress(k,i),dx:x,dz:z,yaw:PI,talk:async(t,q)=>t.say(q.name,['He hid rice. Six bowls of it. That is the whole crime.','Do not look at her. If you look at her you will do something.','My husband built that stand. He thought it was for market day.'][Math.floor(Math.random()*3)])})
  const mk=(k,dx,dz,o)=>fight.spawn(k,c.X+dx,c.Z+dz,{aware:false,group:'rope',facing:0,yaw:0,...o}),men=[mk('Captain',1.4,-2.6,{name:'the executioner'}),mk('Recruit',-3.4,-1),mk('Recruit',3.6,-1),mk('Spearman',-5,-3),mk('Recruit',5,1.5)]
  men[0].rank={...men[0].rank,calls:false}
  for(const e of men)e.patrol=function(dt,p,f){this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},this.facing,.2);if(c.angry)fight.alert(this)}
  for(const e of men){const was=e.struck;e.struck=function(...a){c.angry=true;return was.apply(this,a)}}
  let t0=null,asked=false
  c.onLeave=()=>{hud.timer(null);for(const e of men)if(fight.enemies.includes(e)){e.remove();fight.enemies.splice(fight.enemies.indexOf(e),1)}if(t0!==null&&!over('rope')){state.flags.rope='died';finish('rope','You heard the drum stop from the road.',0)}}
  const free=async t=>{await t.say('Haru','My hands. I cannot feel my hands. Is she… are they here?');c.freed=true;man.bound=false;man.stop(.4);man.follow_=wife.pos.clone().add(new V(.9,0,-.2));wife.stop(.4);wife.work='Idle_Loop';await wait(2.2);await t.say('Aki','Give him the child. Haru, take her, I cannot stop shaking.');await t.say('Aki','We are in Yuzen. Whatever you need. I do not care what they ask us about you.')
   state.flags.rope='saved';befriend('Yuzen Village',1);cheap('Yuzen Village');give('Village Token');note('The Rope','I stopped an execution by the river bridge. Haru, Aki and their daughter live in Yuzen. Prices there are lower for three days.');finish('rope','Yuzen will trade cheaper for three days.',2)}
  c.use({dx:0,dz:-3,r:2.6,label:()=>'Cut the rope',when:()=>c.angry&&men.every(e=>e.dead!==undefined)&&!c.freed&&man.dead===undefined,act:free})
  c.use({dx:1.4,dz:0,r:2.4,label:()=>'Speak to the officer',when:()=>!c.angry&&!asked&&t0!==null&&man.dead===undefined,act:async t=>{asked=true;const i=await t.ask('Officer','He is guilty. She is loud. Stand with the others.',['Pay sixty coins','“Cut him down.”','Step back']);if(i===0){if(state.coins<60){asked=false;return t.say('Officer','Come back with money or do not come back.')}state.coins-=60;await t.say('Officer','A clerical error. It happens.');for(const e of men){e.dead=3.9;e.hp=0}c.angry=true;hud.timer(null)}else if(i===1){await t.say('Officer','Say that again with your hand off the sword.');c.angry=true}}})
  c.tick(dt=>{
   const d=far(c);if(t0===null&&d<19){t0=55;hud.toast('A drum. A man kneels on the stand. A woman is holding a child and begging.');land.glance(new V(c.X,land.world.height(c.X,c.Z),c.Z-1),3)}
   if(c.angry){hud.timer(null);if(man.dead===undefined&&!c.freed)man.hold=0;return}
   if(t0===null||c.freed||man.dead!==undefined)return
   if(!land.busy)t0-=dt;hud.timer('The drum',t0/55)
   if(t0<=0&&!c.falling){c.falling=true;hud.timer(null);land.glance(man.pos,4);men[0].aimAt=man;men[0].play(blows.over(1.4,{still:true}));men[0].onContact=()=>{land.kill(man);state.flags.rope='died';finish('rope','The drum stops.',0);c.angry=false;men[0].aimAt=null;men[0].onContact=m=>fight.strike(men[0],m);wife.play(move([[900,'Crouch_Idle_Loop',0,900]],{loop:true,grip:0,stay:true}))}}
  })
 })
 // After the rescue the family can be met in Yuzen.
 land.add('Haru and Aki',1204,600,4,c=>{if(state.flags.rope!=='saved')return;c.person({name:'Haru',look:dress('man',1),dx:0,dz:0,village:'Yuzen Village',work:'Idle_FoldArms_Loop',talk:async(t,q)=>t.say(q.name,['I still wake up when somebody drops a bowl. Then I hear her laugh.','I fixed the stand. It is a market table now.'][Math.floor(Math.random()*2)])});c.person({name:'Aki',look:dress('woman',0),dx:1.6,dz:.6,carry:'child',village:'Yuzen Village',talk:async(t,q)=>t.say(q.name,'She has started pointing at men with hats and saying your name. It is getting us into trouble.')})})
 const road=(id,x,z,r,build,when)=>{let best=[x,z],d=1e9;for(const l of map.roads)if(!l.climb)for(const q of l.points){const e=Math.hypot(q[0]-x,q[1]-z);if(e<d){d=e;best=q}}land.add(id,best[0],best[1],r,build)}
 road('Two Brothers',585,470,7,c=>{
  if(over('brothers')){if(state.flags.brothers==='both')c.at(4,3).stoneLamp();return}
  const a=c.person({name:'Jun',look:dress('man',2),dx:3.4,dz:2,yaw:-1.2,brave:true,work:'Idle_No_Loop'}),b=c.person({name:'Sota',look:{...dress('man',0),robe:'#8a6f52',unarmed:false,weapon:'katana',bare:false},dx:1.2,dz:3.2,yaw:1.2,brave:true,work:'Idle_Talking_Loop'})
  const go=async t=>{await t.say('Sota','He walked off the wall at night. I am the one they sent because I know where he would go.');await t.say('Jun','You have one coat between you and winter. I took it. That is what this is about. The coat.');const i=await t.ask('','Sota’s hand rests on his sword. He does not want it to.',['Tell Sota to go home alone','Tell Jun to go back','“Forget both of them. Fight me.”'])
   if(i===0){await t.say('Sota','I never found you. It was dark. It was very dark, Jun.');state.flags.brothers='hid';a.follow_=new V(c.X+20,0,c.Z+16);finish('brothers','One brother walks north without a coat.')}
   if(i===1){await t.say('Jun','They will ask me to count the village next week. I will count it wrong.');state.flags.brothers='back';befriend('Aoba Village');finish('brothers','Jun goes back to the wall.')}
   if(i===2){await t.say('Jun','Both of us?');await t.say('Sota','Like when we were small.');for(const q of [a,b]){const e=fight.spawn(q===a?'Duelist':'Recruit',q.pos.x,q.pos.z,{group:'brothers'});e.name=q.name;const was=e.struck;e.struck=function(d,f,o={}){if(this.hp-d<=1){this.yield_=true;this.hp=1;this.pattern=null;this.stop(.1);this.wait=999;this.still_=true;return 'blocked'}return was.call(this,d,f,{...o,lethal:false})};q.away_=e;q.root.visible=false;q.pos.y-=50;q.when=()=>false;for(const m of [...q.props,...q.cloths.map(k=>k.mesh)])m.visible=false}
    const L=[a.away_,b.away_];c.tick(()=>{if(c.over||!L.every(e=>e.yield_))return;c.over=true;land.after(.4,async t=>{await t.say('Jun','Enough. Enough.');await t.say('Sota','Did you see that? He did the thing with the elbow. Father’s thing.');state.flags.brothers='both';for(const e of L){e.aware=true;e.fleeing=9;e.still_=false;setTimeout(()=>{e.dead=3.9},6000)}give('Whetstone',2);finish('brothers','They leave together, arguing.',2)})})}}
  a.talk=b.talk=(t)=>go(t)
 })
 road('The Honest Thief',1010,640,7,c=>{
  if(state.flags.thief==='friend')return;const k=c.person({name:'a boy',look:dress('child',2),dx:2,dz:2,brave:true,work:'Fixing_Kneeling',talk:async(t,q)=>{
   if(!state.quests.thief){const n=count('Linen Bandage');state.quests.thief=1;if(n){take('Linen Bandage');await t.say('','He bumps into you, apologizes very well and runs. Your satchel is lighter by one bandage.')}else await t.say(q.name,'You have no bandages. What kind of soldier has no bandages?');q.follow_=new V(c.X+13,0,c.Z+9);hud.toast('He is running badly. One leg drags.')}
   else{await t.say(q.name,'I can give it back. It is a bit used.');const i=await t.ask('','There is an arrowhead in his calf. It has been there a while.',['Take it out and bind it','Take the bandage back']);if(i===0){take('Linen Bandage');await t.say(q.name,'That hurt less than stealing from you.');state.flags.thief='friend';befriend('Yuzen Village');give('Ash Powder',3);note('The Honest Thief','The boy watches the Yuzen road now. He whistles when patrols come.');finish('thief','He will whistle when patrols come.')}else{give('Linen Bandage');state.flags.thief='friend';finish('thief','He does not ask again.',0)}}}})
  if(state.quests.thief===1){k.pos.x+=13;k.pos.z+=9;k.home.copy(k.pos)}
 })
 road('Bones for the Sea',470,800,7,c=>{
  if(state.quests.bones)return;c.person({name:'an old man',look:dress('old',0),dx:2.4,dz:1.5,work:'Sitting_Idle_Loop',yaw:-1,brave:true,talk:async(t,q)=>{await t.say(q.name,'My brother wanted the black sand. I can carry him or I can carry myself. Not both, it turns out.');const i=await t.ask(q.name,'He is not heavy. Only, do not run with him. He hated being hurried.',['Carry the box','Not now']);if(i===0){give('Box of Bones');state.quests.bones=1;note('Bones for the Sea','Carry the box to the black sand of Kurohama. Do not dash.');P.load=true;hud.toast('Walk to Kurohama. Do not dash.')}}})
 })
 land.add('black sand',600,968,6,c=>{c.at(0,0).cairn();c.use({dx:0,dz:0,r:3,label:()=>'Set the box down by the water',when:()=>count('Box of Bones'),act:async t=>{take('Box of Bones');P.load=false;await t.say('','The box opens by itself on the second wave. Inside are the bones, a Binding Cord, and a note in a careful hand. For whoever actually did it.');give('Binding Cord');finish('bones','He has the black sand.')}})})
 road('The Wrong Grave',760,960,7,c=>{
  c.at(4,-3).grave(1,'#a9a498');if(over('grave'))return
  c.person({name:'Noriko',look:dress('woman',4,{robe:'#e2dfd6'}),dx:2.6,dz:-2,yaw:1.6,brave:true,talk:async(t,q)=>{if(state.quests.grave===1)return t.say(q.name,'The outpost by the river. He wears my father’s belt.');await t.say(q.name,'I want this name off this stone. I paid for it. He is not under it.');const i=await t.ask(q.name,'He is a captain at the River Outpost. New name. New wife. Same belt.',['Bring back the belt','Leave it to her']);if(i===0){state.quests.grave=1;note('The Wrong Grave','Noriko’s husband is alive. He is a captain at the River Outpost and wears her father’s belt.')}}})
  if(state.quests.grave===2){c.people[0].talk=async(t,q)=>{await t.say(q.name,'That is the belt.');await t.say('','She takes the chisel and works for an hour. She leaves the name. She changes the date.');state.coins+=50;hud.float('+50 coins');finish('grave','The grave is right now.')}}
 })
 land.add('the husband',site('River Outpost').x-6,site('River Outpost').y+5,8,c=>{if(state.quests.grave!==1)return;const e=fight.spawn('Captain',c.X,c.Z,{aware:false,group:'river outpost',name:'Noriko’s husband'});e.onFall=()=>{state.quests.grave=2;hud.toast('You take the belt. Return to Noriko.');save()};c.onLeave=()=>{if(fight.enemies.includes(e)){e.remove();fight.enemies.splice(fight.enemies.indexOf(e),1)}}})
 road('A Seat at the Table',1410,770,9,c=>{
  const s=c.house(1,9,6,5);if(!s||over('table'))return;c.person({name:'a farmer',look:dress('hat',1),x:s.door[0],z:s.door[1],yaw:s.a,brave:true,talk:async(t,q)=>{
   await t.say(q.name,'Sit, sit. My wife, my son and I were about to eat.');await t.say('','Five bowls. Three people. The floor mat has been moved and put back crooked. Outside, the dog watches the north road.');const i=await t.ask('','Who is under the floor?',['A deserter','Their daughter, hidden from the count','Nobody. Eat the rice.'])
   if(i===1){await t.say(q.name,'She is seven. They take them at eight.');await t.say(q.name,'How did you know?');await t.say('','Small bowl. You do not answer out loud.');befriend('Kiyomi Harbor');give('Rice Ball',3);finish('table','A hand comes up through the floor and takes a bowl.',2)}
   else if(i===0){await t.say(q.name,'No. No, sir. Please eat.');await t.say('','He is sweating. Wrong answer, but a safe one to leave him with.');finish('table','You never learn who it was.',0)}else{await t.say('','It is good rice. Nobody speaks until you leave. Then everybody does.');give('Rice Ball');finish('table','You ate and asked nothing.')}}})
 })
 road('The Man Who Sold Your Face',1330,520,7,c=>{
  c.at(3,-2).stall('#58606b');c.person({name:'the painter',look:dress('man',4,{robe:'#4f5560'}),dx:3,dz:-.2,yaw:0,brave:true,talk:async(t,q)=>{if(state.flags.painter)return t.say(q.name,state.flags.painter==='bad'?'I gave you a chin. You never had a chin.':'Best nose in the province. I am sorry.');await t.say(q.name,'Do not move. No, keep the frown. …Oh.');await t.say(q.name,'They pay me two coins a poster. Nobody told me you would come to check.');const i=await t.ask(q.name,'I could make a mistake. Mistakes are twenty coins.',['Pay twenty coins','“Draw what you saw.”','Break the brushes']);if(i===0&&state.coins>=20){state.coins-=20;state.flags.painter='bad';P.straw=true;note('The painter','My posters now show somebody else. Patrols need longer to recognize me.');finish('painter','Patrols need longer to recognize you.')}else if(i===1){state.flags.painter='true';await t.say(q.name,'Hinata. I drew that too. They did not want to buy it.');give('Village Token');finish('painter','He gives you the drawing of Hinata.')}else{state.flags.painter='broken';finish('painter','He will have new ones by morning.',0)}}})
 })
 road('Horse Shrine',700,600,7,c=>{
  c.at(4,-3).statue('#8a7d68');c.at(5.2,-2).stoneLamp(false);if(over('horse'))return c.at(4,-4).bell(1.6,'#b59a58');c.person({name:'Emi',look:dress('child',3),dx:2.6,dz:-1,yaw:.5,brave:true,work:'Sitting_Idle_Loop',talk:async(t,q)=>{if(count('Horse Bell')){take('Horse Bell');await t.say(q.name,'That is hers. It has the dent.');await t.say('','She ties it on the stone horse. She does not cry until it rings.');give('Straw Hat');give('Bitter Root',2);finish('horse','The bell rings when the wind comes from the east.');return}await t.say(q.name,'Bell went to the war. She has a bell. That is why she is called Bell. I will hear her when she comes.');state.quests.horse=1;note('Horse Shrine','A girl waits for a horse called Bell. There was a battlefield on the plains, south of the road.');hud.toast('Look for the battlefield south of the plains road.')}})
 })
 land.add('old battlefield',760,655,10,c=>{for(let i=0;i<9;i++){c.at(Math.sin(i*2.3)*7,Math.cos(i*1.9)*7,i).banner(i%2?'#6d2b27':'#3c4450',1.6+.8*(i%3))}for(let i=0;i<7;i++)c.at(Math.cos(i*2.7)*6,Math.sin(i*3.1)*6,i).grave(.4,'#5d5548',.4);c.pickup('horse bell','Pick up a small brass bell',{dx:1,dz:2,when:()=>state.quests.horse},()=>{give('Horse Bell');hud.float('Horse Bell');hud.toast('It has a dent.')});c.group('mourners',[['Mourner',-3,-4],['Hollow Guard',4,-3],['Hollow Guard',-5,3]],{again:4,aware:false})})
 road('The Last Toll',1500,820,8,c=>{
  c.at(5.5,0,1.57).palisade(-2,0,2,0);c.at(3,3).box(0,0,0,.9,.7,.6,'#5d4a2a');c.b.round(0,0,.6);if(over('toll'))return;c.person({name:'Captain Ono’s man',look:{...dress('man',0),robe:'#51585f',unarmed:false,weapon:'katana',bare:false,hat:'#39424f'},dx:2.4,dz:1.4,yaw:-1.4,brave:true,talk:async(t,q)=>{await t.say(q.name,'Halt. Two coins. By order of Captain Ono, until relieved.');const i=await t.ask(q.name,'Captain Ono has been dead for six years. Moss grows on the box. The man’s collar is clean.',['Pay two coins','“You are relieved.”','“The war is over.”']);if(i===0){state.coins=Math.max(0,state.coins-2);await t.say(q.name,'Thank you. Most people just walk past.')}else if(i===1){await t.say('','You stand straight, the way you used to. You give him the old salute.');await t.say(q.name,'…Relieved. Yes, sir. Permission to sit down, sir.');give('Star Iron');state.coins+=44;hud.float('+44 coins');finish('toll','He sits down for the first time in six years.',2)}else{await t.say(q.name,'Who won?');await t.say('','You do not have an answer he would like.')}}})
 })
 const verses=Object.fromEntries(['Coin, coin, count it slow. Two hands take and one lets go.','Lantern lady, do not run. Step aside and you have won.','Two big spoons and then the pot. Jump the pot and eat the lot.','Grandpa sleeps until you shout. Wait for him to put it out.','Mirror boy does what you do. Do it once and then do two.','Angry man is coming near. Three and jump, then mind your rear.','Teacher bows and so do you. Cut him then and he cuts you.'].map((v,i)=>[['Greed','Lust','Gluttony','Sloth','Envy','Wrath','Pride'][i],v]))
 // The song is always about the next one.
 land.song=async(t,q)=>{const left=sins.filter(o=>!state.flags['sin:'+o.sin]),v=verses[(left[0]||sins[6]).sin];await t.say(q.name,'We have a song. You have to clap.');await t.say(q.name,v);note('Counting Song',v);if(left.length<2&&!over('song'))finish('song','You know the whole song now.')}
 land.stories.inn=(c,s)=>{if(!s||over('inn'))return;const ask=(who,line)=>async(t,q)=>{state.flags.inn=(state.flags.inn||0)+1;await t.say(who,line)}
  c.person({name:'the innkeeper',look:dress('woman',4),x:s.door[0]+2,z:s.door[1]+.5,yaw:s.a,brave:true,talk:async(t,q)=>{await t.say(q.name,'Three guests. One of them paid with a poster folded inside the coins. Yours.');const i=await t.ask(q.name,'I do not know which one. I would like to know before you sleep here.',['The monk','The salt seller','The man with the cough','Keep asking around']);if(i===3)return;if(i===1){await t.say('the salt seller','My hands are clean because I wash them.');await t.say('','Salt sellers have cracked hands.');const e=fight.spawn('Duelist',c.X,c.Z+6,{aware:true});e.name='the bounty hunter';for(const p of c.people)if(p.name==='a salt seller')land.kill_(p);e.onFall=()=>finish('inn','The inn is quiet. Really quiet.',2)}else{await t.say('','You were wrong. Behind you, somebody stands up.');const e=fight.spawn('Duelist',P.pos.x-Math.sin(P.yaw)*2,P.pos.z-Math.cos(P.yaw)*2,{aware:true});e.name='the bounty hunter';e.wait=.1;for(const p of c.people)if(p.name==='a salt seller')land.kill_(p);e.onFall=()=>finish('inn','The innkeeper starts on the floor with a cloth.')}}})
  c.person({name:'a monk',look:dress('old',1,{robe:'#b08a3e'}),dx:-4,dz:3,yaw:1,work:'Sitting_Idle_Loop',brave:true,talk:ask('a monk','I am walking to Mizu Shrine. I have been walking there for a month. I may not want to arrive.')})
  c.person({name:'a salt seller',look:dress('hat',3),dx:5,dz:1,yaw:-1,work:'Idle_FoldArms_Loop',brave:true,talk:ask('a salt seller','Salt, from Kiyomi. Long road. My hands? Soft. My mother says so too.')})
  c.person({name:'a man with a cough',look:dress('man',3),dx:-2,dz:6,work:'Sitting_Talking_Loop',brave:true,talk:ask('a man with a cough','I left the army. Can you tell? Everybody can tell.')})}
 land.stories.snow=c=>{if(over('snow'))return;c.person({name:'a man in the snow',look:dress('hat',1,{robe:'#8d949a'}),dx:3,dz:4,yaw:PI,brave:true,work:'Idle_Talking_Loop',talk:async(t,q)=>{await t.say(q.name,'She is just ahead. She walks fast. See? Her feet.');await t.say('','There are prints in the snow. They start beside him and go north. There are none coming back.');state.quests.snow=1;note('Snow Wife','Footprints lead north from Snowfield Pass.');hud.toast('Follow the footprints north.');land.refresh('frozen camp')}})}
 land.add('frozen camp',680,70,8,c=>{if(state.quests.snow!==1)return;c.at(0,0).shed(3,2.4,1.8,'#8d9296');c.at(-2,2).crates(2);for(let i=0;i<14;i++)c.at(26-i*1.9,13-i*.9+(i%2)*.4).box(0,-.04,0,.2,.07,.34,'#59636b');c.use({dx:0,dz:0,r:2.6,label:()=>'Look under the blanket',act:async t=>{await t.say('','She has been here since the first snow of a year long past. She is holding a Binding Cord and half of a comb. He has the other half. You saw it in his hat.');give('Binding Cord');state.quests.snow=2;await t.say('','When you look back toward the pass, nobody is standing there.');finish('snow','The footprints are gone.',2)}})})
 land.kill_=p=>{p.remove();land.people=land.people.filter(q=>q!==p);for(const c of land.live.values())c.people=c.people.filter(q=>q!==p)}
}
