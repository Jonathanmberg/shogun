// What fills the country between the places: things that watch you in the woods, people at work in the fields by lamplight,
// the leavings of a war, travellers on the road, and a fire in every land where you have cut somebody loose.
import * as THREE from 'three'
import {rand} from './world.js'
import {state,give,changed,save} from './state.js'
import {glyphs} from './ascii.js'
import {dress} from './people.js'
import {move} from './fighter.js'
import {lands,landAt,danger} from './territories.js'
import {spared} from './lonely.js'
const V=THREE.Vector3,PI=Math.PI,f=()=>state.flags,flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const hold=(clip,t)=>move([[900,clip,t,t]],{stay:true,grip:0,fade:.2})
export function life(land){
 const {map,fight,player:P,effects:fx}=land,W=()=>land.world,E=land.encounters,H=(x,z)=>W().height(x,z)
 const basic=(color,o={})=>glyphs(new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide,...o}),{cell:[.04,.065],space:'rest',gap:.4})
 const rough=(color,cell=[.04,.065])=>glyphs(new THREE.MeshStandardMaterial({color,roughness:1,side:THREE.DoubleSide}),{cell,space:'rest',gap:.35})
 const halo=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(.2,'#fff8');r.addColorStop(1,'#fff0');g.fillStyle=r;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})()
 const shine=(color,size,o=.5)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:halo,color,transparent:true,opacity:o,depthWrite:false,blending:THREE.AdditiveBlending}));s.scale.setScalar(size);return s}
 // Loose things that move belong to the place and go with it.
 const own=(c,...l)=>{for(const m of l)land.scene.add(m);const was=c.onLeave;c.onLeave=()=>{was?.();for(const m of l)land.scene.remove(m)}}
 const G={bird:new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([0,0,.1,.42,.02,-.06,0,0,-.12],3)),body:new THREE.SphereGeometry(.075,7,5).scale(1,1,2.1),orb:new THREE.OctahedronGeometry(.09,1),eye:new THREE.SphereGeometry(.028,6,5),strip:new THREE.PlaneGeometry(.13,.46).translate(0,-.23,0),lamp:new THREE.BoxGeometry(.2,.27,.2),cone:new THREE.ConeGeometry(.42,.24,12),sack:new THREE.SphereGeometry(.15,10,8),coat:new THREE.CylinderGeometry(.17,.36,.95,10,3,true)}
 G.bird.computeVertexNormals()
 const M={crow:rough('#6d7680'),bone:rough('#d8d0b4'),eye:new THREE.MeshBasicMaterial({color:'#ffe9a0'}),paper:rough('#e6dfc6',[.03,.045]),lamp:basic('#ffcf8a')}
 const S=[]
 const at=(c,a,r)=>[Math.sin(a)*r,Math.cos(a)*r]
 // A dead tree: a trunk that leans, and arms.
 const tree=(c,x,z,h=4.6,k=1)=>{c.at(x,z,k*2.4);const b=c.b;b.add(new THREE.CylinderGeometry(.13,.3,h,8),'#6a5b4c',0,h/2-.15,0,[.05*Math.sin(k*3),0,.06*Math.cos(k*5)],.5);for(let i=0;i<6;i++){const y=h*(.45+.1*i),L=1.7-.18*i,a=i*2.2+k;b.add(new THREE.CylinderGeometry(.025,.08,L,5).translate(0,L/2,0),'#5c4f43',0,y,0,[Math.cos(a)*.95,0,Math.sin(a)*.95],.4)}b.round(0,0,.32)}
 const bodies=(c,n,k,R=4)=>{for(let i=0;i<n;i++){const [x,z]=at(c,k+i*2.4,1.6+R*rand(k*9|0,i,3)),p=c.person({name:'',look:dress(i%3===2?'old':'man',i+k|0,i%2?{robe:'#4a4c55'}:{}),dx:x,dz:z,yaw:k+i*1.7,brave:true});p.bound=true;p.dead=9;p.play(hold('Death01',2.39))}}
 const stop=(p,clip,t)=>{p.bound=true;p.play(hold(clip,t));return p}

 // ---------------- the woods ----------------
 const KINDS={
  // Pairs of eyes, out where the light ends. They shut when you come closer.
  eyes(c,r){const l=[];for(let i=0;i<7;i++){const [x,z]=at(c,i*.9+r(1)*6,9+6*r(10+i)),g=new THREE.Group(),y=H(c.X+x,c.Z+z)+.5+1.3*r(20+i);for(const s of [-.065,.065]){const m=new THREE.Mesh(G.eye,M.eye);m.position.x=s;g.add(m)}g.position.set(c.X+x,y,c.Z+z);g.t=r(30+i)*6;l.push(g)}own(c,...l)
   c.tick(dt=>{for(const g of l){g.t+=dt;const d=flat(g.position,P.pos);g.visible=d>7.5&&g.t%5.2>.16&&!(g.t%11>8.6);g.rotation.y=Math.atan2(P.pos.x-g.position.x,P.pos.z-g.position.z)}})},
  // Small cold lights. They keep their distance, and lead a little way.
  wisps(c,r){const l=[];for(let i=0;i<5;i++){const g=new THREE.Group(),col=i%2?'#8fe0c8':'#a9c8ff';g.add(new THREE.Mesh(G.orb,basic(col)),shine(col,1.7,.5));g.a=i*1.26;g.r=2.4+3.4*r(i+4);g.k=r(i+9)*6;g.off=new V();const p=new V(c.X,H(c.X,c.Z)+1,c.Z);g.position.copy(p);if(i<2)c.b.lamps.push({p:g.position,color:col});l.push(g)}own(c,...l)
   c.tick((dt,t)=>{for(const g of l){g.a+=dt*.22;const x=c.X+Math.sin(g.a)*g.r,z=c.Z+Math.cos(g.a)*g.r,d=new V(x-P.pos.x,0,z-P.pos.z),far=d.length();if(far<5.5)g.off.addScaledVector(d.normalize(),dt*3.4);else g.off.multiplyScalar(1-dt*.35);g.position.set(x+g.off.x,H(x,z)+1.1+.4*Math.sin(t*.9+g.k),z+g.off.z);g.children[1].material.opacity=.38+.2*Math.sin(t*2.3+g.k)}})},
  // Straw dolls nailed to a tree, a long iron nail through each.
  dolls(c,r){tree(c,0,0,5,r(1)*4);const b=c.b;for(let i=0;i<9;i++){const a=i*2.05,y=.8+.32*i%2.4,R=.3;b.frame(c.X,c.Z,a);b.add(new THREE.CylinderGeometry(.05,.065,.3,7),'#b59e63',0,y,R,[0,0,.1*Math.sin(i)]);b.add(new THREE.SphereGeometry(.065,8,6),'#c4ae72',0,y+.2,R);b.add(new THREE.CylinderGeometry(.025,.025,.32,5).rotateZ(PI/2),'#a58f58',0,y+.07,R);b.add(new THREE.CylinderGeometry(.012,.012,.2,5).rotateX(PI/2),'#aab4b8',0,y+.03,R+.07)}
   for(let i=0;i<5;i++){const [x,z]=at(c,r(40+i)*6.28,1.2+r(50+i)*2);c.at(x,z,i*2).add(new THREE.CylinderGeometry(.05,.065,.3,7).rotateZ(PI/2),'#8f7c4c',0,.07,0)}for(const s of [-1,1])c.at(s*1.1,1.1,0).lamp(0,.12,0,'#ffb070')},
  // Stone children in red bibs, a candle by some of them. One has been turned to the wall.
  jizo(c,r){const n=5+Math.floor(r(1)*4);for(let i=0;i<n;i++){const x=(i-(n-1)/2)*.78;c.at(x,.25*Math.sin(i*1.4),i===Math.floor(r(2)*n)?PI:0);const b=c.b,h=.42+.1*r(i+5);b.add(new THREE.CylinderGeometry(.13,.19,h,9),'#8a8982',0,h/2,0,[0,0,.08*Math.sin(i*2)],.4);b.add(new THREE.SphereGeometry(.125,10,8),'#97958d',0,h+.09,0);b.add(new THREE.CylinderGeometry(.135,.19,.14,9,1,true),'#a3271f',0,h-.05,.01);if(r(i+20)<.45)b.lamp(.02,.1,.36,'#ffb070')}for(let i=0;i<4;i++)c.at(-2+i*1.3,1.5+r(60+i),0).cairn(.35);tree(c,-2.8,-2.2,4.2,r(3)*5)},
  // Paper strips on a rope between two trees. They move when nothing else does.
  charms(c,r){tree(c,-2.3,0,4.4,1);tree(c,2.3,.2,4.8,2);c.at(-1.3,.9,0).lamp(0,.12,0,'#ffb070');c.at(0,0,0).add(new THREE.CylinderGeometry(.05,.05,4.7,6).rotateZ(PI/2),'#a89468',0,2.05,.1);const l=[];for(let i=0;i<11;i++){const m=new THREE.Mesh(G.strip,M.paper);const x=c.X-2+i*.4;m.position.set(x,H(c.X,c.Z)+2,c.Z+.12);l.push(m)}own(c,...l);c.tick((dt,t)=>l.forEach((m,i)=>{m.rotation.x=.35*Math.sin(t*1.3+i*.8);m.rotation.y=.5*Math.sin(t*.7+i)}))},
  // Crows. They let you come close, once.
  crows(c,r){if(r(1)<.6)tree(c,0,0,4.6,r(2)*5);else bodies(c,2,r(2)*6,1.2);const l=[];for(let i=0;i<9;i++){const g=new THREE.Group(),a=new THREE.Mesh(G.bird,M.crow),q=new THREE.Mesh(G.bird,M.crow);q.scale.x=-1;g.add(a,q,new THREE.Mesh(G.body,M.crow));const [x,z]=at(c,i*.7+r(3)*6,.9+2.4*r(i+5));g.position.set(c.X+x,H(c.X+x,c.Z+z)+.1,c.Z+z);g.rotation.y=r(i+15)*6;g.w=[a,q];g.k=r(i+30)*6;a.rotation.z=-1.2;q.rotation.z=1.2;l.push(g)}own(c,...l);let up=false
   c.tick((dt,t)=>{if(!up&&l.some(g=>flat(g.position,P.pos)<(P.crouch?3:6.5))){up=true;l.forEach((g,i)=>{const d=g.position.clone().sub(P.pos).setY(0).normalize();g.v=new V(d.x*(3+i%3)+Math.sin(g.k)*2,3.2+1.6*Math.sin(i*1.7)**2,d.z*(3+i%3)+Math.cos(g.k)*2);g.wait=i*.045})}
    for(const g of l){if(!g.v){g.position.y+=0;g.rotation.x=.25*Math.max(0,Math.sin(t*2+g.k*3));continue}if((g.wait-=dt)>0)continue;g.rotation.x=0;g.position.addScaledVector(g.v,dt);g.rotation.y=Math.atan2(g.v.x,g.v.z);const w=Math.sin(t*19+g.k)*.95;g.w[0].rotation.z=w;g.w[1].rotation.z=-w;g.visible=g.position.y<34}})},
  // A line of lanterns, walking. Nobody is carrying them.
  procession(c,r){const l=[],a0=r(1)*6.28,d=new V(Math.sin(a0),0,Math.cos(a0));for(let i=0;i<9;i++){const g=new THREE.Group();g.add(new THREE.Mesh(G.lamp,basic('#a8c7ff',{transparent:true})),shine('#8fb4ff',1.8,.4));g.position.set(c.X,H(c.X,c.Z)+1.4,c.Z);if(i%4===0)c.b.lamps.push({p:g.position,color:'#8fb4ff'});l.push(g)}own(c,...l);let k=1
   c.tick((dt,t)=>{const near=l.some(g=>flat(g.position,P.pos)<6.5);k+=((near?0:1)-k)*Math.min(1,dt*(near?3:.25));l.forEach((g,i)=>{const s=((t*.75+100-i*1.7)%44)-22,x=c.X+d.x*s+d.z*1.6*Math.sin(s*.22),z=c.Z+d.z*s-d.x*1.6*Math.sin(s*.22);g.position.set(x,H(x,z)+1.35+.06*Math.sin(t*3+i),z);const o=k*Math.min(1,(22-Math.abs(s))/5);g.visible=o>.03;g.children[0].material.opacity=o;g.children[1].material.opacity=.4*o})})},

  // ---------------- the fields ----------------
  // They face away from you. Look somewhere else, and they do not.
  scarecrows(c,r){const l=[],n=4+Math.floor(r(1)*4);c.at(1.7,-.4,0).lamp(0,.16,0,'#ffcf8a');for(let i=0;i<n;i++){const x=(i%3-1)*3.4+r(i+5)-.5,z=(Math.floor(i/3)-.8)*3.6+r(i+9);c.at(x,z,0).post(0,0,1.75,.045,'#5a4a3a');const g=new THREE.Group(),arm=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,1.45,6).rotateZ(PI/2),rough('#6a553f')),coat=new THREE.Mesh(G.coat,rough(['#6b7361','#7a5f5a','#5b6574'][i%3])),head=new THREE.Mesh(G.sack,M.bone),hat=new THREE.Mesh(G.cone,rough('#8a7a54'));arm.position.y=1.32;coat.position.y=1.02;head.position.y=1.66;hat.position.y=1.83;g.add(arm,coat,head,hat);for(const s of [-1,1]){const w=new THREE.Mesh(new THREE.PlaneGeometry(.44,.4),coat.material);w.position.set(s*.45,1.14,0);g.add(w)}for(const s of [-.055,.055]){const e=new THREE.Mesh(G.eye,new THREE.MeshBasicMaterial({color:'#0b0b0b'}));e.position.set(s,1.68,.14);g.add(e)}g.position.set(c.X+x,H(c.X+x,c.Z+z),c.Z+z);g.rotation.y=r(2)*6.28+(r(i+20)-.5)*.4;l.push(g)}own(c,...l)
   c.tick(()=>{const q=window.feel?.cam?.forward?.(1),v=q||new V(Math.sin(P.yaw),0,Math.cos(P.yaw));for(const g of l){const d=new V(g.position.x-P.pos.x,0,g.position.z-P.pos.z);if(d.length()<26&&d.normalize().dot(v.clone().setY(0).normalize())<.1)g.rotation.y=Math.atan2(-d.x,-d.z)}})},
  // Rice on the racks, cut at night because the days are not theirs.
  harvest(c,r){for(let i=0;i<3;i++){c.at((i-1)*.3,(i-1)*2.6,.06*i);const b=c.b;for(const x of [-1.9,0,1.9])b.post(x,0,1.35,.05,'#5a4a3a');b.box(0,1.25,0,4.2,.06,.06,'#5a4a3a');for(let k=0;k<13;k++)b.add(new THREE.ConeGeometry(.17,.85,7).rotateX(PI),'#b59e63',-1.95+k*.325,.86,0,[.12*Math.sin(k*3),0,0],.5)}
   c.at(3,-1.2,0).poleLamp();for(const [i,q] of [[3.1,1.4],[-3.2,.6],[2.4,3]].entries()){const p=c.person({name:'',look:dress(['woman','man','old'][i],Math.floor(r(i)*9)),dx:q[0],dz:q[1],yaw:r(i+4)*6.28,work:i===1?'Fixing_Kneeling':'Interact',brave:false});void p}},
  // Two men, one lamp, a hole. They do not look up.
  diggers(c,r){for(let i=0;i<4;i++)c.at(-2.7+i*1.5,-1.7,.06*i).grave(.6+.2*r(i),'#6c6b66',.05);c.at(.4,.7,.3).add(new THREE.SphereGeometry(.85,10,6,0,6.3,0,PI/2).scale(1.3,.45,.8),'#5a4a3a',0,-.02,0,[0,0,0],.6);c.at(1.9,-.2,0).stoneLamp(true);c.person({name:'',look:dress('man',2),dx:-.7,dz:.6,yaw:1.3,brave:true,work:'Fixing_Kneeling'});c.person({name:'',look:dress('old',1),dx:1.2,dz:1.5,yaw:-2.4,brave:true,work:'Interact'});bodies(c,1,r(4)*6,1.4)},
  // She has been kneeling here since before you came.
  mourner(c,r){tree(c,1.7,-1.5,4.3,r(1)*4);c.at(0,-.5,0).grave(.95,'#7b7a74',.04);c.at(.8,-.4,0).lamp?.(0,.18,0,'#ffb070');const p=c.person({name:'',look:dress('woman',Math.floor(r(2)*5),{robe:'#c9c5ba'}),dx:0,dz:.9,yaw:PI,brave:true,work:'Fixing_Kneeling'});stop(p,'Fixing_Kneeling',.4)},
  // A family on the way to nowhere, round a fire no bigger than a hat.
  refugees(c,r){E.fireAt(c,c.X,c.Z,{size:.55});c.at(2.5,-1.6,r(1)*3).cart();c.at(-2.4,-1.4,.4).bags?.();['man','woman','child','old'].slice(0,3+Math.floor(r(2)*2)).forEach((k,i)=>{const a=r(3)*6+i*1.35,[x,z]=at(c,a,1.75);c.person({name:'',look:dress(k,Math.floor(r(i+5)*9)),dx:x,dz:z,yaw:a+PI,work:'Sitting_Idle_Loop'})})},

  // ---------------- what the war left ----------------
  battle(c,r){bodies(c,5,r(1)*6,4);c.at(-.6,.8,0).lamp(0,.1,0,'#ff8a3a');for(let i=0;i<13;i++){const [x,z]=at(c,r(i+3)*6.28,.8+r(i+20)*5);c.at(x,z,r(i+40)*6);if(i%4===0)c.b.post(0,0,2.2,.028,'#6a553f'),c.b.add(new THREE.ConeGeometry(.05,.28,5),'#aab4b8',0,2.3,0);else c.b.add(new THREE.CylinderGeometry(.012,.012,.75,4),'#a89468',0,.3,0,[.5*Math.sin(i*3),0,.5*Math.cos(i*2)])}
   for(let i=0;i<2;i++){const [x,z]=at(c,r(60+i)*6.28,3.4);c.at(x,z,r(70+i)*6).banner(['#7d2b27','#34508a'][i],3.1)}for(let i=0;i<3;i++){const [x,z]=at(c,i*2+r(80),2.5);fx.pool?.(c.X+x,H(c.X+x,c.Z+z),c.Z+z,.8)}},
  // Men going through the pockets of the dead. They have swords too.
  looters(c,r){bodies(c,3,r(1)*6,2);c.at(.5,1.4,0).lamp(0,.14,0,'#ffb070');c.at(1.7,-1.2,r(2)*3).cart();c.at(-2.2,1.2,.4).crates(2);const n=2+Math.floor(r(3)*2),g=c.group('loot:'+(c.X|0)+','+(c.Z|0),Array.from({length:n},(_,i)=>{const a=i*2.1+r(4)*6,[x,z]=at(c,a,2.1);return [danger(c.X,c.Z)>.4?['Duelist','Knife Thrower','Heavy'][i%3]:['Recruit','Duelist','Recruit'][i%3],x,z,{yaw:a+PI,facing:a+PI}]}),{again:1});void g},
  burnt(c,r){c.at(0,0,r(1)*6).house({w:5,d:4,h:2.3,ruin:.6,lit:false});const b=c.b;void b;for(let i=0;i<3;i++){const [x,z]=at(c,r(i+4)*6.28,3.8);c.at(x,z,0);c.b.lamps.push({p:new V(c.X+x,H(c.X+x,c.Z+z)+.3,c.Z+z),color:'#c8501a'})}let k=0;c.tick(dt=>{if((k-=dt)<0){k=.14;fx.burst(new V(c.X+(Math.random()-.5)*4,H(c.X,c.Z)+.5+Math.random(),c.Z+(Math.random()-.5)*3),{count:1,color:Math.random()<.35?'#ff7a2a':'#4a443f',speed:.25,up:.9,fall:-.7,life:2.8,size:.11})}})},
  // A gate with nothing behind it.
  gate(c,r){c.at(0,0,r(1)*6).torii(3,3.3,'#7c3a30');for(const s of [-1,1])c.b.stoneLamp?.call(c.at(s*2.6*Math.cos(r(1)*6),-s*2.6*Math.sin(r(1)*6),0),s>0);for(let i=0;i<5;i++)c.at((r(i+3)-.5)*4,(r(i+9)-.5)*4,i).cairn(.4+.3*r(i+14))},
  nets(c,r){for(let i=0;i<2;i++){c.at(0,i*2.5-1,.1).cloth(['#4d5f66','#59686c','#46565c'],4.4,2)}c.at(3.2,.6,r(1)*3).boat(4);c.person({name:'',look:dress('old',1),dx:-2.9,dz:.5,yaw:1.5,work:'Fixing_Kneeling'});c.at(-3.6,-1.4,0).poleLamp()}
 }
 // Every land keeps its own few, so none of them looks like the last.
 const SETS={forest:['eyes','wisps','dolls','jizo','charms','crows','procession','mourner','looters'],bamboo:['jizo','eyes','procession','charms','wisps'],
  plains:['scarecrows','harvest','crows','refugees','diggers','jizo','looters'],war:['battle','crows','looters','burnt','diggers','battle'],cedar:['dolls','eyes','procession','gate','wisps','looters'],blossom:['mourner','harvest','gate','scarecrows','refugees','looters'],shore:['nets','crows','diggers','wisps','refugees'],snow:['jizo','gate','mourner','eyes','crows'],west:['gate','scarecrows','battle','procession','burnt'],shogun:['gate','battle','crows']}
 // They fill what is left, so they are laid down last of all (game.js calls place()): nothing bigger has to look for ground between them.
 const placed=[],step=25,place=()=>{for(const n of [0,20])for(let i=0;i<map.width/step;i++)for(let j=0;j<map.depth/step;j++){
  const x=(i+.15+.7*rand(i,j,71+n))*step,z=(j+.15+.7*rand(i,j,72+n))*step;if(rand(i,j,73+n)>.8||map.height(x,z)<.7||placed.some(p=>Math.hypot(p.x-x,p.z-z)<31)||!E.ground(x,z,4,.25)||!E.clear_(x,z,0))continue
  const t=map.type(x,z),l=landAt(x,z).id,set=(t==='forest'||t==='bamboo')&&l!=='cedar'?SETS[t]:SETS[l]||SETS.plains,last=placed.filter(p=>Math.hypot(p.x-x,p.z-z)<100).map(p=>p.k)
  const list=set.filter(k=>!last.includes(k)),k=(list.length?list:set)[Math.floor(rand(i,j,74+n)*(list.length||set.length))];placed.push({x,z,k})}
 for(const p of placed){W().clearings.push({x:p.x,y:p.z,r:['eyes','wisps','procession','scarecrows'].includes(p.k)?1.5:4});land.add('life '+p.k+' '+(p.x|0)+','+(p.z|0),p.x,p.z,5,c=>KINDS[p.k](c,k=>rand(p.x|0,p.z|0,k)))}}
 land.life={placed,place,kinds:Object.keys(KINDS)}

 // ---------------- on the road ----------------
 // People going the other way: pilgrims behind one lamp, porters bent under what is not theirs.
 const lampOn=(c,p,color='#ffcf8a')=>{const g=new THREE.Group();g.add(new THREE.Mesh(G.lamp,M.lamp),shine(color,1.6,.45));own(c,g);const at_=new V();c.b.lamps.push({p:at_,color});c.tick(()=>{const h=(p.bone.handL||p.bone.spine003).getWorldPosition(at_);g.position.copy(h);g.position.y-=.12;g.visible=p.root.visible!==false})}
 const column=(kinds,o={})=>(c,ev)=>{const side=ev.a+PI/2+.25,d=[Math.sin(side),Math.cos(side)],pt=u=>[c.X+d[0]*u,c.Z+d[1]*u];let prev=null
  kinds.forEach((k,i)=>{const [x,z]=pt(-6-i*2),p=c.person({name:'',look:dress(k,Math.floor(Math.random()*9),o.look||{}),x,z,yaw:side,carry:o.carry&&i%2===0?'bundle':undefined,stride:1.15});if(!i){p.route=[pt(60),pt(130)];p.pause=0;lampOn(c,p)}else p.follow_=prev;prev=p});ev.done=true}
 E.types.push(['pilgrims',.2],['porters',.16],['robbed',.2],['ambush',.2])
 E.build.pilgrims=column(['hat','hat','hat','hat','hat'],{look:{robe:'#cfcabb',accent:'#8e4a3e'}})
 E.build.porters=column(['man','old','man','woman'],{carry:true})
 // A cart on its side and two men over the driver.
 E.build.robbed=(c,ev)=>{c.at(1.4,-.8,ev.a).cart();c.at(-1.8,-1,.5).crates(3);const q=c.person({name:'a carter',look:dress('man',Math.floor(Math.random()*9)),dx:0,dz:.6,yaw:ev.a,brave:true});q.kind_='man';stop(q,'Fixing_Kneeling',.4);const k=danger(c.X,c.Z)>.4?['Duelist','Heavy','Knife Thrower']:['Recruit','Duelist','Recruit']
  c.group(ev.gid,k.map((n,i)=>{const [x,z]=at(c,i*2.1+.4,1.9);return [n,x,z,{yaw:i*2.1+.4+PI,facing:i*2.1+.4+PI}]}),{again:0,reward:()=>{ev.done=true;E.build.thank(q,'man')}})}
 // An empty road, a bundle lying in it. They stand up out of the grass when you reach it.
 E.build.ambush=(c,ev)=>{c.at(0,0,ev.a).bags?.();c.at(.7,.5,0).crates(1);let sprung=false;const k=danger(c.X,c.Z)>.4?['Duelist','Spearman','Knife Thrower','Heavy']:['Recruit','Duelist','Recruit']
  c.tick(()=>{if(sprung||flat(P.pos,{x:c.X,z:c.Z})>4.2||land.busy||P.dead)return;sprung=true;const g=c.group(ev.gid,k.map((n,i)=>{const [x,z]=at(c,ev.a+i*6.28/k.length+.6,6);return [n,x,z,{}]}),{again:0,reward:()=>{ev.done=true;if(give('Linen Bandage'))land.hud.float('Linen Bandage')}});for(const e of g?.members||[]){e.aware=true;e.wait=.8+Math.random();fx.burst(e.pos.clone().setY(e.pos.y+.4),{count:16,color:'#8f9a80',speed:2,up:1,life:.7,size:.08})}})}

 // ---------------- a fire in every land ----------------
 // Free one village and somebody lights a fire outside it. Free more, and more of them come and sit down.
 const freed=l=>map.sites.filter(s=>['village','port'].includes(s.icon)&&landAt(s.x,s.y).id===l.id&&f()['free:'+s.name]).length
 const fires=[]
 for(const l of lands){if(l.id==='shogun')continue
  const v=map.sites.filter(s=>['village','port'].includes(s.icon)&&landAt(s.x,s.y).id===l.id&&s.name!=='Aoba Village'&&s.name!=='Hinata');let got=null
  for(const s of v){for(const R of [62,74,88,104,120])for(let k=0;k<24&&!got;k++){const a=k*.262+R,x=s.x+Math.sin(a)*R,z=s.y+Math.cos(a)*R;if(landAt(x,z).id===l.id&&E.ground(x,z,7,.12)&&map.sites.every(q=>Math.hypot(q.x-x,q.y-z)>q.r+16)&&land.defs.every(q=>Math.hypot(q.x-x,q.z-z)>q.r+11)&&spared(x,z,7))got={l,x,z,a:Math.atan2(s.x-x,s.y-z)}}if(got)break}
  if(!got)continue;fires.push(got);W().clearings.push({x:got.x,y:got.z,r:9});got.id='fire of '+l.id
  land.add(got.id,got.x,got.z,8,c=>{const n=freed(l);got.n=n;if(!n)return;const r=k=>rand(got.x|0,got.z|0,k),b=c.b
   E.fireAt(c,c.X,c.Z,{size:n>1?1:.75});const q=got.a,L=(u,w)=>[Math.cos(q)*u+Math.sin(q)*w,-Math.sin(q)*u+Math.cos(q)*w]
   c.at(...L(-5,-2.6),q+.6).shed(3.2,2.4,2.1,'#6d6450');c.at(...L(4.7,-2.8),q-.6).tent?.(3.2,2.6,1.9,'#6d6450');c.at(...L(-3,-4.8),q).crates(2);if(n>2){c.at(...L(4.9,1.6),q-PI/2).spears?.(5);c.at(...L(0,-6.2),q).cloth(['#4d5f56','#6b5a44','#5a4a52'],4,2.4)}
   const N=Math.min(10,3+n*2),kinds=['man','woman','old','child','man','woman','man','old','child','man'];for(let i=0;i<N;i++){const guard=n>1&&i%5===4,a=q+PI+(i-(N-1)/2)*(N>6?.62:.8),far=guard?6.4:i>5?3.5:2.35;const p=c.person({name:'',look:dress(guard?'man':kinds[i],Math.floor(r(i+3)*9),guard?{weapon:'spear',unarmed:false}:{}),dx:Math.sin(a)*far,dz:Math.cos(a)*far,yaw:guard?a:a+PI,brave:true,work:guard?'Idle_Torch_Loop':i>5?'Idle_FoldArms_Loop':'Sitting_Idle_Loop'});if(guard)p.draw(true)}
   c.use({dx:0,dz:0,r:2.6,label:()=>'Sleep by the fire',when:()=>!fight.near(P.pos,16),act:()=>land.rest('Somebody keeps watch.')});void b})}
 land.life.fires=fires
 // A new village freed while you were away: the fire is there when you come back.
 let wait=0;land.systems.push(dt=>{
  if((wait-=dt)<0){wait=2;for(const q of fires)if(q.n!==undefined&&q.n!==freed(q.l)&&land.live.has(q.id)&&flat(P.pos,q)>40)land.refresh(q.id)}
  mist(dt)})
 // Low mist between the trees, in letters, only in the woods.
 let puff=0;const mist=dt=>{if(land.quiet||(puff-=dt)>0)return;puff=.2;const t=map.type(P.pos.x,P.pos.z);if(t!=='forest'&&t!=='bamboo')return
  const a=Math.random()*6.283,r=5+Math.random()*15,x=P.pos.x+Math.sin(a)*r,z=P.pos.z+Math.cos(a)*r;fx.burst(new V(x,H(x,z)+.25+Math.random()*.5,z),{count:1,color:Math.random()<.5?'#5f7472':'#4c5f63',speed:.35,up:.05,fall:-.02,life:5.5,size:.26,spread:.8})}
 void S;void changed;void save
}
