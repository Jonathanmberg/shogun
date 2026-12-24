// The last night (plan/story-2.md): before Pride. Everybody you ever set free comes to the one village he has not burned yet. So does his army.
// You look who comes which way, you give each way in one thing (stakes, fire or bows), and then you hold the place until it is over.
// Then the old man rings the bell for the morning.
import * as THREE from 'three'
import {state,save} from './state.js'
import {Builder} from './structures.js'
import {glyphs} from './ascii.js'
import {dress} from './people.js'
import {ranks,kind as KIND} from './enemy.js'
import {HELD,isFree} from './missions.js'
import {look as dressed} from './senders.js'
import {son} from './boy.js'
import {charger,ride,RIDE} from './charger.js'
import {firewall} from './bigfx.js'
import {strew} from './graves.js'
import {rnd,clamp,smooth,pick,friend,Volley,lantern,puppet,strolls,swing,mover,chop} from './talekit.js'
import * as sfx from './sfx.js'
import * as music from './music.js'
const V=THREE.Vector3,PI=Math.PI,X=526,Z=522,R=20
export const NIGHT={
 pace:12.5,                                   // meters a second: a horse at the gallop
 ring:[1.35,.3],                              // how long you wait before you give the word, and how close to the end it must be
 burn:8.5,                                    // seconds the straw burns
 ram:1.55,blow:[2.5,.13],                     // the tree: how fast they carry it, seconds between two blows, what one takes from the door
 axe:[1.8,2.4],chip:.028,                     // the same for a man with a blade
 crowd:14,inside:4,                           // men on the hill; how many of them fit through the stakes at once
 hurt:.9}                                     // what a horse takes when it finds you
// Three ways in. a: which way each one looks; the hall has its back to the fourth side.
const GATES=[{id:'road',a:PI*.75,name:'on the road',sign:'大',cloth:'#c9bfa6',ink:'.05,.05,.06'},{id:'hill',a:PI*1.25,name:'at the hill',sign:'山',cloth:'#7a2a25',ink:'.86,.82,.7'},{id:'field',a:PI*1.75,name:'at the field',sign:'田',cloth:'#4d5b3a',ink:'.86,.82,.7'}]
const [ROAD,HILL,FIELD]=GATES,THINGS=['stakes','fire','bows']
const WHY={
 road:{stakes:'They run into the stakes. Kill the riders.',fire:'Light the straw when they are close.',bows:'They shoot when you give the word.'},
 hill:{stakes:'Only a few fit through at once. Kill them.',fire:'Light the straw when the gate is full.',bows:'They shoot when you give the word.'},
 field:{stakes:'The stakes hold it up for a while.',fire:'Light the straw when the tree is over it.',bows:'They shoot when you give the word.'}}
const at=(a,r,side=0)=>{const s=Math.sin(a),c=Math.cos(a);return [X+s*r+c*side,Z+c*r-s*side]}
// How far out somebody is on the line through a gate, and how far beside it.
const out=(g,p)=>{const a=p.x-X,b=p.z-Z,s=Math.sin(g.a),c=Math.cos(g.a);return [a*s+b*c,a*c-b*s]}
const h_=i=>{const v=Math.sin(i*12.9898)*43758.5;return v-Math.floor(v)}
const WOOD='#6a503a',DARK='#4a3a2f',PALE='#cbb48a'
// ---- what stands in a gate; local +z looks outward ----
const STAKE=new THREE.CylinderGeometry(.055,.085,2.3,7).translate(0,1.15,0),POINT=new THREE.ConeGeometry(.057,.36,7).translate(0,2.47,0)
const stakes=b=>{for(const [z,n,o] of [[.9,9,0],[-.45,8,.29]])for(let i=0;i<n;i++){const x=-3.15+o+i*.56,r=[.82+.05*((i*7)%3-1),0,.05*((i*5)%3-1)];b.add(STAKE.clone(),i%3?WOOD:'#5f4836',x,-.12,z,r);b.add(POINT.clone(),PALE,x,-.12,z,r)}
 b.box(-.95,.8,1.82,4.8,.09,.09,DARK);b.box(-.8,.8,.47,4.6,.09,.09,DARK);b.wall(-1,.7,2.35,.9)}
const straw=b=>{for(let i=0;i<40;i++)b.box(-3.1+6.2*h_(i),.02+.12*h_(i+9),-1.1+2.2*h_(i+50),1.1,.14+.1*h_(i+3),.32,['#a98f52','#8f7741','#bba468'][i%3],[.1*(h_(i+5)-.5),h_(i+7)*3.1,.14*(h_(i+11)-.5)])}
const jar=(b,x,y,z,k=1)=>{b.add(new THREE.SphereGeometry(.24*k,12,9).scale(1,1.15,1),'#5b4636',x,y+.26*k,z);b.add(new THREE.CylinderGeometry(.13*k,.11*k,.12*k,10),'#473629',x,y+.56*k,z)}
// A tall flag with the sign of the gate on it.
const flag=g=>{const c=document.createElement('canvas');c.width=c.height=160;const q=c.getContext('2d');q.fillStyle='#000';q.fillRect(0,0,160,160);q.fillStyle='#fff';q.font='700 140px "Hiragino Mincho ProN","Yu Mincho",serif';q.textAlign='center';q.textBaseline='middle';q.fillText(g.sign,80,86)
 const m=new THREE.PlaneGeometry(1.3,3.7),u=m.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*1.3,u.getY(i)*3.7)
 return new THREE.Mesh(m,glyphs(new THREE.MeshStandardMaterial({color:g.cloth,roughness:1,side:THREE.DoubleSide}),{cell:[.05,.085],gap:.42,uniforms:{sign:{value:new THREE.CanvasTexture(c)}},fragmentHead:'uniform sampler2D sign;',fragment:`{vec2 s_=vec2(vSheet.x/1.3,(vSheet.y-2.25)/1.3);if(s_.y>0.&&s_.y<1.){float k_=step(.42,texture2D(sign,gl_FrontFacing?s_:vec2(1.-s_.x,s_.y)).r);outgoingLight=mix(outgoingLight,vec3(${g.ink})*(.35+.65*length(outgoingLight)/max(.001,length(diffuse))),k_);}}`}))}
// Face down where he fell.
const FACE={tip:1.5,go:.4,lean:.05,bow:0,wl:1,wr:1,hl:[.44,.07,.6],hr:[-.5,.07,.7],wb:0,fl:[.14,.09,-.3],fr:[-.16,.09,-.3]}
const TOWNS=['#77705e','#56687a','#7c5847','#5f6e52','#75627c','#8d7a4e','#4f6a66','#85605a','#5a5f7e']
const soldier=(k='Recruit',o={})=>({...ranks[KIND[k]].look,...o})
const NOTE='Everybody I ever set free stood in one village, and we held it. Then the old man rang the bell for the morning. It stayed dark.'

export const lastnight=land=>{
 const {player:P,fight,effects:fx,world,map}=land,H=(x,z)=>map.height(x,z),place_=()=>land.live.get('The Last Village'),deg=a=>a*180/PI
 const spot=(g,d,side=0,y=0)=>{const [x,z]=at(g.a,d,side);return new V(x,H(x,z)+y,z)},freed=()=>HELD.filter(isFree).length
 const chosen=g=>(state.flags.night||{})[g.id]||{road:'stakes',hill:'fire',field:'bows'}[g.id]

 // ================= the village =================
 const place=c=>{
  const b=c.b,put=(a,r,yaw=a,side=0)=>{const [x,z]=at(a,r,side);return c.at(x-X,z-Z,yaw)}
  const wall=(a0,a1)=>{const n=Math.max(1,Math.round((a1-a0)*R/5));for(let i=0;i<n;i++){if(c.after&&i%4===1)continue;const p=a0+(a1-a0)*i/n,q=a0+(a1-a0)*(i+1)/n;c.at(0,0,0).palisade(Math.sin(p)*R,Math.cos(p)*R,Math.sin(q)*R,Math.cos(q)*R,2.7+.2*((i*7)%3))}},G=.175
  wall(ROAD.a+G,HILL.a-G);wall(HILL.a+G,FIELD.a-G);wall(FIELD.a+G,ROAD.a+PI*2-G)
  const flags=[];for(const g of GATES){const f=put(g.a,R);for(const x of [-3.6,3.6]){f.post(x,0,4.7,.19,DARK);f.box(x,0,0,.64,.46,.64,'#6f6b63')}f.box(0,4.2,0,8.7,.26,.32,DARK);f.box(0,3.5,0,7.2,.17,.2,'#5a4634');f.box(0,4.46,0,9.2,.1,.5,'#3a2f28');for(const x of [-3.6,3.6])f.box(x,2.5,.02,.1,1.5,.1,DARK,[0,0,x>0?.6:-.6])
   const [x,z]=at(g.a,R-1.9,5.1);c.at(x-X,z-Z,g.a+PI).post(-.72,0,5.7,.055,DARK);b.box(0,5.55,0,1.5,.06,.06,DARK);const m=flag(g);m.position.set(x,H(x,z)+3.62,z);m.rotation.y=g.a+PI;land.scene.add(m);flags.push(m)
   for(const k of [-1,1])put(g.a,R+1.7,g.a,4.9*k).brazier(!c.after)}
  // The houses, and the hall that everybody who cannot fight goes into.
  for(const [i,[t,a,w,d]] of [['farm',166,5.4,4.4],['minka',194,5.4,4.2],['minka',256,5.6,4.4],['farm',284,5.4,4.4],['nagaya',352,6.6,4],['minka',98,5.6,4.4]].entries()){const [x,z]=at(a*PI/180,13.9);b.kit({id:'last'+i,type:t,x,z,w,d,face:a+180,lit:!c.after&&i%2===0,lantern:!c.after&&i%3===0,smoke:i===1})}
  const [hx,hz]=at(PI*.25,14.4);c.hall=b.kit({id:'lasthall',type:'kura',x:hx,z:hz,w:8.4,d:5.8,face:225,door:2.6,doorX:0,lit:false,lantern:false})
  // Its doors: two leaves of plank and iron. All of this is about these doors.
  const D=c.hall.doorAt,leaf=k=>{const q=new Builder(world,'greatdoor'+k);q.frame(D.x,D.z,PI*1.25,D.y);for(let i=0;i<4;i++)q.box(k*(.2+.33*i),0,.17,.31,2.45,.12,i%2?'#5f4836':'#6a503a');for(const y of [.35,1.2,2.05])q.box(k*.68,y,.245,1.3,.12,.03,'#55534f');for(const y of [.41,1.26,2.11])for(const x of [.2,.68,1.16])q.box(k*x,y-.02,.265,.06,.06,.04,'#8d8a84');q.finish();return q}
  c.leaves=[-1,1].map(leaf);c.doorAt=new V(D.x,D.y,D.z)
  c.at(2.8,-9.4,0).tower(5.4);c.at(-4.6,-9.9,.35).bell(3.2);c.at(-7.9,.3,.4).well()
  const fire=land.encounters.fireAt(c,X,Z,{size:1.35,embers:!!c.after});void fire
  // Outside: where the logs came from, what still grew in the field, the two lamps on the road.
  for(let i=0;i<13;i++){const [x,z]=at(HILL.a+(h_(i)-.5)*.75,25+15*h_(i+20));const t=.3+.16*h_(i+4),q=c.at(x-X,z-Z,i);q.post(0,0,t,.24,'#5a4433',-.05);b.add(new THREE.CircleGeometry(.235,14).rotateX(-PI/2),'#b39a70',0,t-.03,0);for(let j=0;j<4;j++)b.box(.27*Math.sin(j*1.7+i),-.03,.27*Math.cos(j*1.7+i),.1,.16,.34,'#4c392b',[.35,j*1.7+i,0])}
  for(const [d,k] of [[27,-7],[33,6],[38,-4]]){const [x,z]=at(FIELD.a,d,k);c.at(x-X,z-Z,h_(d)*3).post(0,0,1.9,.05,DARK);b.box(0,1.35,0,1.5,.07,.07,DARK);b.box(0,.75,0,.7,.75,.12,'#6b6656',[.05,0,.06]);b.add(new THREE.ConeGeometry(.36,.22,14),'#8a7a52',0,1.92,0)}
  for(const k of [-4.6,4.6]){const [x,z]=at(ROAD.a,R+4.5,k);c.at(x-X,z-Z,ROAD.a).stoneLamp(!c.after)}
  let lying=[]
  if(c.after){
   // What the night left. Whoever did not see the end of it lies on the rise behind the houses, each with his own spear.
   for(const g of GATES){const w=chosen(g);put(g.a,R+1);if(w==='stakes'){for(let i=0;i<7;i++)b.add(STAKE.clone(),i%2?WOOD:'#51402f',-3+i*.8,0,.4,[1.35,i*2.3,.1])}else if(w==='fire')for(let i=0;i<16;i++)b.box(-3+6*h_(i),.01,-1+2*h_(i+7),.8,.06,.3,'#2e2723',[0,h_(i+3)*3,0])}
   const dead=[];for(let i=0;i<26;i++){const g=GATES[i%3],[x,z]=at(g.a+(h_(i)-.5)*.5,12+14*h_(i+31));dead.push({k:i%4,x,y:H(x,z),z,yaw:i*1.7,color:'#363b47'});if(i%4===0)fx.pool?.(x,H(x,z),z,1)}lying=strew(land.scene,dead)
   graves(c)
   const folk=[[-3.4,-8.2,.4,'old',1,'Idle_Loop'],[-6.2,1.5,-1.2,'woman',0,'Interact'],[6.2,-3.4,2.4,'man',2,'TreeChopping_Loop'],[2.2,2.3,3.6,'woman',2,'Sitting_Idle_Loop'],[1.2,2.7,3.2,'child',1,'Sitting_Idle_Loop'],[-9.6,-9.4,-2.4,'man',4,'Farm_Harvest']];for(const [x,z,yaw,k,i,work] of folk)c.person({name:'',look:dress(k,i),dx:x,dz:z,yaw,work,brave:true})}
  c.onLeave=()=>{for(const m of flags){m.removeFromParent();m.geometry.dispose()}for(const q of c.leaves)q.remove();for(const m of lying){m.removeFromParent();m.dispose?.()}}}
 // The mounds on the rise to the north, one for each who fell, and what he carried.
 const mounds=()=>clamp(state.flags.night?.fallen??4,3,7)
 const graves=(c,b=c?.b,frame)=>{const n=mounds();for(let i=0;i<n;i++){const [x,z]=at(PI*1.03+i*.085,26.5+.7*(i%2));if(c)c.at(x-X,z-Z,PI*1.05);else frame(x,z,PI*1.05);b.add(new THREE.SphereGeometry(1,16,8,0,6.283,0,1.4).scale(.62,.34,1.05),'#5c5344',0,-.03,0);if(i%2){b.post(0,-.75,1.75,.022,'#8a7355',.1);b.add(new THREE.ConeGeometry(.05,.34,5),'#cfd6d8',0,2.02,-.75)}else{b.box(0,.22,-.75,.035,.95,.012,'#cfd6d8');b.box(0,1.17,-.75,.13,.03,.13,'#8a7343');b.box(0,1.2,-.75,.045,.27,.045,'#2c2522')}b.add(new THREE.ConeGeometry(.3,.16,14),TOWNS[i],i%2?.12:-.05,i%2?1.62:1.5,-.75,[.25,0,i%2?.4:-.3])}}

 // ================= things that stay from part to part =================
 // His army: lamps on three roads, as far as you can see. back: how much farther out than they will stop.
 const host=s=>{
  if(s.host)return s.host;const n=336,m=s.add(new THREE.InstancedMesh(new THREE.OctahedronGeometry(.15),new THREE.MeshBasicMaterial({color:'#ffb45c',fog:false}),n)),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),S=new V(),p=new V();m.frustumCulled=false
  const L=[...Array(n)].map((_,i)=>{const k=i%3,row=Math.floor(i/3);return {k,d:47+row*.74+rnd(-1,1),side:rnd(-1,1)*(k===1?10:3.4)+Math.sin(row*.085+k)*(k===1?9:6),p:rnd(0,6.28),on:true}})
  const O=s.host={back:[74,96,84],speed:0,L,
   // So many of them have gone down to the gate.
   take(g,c){const k=GATES.indexOf(g);let j=0;for(const o of L)if(o.k===k&&o.on&&j++<c)o.on=false},gone:0}
  let t=0,late=9
  s.tick(dt=>{t+=dt;const move=O.speed;if(move)for(let k=0;k<3;k++)O.back[k]=Math.max(0,O.back[k]-move*dt);late+=dt;if(!move&&late<.12)return;late=0
   L.forEach((o,i)=>{const g=GATES[o.k],[x,z]=at(g.a,o.d+O.back[o.k],o.side);p.set(x,Math.max(.3,H(x,z))+1.75+(move?.09*Math.sin(t*7+o.p):0),z);const k=o.on&&o.p/6.28>=O.gone?.78+.3*Math.sin(t*9+o.p*7):0;m.setMatrixAt(i,M.compose(p,Q,S.setScalar(k*(.85+.004*o.d))))});m.instanceMatrix.needsUpdate=true})
  s.tick(()=>sfx.bed('amb_army',P.dead||O.gone>.5?0:.34));s.off(()=>sfx.bed('amb_army',0));s.clear(1);return O}
 // The doors of the hall.
 const doors=s=>{
  if(s.doors)return s.doors;const c=place_(),A=c.doorAt,yaw=PI*1.25,f=new V(Math.sin(yaw),0,Math.cos(yaw)),hinge=k=>[A.x+Math.cos(yaw)*1.36*k+f.x*.17,A.z-Math.sin(yaw)*1.36*k+f.z*.17]
  const D=s.doors={k:1,at:A.clone().setY(A.y+1.2),f,down:false,shake:0,seen:false,
   show(){D.seen=true;s.bar('The door',D.k)},
   hit(n){if(D.down)return;D.k=Math.max(0,D.k-n);D.shake=n>.08?1:.45;if(!D.seen)D.show();s.bar('The door',D.k);const q=D.at.clone().addScaledVector(f,.3);fx.burst(q,{count:n>.08?46:12,color:'#c9a878',speed:n>.08?4.6:2.6,up:1,fall:6,life:.7,dir:f});sfx.play(n>.08?'door_slam':'wood',{at:{pos:q},volume:n>.08?1.1:.8,rate:n>.08?.72:.85,near:14,range:70});if(n>.08){sfx.play('thump',{at:{pos:q},volume:1.2,rate:.45,near:18,range:90});if(P.pos.distanceTo(q)<18)fight.shake=Math.max(fight.shake,.16)}if(D.k<=0)fall()},
   // Where the men stand who beat on it.
   slot(i){const u=[-.8,.8,-2,2][i%4],w=1.5+.5*(i>1);return [A.x+f.x*w+Math.cos(yaw)*u,A.z+f.z*w-Math.sin(yaw)*u]}}
  // It fell: everybody behind it is lost. Black, and the same part again.
  const fall=()=>{D.down=true;D.shake=0;sfx.play('beam_collapse',{at:{pos:D.at},volume:1,rate:.8});fight.shake=.35;s.hold(true);s.tell('The door fell','');s.wait(2.1).then(()=>window.feel.wake()).catch(()=>{})}
  let a=0;s.tick(dt=>{D.shake=Math.max(0,D.shake-dt*2.6);if(D.down)a=Math.min(1.5,a+dt*4.5);c.leaves.forEach((q,i)=>{const k=i?1:-1,[x,z]=hinge(k);swing(q.group,x,z,k*(D.down?-a:-.05*D.shake*Math.sin(s.t*52+i)-.07*(1-D.k)))})})
  s.off(()=>c.leaves?.forEach(q=>{q.group.rotation.y=0;q.group.position.set(0,0,0)}));return D}
 // One fighter from every town you opened (never fewer than six, never more than nine).
 const crew=s=>{
  if(s.crew)return s.crew;const n=clamp(freed(),6,9)-(s.again&&s.part>3?1:0)
  return s.crew=[...Array(n)].map((_,i)=>{const a=.35+i*PI*2/n,spear=i%3!==1,e=friend(s,X+Math.sin(a)*4.3,Z+Math.cos(a)*4.3,{look:{...dress(i%2?'man':'hat',i),robe:TOWNS[i],body:'#4a443c',accent:'#b9ab88',unarmed:false,weapon:spear?'spear':'katana',lite:true},hp:6,yaw:a+PI,force:.5});e.stand_=[X+Math.sin(a)*4.3,Z+Math.cos(a)*4.3,a+PI];post(s,e,...e.stand_);return e})}
 // They stand where they are told, until they are let go.
 const post=(s,e,x,z,yaw,run=0)=>{if(e.dead!==undefined)return;e.aware=false;e.awareSeen_=false;e.foe=null;s.sends(e,x,z,{speed:run?3.3:1.3,run,yaw})}
 const guard=(s,g,run=1)=>crew(s).filter(e=>e.dead===undefined).forEach((e,i)=>{const k=i%2?1:-1,j=i>>1;post(s,e,...at(g.a,13.4-1.5*(j>>1)-.6*(j%2),k*(2.7+1.55*(j%2))),g.a-k*.12,run)})
 const loose=s=>{for(const e of crew(s))if(e.dead===undefined&&!e.aware){e.aware=true;delete e.patrol;e.wait=rnd(.1,.9)}}
 // A soldier who has got in: from now on he fights whoever is nearest to him, or you.
 const wild=(s,e,share=.6)=>{if(e.dead!==undefined||e.gone_)return;land.knees.cast.get(e)?.off();delete e.patrol;e.blind_=false;e.aware=e.awareSeen_=e.engaged_=e.keen_=true;e.alarm=1;e.wait=rnd(.3,1.4);const l=crew(s).filter(q=>q.dead===undefined);if(l.length&&Math.random()<share)e.foe=l.sort((a,b)=>a.pos.distanceTo(e.pos)-b.pos.distanceTo(e.pos))[Math.floor(Math.random()*Math.min(3,l.length))];loose(s)}
 // Somebody hurt him: he forgets what he was sent for. Everybody who fights beside you goes for the men at the door too.
 const watch=s=>{if(s.watch_)return;s.watch_=true;s.tick(()=>{for(const e of s.men){if(e.dead!==undefined||e.gone_)continue;if(e.sent_&&e.aware){e.sent_=false;wild(s,e,.35)}if(e.foe&&e.hp<(e.last9_??e.hp)-.01&&e.pos.distanceTo(P.pos)<4&&Math.random()<.6)e.foe=null;e.last9_=e.hp;const t=e.foe;if(t&&e.aware&&!e.move&&e.wait<=0&&!e.spot_&&t.pos.distanceTo(e.pos)<3.4){e.begin();const [lo,hi]=e.rank.rest;e.wait=lo+Math.random()*(hi-lo)+.7}}
  const doors_=s.men.filter(e=>e.sent_&&e.there&&e.dead===undefined);if(doors_.length)for(const a of crew(s))if(a.dead===undefined&&a.aware&&(!a.foe||a.foe.dead!==undefined))a.foe=doors_.sort((p,q)=>p.pos.distanceTo(a.pos)-q.pos.distanceTo(a.pos))[0]})}
 // Straight to the door, and at it with the blade.
 const breaker=(s,e,i)=>{const D=doors(s),[x,z]=D.slot(i);e.sent_=true;e.blind_=true;e.aware=false;s.sends(e,x,z,{speed:3.1,run:1,near:.55,yaw:PI*.25});let t=rnd(.3,1);const off=s.tick(dt=>{if(!e.sent_||e.dead!==undefined||e.gone_||D.down){off();return}if(e.there&&!e.move&&(t-=dt)<=0){t=rnd(...NIGHT.axe);e.play(chop);s.wait(.34).then(()=>{if(e.sent_&&e.dead===undefined)D.hit(NIGHT.chip)}).catch(()=>{})}})}

 // ================= stakes, fire, bows =================
 const dressGate=(s,g,what,quick)=>{
  const old=(s.gates||={})[g.id];old?.off?.();if(!what){delete s.gates[g.id];return null}
  const G=s.gates[g.id]={g,what},[x,z]=at(g.a,R+(what==='stakes'?.8:1.1))
  if(what==='stakes'){G.b=s.build(x,z,g.a,stakes,'nightstakes_'+g.id);let k=quick?1:0;G.b.group.position.y=quick?0:-2.4;if(!quick){const off=s.tick(dt=>{k=Math.min(1,k+dt/1.1);G.b.group.position.y=-2.4*(1-smooth(k));if(k>=1)off()});for(let i=0;i<7;i++)sfx.play('wood',{at:{pos:spot(g,R,-3+i)},volume:.7,rate:.8+.05*i,delay:.12*i})}
   // Pulled out, broken: nothing holds here any more.
   G.split=()=>{if(G.broken)return;G.broken=true;world.release(G.b.owner_);G.b.group.scale.y=.34;G.b.group.position.y=H(x,z)*.66;sfx.play('beam_collapse',{at:{pos:spot(g,R+1)},volume:.9});for(let i=0;i<5;i++)fx.burst(spot(g,R+1.4,-2.6+1.2*i,.7),{count:12,color:PALE,speed:4,up:1.6,fall:6})}
   G.off=()=>{world.release(G.b.owner_);G.b.remove()}}
  if(what==='fire'){G.b=s.build(x,z,g.a,straw,'nightstraw_'+g.id);const [px,pz]=at(g.a,R-3.4,3.9);G.pot=s.build(px,pz,g.a,b=>{b.brazier(true);jar(b,.8,0,.2);jar(b,1.2,0,-.3,.8)},'nightpot_'+g.id);G.lamp=s.lamp(spot(g,R-3.4,3.9,1.1),'#ffa050',.7)
   const W=[-.62,.62].map((o,i)=>{const w=firewall(20+4*i),[a,b]=at(g.a,R+1.1+o);w.m.position.set(a,H(a,b)-.05,b);w.m.rotation.y=g.a;w.m.scale.setScalar(.82);s.add(w.m);return w});G.t=-1
   G.tick=s.tick(dt=>{fx.flame(spot(g,R-3.4,3.9,.95),dt,{color:'#ff8a3c',core:'#ffe2a8',size:.45,rate:9});if(G.t<0)return;G.t+=dt;const k=clamp(G.t/.45)*clamp((NIGHT.burn+1-G.t)/1.6);for(const w of W){w.m.visible=k>.01;w.u.now.value+=dt;w.u.rise.value=k}G.glow.k=2.6*k*(.85+.15*Math.sin(G.t*17));sfx.burn(k);if(G.t<NIGHT.burn+7&&Math.random()<dt*22)fx.flame(spot(g,R+1.1+rnd(-1,1),rnd(-3,3),.1),dt,{color:'#ff7a32',core:'#ffd9a0',size:.4,rate:6})})
   G.light=()=>{if(G.t>=0)return;G.t=0;G.glow=s.lamp(spot(g,R+1.1,0,1.6),'#ff8a3c',0);sfx.play('soot_hum',{at:{pos:spot(g,R+1)},volume:.9});sfx.play('beam_collapse',{at:{pos:spot(g,R+1)},volume:.35,rate:1.5});fight.shake=Math.max(fight.shake,.12);land.pad?.rumble?.(.7,.6,260)}
   // Whoever stands in it now.
   G.hot=(d,side)=>G.t>=0&&G.t<NIGHT.burn-1.2&&d>R-.9&&d<R+3.4&&Math.abs(side)<3.6;G.up=()=>G.t>=0&&G.t<NIGHT.burn
   G.off=()=>{G.tick();for(const w of W)w.m.removeFromParent();G.b.remove();G.pot.remove();world.release(G.pot.owner_);G.lamp.off();G.glow?.off();sfx.burn(0)}}
  if(what==='bows'){G.stand=[-1,1].map(k=>{const [a,b]=at(g.a,R-2.5,5.3*k);return s.build(a,b,g.a,q=>q.platform(2.7,1.7,.95),'nightstand'+k+'_'+g.id)});const men=s.archers||=archers(s);men.forEach((o,i)=>{const k=i%2?1:-1,[a,b]=at(g.a,R-2.45,k*(i<2?4.75:5.85));o.post(a,b,g.a)});G.men=men
   G.off=()=>{for(const o of men)o.free();for(const q of G.stand){world.release(q.owner_);q.remove()}}}
  return G}
 const setGates=s=>{for(const g of GATES)if(!s.gates?.[g.id])dressGate(s,g,chosen(g),true)}
 // ---- the archers ----
 const ARC=new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-.78,0],[-.7,.09],[-.45,.2],[-.1,.26],[.1,.24],[.5,.3],[.95,.27],[1.25,.12],[1.4,-.02]].map(([y,z])=>new V(0,y,z-.25))),22,.018,5),LINE=new THREE.BoxGeometry(.011,1,.011),UP=new V(0,1,0)
 const archers=s=>{
  const kit=land.knees.kit,wood=glyphs(new THREE.MeshStandardMaterial({color:'#6b4a33',roughness:1}),{cell:[.02,.034],space:'rest',gap:.5}),line=new THREE.MeshBasicMaterial({color:'#cfc8b4'}),shaft=new THREE.MeshBasicMaterial({color:'#ffca7a',fog:false}),a=new V(),b=new V(),t=new V(),d=new V()
  const l=[0,1,2,3].map(i=>{
   const x=X+5.6+1.1*(i%2),z=Z+2.2-1.2*(i>>1),q=s.person({x,z,yaw:-2.2,look:{...dress(i===2?'woman':'man',i+3),robe:TOWNS[(i*2+1)%9]},work:'Idle_Loop'});q.unseen_=true
   const B=s.add(new THREE.Group()),bow=new THREE.Mesh(ARC,wood),S=[0,1].map(()=>s.add(new THREE.Mesh(LINE,line))),tip=s.add(new THREE.Mesh(new THREE.OctahedronGeometry(.055),shaft)),rod=s.add(new THREE.Mesh(LINE,line));B.add(bow);B.rotation.order='YXZ'
   const o={q,yaw:0,pitch:0,full:0,on:false,
    post(px,pz,yaw){q.stop?.(.2);q.follow_=null;q.at(px,pz,yaw-PI/2);puppet(q,yaw-PI/2);o.on=true;o.yaw=yaw;kit.act(q,[{t:.3,held:1,fl:[.24,.09,.05],fr:[-.24,.09,-.05],hl:[.34,1,.2],hr:[-.24,.95,.16],wl:1,wr:1,look:.9}],[],()=>{})},
    free(){o.on=false;o.full=0;land.knees.cast.get(q)?.off();delete q.update;q.bound=false;q.stop?.(.2)},
    draw(){if(!o.on||q.gone_)return;kit.act(q,[{t:.18,held:1,hl:[.5,1.3,.18],hr:[.1,1.35,.24],look:1.2},{t:.72,hl:[.68,1.56,.05],hr:[-.2,1.56,.1],er:[-1,.12,-.15],el:[.3,-.8,-.3],side:-.1,look:1.3},{t:9,hl:[.68,1.57,.05],hr:[-.23,1.57,.09]}],[[.3,()=>{o.full=.01}]],()=>{})},
    let_(){if(!o.on||q.gone_)return;o.full=0;kit.act(q,[{t:.07,held:1,hard:true,hr:[-.56,1.5,-.06],hl:[.7,1.5,.06],look:1.3},{t:.6,hl:[.62,1.42,.08],hr:[-.5,1.36,0]},{t:1.15,hl:[.34,1,.2],hr:[-.24,.95,.16],side:0,look:.9}],[],()=>{});sfx.play('swish',{at:q,volume:.7,rate:1.5})}}
   s.tick(dt=>{if(q.gone_||!q.bone)return;q.bone.handL.getWorldPosition(a);q.bone.handR.getWorldPosition(b);B.position.copy(a);if(o.full)o.full=Math.min(1,o.full+dt/.42);const up=o.on?.32*o.full:-.25;B.rotation.y=o.on?o.yaw:q.yaw+.4;B.rotation.x=-up;B.rotation.z=o.on?0:.35;B.updateMatrixWorld()
    const E=[new V(0,-.78,-.25),new V(0,1.4,-.27)].map(e=>e.applyMatrix4(B.matrixWorld)),mid=t.lerpVectors(E[0],E[1],.36);if(o.full)mid.lerp(b,smooth(o.full));E.forEach((e,i)=>{d.subVectors(e,mid);S[i].position.lerpVectors(e,mid,.5);S[i].scale.y=d.length();S[i].quaternion.setFromUnitVectors(UP,d.normalize());S[i].visible=q.shown!==false})
    B.visible=q.shown!==false;tip.visible=rod.visible=o.full>0;if(o.full){d.set(0,0,.62).applyMatrix4(B.matrixWorld);tip.position.copy(d);rod.position.lerpVectors(d,mid,.5);rod.scale.y=d.distanceTo(mid);rod.quaternion.setFromUnitVectors(UP,d.clone().sub(mid).normalize())}})
   return o});return l}
 // You give the word, and they shoot. The better the moment, the more of them it finds. hit(n): how many.
 const volley=async(s,G,where,hit,best=3)=>{
  for(const o of G.men)o.draw();const [T,good]=NIGHT.ring,r=await s.ring({key:'interact',at:()=>new V(P.pos.x,P.pos.y+2.35,P.pos.z),seconds:T,good,after:.2});if(!s.word_){s.word_=true;s.say('night_6').catch(()=>{})}
  for(const o of G.men)o.let_();const V_=s.volley_||=new Volley(s,64),p=where(.95);V_.loose(spot(G.g,R-2.4,0,2.6),p.x,p.z,{n:r==='hit'?20:11,r:r==='hit'?3.2:5.4,T:1.05,h:5.5,wide:5});await s.wait(1.05);hit(r==='hit'?best:1);fight.shake=Math.max(fight.shake,.06)}

 // ================= the riders =================
 const rider=(s,g,{d,side=0,coat=0,v=NIGHT.pace,look=soldier('Spearman'),dir=1,fire=false})=>{
  const kit=land.knees.kit,h=charger(land.scene,{coat,cloth:coat%2?'#2b2e38':'#5b2420'}),yaw=g.a+PI,[x,z]=at(g.a,d,side),q=puppet(s.person({x,z,yaw,look}),yaw);q.always=true;q.unseen_=true;q.draw(true);kit.tips(q)
  const spear=look.weapon==='spear';kit.act(q,[{t:.01,...RIDE,...(fire?{hl:[.46,1.72,.3],el:[.9,.1,-.2]}:{}),hr:[-.36,1.02,.3],wr:1,bh:[-.36,1.02,.3],bd:spear?[0,-.03,1]:[-.2,.7,-.5],wb:1}],[],()=>{})
  if(fire)torch(s,q,1.7)
  const o={h,q,g,d,side,v,want:v,yaw,look,up:true,state:'run',at:new V(x,0,z),dir}
  h.step=f=>{const far=P.pos.distanceTo(h.pos);if(far<60)sfx.play('step_dirt',{at:{pos:h.pos},volume:.75,rate:.55+.12*Math.random(),near:10,range:60,layer:true});if(far<34)fx.puff(new V(h.pos.x+rnd(-.3,.3),h.pos.y+.1,h.pos.z+rnd(-.5,.5)),'#7c715c',.3,1)}
  s.off(()=>h.remove());const L=s.riders||=[];L.push(o)
  if(!s.driven){s.driven=true;s.tick(dt=>{let near=99;for(const r of s.riders){if(r.state==='gone')continue;one(r,dt);if(r.v>6)near=Math.min(near,r.h.pos.distanceTo(P.pos))}if(near<70&&Math.random()<dt*11)sfx.play('thump',{at:{pos:s.riders[0].h.pos},volume:.5*(1-near/80),rate:.55,near:20,range:90,layer:true})})}
  return o}
 const one=(o,dt)=>{
  const {h,q,g}=o;o.v+=(o.want-o.v)*Math.min(1,dt*(o.want<o.v?3.4:1.4));if(o.state==='crash')o.v*=Math.exp(-dt*3);h.speed=o.v
  o.d-=o.v*dt*o.dir;const [x,z]=at(g.a,o.d,o.side),y=H(x,z);h.at(x,y,z,o.yaw);if(o.state==='crash')h.down=Math.min(1,h.down+dt/.85);h.tick(dt);if(o.up)ride(h,q,y);o.on?.(o,dt)}
 // Out of the saddle, through the air, and down. Then he is a man like any other, if he is still one.
 const thrown=(s,o,{fwd=6,up=3.6,dead=false}={})=>{
  if(!o.up)return null;o.up=false;const {q}=o,kit=land.knees.kit,v=new V(Math.sin(o.yaw)*fwd+rnd(-.6,.6),up,Math.cos(o.yaw)*fwd+rnd(-.6,.6)),flat=kit.flatOut(q)
  kit.act(q,[{t:.18,held:1,lean:.5,tip:.5,hl:[.55,1.5,.4],hr:[-.6,1.5,.3],wb:0,fl:[.25,.35,-.3],fr:[-.2,.2,-.5]},{t:.5,tip:1.25,down:flat*.6},{t:.8,...FACE,down:flat}],[],()=>{})
  return new Promise(done=>{const off=s.tick(dt=>{v.y-=12.5*dt;q.pos.addScaledVector(v,dt);const y=H(q.pos.x,q.pos.z);if(v.y<0&&q.pos.y<=y){q.pos.y=y;off();sfx.play('body_fall',{at:q,volume:1,rate:.9});fx.burst(new V(q.pos.x,y+.2,q.pos.z),{count:18,color:'#7c715c',speed:2.4,up:.8,fall:2,life:.7});const p=q.pos.clone(),yaw=q.yaw;s.gone(q)
    const e=s.foe('Duelist',p.x,p.z,{look:{...o.look,weapon:'katana'},yaw,group:'the riders',danger:0,hp:2.6});e.rank={...e.rank,skilled:false};lies(s,e);if(dead){e.aware=true;e.hp=.1;e.struck(9,P.pos,{pierce:true});fx.pool(p.x,y,p.z,.9)}else wild(s,e,.3),e.lieing_=true;if(o.hot){let t=2.4;const f=s.tick(dt=>{if((t-=dt)<=0||e.gone_){f();return}fx.flame(new V(e.pos.x,e.pos.y+.3,e.pos.z),dt,{color:'#ff7a32',core:'#ffe2a8',size:.6,rate:20})})}done(e)}})})}
 // He lies there for as long as it takes, and gets up. Killed on the ground he stays on the ground.
 const lies=(s,e,T=1.9)=>{const kit=land.knees.kit;kit.tips(e);const F={held:1,...FACE,down:kit.flatOut(e)},a=kit.act(e,[{t:.01,...F},{t:T,...F},{t:T+.5,tip:.45,go:.2,down:1,hl:[.3,.3,.5],hr:[-.3,.3,.5]},{t:T+.95,tip:0,go:0,down:.9,lean:.5,wl:.4,wr:.4,fl:[.17,.09,.27],fr:[-.15,.1,-.4]},{t:T+1.4,held:0,down:0,lean:0,wl:0,wr:0}],[[T+.2,()=>{a.corpse=false}]],()=>a.off());a.corpse=true;a.stay={t:T-.05,f:()=>e.dead!==undefined};e.stun(T+1.3);e.wait=.6;return a}
 const crash=(s,o)=>{o.state='crash';o.want=0;o.h.side=o.side>0?-1:1;const p=o.h.pos.clone().setY(o.h.pos.y+1.1);sfx.play('wood',{at:{pos:p},volume:1.1,rate:.6});sfx.play('stab_in',{at:{pos:p},volume:.9,rate:.8});sfx.play('body_fall',{at:{pos:p},volume:1.2,rate:.6,delay:.25});fx.burst(p,{count:34,color:'#c22b35',speed:4,up:1.4,fall:7,life:.8});fx.burst(p,{count:16,color:PALE,speed:5,up:2,fall:6});if(P.pos.distanceTo(p)<20){fight.shake=Math.max(fight.shake,.2);if(!s.slowed_){s.slowed_=true;fight.slow=Math.max(fight.slow,.85)}}land.pad?.rumble?.(.9,.4,180);return thrown(s,o,{fwd:o.v*.62,up:4.1})}
 // The horse will not. It stands up, and he gets down and comes on his own feet.
 const shy=async(s,o)=>{
  o.state='shy';o.want=0;o.v=Math.min(o.v,4);await s.until(dt=>(o.h.rear=Math.min(1,o.h.rear+dt/.32))>=1);await s.wait(rnd(.2,.55));await s.until(dt=>(o.h.rear=Math.max(0,o.h.rear-dt/.36))<=0);return down(s,o)}
 const down=async(s,o,fights=true)=>{
  if(!o.up)return null;const side=o.side<0?-1:1,c=Math.cos(o.yaw),n=Math.sin(o.yaw),from=o.q.pos.clone(),to=new V(o.h.pos.x-c*1.15*side,0,o.h.pos.z+n*1.15*side);to.y=H(to.x,to.z);o.up=false;let k=0
  land.knees.kit.act(o.q,[{t:.2,held:1,down:.35,lean:.3,fl:[.2,.25,.1],fr:[-.2,.25,0]},{t:.44,down:.3,lean:.35,fl:[.17,.09,.12],fr:[-.17,.09,-.1]},{t:.75,down:0,lean:0,held:0}],[],()=>{})
  await s.until(dt=>{k=Math.min(1,k+dt/.44);o.q.pos.lerpVectors(from,to,k);o.q.pos.y+=.35*Math.sin(PI*k);return k>=1});sfx.play('step_dirt',{at:o.q,volume:.9,rate:.8})
  const p=o.q.pos.clone(),yaw=o.q.yaw;s.gone(o.q);let e=null;if(fights){e=s.foe(o.look.weapon==='spear'?'Spearman':'Duelist',p.x,p.z,{look:o.look,yaw,group:'the riders',danger:0,hp:2.6});e.rank={...e.rank,skilled:false}}
  o.state='away';let t=0;const y0=o.yaw;s.until(dt=>{t=Math.min(1,t+dt/.9);o.yaw=y0+side*PI*smooth(t);if(t>.55){o.dir=-1;o.want=9}if(o.d>84||o.d<-60){o.state='gone';o.h.remove();return true}}).catch(()=>{});return e||[p,yaw]}
 // Through the gate and through everybody. Out of his way, at the right moment, and he is yours.
 const through=(s,o,men)=>{
  o.state='through';let asked=false,cut=false;const struck=new Set()
  o.on=(o,dt)=>{
   const p=o.h.pos,[d,side]=out(o.g,P.pos),gap=o.d-d;if(o.d<-11&&o.state==='through'){o.state='stop';o.on=null;o.want=0;down(s,o).then(e=>{if(e){men.push(e);wild(s,e)}}).catch(()=>{});return}
   for(const f of crew(s))if(f.dead===undefined&&!struck.has(f)&&f.pos.distanceTo(p)<1.5){struck.add(f);f.struck(3,p,{heavy:true});sfx.play('body_fall',{at:f,volume:.9})}
   if(!asked&&!s.rings.length&&gap>4&&gap<13.5&&Math.abs(side-o.side)<2.3&&!P.dead&&!s.locked){asked=true;const T=Math.max(.6,(gap-1.4)/Math.max(6,o.v));s.ring({key:'dash',at:()=>new V(o.h.pos.x,o.h.pos.y+2.9,o.h.pos.z),seconds:T,good:.3,after:.1}).then(r=>{
     if(r==='hit'){cut=true;const k=side>o.side?1:-1,q=new V(Math.cos(o.g.a)*k,0,-Math.sin(o.g.a)*k);P.safe=Math.max(P.safe,1);P.dash(q);s.wait(.12).then(()=>{P.ready?.();P.yaw=P.goal=Math.atan2(o.h.pos.x-P.pos.x,o.h.pos.z-P.pos.z);P.play(chop);fight.slow=Math.max(fight.slow,.35);const m=o.q.pos.clone().setY(o.q.pos.y+.9);fx.slash(m,.6,{length:3.6,width:.12,color:'#ffffff',life:.3});fx.burst(m,{count:46,color:'#c22b35',speed:5,up:1,fall:6});sfx.play('cut_deep',{at:P});thrown(s,o,{fwd:2.6,up:2,dead:true});o.on=null;s.until(()=>o.d<-13).then(()=>{o.want=11;s.until(()=>o.d<-66).then(()=>{o.state='gone';o.h.remove()}).catch(()=>{})}).catch(()=>{})}).catch(()=>{})}
     }).catch(()=>{})}
   if(!cut&&Math.abs(gap)<1&&Math.abs(side-o.side)<1.05&&!(P.safe>0)&&!P.dead&&!o.found){o.found=true;P.safe=0;fight.hurt({pos:p,rank:{}},NIGHT.hurt);sfx.play('body_fall',{at:P,volume:1});fight.shake=.25}}}

 // ================= 1 · who goes where =================
 const folk=s=>{
  const l=[['woman',0,3,4.6],['woman',2,4.6,3.2],['old',1,-2.6,-7.6],['child',1,5.4,4.9],['child',3,4.5,5.7],['man',2,-5,3.2],['woman',4,-3.3,5.7],['man',5,8,-2.6]].map(([k,i,x,z],n)=>{const q=s.person({name:'',x:X+x,z:Z+z,yaw:Math.atan2(-x,-z)+rnd(-.5,.5),look:dress(k,i),work:n%3===0&&k!=='child'?'Idle_Lantern_Loop':n===5?'Idle_FoldArms_Loop':'Idle_Loop'});if(n%3===0&&k!=='child')lantern(s,q);return q});return l}
 const inside=(s,l)=>{const c=place_(),[x,z]=c.hall.door;l.forEach((q,i)=>{strolls(q,[[x+rnd(-.5,.5)-.9,z+rnd(-.5,.5)-.9],[x+.5,z+.5]],{speed:i%3?2.6:1.9,run:i%3?.7:0,then:q=>{q.gone1=0;const off=s.tick(dt=>{q.gone1+=dt*2;q.fx.gone.value=Math.min(1,q.gone1);if(q.gone1>=1){off();s.gone(q)}})}})})}
 const choose=async s=>{
  await s.enter(...at(FIELD.a,10),PI*1.25);const H_=host(s);H_.speed=2.2;crew(s);const people=folk(s),bowmen=s.archers=archers(s),n=freed();music.set(null);state.flags.night={}
  if(!s.near(X,Z,17)){s.tell('Go into the village',n>1?n+' towns came. Everybody you ever set free.':'Everybody you ever set free.');await s.until(()=>s.near(X,Z,15))}
  s.say('night_1').catch(()=>{});await s.wait(2.4);s.tell('Go to the tower','Look who is coming.')
  await s.used({x:X+2.8,z:Z-7.2,r:2.7,label:'Look out'});await scout(s)
  // ---- three things, three ways in ----
  const put={},piles={stakes:[-3.6,4.4],fire:[.7,6],bows:[X+5.8,Z+1.6]};let load=null,busy=false
  const heap={stakes:s.build(X-3.6,Z+4.4,.5,b=>{for(let i=0;i<11;i++)b.add(STAKE.clone().rotateX(PI/2).translate(0,0,-1.1),i%3?WOOD:'#5f4836',-.5+.2*(i%6),.1+.17*Math.floor(i/6),0,[0,.05*(i%3-1),0]),b.add(POINT.clone().rotateX(PI/2).translate(0,0,-1.1),PALE,-.5+.2*(i%6),.1+.17*Math.floor(i/6),0,[0,.05*(i%3-1),0])}),fire:s.build(X+.7,Z+6,-.3,b=>{for(let i=0;i<9;i++)b.box(-.6+.28*(i%4),.02+.17*Math.floor(i/4),.4,1,.16,.36,['#a98f52','#8f7741','#bba468'][i%3],[0,h_(i)*.6-.3,0]);jar(b,.75,0,-.2);jar(b,.2,0,-.35,.9);jar(b,-.35,0,-.25,.85)})}
  const held=carry(s),left=()=>THINGS.filter(t=>!Object.values(put).includes(t))
  const say=()=>{const k=3-left().length;if(k<3)s.tell(load?({stakes:'Put the stakes at a gate',fire:'Put the straw at a gate',bows:'Lead the archers to a gate'})[load]:'Defend the three gates',load?'You choose which one.':k+' of 3. Take the stakes, the straw or the archers.');else s.tell('Ring the bell','When you are ready.')}
  const take_=t=>{load=t;if(t==='bows')for(const [i,o] of bowmen.entries()){o.q.home.copy(P.pos);const u=[[-1.2,-1.6],[1.2,-1.6],[-.7,-2.6],[.8,-2.7]][i];o.q.follow_={get pos(){const a=P.yaw;return new V(P.pos.x+Math.cos(a)*u[0]+Math.sin(a)*u[1],0,P.pos.z-Math.sin(a)*u[0]+Math.cos(a)*u[1])}}}else{heap[t].group.visible=false;held(t)}say()}
  const back=t=>{if(t==='bows')bowmen.forEach((o,i)=>{o.q.follow_=null;o.q.home.set(X+5.6+1.1*(i%2),0,Z+2.2-1.2*(i>>1))});else heap[t].group.visible=true}
  const lay=()=>{const t=load;load=null;held(null);return t}
  for(const [t,label] of [['stakes','Take the stakes'],['fire','Take the oil and the straw'],['bows','Take the archers with you']]){const [x,z]=t==='bows'?piles.bows:[X+piles[t][0],Z+piles[t][1]];s.use({x,z,r:2.2,label,when:()=>!busy&&load!==t&&left().includes(t),act:async()=>{if(load)back(lay());take_(t)}})}
  for(const g of GATES){const [x,z]=at(g.a,R-3.2);s.use({x,z,r:3.6,label:()=>load?({stakes:'Put the stakes ',fire:'Lay the fire ',bows:'Put the archers '})[load]+g.name:'Take the '+(put[g.id]==='bows'?'archers':put[g.id])+' away again',when:()=>!busy&&(load||put[g.id]),act:async()=>{
    busy=true;try{const was=put[g.id];if(was){dressGate(s,g,null);delete put[g.id]}if(load){const t=lay();put[g.id]=t;dressGate(s,g,t);sfx.play(t==='fire'?'step_grass':'wood',{at:P,volume:.8});if(was)back(was)}else if(was)take_(was);state.flags.night={...put};save()}finally{busy=false}say()}})}
  say();await s.used({x:X-4.6,z:Z-8.4,r:2.8,label:'Ring the bell',when:()=>!load&&!left().length})
  s.hold(true);P.yaw=P.goal=Math.atan2(-.0,-1);sfx.play('bell',{at:{pos:new V(X-4.6,H(X-4.6,Z-9.9)+2,Z-9.9)},volume:1.2,near:30,range:120});fight.shake=Math.max(fight.shake,.05);await s.wait(.9);s.hold(false);inside(s,people);H_.speed=9;s.tell('Get ready','The horses come first.');await s.wait(3.2)}
 // What you carry, on your shoulder or before your chest.
 const carry=s=>{
  const g=s.build(X,Z,0,b=>{for(let i=0;i<4;i++){b.add(STAKE.clone().rotateX(PI/2),i%2?WOOD:'#5f4836',-.09+.18*(i%2),.1+.15*(i>>1),-1.15);b.add(POINT.clone().rotateX(PI/2),PALE,-.09+.18*(i%2),.1+.15*(i>>1),-1.15)}}),j=s.build(X,Z,0,b=>{jar(b,0,0,0,1.05);for(let i=0;i<5;i++)b.box(0,.02+.09*i,-.62,.95,.1,.3,['#a98f52','#8f7741','#bba468'][i%3],[0,.1*(i-2),0])}),A={stakes:mover(g),fire:mover(j)},B={stakes:g,fire:j};let on=null;for(const b of [g,j]){world.release(b.owner_);b.group.visible=false}
  const hands=()=>{const y=P.yaw,c=Math.cos(y),n=Math.sin(y),w=(x,h,z)=>new V(P.pos.x+c*x+n*z,P.pos.y+h,P.pos.z-n*x+c*z);if(on==='stakes')P.arm('R',w(-.26,1.5,.42),new V(-c*.8,-.6,n*.8));else{P.arm('L',w(.24,1.02,.42),new V(c,-.5,-n));P.arm('R',w(-.24,1.02,.42),new V(-c,-.5,n))}}
  s.tick(()=>{if(!on)return;const y=P.yaw,c=Math.cos(y),n=Math.sin(y),[x,h,z]=on==='stakes'?[-.27,1.46,.1]:[0,.86,.44];A[on](P.pos.x+c*x+n*z,P.pos.y+h,P.pos.z-n*x+c*z,y)})
  const off=()=>{if(Object.hasOwn(P,'after'))delete P.after;P.noDraw=false;s.load=false};s.off(off)
  return t=>{for(const k in B)B[k].group.visible=k===t;on=t;if(!t){off();return}P.draw(false);P.noDraw=s.load=true;const was=Object.getPrototypeOf(P).after;P.after=function(){was?.call(P);if(on&&!P.move)hands()}}}
 // Through each gate once: who is out there.
 const scout=async s=>{
  const far=land.peopleFar;land.peopleFar=95;const undo=s.off(()=>{land.peopleFar=far});s.hold(true);await s.fade(1);const H_=host(s),was=[...H_.back],sp=H_.speed;H_.speed=0;H_.back=[0,0,0]
  const l=[0,-2.7,2.7,1.2,-1.5].map((side,i)=>rider(s,ROAD,{d:[38,40,40.4,43.4,43.8][i],side,coat:i,v:0,fire:i===0})),t=[]
  for(let i=0;i<17;i++){const row=Math.floor(i/6),[x,z]=at(HILL.a,38.4+1.6*row+rnd(-.3,.3),(i%6-2.5+.5*(row%2))*1.55+rnd(-.25,.25)),q=s.person({x,z,yaw:HILL.a+PI,look:soldier(i%4===1?'Spearman':'Recruit',{lite:true}),work:i%2?'Idle_Torch_Loop':'Idle_Loop'});q.always=q.unseen_=true;q.draw(!(i%2));if(i%2)torch(s,q,i===3?1.5:0);t.push(q)}
  const [rx,rz]=at(FIELD.a,40),log=tree(s,rx,rz,FIELD.a+PI);t.push(...bearers(s,log,true))
  const view=(g,k)=>{const [x,z]=at(g.a,k?39.6:38.6);s.shot({pitch:5,yaw:deg(g.a+PI)+(k===1?-24:27),distance:k?12.5:9.5,at:new V(x,H(x,z)+.25,z),ahead:0,fog:[70,150],cut:true,low:true})}
  const look=async(g,word,why,id)=>{view(g,GATES.indexOf(g));s.tell(word,why);await s.wait(.5);await s.say(id);await s.wait(1.5)}
  view(ROAD,0);await s.wait(.5);await s.fade(0)
  await look(ROAD,'The road','Horses.','night_3');await look(HILL,'The hill','Too many to count.','night_4');await look(FIELD,'The field','A tree, for the door of the hall.','night_5')
  await s.fade(1);for(const o of l){o.state='gone';o.h.remove();s.gone(o.q)}for(const q of t)s.gone(q);log.b.remove();s.riders=[];H_.back=was;H_.speed=sp;undo();land.peopleFar=far;s.shot(null);s.hold(false);await s.wait(.15);await s.fade(0)}
 // A torch in his left hand.
 const FIRE=new THREE.MeshBasicMaterial({color:'#ffb04e',fog:false}),STICK=new THREE.CylinderGeometry(.03,.02,.66,6).translate(0,.2,0),RAG=new THREE.CylinderGeometry(.05,.036,.16,7).translate(0,.52,0),BARK=new THREE.MeshStandardMaterial({color:'#6b4c35',roughness:1})
 const torch=(s,q,light=0)=>{const a=s.add(new THREE.Group()),k=new V(),lens=window.feel.camera;a.add(new THREE.Mesh(STICK,BARK),new THREE.Mesh(RAG,FIRE));let next=0;const own=light?{p:new V(),color:'#ffa050',k:light}:null,top=new V(),drop=()=>{a.removeFromParent();if(own&&land.torch_===own)land.torch_=null;off()},off=s.tick(dt=>{if(q.gone_||!q.bone||q.dead!==undefined&&q.dead>.5){drop();return}q.bone.handL.getWorldPosition(k);if(own){own.p.set(k.x,k.y+.5,k.z);if(lens.position.distanceTo(k)<30)land.torch_=own;else if(land.torch_===own)land.torch_=null}a.position.copy(k);a.visible=q.shown!==false;const far=lens.position.distanceTo(k);if(a.visible&&far<46&&(next-=dt)<=0){next=far<20?.05:.11;fx.flame(top.set(k.x,k.y+.56,k.z),.05,{color:'#ff8a3c',core:'#ffe2a8',size:far<20?.34:.46,rate:24})}});return a}

 // ================= 2 · the horses =================
 const horses=async s=>{
  await s.enter(...at(ROAD.a,8.6),ROAD.a);const H_=host(s);H_.speed=14;setGates(s);crew(s);doors(s);watch(s);guard(s,ROAD,s.again||s.part===2&&!s.fresh?1:0);const G=s.gates.road,men=[];music.set('battle');s.tell('Stop the horses',WHY.road[G.what]);let count=0
  const come=(d,sides,at_)=>sides.map((side,i)=>rider(s,ROAD,{d:d+1.4*(i%2===0),side,coat:i+at_,fire:i===1}))
  const first=come(92,[-2.4,-.3,1.4],0),second=come(142,[-1.7,.9,2.6],1),all=[...first,...second];H_.take(ROAD,14)
  if(G.what==='stakes'){(async()=>{await s.until(()=>first[1].d<36.5);if(P.dead)return;s.hold(true);s.shot({pitch:5,yaw:deg(ROAD.a)-58,distance:10.5,at:spot(ROAD,R+3.6,.4,.1),ahead:0,fog:[60,130],cut:true,low:true,play:true});await s.until(()=>first[1].state==='crash');await s.wait(1.75);s.shot(null);s.hold(false)})().catch(()=>{})}
  const joins=p=>{count++;p.then(e=>{if(e){men.push(e);if(!e.lieing_&&e.dead===undefined)walkIn(s,e,ROAD,G)}}).catch(()=>{}).finally(()=>count--)}
  if(G.what==='stakes')for(const o of all)o.on=o=>{if(first.includes(o)&&o.d<R+4.4){o.on=null;joins(crash(s,o))}else if(second.includes(o)&&o.d<R+9+rnd(0,1.5)){o.on=null;joins(shy(s,o))}}
  if(G.what==='fire'){
   s.use({x:at(ROAD.a,R-3.4,3)[0],z:at(ROAD.a,R-3.4,3)[1],r:2.8,label:'Light the straw',when:()=>G.t<0,act:async()=>G.light()})
   for(const o of all)o.on=o=>{if(G.up()&&o.d>R&&o.d<R+10.5){o.on=null;o.hot=o.d<R+6.4;joins(o.d<R+6.4?crash(s,o):shy(s,o))}else if(o.d<R-1){through(s,o,men)}}}
  if(G.what==='bows'){
   const alive=l=>l.filter(o=>o.up&&o.state==='run'),lead=l=>k=>{const a=alive(l)[0]||l[0];return spot(ROAD,Math.max(8,a.d-NIGHT.pace*k),0)},hit=l=>n=>{for(const o of alive(l).slice(0,n))joins(crash(s,o))}
   for(const o of all)o.on=o=>{if(o.d<R-1&&o.state==='run')through(s,o,men)}
   ;(async()=>{for(const l of [first,second]){await s.until(()=>l[0].d<62);await volley(s,G,lead(l),hit(l),2);await s.wait(.1)}})().catch(()=>{})}
  await s.until(()=>all.every(o=>o.state!=='run'&&o.state!=='through')&&!count&&!s.alive(men).length);music.set(null);await quiet(s)}
 // On foot, through what is left open.
 const walkIn=(s,e,g,G)=>{const gap=G.what==='stakes'&&!G.broken;e.blind_=true;e.aware=false;const steps=gap?[[R+4,2.5],[R-3,2.4]]:[[R+3,rnd(-2,2)],[R-3.5,rnd(-2,2)]];let i=0;e.patrol=function(dt){if(this.move)return this.tick(dt);if(G.what==='fire'&&G.up()&&out(g,this.pos)[0]>R+1.5){this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},g.a+PI,.2);return}
   const [d,side]=steps[i],[x,z]=at(g.a,d,side),a=x-this.pos.x,b=z-this.pos.z,l=Math.hypot(a,b);if(l<.7||this.blockedFor>1.4){this.blockedFor=0;if(++i>=steps.length){wild(s,this,G.share);return}}this.locomote(dt,{dir:new V(a/l,0,b/l),speed:3.2,run:1,sneak:0},undefined,.2)}
  const off=s.tick(()=>{if(e.dead!==undefined||e.gone_){off();return}if(e.aware){off();wild(s,e,G.share)}});return e}
 // How many of them the night has taken so far: that many mounds are on the rise afterwards.
 const lost=s=>{const n=crew(s).filter(e=>e.dead!==undefined).length;state.flags.night={...state.flags.night,fallen:Math.max(n,state.flags.night?.fallen||0)}}
 const quiet=async s=>{s.tell('','');await s.wait(1.2);for(const e of crew(s))if(e.dead===undefined)e.hp=Math.min(e.max,e.hp+1.5);lost(s);P.hp=Math.min(P.maxHp,P.hp+P.maxHp*.35);await s.wait(1.4)}

 // ================= 3 · the hill =================
 // On fire he runs on for a little, and then he does not.
 const burns=(s,e)=>{if(e.burns_||e.dead!==undefined)return;e.burns_=true;const kit=land.knees.kit,T=rnd(.9,1.9),a=e.yaw+rnd(-.9,.9),off=s.tick(dt=>{if(e.gone_||e.dead>3.2){off();return}fx.flame(new V(e.pos.x,e.pos.y+(e.dead===undefined?1.1:.25),e.pos.z),dt,{color:'#ff7a32',core:'#ffe2a8',size:e.dead===undefined?.85:.5,rate:20})});sfx.play('soot_hum',{at:e,volume:.4,rate:1.4})
  kit.act(e,[{t:.16,held:1,legs:0,lean:-.12,hl:[.34,1.72,.18],hr:[-.34,1.76,.12],wl:1,wr:1},{t:.5,hl:[.42,1.5,.36],hr:[-.3,1.84,0],side:.2},{t:.9,hl:[.26,1.8,.1],hr:[-.44,1.44,.36],side:-.2},{t:3,lean:.4}],[],()=>{});e.patrol=function(dt){this.locomote(dt,{dir:new V(Math.sin(a),0,Math.cos(a)),speed:3.6,run:1,sneak:0},undefined,.2)};e.aware=false
  s.wait(T).then(()=>{if(e.dead===undefined){kit.act(e,[{t:.1,held:0,wl:0,wr:0}],[],()=>land.knees.cast.get(e)?.off());e.hp=.1;e.die(new V(-Math.sin(a),0,-Math.cos(a)),false)}}).catch(()=>{})}
 const crowd=async s=>{
  await s.enter(...at(HILL.a,8.6),HILL.a);const H_=host(s);H_.speed=14;setGates(s);crew(s);doors(s);watch(s);guard(s,HILL);const G=s.gates.hill,g=HILL,men=[];s.tell('Defend the hill gate',WHY.hill[G.what]);await s.wait(1.6);music.set('battle');H_.take(HILL,26)
  const n=NIGHT.crowd;for(let i=0;i<n;i++){const [x,z]=at(g.a,56+1.9*Math.floor(i/3)+rnd(-.5,.5),(i%3-1)*1.9+rnd(-.4,.4)),e=s.foe(i%5===2?'Spearman':i%5===4?'Duelist':'Recruit',x,z,{yaw:g.a+PI,group:'the hill',danger:0,hp:i%5===4?2.4:1.6});e.rank={...e.rank,skilled:false};if(i%2===0)torch(s,e);e.k_=i;e.in_=false;men.push(e)
   e.blind_=true;const sway=(i%3-1)*1.5+rnd(-.4,.4);e.patrol=function(dt){if(this.move)return this.tick(dt);const [d,side]=out(g,this.pos),stand=()=>this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},g.a+PI,.2)
    if(G.what==='fire'&&G.up()&&d>R+3.2&&d<R+7+.5*(i%3))return stand()
    let want=sway;if(G.what==='stakes'&&!G.broken&&d>R-2.5){want=2.45;if(d<R+6.5&&d>R+3.6&&!this.goes_){if(men.filter(o=>o.dead===undefined&&(o.goes_||o.in_)).length>=NIGHT.inside)return stand();this.goes_=true}}
    if(d<R-3.4||this.blockedFor>2.2){this.in_=true;this.blockedFor=0;wild(s,this);return}
    const [tx,tz]=at(g.a,d-2.4,side+clamp(want-side,-1.4,1.4)),a=tx-this.pos.x,b=tz-this.pos.z,l=Math.hypot(a,b);this.locomote(dt,{dir:new V(a/l,0,b/l),speed:4+.25*(i%3),run:1,sneak:0},undefined,.2)}}
  const off=s.tick(()=>{for(const e of men)if(e.dead===undefined&&!e.gone_){if(e.aware&&!e.in_){e.in_=true;wild(s,e)}if(G.hot&&G.hot(...out(g,e.pos))&&!e.in_)burns(s,e)}})
  if(G.what==='fire')s.use({x:at(g.a,R-3.4,3)[0],z:at(g.a,R-3.4,3)[1],r:2.8,label:'Light the straw',when:()=>G.t<0,act:async()=>G.light()})
  if(G.what==='bows')(async()=>{for(const d of [44,34,26]){const ahead=()=>men.filter(e=>e.dead===undefined&&!e.in_).sort((a,b)=>out(g,a.pos)[0]-out(g,b.pos)[0]);await s.until(()=>!ahead().length||out(g,ahead()[0].pos)[0]<d+6);if(!ahead().length)return
     await volley(s,G,k=>{const e=ahead()[1]||ahead()[0];return e?spot(g,Math.max(R,out(g,e.pos)[0]-3.6*k)):spot(g,30)},n=>{for(const e of ahead().slice(0,n)){e.hp=.1;e.struck(4,spot(g,R),{pierce:true})}},3)}})().catch(()=>{})
  await s.done(men);off();music.set(null);await quiet(s)}

 // ================= 4 · the tree =================
 const tree=(s,x,z,yaw)=>{const b=s.build(x,z,yaw,b=>{b.add(new THREE.CylinderGeometry(.27,.31,6.2,12).rotateX(PI/2),'#5d4836',0,0,0);b.add(new THREE.CylinderGeometry(.33,.33,.5,12).rotateX(PI/2),'#55534f',0,0,3.05);b.add(new THREE.ConeGeometry(.33,.42,12).rotateX(PI/2),'#6b6964',0,0,3.5);for(const q of [-2.1,0,2.1])b.add(new THREE.TorusGeometry(.32,.035,5,14),'#a89468',0,0,q);for(const q of [-1.4,1.2,2.4])b.add(new THREE.CylinderGeometry(.05,.08,.4,6),'#4c3b2d',.24,.2,q,[0,0,-.9])});world.release(b.owner_);return {b,put:mover(b),x,z,yaw,y:H(x,z)+1.04}}
 const SLOTS=[[.66,2.1],[-.66,2.1],[.66,0],[-.66,0],[.66,-2.1],[-.66,-2.1]]
 const bearers=(s,T,only)=>SLOTS.map(([u,w],i)=>{
  const c=Math.cos(T.yaw),n=Math.sin(T.yaw),x=T.x+c*u+n*w,z=T.z-n*u+c*w,e=only?s.person({x,z,yaw:T.yaw,look:soldier(i%2?'Recruit':'Duelist'),work:'Idle_Loop'}):s.foe('Recruit',x,z,{yaw:T.yaw,group:'the tree',danger:0,hp:1.1,look:soldier(i%2?'Recruit':'Duelist')});if(only){puppet(e,T.yaw);e.always=e.unseen_=true;e.fx.gone.value=0}else e.rank={...e.rank,skilled:false};e.draw(false);if(only)T.put(T.x,T.y,T.z,T.yaw);const k=u>0?-1:1;land.knees.kit.act(e,[{t:.2,held:1,legs:only?1:0,lean:.1,wl:1,wr:1,hl:k<0?[-.28,1.04,.42]:[.52,1,.1],hr:k<0?[-.52,1,.1]:[.28,1.04,.42]}],[],()=>{});e.slot_=[u,w];return e})
 const ram=async s=>{
  await s.enter(...at(FIELD.a,8.6),FIELD.a);const H_=host(s);H_.speed=14;setGates(s);crew(s);const D=doors(s);D.k=Math.max(D.k,.75);D.down=false;watch(s);guard(s,FIELD);const G=s.gates.field,g=FIELD;s.tell('Kill the men with the tree',WHY.field[G.what]);await s.wait(1.4);music.set('battle');H_.take(FIELD,16)
  // The way it goes: through the gate, past the fire, and then straight at the door.
  let down_=false;const turn=[X-5.2,Z+4.6],end=[D.at.x+D.f.x*5.1,D.at.z+D.f.z*5.1],path=[at(g.a,58),at(g.a,R-3),turn,end],[x0,z0]=path[0],T=tree(s,x0,z0,g.a+PI),men=bearers(s,T),guards=[]
  for(let i=0;i<6;i++){const [x,z]=at(g.a,52-2.6*Math.floor(i/2),(i%2?1:-1)*(2.6+.4*i)),e=s.foe(i===5?'Heavy':i%3===1?'Spearman':'Recruit',x,z,{yaw:g.a+PI,group:'the field',danger:0,hp:i===5?4:2});e.rank={...e.rank,skilled:i===5};guards.push(e);if(i<4){if(i%2)torch(s,e);walkIn(s,e,g,G);continue}
   const k=i===4?-1:1;torch(s,e,k>0?1.5:0);e.blind_=true;e.aware=false;e.patrol=function(dt){if(this.move)return this.tick(dt);if(down_){wild(s,this);return}const c=Math.cos(T.yaw),n=Math.sin(T.yaw),x=T.x+c*1.75*k+n*2.6,z=T.z-n*1.75*k+c*2.6,a=x-this.pos.x,b=z-this.pos.z,l=Math.hypot(a,b);this.locomote(dt,{dir:l>.25?new V(a/l,0,b/l):this.dir,speed:l>.25?Math.min(3.4,l*2.2):0,run:l>2?1:0,sneak:0},l>.6?undefined:T.yaw,.2)}
   const go=s.tick(()=>{if(e.dead!==undefined||e.gone_){go();return}if(e.aware&&!e.in_){e.in_=true;go();wild(s,e)}})}
  let i=1,stage='walk',hold=0,beat=1.2,swing_=0;const carriers=()=>men.filter(e=>e.dead===undefined&&!e.gone_&&!e.aware&&!e.burns_)
  for(const e of men){e.blind_=true;e.patrol=function(dt){if(this.move)return this.tick(dt);this.locomote(dt,{dir:new V(Math.sin(T.yaw),0,Math.cos(T.yaw)),speed:stage==='walk'?NIGHT.ram:0,run:0,sneak:0},T.yaw,.25)}}
  const fallen=()=>{down_=true;for(const e of carriers()){e.in_=true;wild(s,e)}let k=0;const y0=T.y;s.until(dt=>{k=Math.min(1,k+dt/.32);T.y=y0-(y0-H(T.x,T.z)-.32)*k*k;T.put(T.x,T.y,T.z,T.yaw);return k>=1}).then(()=>{sfx.play('thump',{at:{pos:new V(T.x,0,T.z)},volume:1.4,rate:.4,near:20,range:90});fight.shake=Math.max(fight.shake,.2);for(let j=0;j<5;j++)fx.burst(new V(T.x+Math.sin(T.yaw)*(j-2)*1.2,T.y,T.z+Math.cos(T.yaw)*(j-2)*1.2),{count:9,color:'#7c715c',speed:2,up:.7,fall:2})}).catch(()=>{});s.tell('Kill the rest of them','')}
  const off=s.tick(dt=>{
   if(down_)return;const alive=carriers();for(const e of men)if(e.aware&&!e.in_&&e.dead===undefined){e.in_=true;wild(s,e)}
   const [d,side]=out(g,{x:T.x,z:T.z});if(G.what==='fire'&&G.hot(d,side))for(const e of [...alive])if(Math.random()<dt*2.4)burns(s,e)
   if(alive.length<3){fallen();return}
   if(stage==='walk'){
    if(G.what==='stakes'&&!G.broken&&d<R+6.6){hold+=dt;if(hold<11){if(Math.random()<dt*2.2){const e=pick(alive.slice(0,2));sfx.play('wood',{at:e,volume:.8,rate:.7});fx.burst(spot(g,R+2.6,rnd(-2,1),.7),{count:6,color:PALE,speed:2.6,up:1,fall:6})}return pin(dt,true)}G.split()}
    const [x,z]=path[i],a=x-T.x,b=z-T.z,l=Math.hypot(a,b),want=Math.atan2(a,b),e=Math.atan2(Math.sin(want-T.yaw),Math.cos(want-T.yaw));T.yaw+=clamp(e,-dt*.75,dt*.75);const v=NIGHT.ram*(alive.length/6*.5+.5)*(Math.abs(e)>.5?.35:1)*dt;T.x+=a/l*v;T.z+=b/l*v;if(l<.5&&++i>=path.length){stage='door';T.yaw=Math.atan2(-D.f.x,-D.f.z);s.tell('Kill the men with the tree','They are breaking the door.');D.show()}}
   else if((beat-=dt)<=0){beat=NIGHT.blow[0];swing_=1e-3}
   if(swing_){swing_+=dt/1.15;if(swing_>=1)swing_=0}
   pin(dt)})
  let struck=false
  const pin=(dt,wait)=>{const q=swing_,k=q<.55?-1.15*smooth(q/.55):q<.72?-1.15+2.35*Math.pow((q-.55)/.17,2):1.2*(1-smooth((q-.72)/.28)),n=Math.sin(T.yaw),c=Math.cos(T.yaw),o=stage==='door'?k:0;if(q>.72&&!struck){struck=true;D.hit(NIGHT.blow[1])}if(q<.5)struck=false
   T.y=H(T.x,T.z)+1.04+(stage==='walk'&&!wait?.03*Math.sin(s.t*8):0);T.put(T.x+n*o,T.y,T.z+c*o,T.yaw)
   for(const e of carriers()){const [u,w]=e.slot_,x=T.x+c*u+n*(w+o),z=T.z-n*u+c*(w+o);e.pos.x+=(x-e.pos.x)*Math.min(1,dt*9);e.pos.z+=(z-e.pos.z)*Math.min(1,dt*9);e.sure=null}}
  if(G.what==='fire')s.use({x:at(g.a,R-3.4,3)[0],z:at(g.a,R-3.4,3)[1],r:2.8,label:'Light the straw',when:()=>G.t<0,act:async()=>G.light()})
  if(G.what==='bows')(async()=>{for(const d of [46,37,28]){await s.until(()=>down_||out(g,{x:T.x,z:T.z})[0]<d);if(down_)return;await volley(s,G,k=>spot(g,Math.max(R,out(g,{x:T.x,z:T.z})[0]-NIGHT.ram*k)),n=>{for(const e of carriers().slice(0,n)){e.hp=.1;e.struck(4,spot(g,R),{pierce:true})}},2)}})().catch(()=>{})
  await s.until(()=>down_&&!s.alive(men).length&&!s.alive(guards).length);off();music.set(null);s.bar(null);D.seen=false;await quiet(s)}

 // ================= 5 · the door =================
 const last=async s=>{
  await s.enter(X+3,Z+3,PI*1.25);const H_=host(s);H_.speed=14;setGates(s);crew(s);const D=doors(s);D.k=Math.max(D.k,.8);D.down=false;watch(s);for(const [i,e] of crew(s).entries())post(s,e,X+4.4+1.6*Math.sin(i*2.2)-1.1*(i%3),Z+4.4+1.6*Math.cos(i*2.2)-1.1*((i+1)%3),PI*1.25,1)
  for(const g of GATES)s.gates[g.id].split?.();s.tell('Defend the door of the hall','They come from everywhere now.');D.show();await s.wait(2);music.set('battle');const men=[];let axes=0
  // The first ones of a wave (door) go straight for the door. Most of the others come for you.
  const wave=(g,l,door=1)=>l.forEach((k,i)=>{const [x,z]=at(g.a,33+1.8*i,(i-1)*1.6),e=s.foe(k,x,z,{yaw:g.a+PI,group:'the last',danger:0});e.rank={...e.rank,skilled:k==='Duelist'&&i===1};men.push(e);if(i%2===0)torch(s,e);H_.take(g,3);i<door?enters(s,e,g,axes++):walkIn(s,e,g,{share:.28})}),few=n=>s.until(()=>s.alive(men).length<n)
  // Through the gate first, then to the door.
  const enters=(s,e,g,n)=>{e.blind_=true;s.sends(e,...at(g.a,R-3,rnd(-1.5,1.5)),{speed:3.5,run:1,near:1});s.until(()=>e.there||e.aware||e.dead!==undefined).then(()=>{if(e.dead!==undefined)return;if(e.aware)wild(s,e);else breaker(s,e,n)}).catch(()=>{})}
  wave(ROAD,['Recruit','Duelist','Recruit','Spearman'],2);await s.wait(5);wave(FIELD,['Recruit','Recruit','Duelist','Recruit']);await few(5);wave(HILL,['Recruit','Heavy','Duelist','Recruit','Spearman']);await s.wait(5);await few(5)
  wave(FIELD,['Recruit','Duelist','Recruit']);wave(ROAD,['Recruit','Duelist','Spearman']);await s.wait(5);await few(4);s.tell('Defend the door of the hall','These are the last of them.');for(const g of GATES)wave(g,['Recruit','Duelist','Recruit'])
  await s.done(men);music.set(null);s.bar(null);D.seen=false;await quiet(s)}

 // ================= 6 · him, and the morning =================
 const duel=async s=>{
  await s.enter(...at(ROAD.a,4.6),ROAD.a);const H_=host(s);H_.speed=14;setGates(s);crew(s);doors(s);lost(s);for(const g of GATES)s.gates[g.id].split?.();s.tell('','')
  // His men come in with their torches and do nothing. Yours go back to the wall of the hall.
  const men=[...Array(9)].map((_,i)=>{const g=GATES[i%3],j=Math.floor(i/3)-1,[x,z]=at(g.a,30+1.4*i),q=s.person({x,z,yaw:g.a+PI,look:soldier(i%3?'Recruit':'Duelist'),work:'Idle_Torch_Loop'}),a=g.a+(j||.12)*.4,to=[X+Math.sin(a)*(10.4+.5*(j===0)),Z+Math.cos(a)*(10.4+.5*(j===0))];q.always=q.unseen_=true;torch(s,q);strolls(q,[at(g.a,R-4,j*1.5),to],{speed:1.7,then:q=>{q.goal=Math.atan2(X-q.pos.x,Z-q.pos.z);q.yaw=q.goal}});return q})
  crew(s).filter(e=>e.dead===undefined).forEach((e,i)=>post(s,e,...at(PI*.25+(i-3)*.13,8.8+.7*(i%2)),PI*1.25,0))
  const look=dressed('Pride',{}),h=rider(s,ROAD,{d:46,side:0,coat:3,v:3.4,look:{...look,lite:true}});await s.wait(1);await s.until(()=>{h.want=clamp((h.d-10.8)*1.1,0,3.4);return h.d<11.4});await s.wait(.5);h.on=null;await s.say('night_7')
  const [p]=await down(s,h,false);land.sender_='Pride';const e=land.bounty.come(p.x,p.z);land.sender_=undefined;if(!e)return morning(s,men,H_)
  // He led all of them here: a little more of him than of a samurai on the road.
  e.hp=e.max=Math.round(e.max*1.2);e.take_=.36;e.yaw=e.headYaw=e.goal=Math.atan2(P.pos.x-p.x,P.pos.z-p.z);s.off(()=>{if(e.dead===undefined)s.drop(e)})
  await s.until(()=>e.dead!==undefined||!fight.enemies.includes(e)||land.bounty.on?.e!==e);await s.until(()=>!land.lastcut?.on&&!land.busy&&!land.hud.talking&&!land.shot);await s.wait(.8);await morning(s,men,H_)}
 const morning=async(s,men,H_)=>{
  // Nobody tells them to go. They go.
  men.forEach((q,i)=>s.land.timers.push({t:.25*i+.4,r:()=>{if(!s.open||q.gone_)return;const g=GATES[i%3];strolls(q,[at(g.a,R-3,rnd(-1.5,1.5)),at(g.a,R+18,rnd(-4,4))],{speed:3.4,run:1,then:q=>s.gone(q)})}}))
  s.tell('They are leaving','');H_.speed=-7;let k=0;s.tick(dt=>{k+=dt;H_.gone=clamp((k-2)/7)});await s.wait(6.5);s.hold(true);await s.fade(1);H_.gone=1.1;for(const q of men)s.gone(q);for(const e of [...s.friends||[]])s.drop(e);s.after();await s.wait(.3);s.tell('','')
  // ---- everybody looks to where it always came from ----
  P.at(X+1.35,Z+.35,PI/2);P.sure=null;P.draw(false);land.alone=true;const l=[['old',1,-3.7,.9],['woman',0,-2.5,-.4],['man',2,-1.3,-1.9],['woman',2,-3.3,-2.5],['child',3,-2.6,-2],['hat',3,-1.5,1.7],['man',6,.5,-2.7],['hat',6,1.9,-1.9],['woman',5,-4.6,-1]].map(([k,i,x,z])=>{const q=puppet(s.person({name:'',x:X+x,z:Z+z,yaw:PI/2,look:k==='hat'?{...dress('hat',i),robe:TOWNS[i],unarmed:true}:dress(k,i)}),PI/2+rnd(-.12,.12));q.always=q.unseen_=true;return q}),boy=puppet(s.person({name:'',x:X+3.6,z:Z+.55,yaw:PI/2,look:son()}),PI/2);boy.always=boy.unseen_=true
  const eye=new V(X+.55,H(X,Z)+.75,Z);s.shot({pitch:3,yaw:0,distance:11.2,at:eye,ahead:0,fog:[30,90],cut:true,low:true});await s.wait(.4);sfx.play('bell',{at:P,volume:1});await s.fade(0);await s.wait(2.2);sfx.play('bell',{at:P,volume:.9});await s.wait(1.6);await s.say('night_8');await s.wait(1.5);await s.say('night_9');await s.wait(.5)
  // He knows where it is. Nobody looks at him.
  land.knees.kit.act(boy,[{t:.9,held:1,hr:[-.12,1.5,.7],wr:1,er:[-.8,-.3,0],look:0},{t:1.8,look:-.95},{t:7}],[],()=>{});await s.wait(3.3);await s.fade(1);for(const q of [...l,boy])s.gone(q)
  // ---- the ones who did not see it either ----
  const [gx,gz]=at(PI*1.03+(mounds()-1)*.0425,26.8);s.shot({pitch:3,yaw:328,distance:9.2,at:new V(gx,H(gx,gz)+.25,gz),ahead:0,fog:[24,80],cut:true,low:true});land.alone=false;await s.wait(.3);await s.fade(0);await s.wait(4);await s.fade(1);s.shot(null);s.place(X-1,Z+1,PI*1.25);s.hold(false);await s.wait(.2);s.fade(0).catch(()=>{});await s.wait(.6)}

 return {id:'lastnight',sin:'Pride',host:true,name:'The Last Village',title:'The last night',at:[X,Z],r:36,reach:31,leash:46,back:at(FIELD.a,24),text:'Go to the last village',why:'The only one he has not burned. Yet.',first:'Hold the last village first.',
  clear:[[X,Z,23],...GATES.flatMap(g=>[25,33,41,50,60].map((d,i)=>[...at(g.a,d),[7.5,7.5,8,8.5,9][i]]))],note:NOTE,points:2,coins:60,place,parts:[choose,horses,crowd,ram,last,duel]}
}
