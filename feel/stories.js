// Side stories, armor hunts, magic trials and duels. Each is a short script.
import {half} from './halves.js'
import {WAY} from './lastcut.js'
import * as THREE from 'three'
import {glyphs} from './ascii.js'
import {glowMat} from './arenas/props.js'
import {solidMaterial} from './structures.js'
import {dress} from './people.js'
import {seat} from './routines.js'
import {move} from './fighter.js'
import {lacking,armorOpen,hunting} from './strength.js'
import {state,save,note,give,take,count,befriend,has,changed,now,tier,learn,armorTier,grantPoint} from './state.js'
import {magics,skills,offerings} from './data.js'
import {ORDER as ORDER_,sins,rankOf,rouse} from './sins.js'
import {unlocked,LOCKED,notYet} from './missions.js'
import * as sfx from './sfx.js'
import {SECOND,chain} from './letters.js'
import {beckon} from './ritelight.js'
import {standing} from './shades.js'
import {kind,ranks,blows,bow} from './enemy.js'
import {special} from './heaven.js'
import {ARENAS,standoff,idleAt,dress as arenaDress,arenas} from './arenas/index.js'
const V=THREE.Vector3,PI=Math.PI
const lying=move([[900,'Death01',2.38,2.39]],{stay:true,grip:0,fade:0})
// Genzō's toll: a creek across the road, a plank bridge, his booth and coin table, the man who could not pay, and the ones still waiting.
function tollBridge(c){
 const b=c.b,W=b.world,live=!state.flags['sin:Greed']
 c.at(-5,5).banner('#b08a30',4)
 // The creek is cut into the land (map.creeks[0]); stones lie on its banks, above the water line.
 const creek=(W.map.creeks||[]).find(k=>/Toll Bridge/.test(k.name))||(W.map.creeks||[])[0],P=creek?.points||[]
 for(let i=1;i<P.length;i+=2){const a=P[i-1],q=P[i];if(Math.hypot(q[0]-c.X,q[1]-c.Z)>20)continue;const dx=q[0]-a[0],dz=q[1]-a[1],l=Math.hypot(dx,dz)||1,side=i%4<2?1:-1,o=(creek.half||1.7)+1+.4*Math.sin(i*2.7),x=q[0]-dz/l*o*side,z=q[1]+dx/l*o*side
  if(Math.hypot(x-c.X-7,z-c.Z-1)<4.8)continue;c.at(x-c.X,z-c.Z,i).add(new THREE.DodecahedronGeometry(.22+.12*(i%3)),'#5b5d5c',0,.04,0,[i,i*2,0],.4)}
 // The bridge lies along the road where it crosses the creek, each end on its own bank top, a low arch between.
 const at=creek?.bridges?.[0]||[884,550],road=[[882.3,551.3],[889.8,550.4]],ang=Math.atan2(-(road[1][1]-road[0][1]),road[1][0]-road[0][0])
 const zr=road[0][1]+(road[1][1]-road[0][1])*(at[0]-road[0][0])/(road[1][0]-road[0][0]),bx=at[0],bz=(zr+at[1])/2+.5
 const half=4.15,wide=1.6,frame=(y)=>b.frame(bx,bz,ang,y)
 frame();const y0=b.origin.y,G=x=>W.height(b.to(x,0).x,b.to(x,0).z)-y0,end=[G(-half),G(half)],yAt=x=>{const t=(x+half)/(2*half);return end[0]+(end[1]-end[0])*t+.32*Math.sin(Math.PI*t)};frame(y0)
 const n=17;for(let i=0;i<n;i++){const x=-half+.25+i*(2*half-.5)/(n-1);b.box(x,yAt(x),0,.47,.08,wide*2+.1,i%2?'#6d553f':'#61492f',[0,0,(i%3-1)*.02])}
 for(const z of [-1,1]){for(let i=0;i<8;i++){const x0=-half+i*2*half/8,x1=x0+2*half/8,a0=yAt(x0),a1=yAt(x1);b.box((x0+x1)/2,(a0+a1)/2-.12,z*(wide-.3),Math.hypot(x1-x0,a1-a0),.12,.18,'#4b3a2b',[0,0,Math.atan2(a1-a0,x1-x0)])}
  for(const x of [-half+.15,0,half-.15])b.post(x,z*(wide+.05),1.2,.07,'#4b3a2b',yAt(x)+.05)
  for(let i=0;i<6;i++){const x0=-half+.15+i*(2*half-.3)/6,x1=x0+(2*half-.3)/6,a0=yAt(x0)+1.25,a1=yAt(x1)+1.25;b.box((x0+x1)/2,(a0+a1)/2-.035,z*(wide+.05),Math.hypot(x1-x0,a1-a0),.07,.07,'#5a4632',[0,0,Math.atan2(a1-a0,x1-x0)])}
  for(const x of [-1.1,1.1]){const bed=G(x);b.post(x,z*(wide-.3),yAt(x)-.12-bed+.2,.1,'#3f3126',bed-.2)}}
 for(let i=0;i<8;i++){const x0=-half+i*2*half/8;b.deck(x0+half/8,0,half/8+.02,wide-.05,yAt(x0+half/8)+.08)}
 for(const z of [-1,1])b.wall(0,z*(wide+.15),half,.08)
 // At the west head of the bridge: the booth beside the road and a gate bar across it. Down while he lives; lifted after.
 const ca=Math.cos(ang),sa=Math.sin(ang),W_=(x,z)=>[bx+ca*x+sa*z-c.X,bz-sa*x+ca*z-c.Z]
 // (The old booth, the rope on stakes and the coin table are gone: arenas/greed.js builds the booth, table and hat.)
 for(const z of [-2.25,2.25])c.at(...W_(-5.3,z),ang).post(0,0,1.25,.1,'#4b3a2b')
 // Both bars are built; which one shows, and whether the closed one blocks, follows the flag every frame, so it is up from the moment he dies.
 {const down=[],up=[],g=W_(-5.3,0);c.at(...g,ang).box(0,1.02,0,.12,.12,4.7,'#b5322e',undefined,down);c.at(...W_(-5.3,-2.25),ang).box(0,1.25,1.9,.12,.12,3.9,'#b5322e',[-1.2,0,0],up)
  const mesh=l=>{const m=new THREE.Mesh(l[0],solidMaterial);m.castShadow=m.receiveShadow=true;b.group.add(m);return m},shut=mesh(down),lifted=mesh(up)
  let bar=null;if(live){bar={x:c.X+g[0],z:c.Z+g[1],hx:.12,hz:2.3,a:ang};W.solid(bar,b.owner)}
  const gate=()=>{const open=!!state.flags['sin:Greed'];shut.visible=!open;lifted.visible=open;if(open&&bar){for(const l of W.solids.values()){const i=l.indexOf(bar);if(i>=0)l.splice(i,1)}bar=null}}
  gate();c.tick(gate)}
 // The man who could not pay.
 const dead=c.person({name:'',look:dress('man',5,{robe:'#5b564c'}),dx:-.2,dz:1.5,yaw:PI/2,brave:true});dead.bound=true;dead.dead=9;dead.play(lying)
 c.at(-.2,1.5);for(let i=0;i<5;i++)c.b.add(new THREE.CylinderGeometry(.06,.06,.02,10),'#a8873a',-.15+i*.08,.24+.02*(i%2),.05*(i%2),[.1*i,0,.15],.2)
 if(!live||!unlocked('Greed'))return // closed: no queue, no toll men (plan/arenas.md §1)
 // The queue on the far side of the bridge, each one with the toll in his hands.
 const fear=['He told us the toll doubles for anyone who runs.','My brother paid in rice. Now he wants sons.','Do not look at him. He likes it when you look.','I have counted it four times. It is still short.']
 for(let i=0;i<4;i++){const q=c.person({name:['a farmer','a woman','an old man','a boy'][i],look:dress(['man','woman','old','man'][i],i+2),...(([x,z])=>({dx:x,dz:z}))(W_(half+1.4+i*1.25,.35*(i%2)-.15)),yaw:-PI/2-ang,work:['Idle_No_Loop','Idle_FoldArms_Loop','Idle_FoldArms_Loop','Idle_No_Loop'][i],brave:true,talk:async(t,p)=>t.say(p.name,fear[i])});q.bound=true}
 // His men hold the bridge.
 // They stand their posts and let you walk up to him: only a cut at one of them (or his duel going badly) starts a fight with both.
 const tm=c.group('toll men',[['Spearman',...W_(half+.7,-2.1)],['Recruit',...W_(-4.6,2.7)]],{again:99})
 if(tm){let angry=false;for(const e of tm.members){e.patrol=function(dt){this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},this.facing,.2);if(angry&&!this.aware){this.aware=true;this.wait=.4}};const was=e.struck;e.struck=function(...a){angry=true;return was.apply(this,a)}}}
}
const sitting=move([[900,'Sitting_Idle_Loop',0,900]],{loop:true,grip:0,stay:true,fade:.4}),eating=move([[900,'Consume',0,900]],{loop:true,grip:0,stay:true,fade:.4}),counting=move([[900,'PickUp_Table',0,900]],{loop:true,grip:0,stay:true,fade:.4}),brushing=move([[900,'Farm_Watering',0,900]],{loop:true,grip:0,stay:true,fade:.4}),waiting=move([[900,'Idle_Loop',0,900]],{loop:true,grip:0,stay:true,fade:.4}),folded=move([[900,'Idle_FoldArms_Loop',0,900]],{loop:true,grip:0,stay:true,fade:.4})
// A soft round light, drawn once.
let haze_=null;const haze=()=>haze_||=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);for(const [k,v] of [[0,.62],[.2,.42],[.4,.21],[.6,.08],[.8,.02],[1,0]])r.addColorStop(k,`rgba(255,255,255,${v})`);g.fillStyle=r;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})()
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
 guardian('Red Thread Falls',s1.x,s1.y,11,'shinku2','Shinku',[0,-5],[['Captain',1,-1,{onFall:()=>hud.toast('The captain is dead. Cut down the crate.')}],['Spearman',-3,2]],c=>{for(let i=0;i<3;i++)c.at(6-i*3,7).post(0,0,3,.1,'#4a3a31');{// The falls: a rock face, a ribbon of letters pouring down it, a dark pool and mist where it lands.
   const b=c.b;c.at(0,-7.4);b.settle(5,1.2,.6);const y0=b.origin.y
   for(let i=0;i<7;i++){const x=-6+i*2,h=6.4+.9*Math.sin(i*1.9);b.add(new THREE.DodecahedronGeometry(1.5,1).scale(1,h/3,.9),['#4a4d50','#545759','#3f4245'][i%3],x+(i===3?0:0),h/2-.3,-.6-.3*Math.sin(i*2.3),[0,i*.7,0],.35)}
   b.wall(0,-.6,6.5,1)
   const flow={value:0},water=(w,h,cell)=>glyphs(new THREE.MeshBasicMaterial({color:'#b9d6de',transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}),{cell,gap:.3,vertexHead:'uniform float flow;',vertex:'vSheet=vec2(position.x,position.y+flow);',uniforms:{flow}})
   const fall=new THREE.Mesh(new THREE.PlaneGeometry(2.6,6.2,1,8),water(2.6,6.2,[.06,.1]));fall.position.set(c.X,y0+3.05,c.Z-7.4+.55);b.group.add(fall)
   const pool=new THREE.Mesh(new THREE.CircleGeometry(2.6,24).rotateX(-Math.PI/2),glowMat);{const g=pool.geometry,n=g.attributes.position.count,C=new Float32Array(n*3),c0=new THREE.Color('#7fb0c0');for(let i=0;i<n;i++){const k=i===0?.9:0;C[i*3]=c0.r*k;C[i*3+1]=c0.g*k;C[i*3+2]=c0.b*k}g.setAttribute('color',new THREE.BufferAttribute(C,3))}pool.renderOrder=3;pool.position.set(c.X,y0+.05,c.Z-7.4+2.4);b.group.add(pool)
   b.add(new THREE.CircleGeometry(2.7,24).rotateX(-Math.PI/2),'#111a1d',0,.03,2.4)
   for(let i=0;i<9;i++){const q=i/9*6.283;b.add(new THREE.DodecahedronGeometry(.3+.12*(i%3)),'#55585a',Math.cos(q)*2.8,.08,2.4+Math.sin(q)*2.4,[i,i*2,0],.4)}
   let mist=0;c.tick(dt=>{flow.value-=dt*2.6;if(Math.hypot(P.pos.x-c.X,P.pos.z-c.Z)>40)return;mist-=dt;if(mist<0){mist=.12;fx.burst(new V(c.X+(Math.random()-.5)*2.4,y0+.3,c.Z-7.4+1.4),{count:1,color:'#c7d6da',speed:.5,up:.8,size:.16,life:1.8,fall:-.3,spread:.6})}})}for(let i=0;i<6;i++)c.at(-5+i*2,-4.6).cloth(['#a3202a'],1.2,2.4);c.at(2.8,-4.6).post(0,0,2.6,.08,'#4a3a31');c.b.box(-.7,2.45,0,1.6,.06,.06,'#4a3a31');c.b.box(-1.4,1.3,0,.02,1.15,.02,'#6b5a45');c.b.box(-1.4,.6,0,.9,.7,.7,'#7b2029')},'Shinku. Crimson bands over black. Someone has sewn a red sash inside the collar.')
 guardian('Moonwell Grotto',s2.x,s2.y,11,'tsuki2','Tsukikage',[0,-3],[['Captain',0,1,{onFall:()=>hud.toast('The Tide Keeper is dead. Turn the winch.')}]],c=>{// The split rock: two broken halves of one boulder leaning apart, the well in the cleft between them.
  const crag=(r,k)=>{const g=new THREE.DodecahedronGeometry(r,1),q=g.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i),z=q.getZ(i),j=1+.16*Math.sin(x*3.1+k)+.12*Math.sin(y*4.3+k*2)+.1*Math.sin(z*5.7+k*3);q.setXYZ(i,x*j,y*j*1.15,z*j)}g.computeVertexNormals();return g}
  for(const x of [-1,1]){c.at(x*3.1,-3);c.b.settle(1.4,1.6,.8);for(let i=0;i<6;i++){const k=i+(x>0?7:0),r=[1.7,1.4,1.2,1,.8,.7][i];c.b.add(crag(r,k),['#565a5d','#4d5154','#5f6366'][i%3],x*(.35+.5*Math.sin(k*1.7)),[.9,2.2,3.3,1,2.6,.6][i],[0,.3,-.4,1.3,1,-1.3][i]+.5*Math.sin(k),[k*.3,k*.7,x*.18],.35)}
   c.b.round(0,0,1.7)}c.at(0,-3).well();c.at(6,6,.4).boat();c.use({dx:6,dz:6,r:2.6,label:()=>'Sail back to Tsukimi',act:async()=>{const s=land.landing(site('Tsukimi Islands'));await land.sail('Tsukimi Islands',...s)}})},'Tsukikage. Black plates, a silver moon, still dripping. The winch rope was cut and mended many times.')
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
 const l_=s=>'He is dead. '+s.sword+' was his.'
 // Where each duel is fought, from his place: the centre of a 9 m ring of open, dry, flat ground with nothing standing in it.
 // He stands 2.25 m north of it and you 2.25 m south, facing him. Genzō steps out of his booth onto the field north of the road.
 // The ring centres, faces and idle spots live in arenas/index.js (plan/arenas.md), with the places built around them.
 const ARENA=Object.fromEntries(Object.entries(ARENAS).map(([k,a])=>[k,[a.dx,a.dz]]));arenas(land)
 for(const s of sins){const A=ARENAS[s.sin];land.world?.clearings?.push({x:s.at[0]+A.dx,y:s.at[1]+A.dz,r:A.clear||9.5})}
 sins.forEach(s=>{
  const extra={Greed:tollBridge,Lust:c=>{const R=10;for(let k=0;k<7;k++){let a=k/7*6.283;for(let t=0;t<6&&land.map.road(c.X+Math.cos(a)*R,c.Z+Math.sin(a)*R)>.4;t++)a+=.12*(t%2?-t:t);if(land.map.road(c.X+Math.cos(a)*R,c.Z+Math.sin(a)*R)>.4)continue;c.at(Math.cos(a)*R,Math.sin(a)*R).stoneLamp(true)}},
   Gluttony:c=>{c.at(0,0).platform(17,14,.7,'#7a4e3d');for(const x of [-7.5,7.5])for(const z of [-6,6])c.at(x,z).post(0,0,5,.16,'#7d2f2a');c.at(10,-3).jars(6)},Sloth:c=>{seat(c.b,c.X,c.Z-1,0,2);c.at(-9,-6).cairn();c.at(8,6).stoneLamp(false);for(let k=0;k<6;k++)c.at(-9+k*3.4,8).post(0,0,1.2+.4*(k%3),.07,'#4d4a40')},Envy:c=>{const R=13.5;for(let k=0;k<9;k++){const a=k/9*6.283;if(land.map.road(c.X+Math.cos(a)*R,c.Z+Math.sin(a)*R)>.4)continue;c.at(Math.cos(a)*13.5,Math.sin(a)*13.5).post(0,0,7,.45,'#4a342b');c.b.round(0,0,.55)}c.at(0,-10.5).post(0,0,.8,.7,'#6a4a3a');c.b.round(0,0,.72)},
   // A field hospital with nobody left in it. Its gate was broken outward.
   Wrath:c=>{c.at(0,-9).palisade(-13,0,-2.4,0);c.b.palisade(2.4,0,13,0);for(const x of [-2.4,2.4])c.b.post(x,0,4.2,.2,'#4a3a2f');{const d=c.at(-5.4,-8);d.add(new THREE.CylinderGeometry(.62,.62,.8,18).rotateX(PI/2),'#6e2a22',0,1.15,0);d.add(new THREE.CircleGeometry(.58,18),'#d8ccb0',0,1.15,.41);for(const x of [-.5,.5])d.box(x,0,0,.12,1.2,.7,'#4a3a2f');d.round(0,0,.7);c.at(0,-9)}c.b.box(-.8,0,1.6,3.4,.16,1.5,'#5c4735',[0,.5,.06]);c.b.box(2.9,.5,1,2.6,.14,1.4,'#5c4735',[.2,-.4,.9]);c.b.box(0,4.1,0,5.6,.22,.3,'#4a3a2f',[0,0,.09])
    for(let k=0;k<31;k++){const side=k%2?1:-1,row=k>>1;c.at(side*(9.6+1.6*(row%3)),-6.6+Math.floor(row/3)*2.4).grave(.5+.12*(k%3),'#7c6a52',.05*(k%3-1))}
    c.at(-7.4,11,.2).shed(4,2.6,2);c.at(7.5,11).jars(4,'#8a8474');c.at(4.4,12,.4).cart();c.at(4.6,-8.2).post(0,0,1.5,.07,'#8a7a5c');c.b.box(0,1.05,.05,.5,.34,.05,'#b9ad8c')},
   // The last island. Sand, two lamps and a gate with nothing behind it but the sea.
   Pride:c=>{c.at(0,-13).torii(5,4.6,'#3a2c2a');for(const x of [-9,9])c.at(x,-9).stoneLamp(true);for(let k=0;k<5;k++)c.at(-12.5,-5+k*2.6).grave(.5+.1*(k%3),'#6a675f',.04*(k%3-1))}}[s.sin]
  land.add('sin:'+s.sin,s.at[0],s.at[1],15,c=>{
   arenaDress(c,s.sin,extra);const key='sin:'+s.sin
   if(state.flags[key]&&!state.swords.includes(s.sword))return drop(c,0,0)
   function drop(c,dx,dz){c.use({dx,dz,r:2,label:()=>'Take '+s.sword,when:()=>!state.swords.includes(s.sword),act:async t=>{state.swords.push(s.sword);const k=await t.ask(s.sword,'It is lighter than the last one who held it.',['Wear it','Carry it']);if(k===0)state.sword=s.sword;note(s.name+', '+s.title,l_(s));land.refreshLook()}})}
   if(state.flags[key])return
   let seen=false,begun=false,e=null
   // You are here, and not ready: somebody before you was not either.
   {const w=unlocked(s.sin)&&lacking();if(w){const id='last:'+s.sin+':'+(w==='lady'?'lady':w==='armorer'?'armor':'wearer'),A=ARENAS[s.sin],b=A.board,x=c.X+A.dx+(b?b[0]+2.6:3.4),z=c.Z+A.dz+(b?b[1]+1.4:7.2);if(!state.flags['paper:'+id])land.lastLetter(c,x,z,id,()=>!begun)}}
   const bring=(x,z,yaw)=>{
   e=fight.spawn(rankOf(s),x,z,{aware:false,yaw:yaw??(s.sin==='Lust'?PI:0),fixed:!s.walks});e.sin_=s.sin;e.word=l=>{e.wordAt_=performance.now();const [who,...r]=l.split(': ');hud.sub(who,r.join(': '),3.6)};const rests={Greed:counting,Gluttony:eating,Sloth:sitting,Lust:brushing,Envy:folded,Pride:waiting}[s.sin];e.patrol=function(dt){if(!this.move&&rests)this.play(rests);this.tick(dt)}
   rouse(e,s,fight);half(land,c,e,s);e.struckWas=e.struck;e.struck=function(...a){if(this.aware)return this.struckWas(...a);if(!unlocked(s.sin)){if(!land.busy&&!P.dead)land.run(locked);return 'blocked'}if(!begun&&!P.dead)begin();return 'blocked'};c.boss=e;e.onFall=fell;land.lastcut?.arm(e,{way:WAY[s.sin],words:s.end})}
   const gone=()=>{if(e&&fight.enemies.includes(e)){e.remove();fight.enemies.splice(fight.enemies.indexOf(e),1)}hud.boss(null)}
   c.onLeave=()=>{land.world.hush=false;gone()}
   // Nobody asks to be fought (Jonathan, 2026-12-23: "when he sees you. then you start the fight"). He sees you, gets up, says what he has to say
   // while he walks onto his ground, and it starts. You keep your legs and your sword the whole time: the first cut starts it too.
   let called=false,bowed=0,lost=false,said_=0
   const thin=()=>{if(armorTier()<s.tier)hud.toast('Your armor is thin for this. A heavy blow can kill you.')}
   const faces=()=>{const a=Math.atan2(P.pos.x-e.pos.x,P.pos.z-e.pos.z)-e.yaw;return Math.cos(a)>.1}
   const sees=()=>{if(!e||e.dead!==undefined||P.dead||land.busy||land.staged||P.hidden>0)return false;const d=Math.hypot(P.pos.x-e.pos.x,P.pos.z-e.pos.z),low=(P.sneak||0)>.5;return d<(low?4.5:7.5)||faces()&&d<(low?8:14)||Math.hypot(P.pos.x-AX,P.pos.z-AZ)<(low?5:8.5)}
   const notice=async()=>{
    called=true;const me=e,on=()=>e===me&&called&&!begun&&me.dead===undefined&&!P.dead
    e.stop?.(.45);e.fixed=false;e.draw(true);land.glance(e.pos,1.6);let ready=false,step=0,since=0,last=99,stuck=0,jumped=0
    // Onto his ground, then slowly at you. He stops a sword's length and a half away.
    e.patrol=function(dt){
     if(this.move){this.tick(dt);return}
     const to=P.pos.clone().sub(this.pos).setY(0),D=to.length(),face=Math.atan2(to.x,to.z),home=new V(AX-this.pos.x,0,AZ-this.pos.z),off=home.length()
     // Somebody who waits behind a table, a counter or a rail comes over it.
     since+=dt;if(off>6.5&&since>.9){if(last-off<dt*.6)stuck+=dt;else stuck=Math.max(0,stuck-dt)}last=off
     if(off>6.5&&since>1.1&&jumped<3&&(!jumped&&['Greed','Gluttony','Lust'].includes(s.sin)||stuck>.5)){
      jumped++;stuck=0;const a=to.clone().negate().normalize(),q=P.pos.clone().addScaledVector(a,5.4),k=Math.hypot(q.x-AX,q.z-AZ);if(k>6){q.x=AX+(q.x-AX)/k*6;q.z=AZ+(q.z-AZ)/k*6}
      if(q.distanceTo(P.pos)<3.6){const w=new V(AX-P.pos.x,0,AZ-P.pos.z).normalize();q.copy(P.pos).addScaledVector(w,5)}
      q.y=land.world.height(q.x,q.z);this.stand_=null;this.goal=Math.atan2(q.x-this.pos.x,q.z-this.pos.z);this.begin(special.leap({low:.5,air:.85,up:s.sin==='Lust'?4.4:3,reach:2.4,stick:.3,at:q}));return}
     const go=off>6.5?home:D>5.2?to:null;this.stand_=go&&off>6.5?null:'side'
     this.locomote(dt,{dir:go?go.clone().normalize():this.dir,speed:go?(off>6.5?2.3:1.25):0,run:0,sneak:0},off>6.5?undefined:face,.18)
     if(!begun&&!land.busy&&(ready&&off<7.5&&D<8.5||D<2.6&&step++>40))begin(true)}
    if(s.sin==='Pride'){await wait(.5);if(!on())return;e.stop(.2);e.play(bow(2.2));bowed=1;await wait(2.4);if(!on())return}
    // He bowed and you let him: he respects that, once.
    if(s.sin==='Pride')P.hp=P.maxHp
    else await wait(1.1)
    if(on())ready=true
   }
   // Locked (missions.js GATES): he will not fight you until his order has been found in his village.
   const locked=async t=>{const l=LOCKED[s.sin]||'',i=l.indexOf(': ');await t.say(i>0?l.slice(0,i):'',i>0?l.slice(i+2):l);hud.toast(notYet(s.sin))}
   const A=ARENA[s.sin],AX=c.X+A[0],AZ=c.Z+A[1],SO=standoff(s.sin,c.X,c.Z),IDLE=idleAt(s.sin,c.X,c.Z)
   // talk: he has come to you by himself, so first it is said (stare.js, filmed). Strike him before that and there is nothing to say.
   const begin=talk=>{if(begun)return;begun=true;if(hud.talking)hud.done();const early=talk!==true&&bowed===1&&!!P.move,polite=talk===true&&bowed===1;called=true;bowed=2;e.stop(.3);e.draw(true);if(early)e.word(s.name+': Good.');e.arena={x:AX,z:AZ,r:9}
    if(talk!==true)return meet()
    const me=e,lines=s.lines.slice(said_);said_=0;if(polite)lines.unshift(s.name+': Polite. It will not help you.')
    land.stare.talk(me,lines,{at:{x:AX,z:AZ},gap:6.4,sign:land.stare.SIGN[s.sin],name:s.name,title:s.title,far:s.sin==='Pride'?1.12:1}).then(filmed=>{if(e===me&&begun&&me.dead===undefined&&!P.dead)meet(filmed)})}
   // First the two of you, still, and one light on his blade (bounty.js clash). Then the fight.
   const meet=filmed=>{const me=e;e.met_=true;hud.boss(null);const go=()=>{if(e!==me||me.dead!==undefined)return;delete me.patrol;me.stop?.(.15);me.aware=true;me.fixed=false;me.wait=.6;me.stand_=null;hud.boss(me,s);land.trail_=P.pos.clone()}
    land.bounty.clash(me,{s,guard:me.school?.clash,one:me.school?.one,at:filmed?null:{x:AX,z:AZ},cut:filmed,n:ORDER_.indexOf(s.sin),gap:6.4,done:go})}
   // The standoff, under a short fade: both on open ground, 4.5 m apart, facing each other.
   const stage=async t=>{if(land.dark_)land.dark_=false;else await t.fade(1);e.stop?.(.1);e.at(SO.boss.x,SO.boss.z,SO.boss.yaw);land.go?land.go(SO.you.x,SO.you.z,SO.you.yaw):P.at(SO.you.x,SO.you.z,SO.you.yaw);land.trail_=P.pos.clone();await t.fade(0)}
   let comes=null
   if(s.walks){
    // Nobody waits here.
    c.use({dx:4.6,dz:-7.6,...(ARENAS[s.sin].board&&{x:AX+ARENAS[s.sin].board[0],z:AZ+ARENAS[s.sin].board[1]}),r:2.2,label:()=>'Read the names',when:()=>!state.flags.isamu2,act:async t=>{
     if(!state.flags.isamu2){await t.letter('The board','Goro, left leg. Shiro, fever. Little Matsu, who sang. Kenta. Both Saburos. Thirty-one names in the same patient hand. At the bottom there is room for one more.');state.flags.isamu2=true;note('Thirty-one names','Isamu was told to hold this gate. Nobody came to help. He buried thirty-one of his own and wrote down every name.')}
     if(!unlocked(s.sin))return locked(t)
    }})
    // Stand on his ground and he comes up the road. You do not have to read anything.
    comes=()=>{
     bring(c.X+1,c.Z-32);said_=0;let said=0,ready=false,close=0;const me=e;
     // One line after the other, however fast you walk at him. He does not start before he is done, unless you walk into him.
     // The first one on the road. The rest when he stands in front of you (begin).
     const talk=async()=>{const [who,...r]=s.lines[0].split(': ');said_=1;await hud.say(who,r.join(': '));if(e===me)ready=true}
     seen=called=true;thin();hud.sin('',s.habit);land.glance(e.pos,4);e.draw(true)
     e.patrol=function(dt){
      const to=P.pos.clone().sub(this.pos).setY(0),D=to.length(),outside=this.pos.z<c.Z-8.2&&P.pos.z>c.Z-9,g=outside?new V(c.X-this.pos.x,0,c.Z-7.5-this.pos.z):to
      const go=D>5.4;this.stand_=go?null:'side';this.locomote(dt,{dir:go?g.normalize():this.dir,speed:go?(D>14?2.6:1.7):0,run:0,sneak:0},go?undefined:Math.atan2(to.x,to.z),.2);if(!said&&D<28){said=1;talk()}
      close=D<2.6?close+dt:0;if(!land.busy&&!begun&&(ready&&D<8||close>.6))begin(true)
     }
    }
   // Until his order is read he is somewhere else: his ground stands empty and you cannot stumble on him. Read it, and he is here.
   }else if(unlocked(s.sin))bring(IDLE.x,IDLE.z,IDLE.yaw)
   c.tick(dt=>{
    const d=far(c);if(P.dead)lost=true;const over=lost&&(!P.dead||land.waking);if(!P.dead)lost=false
    if(!e&&(s.walks?land.retry?.sin===s.sin&&!P.dead:d>22||land.retry?.sin===s.sin&&!P.dead)&&unlocked(s.sin))bring(IDLE.x,IDLE.z,IDLE.yaw)
    // Lost to him a moment ago (game.js wake): straight back into the duel, no words, from the phase you reached. (Isamu does not walk up the road twice.)
    const r=land.retry;if(r?.sin===s.sin&&e&&!begun&&e.dead===undefined&&!land.busy&&!P.dead&&!land.waking){land.retry=null;land.run(async t=>{await stage(t);if(r.phase>1){e.phase_=r.phase;e.hp=e.max*(r.phase===2?2/3:1/3);e.low=true}begin()})}land.world.hush=d<26&&!!e&&e.dead===undefined
    if(comes&&!e&&unlocked(s.sin)&&!P.dead&&!land.busy&&!land.waking&&Math.hypot(P.pos.x-AX,P.pos.z-AZ)<11)comes()
    if(!e)return
    if(!called&&!begun&&!s.walks&&!land.waking&&!land.retry&&sees())notice()
    // You left before he reached you: he goes back to what he was doing.
    if(called&&!begun&&!s.walks&&e.dead===undefined&&(over||d>34)){called=false;bowed=0;gone();e=null;return}
    if(!seen&&d<19){seen=true;thin();hud.sin('',s.habit);land.glance(e.pos,3.2)}
    if(s.walks&&e.dead===undefined&&(over||d>38)){begun=false;gone();e=null;return}
    if(begun&&e.dead===undefined&&(over||d>30)){begun=called=false;bowed=0;gone();e=null}
   })
   function fell(){land.world.hush=false;e.keep=60;hud.boss(null);state.flags[key]=true;state.sins=sins.filter(o=>state.flags['sin:'+o.sin]).length;if(state.track===s.sin||state.sins>6){state.track=null;if(state.sins<7){const p=land.player.pos,n=land.goals().filter(g=>g.at&&g.id!==s.sin).map(g=>[Math.hypot(g.at[0]-p.x,g.at[1]-p.z),g]).sort((a,b)=>a[0]-b[0])[0];if(n&&n[0]<300)state.track=n[1].id}}drop(c,e.pos.x-c.X+1,e.pos.z-c.Z+.6);save();const said=!!e.said_;land.after(said?.6:1.5,async t=>{if(!said)for(const l of s.end){const [who,...r]=l.split(': ');await hud.say(who,r.join(': '))}await wait(said?.5:1.1);land.mutter?.('count_'+Math.min(7,state.sins),true);hud.sin(s.name+' is dead',state.sins<7?'Far away, one color goes out.':'Far away, the last color goes out.');grantPoint(1,s.name+' is dead.');if(armorOpen()&&!state.flags.point)land.choose?.(hunting()?'armor:'+hunting():'armorer');if(state.sins===7)land.after(5,async t=>{await t.say('','Seven commanders. Seven swords. The temple steps are open.')})})}
  })
 })
 // ================= magic trials =================
 const learned=(m,t)=>{if(!state.magics.includes(m)){state.magics.push(m);note('The ritual of '+m,'Bring a '+offerings[m].item+' to the black rock on Mizu island. '+offerings[m].how+' '+offerings[m].where+' On armor: '+magics[m].armor+' On a sword: '+magics[m].sword);land.point('You know the ritual of '+m+'. It wants a '+offerings[m].item+'.');land.ritual?.(m)}changed();save()}
 land.learned=learned
 // Runs a trial once for the magic, and again as the ritual of the sealed skill.
 const rite=(c,m,o,run)=>{
  const s=skills.find(s=>s.kind==='sealed'&&s.magic===m),ready=()=>!state.magics.includes(m)&&!state.flags['thing:'+m]||(s&&!has(s.name)&&has(s.needs))||(!s&&!state.flags['final:'+m])
  c.use({r:2.4,...o,label:()=>state.magics.includes(m)?'Begin the ritual':o.label,when:()=>!c.running&&(!o.only||state.magics.includes(m))&&(!o.also||o.also())&&ready(),act:async t=>{
   const hard=state.magics.includes(m);if(hard){if(await t.ask(s?s.name:m,s?s.rite:'The final form of '+m+'. You begin with one health.',['Begin','Not yet']))return;if(m==='Death'&&!take('Old Name Tag',5))return t.say('','You need five Old Name Tags. The Hollow Guard carry them.')}
   c.running=true;c.hard=hard;state.flags['tried:'+m]=true;const hp=P.hp;if(hard)P.hp=1;fight.noDebt=true
   c.win=async()=>{if(!c.running)return;c.running=false;land.trial(null);fight.noDebt=false;P.hp=P.maxHp;hud.timer(null);fight.charm=null;if(hard){if(s){learn(s.name,true);land.point(s.name+' is yours. '+s.text,0)}else{state.flags['final:'+m]=true;hud.toast(m+' has reached its final form. On a sword it is stronger now.')}changed();save()}else if(SECOND[m]?.at){state.flags['thing:'+m]=true;hud.float(SECOND[m].thing);changed();save();land.lastGoal=null;land.goalNow()}else learned(m)}
   c.lose=text=>{if(!c.running)return;c.running=false;land.trial(null);fight.noDebt=false;fight.charm=null;hud.timer(null);P.hp=Math.max(P.hp,hp);if(P.hp<=0)P.hp=1;hud.toast(text||'The trial ends. Try again when you are ready.');for(const e of c.actors||[])if(fight.enemies.includes(e)&&e.dead===undefined){fight.puff(e,30);e.hp=0;e.dead=3;e.play(move([[1,'Death01',2,2.39]],{stay:true,grip:0}))}}
   c.actors=[];await run(c,t,hard)
  }})
  {const was=c.onLeave;c.onLeave=()=>{was?.();if(c.running)c.lose('You walked away from the trial.')}}
  c.tick(dt=>{if(!c.running)return;if(P.dead){P.dead=false;P.move=null;P.hp=1;P.safe=1.5;c.lose('You were allowed to stand up again. This once.');return}if(far(c)>34)c.lose('You walked away from the trial.');c.every?.(dt)})
 }
 const actor=(c,k,dx,dz,o)=>{const p=c.free(c.X+dx,c.Z+dz),e=fight.spawn(k,p.x,p.z,{aware:true,...o});c.actors.push(e);return e}
 const gone=c=>c.actors.every(e=>e.dead!==undefined||e.ally)
 // The empty stands breathe a little light while you have something to hang on them.
 const glow=(c,want)=>{const lit=[0,1,2,3,4].map(i=>{const m=new THREE.SpriteMaterial({map:haze(),color:'#cfe2ea',transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0}),s=new THREE.Sprite(m),x=c.X+9+i*1.5,z=c.Z+13;s.scale.set(2.6,3.4,1);s.position.set(x,land.world.height(x,z)+1.05,z);s.visible=false;land.scene.add(s);return s});let lt=0
  c.tick(dt=>{const on=want();lt+=dt;lit.forEach((s,i)=>{const w=on?.34+.14*Math.sin(lt*2.2-i*.5):0,m=s.material;m.opacity+=(w-m.opacity)*Math.min(1,dt*2.5);s.visible=m.opacity>.01})})
  const was=c.onLeave;c.onLeave=()=>{was?.();for(const s of lit){land.scene.remove(s);s.material.dispose()}}}
 const MAN={robe:'#26323a',body:'#12181c',accent:'#6f8fb8',hat:'#2b3a46',rim:'#7fb0ff',steel:'#e6f0ff',trail:'#7fb0ff',weapon:'katana',size:1.12,cape:'#161d22',lite:true}
 // The old castle. First the dead in the yard, and their tags on the armor. Then the reef. Then his letter sends you back to the bell: it rings,
 // they come; it rings, more come; the third time nobody does. Then Death is yours, and what the black rock wants for it. Darkness has its own road (lamps.js).
 const stage=()=>chain()?.stage,TOLLS=[['Hollow Guard','Hollow Guard','grass','grass'],['grass','Hollow Guard','grass','Hollow Guard','Hollow Captain']],POINTS=5
 const yard=c=>{const F=state.flags,at=(x,y,z)=>new V(c.X+x,land.world.height(c.X+x,c.Z+z)+y,c.Z+z);let told=null,men=null,last=false
  const tell=(k,...a)=>{if(told===k)return;told=k;land.trial(k?a[0]:null,a[1])},calm=()=>!fight.hostile.some(e=>e.aware&&far2(e,c)<30)
  glow(c,()=>stage()==='tags'&&!!F.deadTags)
  c.use({dx:12,dz:11,r:3.4,label:()=>'Hang the name tags',when:()=>stage()==='tags'&&!!F.deadTags&&calm(),act:async()=>{
   F['thing:Death']=F['tried:Death']=true;delete F.deadTags;fx.ring(at(12,.1,13),'#b7c4c9',14,1.4);sfx.play('bell',{volume:.3,rate:.6});tell(null);if(!F.point&&!state.track)land.choose?.('Death');changed();save();land.lastGoal=null;land.goalNow()}})
  const clear=()=>{for(const e of men||[]){const i=fight.enemies.indexOf(e);if(i>=0&&e.dead===undefined){e.remove();fight.enemies.splice(i,1)}}men=null}
  beckon(land,c,c.X,at(0,0,1).y+1.6,c.Z+.6,'#8fb4ff',()=>stage()==='toll'&&!men&&!last,3,3.8)
  c.use({dx:0,dz:1,r:2.8,label:()=>stage()==='toll'&&!F.tolls?'Ring the bell':'Ring it again',when:()=>!men&&!last&&!c.running&&stage()==='toll'&&calm(),act:async()=>{
   const n=F.tolls||0;fx.ring(at(0,.1,1),'#b7c4c9',18,1.8);sfx.play('bell',{volume:.6,rate:.78});fight.shake=Math.max(fight.shake||0,.05)
   // Nobody.
   if(n>=2){last=true;tell(null);land.after(4,()=>won());return}
   tell('fight'+n,'Put them back down',!n?'They heard it.':'There are more.')
   men=TOLLS[n].map((k,i,l)=>{const a=i/l.length*6.283+.5,p=c.free(c.X+Math.sin(a)*7.5,c.Z+1+Math.cos(a)*7.5),e=fight.spawn(k==='grass'?{...standing(),name:'Castle Dead',hp:3}:k,p.x,p.z,{aware:true});if(!e.rank.captain)e.damage=()=>.8;e.wait=1.2+i*.7;e.emerge?.();return e})}})
  const keep=m=>{const it=offerings[m].item;if(!count(it)&&!bound_(m)){state.bag[it]=1;hud.float(it)}}
  const won=()=>{if(F.tolled)return;F.tolled=true;delete F.tolls;const fresh=['Death'].filter(m=>!state.magics.includes(m))
   for(const m of fresh){state.magics.push(m);F['paper:rite:'+m]=state.days+1;note('The ritual of '+m,'Bring a '+offerings[m].item+' to the black rock on Mizu island. On armor: '+magics[m].armor+' On a sword: '+magics[m].sword)}
   keep('Death');last=false;if(!F.point)land.choose?.(fresh[0]);changed();save()
   fx.ring(at(0,.1,1),'#b7c4c9',22,2.4);hud.land('The dead fear you','Nobody answers the bell any more');land.after(1.2,()=>grantPoint(POINTS,'The dead fear you.'));land.after(5.2,()=>{land.lastGoal=null;land.goalNow();if(fresh[0])land.ritual?.(fresh[0])})}
  c.tick(()=>{
   if(P.dead){tell(null);clear();return}
   if(men){if(men.some(e=>e.dead===undefined&&fight.enemies.includes(e)))return
    men=null
    F.tolls=(F.tolls||0)+1;tell('ring'+F.tolls,'Ring the bell again',F.tolls>1?'One more time.':'It is not over.');changed();save();return}
   if(stage()!=='tags')return
   if(F.deadTags)return tell('tags','Hang their tags','On the armor that glows.')
   const g=c.yard?.members;if(!g)return
   if(!g.some(e=>e.dead===undefined&&fight.enemies.includes(e))){F.deadTags=true;hud.float('Their name tags');changed();save()}
   else if(g.some(e=>e.aware||e.dead!==undefined))tell('yard','Put down the dead in the yard','Then take their name tags.')})
  const was=c.onLeave;c.onLeave=()=>{was?.();tell(null);clear()}}
 const far2=(e,c)=>Math.hypot(e.pos.x-c.X,e.pos.z-c.Z),bound_=m=>[...Object.values(state.onSword),...Object.values(state.onArmor)].includes(m)||!!state.flags['final:'+m]
 // The sealed skill: five tags, laid before the empty armor.
 land.trials={Yard:yard,Death:c=>rite(c,'Death',{dx:12,dz:11,r:3.4,label:'',only:true,also:()=>!chain()},async(c,t,hard)=>{
  fx.ring(new V(c.X,land.world.height(c.X,c.Z)+.1,c.Z+1),'#b7c4c9',16,1.6)
  for(let i=0;i<4;i++){const e=actor(c,'Hollow Guard',Math.cos(i*2)*6,Math.sin(i*2)*6);e.emerge()}
  land.trial('Kill them before the bell stops');let time=70;c.every=dt=>{time-=dt;hud.timer('The bell',time/70);if(gone(c)){c.every=null;hud.timer(null);c.win()}else if(time<=0)c.lose('The bell goes quiet before they do.')}
 })}
 const isle=(name,m,build)=>{const s=site(name);land.add(name,s.x,s.y,14,c=>{c.village=name;c.at(-7,6,.5).boat();c.use({dx:-7,dz:6,r:2.6,label:()=>'Take the boat',when:()=>!c.running,act:async t=>{const home={'Blind Reef':'Sazanami Harbor','Red Basin':'Tsukimi Islands','White Bell':'Kiyomi Harbor','Split Lantern':'Kiyomi Harbor','Briar Isle':'Kiyomi Harbor','Puppet Isle':'Kiyomi Harbor'}[name];await land.sail(home,...land.landing(site(home)))}});build(c)})}
 // The reef: one man in the middle of it, waiting. Fought like a bounty hunter, only easier. The letter on him
 // sends you back to the old castle, to its bell (land.trials.Yard). Jonathan, 2026-12-22, instead of hiding from a light.
 isle('Blind Reef','Darkness',c=>{
  c.at(0,-15).lighthouse(6);for(const [x,z,a] of [[-13,4,.4],[12.5,2,1.9],[-12,-8,2.6],[11.5,-10,.9]]){c.at(x,z,a).boat(3.6,'#5b4636');c.b.box(0,.4,0,2.6,1.5,.3,'#6a5642')}
  const F=state.flags,done=()=>!chain()||chain().word;let man=null
  const stand=(o={})=>{const e=land.bounty.wait(c.X,c.Z,{damage:o.hard?1:.6,exact:o.hard?14:0,rank:{name:'The Last Ferryman',hp:o.hard?11:7,look:MAN},own:q=>{man=null;if(o.own)return o.own(q);F.reefDead=[q.pos.x,q.pos.z];changed();save();lay(...F.reefDead)}});if(e){e.yaw=e.goal=0;man=e}return e}
  const lay=(x,z)=>{beckon(land,c,x,land.world.height(x,z)+.9,z,'#4f86ff',()=>!done(),2.4,2.6);return c.use({x,z,r:2.6,label:()=>'Take the letter from his coat',when:()=>!done()&&!land.fight.hostile.length,act:async()=>{await land.paper('toll');if(!F.point&&!state.track)land.choose?.('Death');changed();save();land.lastGoal=null;land.goalNow()}})}
  if(F.reefDead&&!done())lay(...F.reefDead)
  let due=0;c.tick(dt=>{if((due-=dt)>0)return;due=.5;if(man&&(man.dead!==undefined||!fight.enemies.includes(man)))man=null;if(!man&&!done()&&!F.reefDead&&!c.running&&!P.dead&&!land.quiet)stand()})
  const was=c.onLeave;c.onLeave=()=>{was?.();if(man&&man.dead===undefined){const i=fight.enemies.indexOf(man);if(i>=0){man.remove();fight.enemies.splice(i,1)}}man=null}
  // Later he comes back for the sealed skill.
  rite(c,'Darkness',{dx:0,dz:0,label:'',only:true},async(c,t,hard)=>{land.trial('Beat him again','One wound and it is over.');P.at(...Object.values(c.free(c.X,c.Z+9)).slice(0,2),PI);const e=stand({hard:true,own:()=>land.after(2.4,()=>c.win())});if(e)c.actors.push(e);else c.lose()})
 })
 isle('Red Basin','Blood',c=>{c.at(0,-2).well();{const g=new THREE.CircleGeometry(3.4,40),q=g.attributes.position;for(let i=1;i<q.count;i++){const a=Math.atan2(q.getY(i),q.getX(i)),k=.72+.18*Math.sin(a*3+1)+.12*Math.sin(a*7+2)+.08*Math.sin(a*13);q.setXY(i,q.getX(i)*k,q.getY(i)*k)}c.b.add(g.rotateX(-PI/2),'#5d1614',0,.04,0);for(let i=0;i<7;i++){const a=i*.9+.3,r=3.2+i%3*.5;c.b.add(new THREE.CircleGeometry(.2+.15*(i%3),7).rotateX(-PI/2),'#5a1513',Math.cos(a)*r,.04,Math.sin(a)*r)}}for(let i=0;i<6;i++)c.at(Math.cos(i)*7,Math.sin(i)*7-2).cairn(.8)
  rite(c,'Blood',{dx:0,dz:0,label:'Put your hand in the dry spring'},async(c,t,hard)=>{await t.say('','The stone opens your palm. Three shapes get up out of the stain.');land.trial('Kill all three','One wound and it is over.');P.hp=1;for(let i=0;i<3;i++)actor(c,'Hollow Guard',Math.cos(i*2.1)*5,Math.sin(i*2.1)*5-1).emerge();c.every=()=>{if(gone(c)){c.every=null;c.win()}}})})
 isle('White Bell','Fear',c=>{c.at(0,-3).bell(4,'#d9d7cd')
  rite(c,'Fear',{dx:0,dz:-2,label:'Stand under the white bell'},async(c,t,hard)=>{await t.say('','A line of masks walks out of the snow. They are all the same height. Do not step back.');land.trial('Stand still and block','Step back and it is over.');const here=P.pos.clone(),want=fight.blocks||0,n=hard?7:3;const cap=actor(c,'Captain',0,7);cap.rank={...cap.rank,calls:false,captain:false};cap.hp=cap.max=99;cap.noCounter=true;for(let i=0;i<4;i++){const m=actor(c,'Masked',-5+i*3.4,9);m.wait=999}
   c.every=()=>{const b=(fight.blocks||0)-want;hud.timer('Blows blocked '+Math.min(b,n)+' of '+n,b/n);if(P.pos.distanceTo(here)>5)return c.lose('You stepped back.');if(b>=n){c.every=null;for(const e of c.actors){e.hp=1;e.pattern=null;e.stop(.2);e.fleeing=5;e.wait=999}setTimeout(()=>{for(const e of c.actors)if(e.dead===undefined)e.dead=3.5},4000);c.win()}}})})
 isle('Split Lantern','Curse',c=>{c.at(0,0).stoneLamp();c.at(5,-4,1).torii(2.6,3,'#3d3350');c.at(-6,-4).post(0,0,2.4,.1);c.b.cloth(['#5a3d7a'],1.2,2.2)
  rite(c,'Curse',{dx:0,dz:1,label:'Take the cracked charm'},async(c,t,hard)=>{await t.say('','One lantern. Two shadows. The second one is holding a sword.');await t.say('','The charm will carry one death for you. Let the shadow strike. Then cut its cord before it swings again.');land.trial('Let the shadow hit you','The charm takes the first death.');const e=actor(c,'Hollow Captain',0,-5);e.rank={...e.rank,splits:false};e.hp=e.max=99;let hit=false,time=hard?6.5:8;P.hp=1
   fight.charm=()=>{if(hit)return false;hit=true;land.trial('Cut the cord','Before it swings again.');fx.ring(P.pos.clone(),'#8a5bb0',7);e.pattern=null;e.stop(.4);e.wait=99;return true}
   c.use({dx:-6,dz:-4,r:2.3,label:()=>'Cut the cord',when:()=>c.running&&hit,act:async()=>{e.dead=.02;fight.puff(e);c.win()},urgent:true})
   c.every=dt=>{if(hit){time-=dt;hud.timer('The shadow lifts its sword',time/8);if(time<=0){hit=false;c.lose('It swings again. There is no second charm.')}}}})})
 isle('Briar Isle','Torment',c=>{const posts=[[-5,-3],[5,-3],[0,-8]];posts.forEach(([x,z])=>c.at(x,z).thorns());c.at(0,-11).torii(3,3.4,'#3b2f2c')
  rite(c,'Torment',{dx:0,dz:0,label:'Touch the gate of thorns'},async(c,t,hard)=>{await t.say('','Three posts, three locks. He is too strong to fight. Stand where you want him to hit.');land.trial('Make him break the three posts','You cannot hurt him. Stand by a post and let him swing.');const e=actor(c,'Heavy',0,-5),big=blows.over(hard?.75:1,{red:true,slam:true,reach:2.4});e.name='the Gatekeeper';e.rank={...e.rank,patterns:[[big]],rest:[.8,1.4],boss:true};e.hp=e.max=99;e.noCounter=true;const left=new Set([0,1,2]),was=e.onContact
   e.onContact=m=>{was(m);const x=e.pos.x+Math.sin(e.goal)*1.6,z=e.pos.z+Math.cos(e.goal)*1.6;posts.forEach(([px,pz],i)=>{if(left.has(i)&&Math.hypot(c.X+px-x,c.Z+pz-z)<2.1){left.delete(i);fx.burst(new V(c.X+px,e.pos.y+1,c.Z+pz),{count:60,color:'#8f9a4a',speed:6});e.stun(1.6);hud.toast(left.size?left.size+' locks left.':'The gate opens.')}});if(!left.size){e.rank={...e.rank,boss:false};e.hp=1;e.die();c.every=null;c.win()}}
   c.every=()=>hud.timer('Locks broken '+(3-left.size)+' of 3',(3-left.size)/3)})})
 isle('Puppet Isle','Possession',c=>{c.at(0,0).post(0,0,6,.2,'#4c3a2a');c.b.round(0,0,.24);c.b.box(0,4.6,0,4,.12,.12);for(let i=0;i<7;i++)c.b.box(-1.8+i*.6,3.7,0,.3,.42,.08,i%2?'#d9c29a':'#f5f2e6');c.at(0,0).palisade(-5,-9,5,-9,3)
  rite(c,'Possession',{dx:0,dz:1.5,label:'Take down a mask'},async(c,t,hard)=>{await t.say('','It is warm on the inside. Wound the gatekeeper, then put it on.');land.trial('Wound the gatekeeper','Then wear the mask.');const e=actor(c,'Captain',2,-5);e.rank={...e.rank,calls:false};e.name='the Gatekeeper';e.hp=e.max=hard?10:6;for(let i=0;i<(hard?3:1);i++)actor(c,'Puppet',-4+i*3,-5)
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
  if(state.quests.grave===2){c.people[0].talk=async(t,q)=>{await t.say(q.name,'That is the belt.');await t.say('','She works for an hour. She leaves the name. She changes the date.');state.coins+=50;hud.float('+50 coins');finish('grave','The grave is right now.')}}
 })
 land.add('the husband',site('River Outpost').x-6,site('River Outpost').y+5,8,c=>{if(state.quests.grave!==1)return;const e=fight.spawn('Captain',c.X,c.Z,{aware:false,group:'river outpost',name:'Noriko’s husband'});e.onFall=()=>{state.quests.grave=2;hud.toast('You take the belt. Return to Noriko.');save()};c.onLeave=()=>{if(fight.enemies.includes(e)){e.remove();fight.enemies.splice(fight.enemies.indexOf(e),1)}}})
 road('A Seat at the Table',1410,770,9,c=>{
  const s=c.house(1,9,6,5);if(!s||over('table'))return;c.person({name:'a farmer',look:dress('hat',1),x:s.door[0],z:s.door[1],yaw:s.a,brave:true,talk:async(t,q)=>{
   await t.say(q.name,'Sit, sit. My wife, my son and I were about to eat.');await t.say('','Five bowls. Three people. Outside, the dog watches the north road.');const i=await t.ask('','Who is under the floor?',['A deserter','Their daughter, hidden from the count','Nobody. Eat the rice.'])
   if(i===1){await t.say(q.name,'She is seven. They take them at eight.');await t.say(q.name,'How did you know?');await t.say('','Small bowl. You do not answer out loud.');befriend('Kiyomi Harbor');give('Rice Ball',3);finish('table','A hand comes up through the floor and takes a bowl.',2)}
   else if(i===0){await t.say(q.name,'No. No, sir. Please eat.');await t.say('','He is sweating. Wrong answer, but a safe one to leave him with.');finish('table','You never learn who it was.',0)}else{await t.say('','It is good rice. Nobody speaks until you leave.');give('Rice Ball');finish('table','You ate and asked nothing.')}}})
 })
 road('The Man Who Sold Your Face',1330,520,7,c=>{
  c.at(3,-2).stall('#58606b');c.person({name:'the painter',look:dress('man',4,{robe:'#4f5560'}),dx:3,dz:-.2,yaw:0,brave:true,talk:async(t,q)=>{if(state.flags.painter)return t.say(q.name,state.flags.painter==='bad'?'I gave you a chin. You never had a chin.':'Best nose in the province. I am sorry.');await t.say(q.name,'Do not move. No, keep the frown. …Oh.');await t.say(q.name,'They pay me two coins a poster. Nobody told me you would come to check.');const i=await t.ask(q.name,'I could make a mistake. Mistakes are twenty coins.',['Pay twenty coins','“Draw what you saw.”','Break the brushes']);if(i===0&&state.coins>=20){state.coins-=20;state.flags.painter='bad';P.straw=true;note('The painter','My posters now show somebody else. Patrols need longer to recognize me.');finish('painter','Patrols need longer to recognize you.')}else if(i===1){state.flags.painter='true';await t.say(q.name,'Hinata. I drew that too. They did not want to buy it.');give('Village Token');finish('painter','He gives you the drawing of Hinata.')}else{state.flags.painter='broken';finish('painter','He will have new ones by morning.',0)}}})
 })
 road('Horse Shrine',700,600,7,c=>{
  c.at(4,-3).statue('#8a7d68');c.at(5.2,-2).stoneLamp(false);if(over('horse'))return c.at(4,-4).bell(1.6,'#b59a58');c.person({name:'Emi',look:dress('child',3),dx:2.6,dz:-1,yaw:.5,brave:true,work:'Sitting_Idle_Loop',talk:async(t,q)=>{if(count('Horse Bell')){take('Horse Bell');await t.say(q.name,'That is hers. It has the dent.');await t.say('','She ties it on the stone horse. She does not cry until it rings.');give('Straw Hat');give('Bitter Root',2);finish('horse','The bell rings when the wind comes from the east.');return}await t.say(q.name,'Bell went to the war. She has a bell. That is why she is called Bell. I will hear her when she comes.');state.quests.horse=1;note('Horse Shrine','A girl waits for a horse called Bell. There was a battlefield on the plains, south of the road.');hud.toast('Look for the battlefield south of the plains road.')}})
 })
 land.add('old battlefield',760,655,10,c=>{for(let i=0;i<9;i++){c.at(Math.sin(i*2.3)*7,Math.cos(i*1.9)*7,i).banner(i%2?'#6d2b27':'#3c4450',1.6+.8*(i%3))}for(let i=0;i<7;i++)c.at(Math.cos(i*2.7)*6,Math.sin(i*3.1)*6,i).grave(.4,'#5d5548',.4);c.pickup('horse bell','Pick up a small brass bell',{dx:1,dz:2,when:()=>state.quests.horse},()=>{give('Horse Bell');hud.float('Horse Bell');hud.toast('It has a dent.')});c.group('mourners',[['Mourner',-3,-4],['Hollow Guard',4,-3],['Hollow Guard',-5,3]],{again:4,aware:false})})
 road('The Last Toll',1500,820,8,c=>{
  c.at(5.5,0,1.57).palisade(-2,0,2,0);c.at(3,3).box(0,0,0,.9,.7,.6,'#5d4a2a');c.b.round(0,0,.6);if(over('toll'))return;c.person({name:'Captain Ono’s man',look:{...dress('man',0),robe:'#51585f',unarmed:false,weapon:'katana',bare:false,hat:'#39424f'},dx:2.4,dz:1.4,yaw:-1.4,brave:true,talk:async(t,q)=>{await t.say(q.name,'Halt. Two coins. By order of Captain Ono, until relieved.');const i=await t.ask('','Captain Ono has been dead for six years. The man’s collar is clean.',['Pay two coins','“You are relieved.”','“The war is over.”']);if(i===0){state.coins=Math.max(0,state.coins-2);await t.say(q.name,'Thank you. Most people just walk past.')}else if(i===1){await t.say('','You stand straight, the way you used to. You give him the old salute.');await t.say(q.name,'…Relieved. Yes, sir. Permission to sit down, sir.');give('Star Iron');state.coins+=44;hud.float('+44 coins');finish('toll','He sits down for the first time in six years.',2)}else{await t.say(q.name,'Who won?');await t.say('','You do not have an answer he would like.')}}})
 })
 const verses=Object.fromEntries(['Coin, coin, count it slow. Two hands take and one lets go.','Lantern lady, do not run. Step aside and you have won.','Two big spoons and then the pot. Jump the pot and eat the lot.','Grandpa sleeps until you shout. Wait for him to put it out.','Mirror boy does what you do. Do it once and then do two.','Angry man is coming near. Three and jump, then mind your rear.','Teacher bows and so do you. Cut him then and he cuts you.'].map((v,i)=>[['Greed','Lust','Gluttony','Sloth','Envy','Wrath','Pride'][i],v]))
 // The song is always about the next one.
 land.song=async(t,q)=>{const left=sins.filter(o=>!state.flags['sin:'+o.sin]),v=verses[(left[0]||sins[6]).sin];if(q.said===v){const o=['That is all of it, for now. The rest is not true yet.','You heard it already. You did not clap.'],s=o[q.said2===o[0]?1:0];q.said2=s;return t.say(q.name,s)}await t.say(q.name,'We have a song. You have to clap.');await t.say(q.name,v);q.said=v;q.said2=null;note('Counting Song',v);if(left.length<2&&!over('song'))finish('song','You know the whole song now.')}
 land.stories.inn=(c,s)=>{if(!s||over('inn'))return;const ask=(who,line)=>async(t,q)=>{state.flags.inn=(state.flags.inn||0)+1;await t.say(who,line)}
  c.person({name:'the innkeeper',look:dress('woman',4),x:s.door[0]+2,z:s.door[1]+.5,yaw:s.a,brave:true,talk:async(t,q)=>{await t.say(q.name,'Three guests. One of them paid with a poster folded inside the coins. Yours.');const i=await t.ask(q.name,'I do not know which one. I would like to know before you sleep here.',['The monk','The salt seller','The man with the cough','Keep asking around']);if(i===3)return;if(i===1){await t.say('the salt seller','My hands are clean because I wash them.');await t.say('','Salt sellers have cracked hands.');const e=fight.spawn('Duelist',c.X,c.Z+6,{aware:true});e.name='the bounty hunter';for(const p of c.people)if(p.name==='a salt seller')land.kill_(p);e.onFall=()=>finish('inn','The inn is quiet. Really quiet.',2)}else{await t.say('','You were wrong. Behind you, somebody stands up.');const e=fight.spawn('Duelist',P.pos.x-Math.sin(P.yaw)*2,P.pos.z-Math.cos(P.yaw)*2,{aware:true});e.name='the bounty hunter';e.wait=.1;for(const p of c.people)if(p.name==='a salt seller')land.kill_(p);e.onFall=()=>finish('inn','The innkeeper starts on the floor with a cloth.')}}})
  c.person({name:'a monk',look:dress('old',1,{robe:'#b08a3e'}),...(q=>({dx:q.x-c.X,dz:q.z-c.Z}))(c.free(c.X-4,c.Z+3)),yaw:1,work:'Sitting_Idle_Loop',brave:true,talk:ask('a monk','I am walking to Mizu Shrine. I have been walking there for a month. I may not want to arrive.')})
  c.person({name:'a salt seller',look:dress('hat',3),dx:5,dz:1,yaw:-1,work:'Idle_FoldArms_Loop',brave:true,talk:ask('a salt seller','Salt, from Kiyomi. Long road. My hands? Soft. My mother says so too.')})
  c.person({name:'a man with a cough',look:dress('man',3),...(q=>({dx:q.x-c.X,dz:q.z-c.Z}))(c.free(c.X-2,c.Z+6)),work:'Sitting_Talking_Loop',brave:true,talk:ask('a man with a cough','I left the army. Can you tell? Everybody can tell.')})}
 land.stories.snow=c=>{if(over('snow'))return;c.person({name:'a man in the snow',look:dress('hat',1,{robe:'#8d949a'}),dx:3,dz:4,yaw:PI,brave:true,work:'Idle_Talking_Loop',talk:async(t,q)=>{await t.say(q.name,'She is just ahead. She walks fast. See? Her feet.');await t.say('','There are prints in the snow. They start beside him and go north. There are none coming back.');state.quests.snow=1;note('Snow Wife','Footprints lead north from Snowfield Pass.');hud.toast('Follow the footprints north.');land.refresh('frozen camp')}})}
 land.add('frozen camp',680,70,8,c=>{if(state.quests.snow!==1)return;c.at(0,0).shed(3,2.4,1.8,'#8d9296');c.at(-2,2).crates(2);for(let i=0;i<14;i++)c.at(26-i*1.9,13-i*.9+(i%2)*.4).box(0,-.04,0,.2,.07,.34,'#59636b');c.use({dx:0,dz:0,r:2.6,label:()=>'Look under the blanket',act:async t=>{await t.say('','She has been here since the first snow of a year long past. She is holding half of a comb.');give('Binding Cord');state.quests.snow=2;await t.say('','When you look back toward the pass, nobody is standing there.');finish('snow','The footprints are gone.',2)}})})
 land.kill_=p=>{p.remove();land.people=land.people.filter(q=>q!==p);for(const c of land.live.values())c.people=c.people.filter(q=>q!==p)}
}
