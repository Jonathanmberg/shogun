// What fills the eight lands: villages to free, sealed shrines, massacres, camps, and the one sight each land is known by.
import {graves} from './graves.js'
import {uprisings} from './uprising.js'
import {gibbets} from './gibbets.js'
import {wayside} from './wayside.js'
import * as THREE from 'three'
import {dress} from './people.js'
import {move} from './fighter.js'
import {look as mine} from './player.js'
import {state,save,note,give,befriend,changed,has} from './state.js'
import {glyphs,atlas,hash,ROWS} from './ascii.js'
import {rand} from './world.js'
import {isles} from './isles.js'
import {armorer} from './armorer.js'
import {stands} from './stands.js'
import {bounties} from './bounty.js'
import {life} from './life.js'
import {lands,landOf,landAt,danger,dead,wilds,scenes} from './territories.js'
import {spared} from './lonely.js'
import {HELD} from './missions.js'
import {glow} from './structures.js'
import {paint} from './nature.js'
import {layoutOf,village as laid,houseAt} from './villages.js'
import {buildVillage,villageStages} from './vkit.js'
import {encounters} from './encounters.js'
import {shades} from './shades.js'
import {lore} from './lore.js'
import {lamps} from './lamps.js'
import {stares} from './stare.js'
import {glares} from './glare.js'
import {kin} from './kin.js'
const PI=Math.PI,pick=a=>a[Math.floor(Math.random()*a.length)],f=()=>state.flags
const lying=move([[900,'Death01',2.38,2.39]],{stay:true,grip:0,fade:0})
const CHAR='#1d1a19',STRAW='#8f7f52'
// What people say while a soldier stands behind them, and after.
const held=['Do not look at me.','Keep walking.','He is counting us. Please.','I have not seen you.']
const free={
 plains:['Nobody stood at the gate today. I walked through twice.','They charged us to bury him.'],
 war:['They took both my sons. One for each side.','You hear the drum at night. Then you hear it closer.'],
 cedar:['He had your hat. He had your walk.','We burned the beds ourselves, after.'],
 blossom:['The store is full. We are allowed to guard it.','My youngest weighed less every week. They wrote it down.'],
 shore:['The boats come home. That is the worst part.','Do not take anything that washes up.'],
 snow:['If a lamp goes out up there, do not be outside.','She dances when somebody is lost.'],
 west:['The road is swept every morning. Nobody sweeps it.','They all left when he came. He never asked them to.']
}
const clues={
 plains:[['Look at the rope','Twelve people on one rope. They were tied first.'],['Look at his hand','A toll stub. They had all paid.'],['Look at the tracks','One man did not run. He has a nail missing in his left boot.']],
 war:[['Look at the wall','Boys, against a wall. The smallest stood on a stone to be as tall as the others.'],['Look at the swords','Wooden swords. Broken by real ones.'],['Look at the blood','He wiped his blade on a banner and cut the corner off.']],
 cedar:[['Look at the beams','Burned from the outside. The doors were tied.'],['Look at the hat','Your hat. Somebody wore it while they did this.'],['Look at the ash','He sat here and ate. Then he left toward the camp.']],
 blossom:[['Look at the store','Grain to the roof. The lock is on the outside.'],['Look at the bodies','Nobody cut them. They starved in front of it.'],['Look at the ledger','Every name, every weight, every week. He signed each page.']],
 shore:[['Look at the nets','The nets are full. Nobody here is a fish.'],['Look at the stones','A stone tied to each foot. One rope was too short.'],['Look at the sand','One pair of boots walked down to the water and back. Twelve times.']],
 snow:[['Look at the lanterns','A lantern in front of each of them. They were told to hold still.'],['Look at the snow','They ran in a circle. Somebody moved the lights.'],['Look at the arrows','All from the same hand. He was practicing.']],
 west:[['Look at the cuts','One cut each.'],['Look at the swords','All of them drawn. None of them used.'],['Look at the ground','He bowed to every one of them first. This was Masanori, alone.']]
}
const guards={plains:[['Hollow Guard',4,3],['Hollow Guard',-4,3]],war:[['Hollow Guard',4,3],['Hollow Guard',-4,3],['Hollow Guard',0,6]],cedar:[['Masked',4,4],['Masked',-4,4],['Masked',0,7]],blossom:[['Puppet',4,4],['Puppet',-4,4]],shore:[['Drowned',4,3],['Drowned',-4,3],['Drowned',0,6]],snow:[['Masked',4,4],['Masked',-4,4],['Mourner',0,9]],west:[['Hollow Guard',4,3],['Hollow Guard',-4,3],['Hollow Captain',0,7]]}
const opened={plains:'Coins pour out of the offering box. All of them are red.',war:'A thousand paper men, each with a name. They were folded before the war began.',cedar:'Behind the mask there is another mask.',blossom:'A bowl. However you tip it, it stays full.',shore:'Sea water runs out of the door for a long time.',snow:'Every lamp in the valley goes out, and then comes back.',west:'A sword hangs inside. The blade is older than the country.'}
const post=(kind,dx,dz,route)=>[kind,dx,dz,route?{route}:{}]
export function territories(land){
 const hud_=t=>land.hud.toast(t)
 const {fight,map,player:P,effects:fx}=land,color=id=>landOf(id).color
 land.lands=lands;land.camps=[];land.danger=danger
 fight.ground=(x,z)=>land.quiet?null:{danger:danger(x,z),land:landAt(x,z)}
 const site=(name,build)=>{const s=map.site(name);land.add(name,s.x,s.y,s.r,c=>{c.village=name;build(c,s)})}
 const camp=(name,id,days)=>land.camps.push([name,id,days])
 for(const q of [['Higashi Fortress','higashi',8],['River Outpost','river outpost',5],['Ruined Castle','hollow',1.4],['Shogun’s Temple','temple',8],['First Yard','first yard',8],['Snowfield Pass','masks',3],['Kanzan Range','kanzan',3],['Kazan Plains','plains bandits',2]])camp(...q)
 const body=(c,dx,dz,kind,i,yaw=i*1.7)=>{const p=c.person({name:'',look:dress(kind,i),dx,dz,yaw,brave:true});p.bound=true;p.dead=9;p.play(lying);return p}
 // Nobody lies or stands on a hillside: the nearest walkable ground to a wished spot, as an offset from the place.
 const level=(c,dx,dz)=>{for(const [u,v] of [[0,0],[1.5,0],[-1.5,0],[0,1.5],[0,-1.5],[2.5,2.5],[-2.5,-2.5],[2.5,-2.5],[-2.5,2.5],[4,0],[-4,0],[0,4],[0,-4]]){const x=c.X+dx+u,z=c.Z+dz+v;if(map.open(x,z)&&map.open(x+.8,z)&&map.open(x-.8,z)&&map.open(x,z+.8)&&map.open(x,z-.8))return [dx+u,dz+v]}return [dx,dz]}
 const stain=(c,dx,dz,r=.9)=>{c.at(dx,dz);c.b.lean(r,r*.7,.5);c.b.add(new THREE.CircleGeometry(r,14).rotateX(-PI/2).scale(1,1,.7),'#4a1411',0,.045,0)}
 const pennant=(c,dx,dz,id,h=4)=>{if(map.height(c.X+dx,c.Z+dz)<.4)return;c.at(dx,dz,rand(dx,dz)*.6).banner(new THREE.Color(color(id)).multiplyScalar(.62).getStyle(),h)}
 // Worn slabs around a well, with grass in the gaps.
 const paved=(c,R,n=58,salt=((c.X|0)*7+(c.Z|0))%997,hole=null)=>{const seen=new Set(),turn=rand(c.X|0,c.Z|0,91)*6.283;for(let i=0;i<n;i++){const r=1.2+R*Math.sqrt(rand(i+salt,7)),a=i*2.4+turn,x=Math.round(Math.cos(a)*r/1.3)*1.3,z=Math.round(Math.sin(a)*r/.85)*.85,key=x+','+z;if(seen.has(key)||hole&&Math.hypot(x-hole[0],z-hole[1])<1.7)continue;seen.add(key);c.at(x,z).box((rand(i,2)-.5)*.1,-.06,0,1.2,.1,.76,['#6d6a64','#7a766e','#5f5d58'][i%3])}}
 // ---------------- a village under attack ----------------
 // While his men hold it: one to three houses burn (glyph flames on roof and walls, embers, a smoke column, a warm light at night),
 // villagers lie dead in their blood, a few run for the fields and hide there. Once it is free: the fires are down to smoulder,
 // the dead are under cloths. Smoke shows from far off (raidSmoke below), so a village under attack can be found by looking.
 // Flames the way the campfire draws them (campfire.js flame): a twisted open cone in glow paint.
 const flameGeo=(r,h,col)=>{const g=new THREE.ConeGeometry(r,h,5,4,true),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/h+.5;p.setX(i,p.getX(i)*(1-.3*y)+.09*Math.sin(y*6+i*.7)*y);p.setZ(i,p.getZ(i)*(.6+.4*Math.cos(i)))}g.translate(0,h/2,0);return paint(g,col,0)}
 const crouch=move([[900,'Crouch_Idle_Loop',0,900]],{loop:true,grip:0,stay:true})
 const blob=(r,g,b,a0)=>{const cv=document.createElement('canvas');cv.width=cv.height=64;const x=cv.getContext('2d'),q=x.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,`rgba(${r},${g},${b},${a0})`);q.addColorStop(.3,`rgba(${r},${g},${b},${a0*.5})`);q.addColorStop(.65,`rgba(${r},${g},${b},${a0*.15})`);q.addColorStop(1,`rgba(${r},${g},${b},0)`);x.fillStyle=q;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(cv)}
 const GLOWTEX=blob(255,255,255,1),SMOKETEX=blob(22,20,19,1),CHARM=new THREE.MeshBasicMaterial({color:'#0b0a09',side:THREE.DoubleSide})
 // Fire in letters. Additive, so the dark between strokes adds nothing: only the glyphs glow. Height-graded yellow → orange → red,
 // each column its own flicker, cells breaking off near the top so the edge is ragged and never a cone.
 const fireT={value:0},fireN={value:0},FH=3.4,FL=1.5
 const fireSheet=(w,H)=>{const q=new THREE.PlaneGeometry(w,H);q.translate(0,H/2,0);const uv=q.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w,uv.getY(i)*H);return q}
 // Its own small shader so the letters are fire letters: * ^ # ( at the root, ~ ; : higher up, ' , ` at the tips (the atlas rows),
 // re-picked many times a second so they climb and flicker. Additive: only the strokes glow, the cell around them adds nothing.
 const fireMat=(H,w)=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
  uniforms:{atlas:{value:atlas},fT:fireT,H:{value:H},Wd:{value:w},cell:{value:new THREE.Vector2(.17,.26)}},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D atlas;uniform float fT,H,Wd;uniform vec2 cell;varying vec2 vUv;${hash}
  void main(){vec2 g=vUv/cell,id=floor(g),f=fract(g);float col=id.x,h=hash(vec2(col,3.));
   float n=.5+.25*sin(col*1.7+fT*(2.6+2.*h)+h*6.)+.25*sin(col*.53-fT*4.1+h*3.);
   float e=min(vUv.x,Wd-vUv.x),top=H*(.25+.75*n*n)*smoothstep(0.,.9,e);
   float y=(id.y+.5)*cell.y,v=y/max(top,.001),ph=floor(fT*9.+h*5.);
   if(v>1.||hash(id+ph)<v*v*.55||(y<.35&&hash(id+ph*.3+5.)<.5))discard;
   float row=v<.7?${(ROWS-1).toFixed(1)}:v<.9?2.:1.,pick=floor(hash(id+vec2(ph,ph*.7))*16.);
   float ink=texture2D(atlas,vec2((pick+f.x)/16.,(${(ROWS-1).toFixed(1)}-row+f.y)/${ROWS.toFixed(1)})).r;if(ink<.2)discard;
   vec3 c=mix(vec3(1.,.88,.45),vec3(1.,.45,.08),smoothstep(.05,.5,v));c=mix(c,vec3(.75,.1,.02),smoothstep(.5,.95,v));
   gl_FragColor=vec4(c*min(1.,ink*1.8)*(1.9-.9*v),1.);}`})
 const FIRE=FH,FIRE_LOW=FL
 // The firelight on the ground: a faint flickering falloff in letters, fading out into the dark. Stronger at night.
 const POOL=glyphs(new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}),{cell:[.09,.13],space:'rest',gap:.2,uniforms:{fT:fireT,fN:fireN},fragmentHead:'uniform float fT,fN;',
  fragment:`{float r=length(vRest.xy)/10.,fall=pow(max(0.,1.-r),2.2)*(.85+.15*sin(fT*9.+hash(id)*6.));
   if(hash(id+floor(fT*6.))>fall*1.4)discard;outgoingLight=vec3(1.,.42,.1)*fall*(.18+.55*fN);}`})
 const raid=(c,n,houses)=>{
  let free=!!f()['free:'+n];const r=k=>rand(c.X,c.Z,k),W=land.world,H=(x,z)=>W.height(x,z)
  let hs=(houses||[]).filter(Boolean)
  if(!hs.length){const all=[];for(const l of W.solids.values())for(const q of l)if(q.owner==='place:'+n&&q.hx&&q.hz&&q.hx*q.hz>3)all.push(q);hs=[...new Set(all)].map(q=>({x:q.x,z:q.z}))}
  // A laid-out village burns its burnOrder, every house in order, on the kit's real eave and ridge heights.
  const R=c.layout_,burn=R?hs:hs.slice(0,Math.min(hs.length,1+Math.floor(r(5)*3))),g=new THREE.Group(),fl=[];land.scene.add(g)
  let light=null
  for(const [k,hq] of burn.entries()){const y=H(hq.x,hq.z)
   if(hq.eaveY!=null){if(free)fl.push({at:new THREE.Vector3(hq.x,hq.ridgeY-.2,hq.z),smoke:.6});else blaze(hq,k);continue}
   if(free){fl.push({at:new THREE.Vector3(hq.x,y+2.6,hq.z),smoke:.6});continue}
   // The house is alight end to end: sheets of glyph fire rising out of the ridge and both eaves, and out of the doorway.
   // Each sheet is a vertical plane drawn in letters (FIRE below): columns of ^ * ' , flicker, licking up and breaking off at ragged tops.
   const A=hq.a??(k*1.3),fx_=Math.sin(A),fz_=Math.cos(A),rx=Math.cos(A),rz=-Math.sin(A),L=(u,v)=>[hq.x+rx*u+fx_*v,hq.z+rz*u+fz_*v]
   const sheet=(_,H,w,u,v,yy,turn)=>{const [x,z]=L(u,v),m=new THREE.Mesh(fireSheet(w,H),fireMat(H,w));m.position.set(x,y+yy,z);m.rotation.y=A+turn;m.noFlicker=true;m.renderOrder=3;g.add(m)}
   sheet(FIRE,FH,6.2,0,0,2.95,PI/2);sheet(FIRE,FH,6.2,0,.3,2.95,PI/2+.04)                          // ridge, two layers
   for(const u of [-2,0,2])sheet(FIRE,FH,2.6,u,0,2.6,0)                                            // across the ridge, so it never goes edge-on
   for(const sd of [-1,1])sheet(FIRE_LOW,FL,5.4,0,sd*2.3,2.0,PI/2)                                // eaves
   sheet(FIRE_LOW,FL,1.4,-.8,2.6,0,PI/2);sheet(FIRE_LOW,FL,.9,1.1,2.6,.8,PI/2)                   // doorway, window
   // Charred roof: black patches where it has burnt through.
   for(let i=0;i<3;i++){const [x,z]=L(-1.8+i*1.7,(i%2?.9:-.9));const m=new THREE.Mesh(new THREE.CircleGeometry(.9+.3*i,7),CHARM);m.position.set(x,y+3.05,z);m.rotation.set(-PI/2+(i%2?.5:-.5)*Math.cos(A),0,A);m.noFlicker=true;g.add(m)}
   // Firelight on the ground: a soft orange pool, painted, no lamp.
   {const m=new THREE.Mesh(new THREE.CircleGeometry(10,32),POOL);m.rotation.x=-PI/2;m.position.set(hq.x,y+.08,hq.z);m.noFlicker=true;g.add(m)}
   for(const sd of [-1.5,0,1.5]){const [x,z]=L(sd,0);fl.push({at:new THREE.Vector3(x,y+4.2,z),smoke:rand(k,sd+9),ember:0})}
   }
  // A kit house on fire: the whole roof goes up. Tall sheets out of the ridge, a wall of flame along both eaves,
  // fire out of the door and every window and up over the eave, the gable ends alight, black holes burnt in the thatch.
  function blaze(hq,k){
   const A=hq.a,fx_=Math.sin(A),fz_=Math.cos(A),rx=Math.cos(A),rz=-Math.sin(A),L=(u,v)=>[hq.x+rx*u+fx_*v,hq.z+rz*u+fz_*v]
   const w=hq.w,d=hq.d,eY=hq.eaveY,rY=hq.ridgeY,fY=hq.floorY??eY-2.6,big=FH*1.6
   const sheet=(Hh,ww,u,v,yy,turn)=>{const [x,z]=L(u,v),m=new THREE.Mesh(fireSheet(ww,Hh),fireMat(Hh,ww));m.position.set(x,yy,z);m.rotation.y=A+turn;m.noFlicker=true;m.renderOrder=3;g.add(m)}
   sheet(big,w+.8,0,0,rY-.5,PI/2);sheet(big*.85,w+.4,0,.35,rY-.4,PI/2+.05);sheet(big*.85,w+.4,0,-.35,rY-.4,PI/2-.05)   // ridge, three layers
   for(let i=0;i<4;i++)sheet(big*(.8+.2*(i%2)),2.6,-w/2+.6+i*(w-1.2)/3,0,rY-.6,0)                                      // across the ridge, so it never goes edge-on
   for(const sd of [-1,1]){const v=sd*(d/2+.5),m=(eY+rY)/2;sheet(FH*1.1,w+1,0,v,eY-.3,PI/2);sheet(FH*1.2,w*.8,0,v*.55,m-.3,PI/2)}  // both eaves and the slopes
   for(const sd of [-1,1])sheet(FH,d*.8,sd*(w/2+.3),0,eY-.4,0)                                                       // gable ends
   const wall=eY-fY+1.6;sheet(wall,1.5,0,d/2+.08,fY,PI/2)                                                            // the door
   for(const u of [-w/2+1,w/2-1])sheet(wall*.8,1,u,d/2+.08,fY+.5,PI/2)                                               // the front windows
   for(const sd of [-1,1])sheet(wall*.7,1,sd*(w/2+.08),-d/4,fY+.6,0)                                                 // side windows
   // Charred roof: black patches where it has burnt through, lying on the slopes.
   const pitch=Math.atan2(rY-eY,d/2+.75)
   for(let i=0;i<4;i++){const sd=i%2?1:-1,[x,z]=L(-w/3+i*w/4.5,sd*d*.25);const m=new THREE.Mesh(new THREE.CircleGeometry(.8+.35*(i%3),7),CHARM);m.position.set(x,(eY+rY)/2+.08,z);m.rotation.order='YXZ';m.rotation.set(-PI/2+sd*pitch,A,0);m.noFlicker=true;g.add(m)}
   {const m=new THREE.Mesh(new THREE.CircleGeometry(13,32),POOL);m.rotation.x=-PI/2;m.position.set(hq.x,H(hq.x,hq.z)+.1,hq.z);m.noFlicker=true;g.add(m)}
   for(const sd of [-.35,0,.35]){const [x,z]=L(sd*w,0);fl.push({at:new THREE.Vector3(x,rY+1.6,z),smoke:rand(k,sd+9),ember:0,big:true})}
  }
  // The dead: villagers cut down where they stood. After, someone has covered them.
  // In a laid-out village they lie in the open by the well, the fire and the kneeling stones, never in a house or a wall.
  const A=R?.anchors,open=(x,z)=>{const p={x,z};W.push(p,.5);return Math.hypot(p.x-x,p.z-z)<.02&&map.open(x,z)&&!houseAt(R,x,z)}
  const near=(i)=>{const base=[A.well,A.fire,...(A.kneel||[]),...(A.entries||[]).map(e=>[(e[0]+A.well[0])/2,(e[1]+A.well[1])/2])];for(let t=0;t<12;t++){const b=base[(i+t)%base.length],a=r(10+i+t*7)*6.283,m=2.4+r(20+i+t)*4,x=b[0]+Math.cos(a)*m,z=b[1]+Math.sin(a)*m;if(open(x,z))return [x-c.X,z-c.Z,a]}return null}
  const nDead=3+Math.floor(r(7)*4)
  for(let i=0;i<nDead;i++){let a=r(10+i)*6.283,d=4+r(20+i)*7,x=Math.cos(a)*d,z=Math.sin(a)*d
   if(A){const q=near(i);if(!q)continue;[x,z,a]=q}
   if(free){c.at(x,z,a).box(0,.12,0,.62,.24,1.75,['#6f6a5e','#5e5a52','#7a7366'][i%3]);c.b.round(0,0,.4)}else{body(c,x,z,['man','woman','old','man','child','woman'][i%6],i+3,a).raid=true;stain(c,x+.2,z-.1,.8+.3*r(30+i))}}
  // Running for the fields, once: some look back. At the edge they get down in the grass and stay there.
  if(!free&&!(land.fled_||(land.fled_=new Set())).has(n)){land.fled_.add(n)
   const nRun=3+Math.floor(r(40)*3)
   for(let i=0;i<nRun;i++){let a=r(50+i)*6.283,x=Math.cos(a)*5,z=Math.sin(a)*5,to=new THREE.Vector3(c.X+Math.cos(a)*(30+6*r(60+i)),0,c.Z+Math.sin(a)*(30+6*r(60+i)))
    // Laid out: they run from the well out along the streets, through the way in, and keep going.
    if(A){const e=A.entries[i%A.entries.length],ox=e[0]-c.X,oz=e[1]-c.Z,l=Math.hypot(ox,oz)||1;a=Math.atan2(ox,oz);x=A.well[0]-c.X+Math.sin(a)*2;z=A.well[1]-c.Z+Math.cos(a)*2;to=new THREE.Vector3(e[0]+ox/l*(6+4*r(60+i)),0,e[1]+oz/l*(6+4*r(60+i)))}
    const q=c.person({name:'',look:dress(['woman','man','old','woman','man'][i%5],i+6),dx:x,dz:z,yaw:a,brave:true});q.bound=false
    q.follow_=to;q.onArrive=()=>{q.bound=true;q.play(crouch)};q.raid=true}}
  if(burn[0])(land.smokeAt_||(land.smokeAt_={}))[n]=[burn[0].x,burn[0].z];c.raidG_=g;c.raid_={burn:burn.length,houses:hs.length,flames:g.children.length,free,at:burn.map(q=>[q.x|0,q.z|0])}
  let t=0,ash=0
  c.tick(dt=>{t+=dt;const night=W.night||0
   // Freed while you stand there: the flames die down, smoke thins. The dead are covered the next time you come.
   if(!free&&f()['free:'+n]){free=true;for(const m of g.children)m.visible=false;for(const q of fl)q.at.y-=2.4}
   if(!free&&(ash-=dt)<0&&Math.hypot(P.pos.x-c.X,P.pos.z-c.Z)<40){ash=.12;fx.burst(new THREE.Vector3(P.pos.x+Math.random()*16-8,P.pos.y+7,P.pos.z+Math.random()*16-8),{count:2,color:'#8f8a80',speed:.3,up:0,size:.05,life:5,fall:.35,spread:.6})}
   fireT.value=performance.now()/1000;fireN.value=night
   for(const m of g.children)if(m.isMesh&&!m.noFlicker){const s=.8+.25*Math.sin(t*(8+m.phase)+m.phase)+.1*Math.sin(t*21+m.phase*3);m.scale.set(1-.12*(s-1),s,1-.12*(s-1));m.rotation.y+=dt*(.6+m.phase%1)}
   if(light)for(const sp of light)sp.material.opacity=(.06+.3*night)*(.85+.15*Math.sin(t*13))
   for(const q of fl){q.smoke-=dt;if(q.smoke<0){q.smoke=free?1.4+Math.random():.35+Math.random()*.25;fx.burst(q.at.clone(),{count:free?1:q.big?3:2,color:free?'#55524c':'#3a3733',speed:.3,up:free?.7:q.big?2.2:1.6,size:free?.3:q.big?.75:.55,life:free?3:5,fall:-.4,spread:q.big?.7:.4})}
    if(!free&&(q.ember-=dt)<0){q.ember=(q.big?.07:.12)+Math.random()*.2;fx.burst(q.at.clone(),{count:q.big?4:2,color:'#ff9a4a',speed:q.big?1.8:1.2,up:q.big?3.4:2.4,size:.07,life:q.big?1.5:1.1,fall:-.6,spread:q.big?1.6:.8})}}})
  const was=c.onLeave;c.onLeave=()=>{was?.();land.scene.remove(g);for(const m of g.children)m.geometry?.dispose()}
 }
 land.raid=raid
 // From afar: a dark column over every village his men still hold, so you can see where to go.
 // Thick smoke, leaning with the wind, 30-40 m up, written like everything else: puffs of dim grey letters (. , : ~ ( ) ')
 // that rise, swell, drift downwind, thin out and fade. Only the base is faintly warm, where it burns. One draw call per column.
 {const cols=new Map(),N=34,LIFE=18,sT={value:0}
  land.smoke_=cols
  const MAT=new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,uniforms:{atlas:{value:atlas},sT,night:{value:0}},
   vertexShader:`attribute vec4 iP;attribute vec3 iF;varying vec2 vUv;varying vec3 vF;varying float vS;
    void main(){vUv=uv;vF=iF;vS=iP.w;vec4 m=viewMatrix*vec4(iP.xyz,1.);m.xy+=position.xy*iP.w;gl_Position=projectionMatrix*m;}`,
   fragmentShader:`uniform sampler2D atlas;uniform float sT,night;varying vec2 vUv;varying vec3 vF;varying float vS;${hash}
    void main(){vec2 q=vUv-.5;float n=vS/(.26+vS*.012);vec2 g=vec2(vUv.x*n,vUv.y*n*.62+vF.y*3.),id=floor(g),f=fract(g);
     vec2 cq=(id+.5)/vec2(n,n*.62)-.5;cq.y=(id.y+.5-vF.y*3.)/(n*.62)-.5;
     float r=length(cq)*2.,ph=floor(sT*2.2+hash(id+vF.y*17.)*5.);
     float keep=smoothstep(1.,.2,r)*(.7+.3*hash(id*.31+vF.y))*vF.x;if(hash(id+ph+vF.y*31.)>keep*1.1)discard;
     float k=hash(id*1.7+ph),core=smoothstep(.75,.1,r)*vF.x;
     float row=k<.18?${(ROWS-1).toFixed(1)}:core>.55?2.:k<.6?1.:0.;
     float pick=row>7.?(k<.09?4.:5.):floor(hash(id+ph*.37)*16.);
     float ink=texture2D(atlas,vec2((pick+f.x)/16.,(${(ROWS-1).toFixed(1)}-row+f.y)/${ROWS.toFixed(1)})).r;if(ink<.25)discard;
     vec3 c=mix(vec3(.30,.29,.28),vec3(.42,.40,.38),hash(id+3.))*(1.+.35*core);
     c=mix(c,vec3(.75,.36,.16)*(.6+.6*night),vF.z*(.35+.4*night)*(1.-r));
     gl_FragColor=vec4(c*ink,ink*smoothstep(1.,.6,r));}`})
  const make=()=>{const geo=new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1,1));geo.instanceCount=N
   const iP=new THREE.InstancedBufferAttribute(new Float32Array(N*4),4),iF=new THREE.InstancedBufferAttribute(new Float32Array(N*3),3)
   iP.setUsage(THREE.DynamicDrawUsage);iF.setUsage(THREE.DynamicDrawUsage);geo.setAttribute('iP',iP);geo.setAttribute('iF',iF)
   const grp=new THREE.Mesh(geo,MAT);grp.frustumCulled=false;grp.renderOrder=4
   const puffs=[...Array(N)].map((_,i)=>({age:i/N*LIFE,jit:[Math.random()-.5,Math.random()-.5,.75+Math.random()*.5],seed:Math.random()}))
   land.scene.add(grp);return {grp,puffs,iP,iF}}
  land.systems.push(dt=>{const p=P.pos,W=land.world,wind=W.wind||{x:2.6,z:-.9};sT.value+=dt;MAT.uniforms.night.value=W.night||0
   for(const v of HELD){const s=map.site(v),on=s&&!f()['free:'+v]&&Math.hypot(s.x-p.x,s.y-p.z)<420;let col=cols.get(v)
    if(!on){if(col)col.grp.visible=false;continue}
    if(!col){col=make();cols.set(v,col)}col.grp.visible=true;const b=land.smokeAt_?.[v]||[s.x,s.y],y=W.height(b[0],b[1])+9
    // Older puffs first, so the newer, lower ones draw over them.
    const order=col.puffs.slice().sort((A,B)=>B.age-A.age)
    order.forEach((sp,i)=>{sp.age+=dt;if(sp.age>LIFE){sp.age-=LIFE;sp.seed=Math.random()}const u=sp.age/LIFE,h=u*31*sp.jit[2],lean=u*u*16,sway=Math.sin(sT.value*.4+sp.seed*6)*u*2.5
     col.iP.setXYZW(i,b[0]+sp.jit[0]*2*(1+u*1.2)+wind.x*lean*.35+sway,y+h,b[1]+sp.jit[1]*2*(1+u*1.2)+wind.z*lean*.35,4+u*10+(1-u)*1.5)
     col.iF.setXYZ(i,Math.min(1,u*6)*(1-u*u*.9),sp.seed,Math.max(0,1-u*4))})
    col.iP.needsUpdate=col.iF.needsUpdate=true}})}
 // ---------------- a village and the man who holds it ----------------
 // Kill the officer and the rest run. The village stays free for good.
 land.hold=(c,name,list,houses)=>{
  if(HELD.includes(name))raid(c,name,houses)
  const key='free:'+name;if(f()[key])return null
  // More of his men about the place (owner, round 3): two more walk between the ways in and the well.
  // (Not Karasawa: the story's first fight stays easy.)
  if(name!=='Karasawa'){const R=c.layout_,A=R?.anchors,pts=A?[...(A.entries||[]),A.well,A.fire].filter(Boolean).map(([x,z])=>[x-c.X,z-c.Z]):[[9,-6],[-8,8],[0,0],[-9,-7]],kinds=danger(c.X,c.Z)>.5?['Duelist','Spearman']:['Recruit','Spearman']
   const more=[];for(let i=0;i<2&&pts.length>1;i++){const p0=pts[(i*2)%pts.length],p1=pts[(i*2+1)%pts.length];more.push(post(kinds[i],p0[0]+1.5,p0[1]+1.5,[[p0[0]+1.5,p0[1]+1.5],[p1[0]-1.5,p1[1]-1.5]]))}if(list?.length)list=[list[0],...more,...list.slice(1)]}
  // The ones who would not kneel: two or three villagers with tools and old swords, fighting his men by their dead.
  if(HELD.includes(name)&&land.skirmish){const R=c.layout_,A=R?.anchors,w=A?.fire||A?.well||[c.X+4,c.Z+4],ent=A?.entries?.[0]||[c.X+12,c.Z],x=(w[0]*2+ent[0])/3,z=(w[1]*2+ent[1])/3,a=Math.atan2(ent[0]-w[0],ent[1]-w[1])
   try{land.skirmish(c,{x,z,a,allies:2+(rand(c.X,c.Z,77)<.5?1:0),foes:2+(rand(c.X,c.Z,78)<.5?1:0),gid:'raid fight '+name})}catch(e){console.error('raid fight',e)}}
  // While a village is not free, the man who holds it is there. (Karasawa, 2026-12-25: its officer is an ordinary soldier. He ran from an
  // execution, his men counted as beaten, and nobody was left to kill. He came back never, and the story stood still.)
  delete f()['clear:hold '+name]
  const g=c.group('hold '+name,list,{again:1e9}),o=g?.members[0];if(!o)return null
  const kneel=c.people.filter(p=>p.held||/^an? /.test(p.name));for(const p of kneel){p.was=[p.work,p.route];p.route=null;p.bound=true;p.set('Fixing_Kneeling')}
  // One of his men stands over a kneeling villager, sword raised overhead, until you come close.
  // Laid out: every villager on the kneeling stones (anchors.kneel) gets one, taken from the back of the list (never the officer).
  if(c.layout_){const R=c.layout_,men=g.members.slice(1).reverse(),open=(x,z)=>map.open(x,z)&&!houseAt(R,x,z)
   if(HELD.includes(name))kneel.filter(p=>p.kneelAt_&&p.dead===undefined&&!p.raid).forEach((vq,i)=>{const ex=men[i];if(!ex)return
    const to=R.anchors.fire||R.anchors.well;let best=null
    for(const o of [0,.8,-.8,1.6,-1.6,2.4,-2.4,PI]){const q=Math.atan2(to[0]-vq.pos.x,to[1]-vq.pos.z)+o,x=vq.pos.x+Math.sin(q)*1.15,z=vq.pos.z+Math.cos(q)*1.15;if(open(x,z)){best=[x,z,q];break}}
    if(!best)return;const [x,z,q]=best;ex.pos.set(x,land.world.height(x,z),z);ex.posts=null;vq.face0=q;vq.goal=q
    const was=ex.patrol,face=q+PI;ex.draw?.(true)
    ex.patrol=function(dt,...rest){if(this.aware||this.pos.distanceTo(P.pos)<9){this.raised=0;this.patrol=was;return was?.call(this,dt,...rest)}this.raised=1;this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},face,.2)}})}
  else{const ex=g.members.length>1?g.members[g.members.length-1]:null,vq=kneel.find(p=>p.dead===undefined&&!p.raid)
   if(ex&&vq&&HELD.includes(name)){const d=new THREE.Vector3(c.X-vq.pos.x,0,c.Z-vq.pos.z);if(d.length()<.1)d.set(1,0,0);d.normalize()
    ex.pos.set(vq.pos.x+d.x*1.15,ex.pos.y,vq.pos.z+d.z*1.15);vq.face0=Math.atan2(d.x,d.z);vq.goal=vq.face0
    const was=ex.patrol,face=Math.atan2(-d.x,-d.z);ex.draw?.(true)
    ex.patrol=function(dt,...rest){if(this.aware||this.pos.distanceTo(P.pos)<9){this.raised=0;this.patrol=was;return was?.call(this,dt,...rest)}this.raised=1;this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},face,.2)}}}
  o.name='the officer';o.holds=true;const was=o.onFall
  // The officer does not stagger under every cut, so he keeps fighting back: armored, and never weaker than a captain.
  // Karasawa is the first one: the story's opening fight, kept easy (no armor, his usual strength).
  if(name!=='Karasawa'){o.rank={...o.rank,armored:true};o.hp=o.max=Math.max(o.max,6)}
  o.onFall=()=>{
   was?.();f()[key]=true;f()['clear:hold '+name]=1e9;land.freed?.(name,o.pos.x,o.pos.z)
   // His men break and run only once you have Cold Stare (owner, round 3: fear is earned). Before that they fight on.
   const fear=has('Cold Stare')
   for(const e of g.members)if(e.dead===undefined&&e!==o){if(fear&&!fight.stays(e)){e.pattern=null;e.stop(.1);e.fleeing=99;e.ran=true}e.aware=true}
   // The village is free once his men are gone too: dead, or run far enough to be out of the fight (QA r2b: it was called free with three still standing).
   // Game time: this is polled once per running frame, so a pause (no frames) does not count; each step is capped at .1 s.
   let waited=0,last=performance.now();const gone=()=>g.members.every(e=>e===o||e.dead!==undefined||!fight.enemies.includes(e))&&!fight.hostile.some(e=>e.pos.distanceTo(P.pos)<22)&&!land.staged
   land.timers.push({f:()=>{const n=performance.now();waited+=Math.min(100,n-last);last=n;return gone()||waited>30000},r:()=>{befriend(name,2);land.hud.freed(name.replace(/ (Village|Harbor)$/,''));land.point('');f()['again:'+name]=true;{const s=scenes.find(s=>s.land===landAt(c.X,c.Z).id);if(s&&!state.found.includes(s.name)){state.found.push(s.name);hud_(s.name+' is on your map now.')}}
    for(const p of kneel){p.bound=false;p.stop(.3);[p.work,p.route]=p.was}save()}})
  }
  // Should anything but your sword ever take him away, the village is free all the same: without him nobody could get past it.
  let lost=0
  c.tick(dt=>{
   if(f()[key]||P.dead||land.staged||land.quiet||land.apart||o.dead===undefined&&(fight.enemies.includes(o)||fight.allies.includes(o))){lost=0;return}
   if((lost+=dt)>5){lost=0;o.onFall?.()}})
  c.tick(()=>{for(const e of g.members)if(e!==o&&e.ran&&e.dead===undefined&&e.pos.distanceTo(P.pos)>24&&fight.enemies.includes(e)){e.remove();fight.enemies.splice(fight.enemies.indexOf(e),1)}})
  return g
 }
 land.townsfolk=(id,name)=>async(t,q)=>{const a=f()['free:'+name]?free[id]:held;let s=pick(a);for(let i=0;i<6&&s===q.said;i++)s=pick(a);q.said=s;return t.say(q.name,s)}
 const holders={
  Nonaka:[post('Duelist',3,6),post('Recruit',-7,7,[[-7,7],[8,8]]),post('Recruit',9,-4,[[9,-4],[-9,-5]])],
  Karasawa:[post('Recruit',-3,6),post('Recruit',8,7,[[8,7],[-8,8]])],
  Sakaida:[post('Captain',2,7),post('Spearman',-8,6,[[-8,6],[8,7]]),post('Recruit',9,-5,[[9,-5],[-9,-5]]),post('Recruit',-10,-2)],
  Sugimori:[post('Captain',-2,7),post('Knife Thrower',10,8),post('Duelist',-9,-4,[[-9,-4],[9,-5]]),post('Recruit',8,3)],
  Kiso:[post('Captain',3,6),post('Knife Thrower',-11,7),post('Duelist',9,-5,[[9,-5],[-8,-6]])],
  Hanada:[post('Captain',0,7),post('Heavy',-8,5),post('Recruit',9,6,[[9,6],[-8,8]]),post('Recruit',-9,-4,[[-9,-4],[8,-6]])],
  Shiori:[post('Captain',-3,6),post('Heavy',8,5),post('Duelist',-9,-3,[[-9,-3],[9,-5]]),post('Spearman',3,-8)],
  Isohama:[post('Captain',2,7),post('Spearman',-8,6,[[-8,6],[8,8]]),post('Duelist',10,-3),post('Knife Thrower',-11,-5)],
  Shirane:[post('Captain',0,7),post('Knife Thrower',10,7),post('Spearman',-9,5,[[-9,5],[8,-5]]),post('Duelist',5,-8)],
  Okuyuki:[post('Captain',3,6),post('Heavy',-7,5),post('Knife Thrower',11,-4),post('Spearman',-9,-5,[[-9,-5],[9,-6]])]
 }
 // How a planned village stands today: held (dark, few lamps), under the curse, or free.
 const how=n=>{const cursed=!!f()['cursed:'+n];return {held:!f()['free:'+n]&&!cursed,cursed}}
 for(const w of wilds.filter(w=>w.kind==='village'))site(w.name,c=>{
  const id=w.land,n=w.name,seed=rand(w.x,w.y)
  if(layoutOf(n))return laidOut(c,w)
  const walls={cedar:'#5f574c',shore:'#6f6a60',snow:'#8b8d8c',blossom:'#8d7f6c'}[id]
  // Every village is laid out its own way: the well, the paving and where people sit turn with the place's seed.
  const q0=seed*6.283,rot=(dx,dz)=>[dx*Math.cos(q0)-dz*Math.sin(q0),dx*Math.sin(q0)+dz*Math.cos(q0)],wl=rot(1.5+seed*3,-1-rand(w.x,w.y,3)*2.5)
  // No slab square: the ground is trodden earth. A few worn, dark, flat stones lie where people stand to draw water.
  for(let i=0;i<5+Math.floor(seed*3);i++){const q=i*1.37+seed*5,r=1.55+.45*rand(w.x,w.y,60+i),x=wl[0]+Math.cos(q)*r,z=wl[1]+Math.sin(q)*r;c.at(x,z,q).box(0,-.04,0,.55+.25*rand(w.x,w.y,70+i),.07,.42+.2*rand(w.x,w.y,80+i),['#3d3b38','#44413d','#383633'][i%3])}c.at(...wl,-q0).well();c.reserve(...wl,3);const h=[];for(let i=0;i<(id==='blossom'?4:5);i++)h.push(c.house(.5+seed*2+i*1.2,15.5,5.5+(i%2),4.6,{wall:walls,roof:id==='shore'||i%2?'#7a6b48':undefined,lit:id==='snow'||i%3!==0}))
  // Full stores and thin people.
  if(id==='blossom'){const s=c.spot(8.5,5.5,3.9+seed,15);if(s){c.b.house({w:8.5,d:5.5,h:3.1,wall:'#8f8a7c',lit:false});c.b.frame(s.door[0],s.door[1],s.a);c.b.settle(4,.6,.5);for(let i=0;i<6;i++)c.b.add(new THREE.CylinderGeometry(.42,.42,.95,9).rotateZ(PI/2),STRAW,1.5+(i%3)*1.05+(i>2?.5:0),i>2?1.15:.42,-.75);c.b.wall(2.85,-.75,1.6,.45)}}
  if(id==='shore')for(let i=0;i<3;i++)c.at(-9+i*8,10+i%2*2,i*1.4).boat(4,'#2e2926')
  if(id==='snow')for(let i=0;i<4;i++)tall(c,Math.cos(i*1.57+.7)*8,Math.sin(i*1.57+.7)*8,3.4)
  if(id==='plains'){const [cx,cz]=rot(-7,9),[kx,kz]=rot(8,8);if(c.spot(1.8,2.8,Math.atan2(cz,cx),Math.hypot(cx,cz),.4-q0))c.b.cart();if(c.spot(1.6,1.6,Math.atan2(kz,kx),Math.hypot(kx,kz),-q0))c.b.crates(3)}
  if(id==='war'){pennant(c,...rot(6,-5),id);pennant(c,...rot(-6,-5),id)}
  if(id==='cedar'&&c.spot(5.9,5.1,-.785,12.7,.6,Math.hypot(6.7,6)/2))c.b.house({w:5,d:4.2,wall:CHAR,ruin:1,lit:false})
  const bed=h.find(Boolean);if(bed)c.use({x:bed.x,z:bed.z,r:2.2,label:()=>'Sleep here',when:()=>!!f()['free:'+n],act:()=>land.rest()})
  const works=[['woman','Sitting_Idle_Loop'],['man','Farm_Harvest'],['old','Sitting_Talking_Loop'],['woman','Farm_Watering'],['old','Idle_FoldArms_Loop'],['man','Sitting_Idle_Loop']],o0=Math.floor(seed*6)
  const folk=[[-4,3],[-2,4.5],[4,4],[5.5,2.5]].map(([x,z],i)=>{const [k,work]=works[(i+o0)%works.length],[dx,dz]=rot(x+(rand(w.x,w.y,20+i)-.5)*2,z+(rand(w.x,w.y,30+i)-.5)*2);return [k,dx,dz,work]})
  folk.forEach(([k,dx,dz,work],i)=>{const p=c.person({name:k==='old'?'an old man':k==='man'?'a farmer':'a woman',look:dress(k,i+Math.floor(seed*9)),dx,dz,yaw:(i%2?.6:-.6)-q0+rand(w.x,w.y,40+i)*.8,work,brave:true,route:i===1?[[c.X+dx,c.Z+dz,work],[c.X+rot(8,-5)[0],c.Z+rot(8,-5)[1]],[c.X+rot(-6,8)[0],c.Z+rot(-6,8)[1],'Idle_FoldArms_Loop']]:undefined,talk:land.townsfolk(id,n)});p.held=true})
  land.hold(c,n,holders[n],h)
 })
 // Built over a few pictures while you walk up to it (land.js stageIn), like the villages of places.js: in one go it stopped the game for 80 ms at every town.
 for(const w of wilds)if(w.kind==='village'&&layoutOf(w.name)){const d=land.defs.find(d=>d.id===w.name);if(d)d.stage=c=>villageStages(c,how(w.name))}
 // A village with a plan (plan/villages.md): the houses, streets, terraces and props come from villages.js through vkit.
 // Its watch stands at the layout's guard anchors (the first is the officer), its villagers kneel on the kneeling stones,
 // and the burn order sets the houses alight on their real roofs.
 function laidOut(c,w){
  const id=w.land,n=w.name,seed=rand(w.x,w.y),free=!!f()['free:'+n],cursed=!!f()['cursed:'+n]
  const R=c.staged_?laid(n,map):buildVillage(c,how(n));c.layout_=R
  const A=R.anchors,loc=([x,z])=>[x-c.X,z-c.Z]
  const rest=R.houses.find(h=>h.id===R.restHouse)
  if(rest)c.use({x:rest.door[0],z:rest.door[1],r:2.2,label:()=>'Sleep here',when:()=>!!f()['free:'+n],act:()=>land.rest()})
  // The villagers he holds: one on each kneeling stone, two more where they were working.
  const works=[['woman','Sitting_Idle_Loop'],['man','Farm_Harvest'],['old','Sitting_Talking_Loop'],['woman','Farm_Watering'],['old','Idle_FoldArms_Loop'],['man','Sitting_Idle_Loop']],o0=Math.floor(seed*6)
  const at=[...(A.kneel||[]).map(q=>[q,1]),...(A.work||[]).slice(0,2).map(q=>[q,0])]
  at.forEach(([q,kn],i)=>{const [k,work]=works[(i+o0)%works.length],[dx,dz]=loc(q),to=A.fire||A.well
   const p=c.person({name:k==='old'?'an old man':k==='man'?'a farmer':'a woman',look:dress(k,i+Math.floor(seed*9)),dx,dz,yaw:Math.atan2(to[0]-q[0],to[1]-q[1]),work:kn?'Idle_FoldArms_Loop':work.replace(/^Sitting_.*/,'Idle_FoldArms_Loop'),brave:true,talk:land.townsfolk(id,n)});p.held=true;if(kn)p.kneelAt_=q})
  const list=(A.guards||[]).map(gd=>post(gd.kind,gd.x-c.X,gd.z-c.Z,gd.route&&gd.route.length>1?gd.route.map(loc):null))
  const burn=(R.burnOrder||[]).map(id=>{const h=R.houses.find(h=>h.id===id);if(!h)return null;const b=R.built?.houses?.get(id);return b?{...h,x:b.x??h.x,z:b.z??h.z,a:b.a??h.a,floorY:b.floorY??h.floorY,eaveY:b.eaveY??h.eaveY,ridgeY:b.ridgeY??h.ridgeY}:h}).filter(Boolean)
  land.hold(c,n,list.length?list:holders[n],burn)
  if(n==='Kiso')falls(c,R)
 }
 // ---------------- Kiso: the waterfall ----------------
 // Off the north cliff into the falls pool: columns of letters pouring down at their own speeds, a churn of white foam
 // letters on the pool, mist rising, and a wooden flume carrying the water from the pool to the top of the mill wheel.
 // It all hangs over water (map.stop), so nothing here stands on a walk path.
 const fallT={value:0}
 const pour=(Hh,w,bright)=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
  uniforms:{atlas:{value:atlas},fT:fallT,H:{value:Hh},Wd:{value:w},B:{value:bright},cell:{value:new THREE.Vector2(.12,.3)}},
  vertexShader:'varying vec2 vUv;varying float vD;void main(){vUv=uv;vec4 m=modelViewMatrix*vec4(position,1.);vD=-m.z;gl_Position=projectionMatrix*m;}',
  fragmentShader:`uniform sampler2D atlas;uniform float fT,H,Wd,B;uniform vec2 cell;varying vec2 vUv;varying float vD;${hash}
  void main(){float col=floor(vUv.x/cell.x),h=hash(vec2(col,7.)),sp=2.6+3.4*h;
   vec2 g=vec2(vUv.x/cell.x,(vUv.y+fT*sp)/cell.y),id=floor(g),f=fract(g);
   float e=min(vUv.x,Wd-vUv.x),side=smoothstep(0.,.25*Wd,e)*smoothstep(H,H-min(.25*H,3.),vUv.y),gap=step(.18,fract(h*13.+col*.37));
   // The lowest 8 m, where it hits the pool: denser, brighter columns, so the falls read as white water from the square.
   // Far away, whole columns drop out, so from the square it reads as separate streaks with dark gaps, never a solid patch.
   float far=smoothstep(10.,24.,vD),low=smoothstep(8.,0.,vUv.y)*(1.-.7*far);
   if(hash(vec2(col,3.))<.6*far||hash(id+col)<(.3+.4*(1.-side))*(1.-.55*low)||gap<.5&&low<.5)discard;
   float t=vUv.y/H,row=t>.85?1.:t<.12?3.:2.,pick=floor(hash(id*1.7)*16.);
   float ink=texture2D(atlas,vec2((pick+f.x)/16.,(${(ROWS-1).toFixed(1)}-row+f.y)/${ROWS.toFixed(1)})).r;if(ink<.2)discard;
   vec3 c=mix(vec3(.55,.75,.9),vec3(1.),smoothstep(.0,.25,1.-t)*.6+smoothstep(.8,1.,1.-t)*.4+.25*h);
   gl_FragColor=vec4(c*ink*B*side*(1.+1.4*low),1.);}`})
 const FOAM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
  uniforms:{atlas:{value:atlas},fT:fallT},
  vertexShader:'varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D atlas;uniform float fT;varying vec2 vP;${hash}
  void main(){vec2 g=vP/vec2(.13,.18),id=floor(g),f=fract(g);float r=length(vP)/2.4,ph=floor(fT*7.+hash(id)*9.);
   float keep=exp(-pow((r-.3)/.28,2.))+.25*max(0.,1.-r*1.6);if(hash(id+ph)>keep*.85)discard;
   float pick=floor(hash(id+ph*.37)*16.),row=r<.45?3.:2.;
   float ink=texture2D(atlas,vec2((pick+f.x)/16.,(${(ROWS-1).toFixed(1)}-row+f.y)/${ROWS.toFixed(1)})).r;if(ink<.2)discard;
   gl_FragColor=vec4(vec3(.86,.94,.98)*ink*(.25+.45*keep),1.);}`})
 function falls(c,R){
  const pool=R.water.find(w=>/fall/.test(w.id));if(!pool)return
  const H=(x,z)=>map.height(x,z),xs=pool.poly.map(q=>q[0]),zs=pool.poly.map(q=>q[1])
  const cx=(Math.min(...xs)+Math.max(...xs))/2,back=Math.min(...zs),pz=(back+Math.max(...zs))/2,lvl=pool.level??H(cx,pz)
  // Walk north from the back of the pool up the cliff until the ground stops climbing: that is the lip.
  let z=back,foot=null,top=H(cx,back);for(let i=0;i<50;i++){const z2=z-.5,h2=H(cx,z2);if(foot==null&&h2-lvl>1.2)foot=z;if(foot!=null&&h2-top<.12)break;top=Math.max(top,h2);z=z2}
  if(foot==null||top-lvl<2)foot=back,top=lvl+9,z=back-1
  // The veil lies along the rock face from its foot to the lip, a hand's breadth out from the stone.
  const fz=foot+.35,rise=top-lvl+.3,run_=Math.max(0,foot-z),drop=Math.hypot(rise,run_),tilt=-Math.atan2(run_,rise),g=new THREE.Group();land.scene.add(g);c.falls_={x:cx,z:fz,lvl,top,lip:z}
  const veil=(w,dz,bright,y0=lvl-.1)=>{const q=fireSheet(w,drop);const m=new THREE.Mesh(q,pour(drop,w,bright));m.position.set(cx,y0,fz+dz+.5);m.rotation.x=tilt;m.renderOrder=3;g.add(m)}
  // The rock it pours down: a dark slab behind the water, broken boulders along both sides, a ledge of stones at the lip
  // and big wet rocks at the foot, all in the place's own stone, so the falls read as water on a cliff and never hang in air.
  {const b=c.b,R0=k=>rand(cx*3+k,fz*7-k,41);b.frame(cx,fz+.5,0,lvl-.25)
   const rock=(x,s_,z,r,k)=>{const g=new THREE.DodecahedronGeometry(r).scale(1.15,.8+.4*R0(k),.85).translate(x,s_,z).rotateX(tilt);b.add(g,['#3a3d40','#44474a','#33363a'][k%3],0,0,0,[0,0,0],.6)}
   b.add(new THREE.BoxGeometry(5.6,drop+1,.6).translate(0,(drop+1)/2-.5,-.75).rotateX(tilt),'#2e3134',0,0,0,[0,0,0],.6)
   for(let k=0,s_=0;s_<drop+1;k++,s_+=1.6+R0(k)*1.2)for(const sd of [-1,1])rock(sd*(2.2+R0(k+sd*9)*1.2),s_,-.2+R0(k+3)*.4,.9+R0(k+5)*1.1,k)
   for(let i=0;i<6;i++)rock(-2.6+i*1.05,drop+.15,-.3,.55+R0(i+60)*.35,i+1)
   for(const [x,z,r] of [[-2.8,1.2,1.4],[2.9,1.5,1.6],[-3.6,2.4,1],[3.7,2.9,1.1]])rock(x,.2,z,r,Math.round(x*3+z))}
  veil(2.6,0,.95);veil(1.6,-.12,.7);veil(3.4,.22,.3)
  // Where it lands the water spreads: a short, wider, bright sheet over the last 8 m, in front of the rest.
  {const w=4.4,h=Math.min(8,drop),m=new THREE.Mesh(fireSheet(w,h),pour(h,w,.5));m.position.set(cx,lvl-.1,fz+.85);m.rotation.x=tilt;m.renderOrder=3;g.add(m)}
  {const m=new THREE.Mesh(new THREE.CircleGeometry(2.4,28),FOAM);m.rotation.x=-PI/2;m.position.set(cx,lvl+.06,fz+1.6);m.renderOrder=3;g.add(m)}
  // The flume: a plank trough on trestles from the pool's west edge to the top of the wheel, water pouring off its end.
  const wh=R.props.find(p=>p.kind==='wheel'&&(p.d||0)>2.5)
  if(wh){const ax=Math.min(...xs)+.3,az=pz+1.2,bx=wh.x+.2,bz=wh.z,y1=H(wh.x,wh.z)+1.1+1.75,L=Math.hypot(bx-ax,bz-az),a=Math.atan2(bx-ax,bz-az)
   c.b.frame((ax+bx)/2,(az+bz)/2,a,y1);c.b.box(0,0,0,.6,.08,L,'#4a3a2c');for(const sx of [-.3,.3])c.b.box(sx,0,0,.06,.28,L,'#3d3129')
   for(let i=0;i<3;i++){const t=(i+.5)/3,x=ax+(bx-ax)*t,zz=az+(bz-az)*t;c.b.frame(x,zz,a,H(x,zz));c.b.post(0,0,y1-H(x,zz),.07,'#3d3129')}
   const run=new THREE.Mesh(fireSheet(.4,L),pour(L,.4,.8));run.rotation.set(-PI/2,0,0);const hold=new THREE.Group();hold.add(run);hold.position.set(bx,y1+.1,bz);hold.rotation.y=a;g.add(hold)
   const spill=new THREE.Mesh(fireSheet(.5,1.9),pour(1.9,.5,1));spill.position.set(bx+Math.sin(a)*.1,y1-1.8,bz+Math.cos(a)*.1);spill.rotation.y=a;g.add(spill)}
  let mist=0
  c.tick(dt=>{fallT.value=performance.now()/1000;if(Math.hypot(P.pos.x-cx,P.pos.z-pz)>45||(mist-=dt)>0)return;mist=.09
   fx.burst(new THREE.Vector3(cx+(Math.random()-.5)*3,lvl+.4,fz+.6+Math.random()*1.4),{count:2,color:'#cfe2ea',speed:.5,up:.9,size:.16,life:2.2,fall:-.25,spread:.8})
   // Spray: white flecks thrown up and out where the water hits the pool, falling back.
   fx.burst(new THREE.Vector3(cx+(Math.random()-.5)*2,lvl+.2,fz+.9),{count:3,color:'#e8f2f5',speed:1.6,up:2.6,size:.06,life:.9,fall:1.2,spread:1.1})})
  const was=c.onLeave;c.onLeave=()=>{was?.();land.scene.remove(g);g.traverse(m=>m.geometry?.dispose())}
 }
 // ---------------- sealed shrines ----------------
 for(const w of wilds.filter(w=>w.kind==='shrine'))site(w.name,c=>{
  const id=w.land,key='shrine:'+id,tint=color(id);let g=null
  for(let i=0;i<9;i++)c.at((i%2)*.3-.15,i*1.05).box(0,-.06,0,1.5,.1,.8,i%3?'#6d6a64':'#7a766e');c.at(0,9).torii(3.4,3.8,'#5b504a');c.at(0,-3).house({w:4.4,d:3.6,wall:'#5d4a41',door:1.6,lit:false});for(const x of [-3.6,3.6])for(const z of [2,6])c.at(x,z).stoneLamp(!!f()[key])
  if(!f()[key]){c.at(0,-.6);c.b.box(0,1.9,0,3.4,.12,.12,'#b9ad8c');for(let i=0;i<9;i++)c.b.box(-1.5+i*.375,1.05+.12*(i%2),0,.16,.85,.02,tint,[0,0,.06*(i%3-1)],c.b.lit)}
  c.use({dx:0,dz:.4,r:2.4,label:()=>'Cut the seal',when:()=>!f()[key]&&!g,act:async t=>{
   await t.say('','The rope is warm.');fx.ring(new THREE.Vector3(c.X,land.world.height(c.X,c.Z)+.1,c.Z),tint,11,1.1);fight.shake=.12
   g=c.group('shrine '+id,guards[id],{aware:true,again:0,reward:()=>{f()[key]=true;land.after(1.2,async t=>{await t.say('',opened[id]);give('Binding Cord');give(id==='plains'||id==='cedar'||id==='shore'||id==='west'?'Star Iron':'Lacquer Plate');land.point('The seal is broken.',2);save();await t.fade(1);land.refresh(w.name);await t.fade(0)})}})
   for(const e of g?.members||[])if(e.rank.wet||e.rank.ghost)e.emerge()
  }})
 })
 // ---------------- massacres ----------------
 for(const w of wilds.filter(w=>w.kind==='massacre'))site(w.name,c=>{
  const id=w.land,spots=[[-4,-1],[4,1.5],[0,6]],key=i=>'clue:'+id+i,all=()=>[0,1,2].every(i=>f()[key(i)])
  const burnt=id==='cedar',o={ruin:1,lit:false,wall:burnt?CHAR:'#6f675b'}
  if(id==='blossom'){const s=c.spot(9,6,-PI/2,9);if(s){c.b.house({w:9,d:6,h:3.1,wall:'#8f8a7c',lit:false});c.b.frame(s.door[0],s.door[1],s.a);c.b.settle(4,.6,.5);for(let i=0;i<6;i++)c.b.add(new THREE.CylinderGeometry(.42,.42,.95,9).rotateZ(PI/2),STRAW,1.5+(i%3)*1.05+(i>2?.5:0),i>2?1.15:.42,-.75);c.b.wall(2.85,-.75,1.6,.45)}}
  else if(id!=='snow'&&id!=='west')for(const a of [.4,2.3,-1.5,-2.6])c.house(a,11,5,4.2,o)
  if(id==='plains')for(let i=0;i<2;i++)if(c.spot(1.8,2.8,Math.atan2(5-i*9,-7+i*13),Math.hypot(-7+i*13,5-i*9),.8+i))c.b.cart()
  if(id==='war'){c.at(0,-5);c.b.box(0,0,0,9,2.1,.4,'#77705f');c.b.wall(0,0,4.5,.3);pennant(c,7,4,id)}
  if(burnt)for(let i=0;i<14;i++)c.at(Math.sin(i*2.4)*(4+i*.6),Math.cos(i*2.4)*(4+i*.6)).post(0,0,.8+1.6*rand(i,3),.1,CHAR)
  if(id==='shore'){for(let i=0;i<3;i++)c.at(-8+i*7,9-i%2*3,i*1.3).boat(4,'#2e2926');c.at(0,-5).cloth(['#4c4a44','#5d5a50'],6,2)}
  const n=id==='war'?7:6;for(let i=0;i<n;i++){const row=id==='west'||id==='war',x=row?-6+i*12/(n-1):Math.sin(i*2.1+.4)*(2.2+i*.6),z=row?(id==='war'?-3.6:0):Math.cos(i*2.1+.4)*(2.2+i*.6);body(c,x,z,id==='war'?(i%2?'child':'man'):['man','woman','old','man','woman','child'][i%6],i,row?0:undefined);if(id!=='blossom')stain(c,x,z,.7+.3*rand(i,4));if(id==='snow')tall(c,x*1.5,z*1.5-.5,1.5)}
  clues[id].forEach(([label,text],i)=>c.use({dx:spots[i][0],dz:spots[i][1],r:2.1,label:()=>label,when:()=>!f()[key(i)],act:async t=>{
   await t.say('',text);f()[key(i)]=true
   if(all()){note(w.name,clues[id].map(q=>q[1]).join(' '));const lair={plains:'Toll Camp',war:'South War Camp',cedar:'Cedar Camp',blossom:'Granary Camp',shore:'Shore Camp',snow:'Snow Camp'}[id];if(lair){t.toast('He is at '+lair+'.');if(!state.found.includes(lair))state.found.push(lair);land.refresh(lair)}land.point('You know who did this.')}save()
  }}))
 })
 // ---------------- camps ----------------
 const men={
  'Toll Camp':[['Captain',0,2],['Recruit',7,5,[[7,5],[-7,6]]],['Recruit',-8,-3,[[-8,-3],[8,-6]]],['Spearman',4,-6]],
  'North War Camp':[['Captain',0,2],['Recruit',8,5,[[8,5],[-8,6]]],['Recruit',-9,-4,[[-9,-4],[9,-6]]],['Spearman',4,-7],['Spearman',-4,-7],['Duelist',10,0]],
  'South War Camp':[['Captain',0,2],['Heavy',-5,4],['Recruit',8,6,[[8,6],[-8,7]]],['Spearman',5,-7],['Spearman',-5,-7],['Knife Thrower',11,-2]],
  'Cedar Camp':[['Captain',0,2],['Duelist',7,4,[[7,4],[-7,6]]],['Knife Thrower',-9,-4],['Duelist',4,-7]],
  'Granary Camp':[['Captain',0,2],['Heavy',6,4],['Heavy',-6,4],['Spearman',0,-7,[[0,-7],[9,6]]]],
  'Shore Camp':[['Captain',0,2],['Spearman',7,5,[[7,5],[-7,6]]],['Duelist',-7,-4],['Knife Thrower',8,-7]],
  'Snow Camp':[['Captain',0,2],['Spearman',7,4],['Knife Thrower',-9,5],['Knife Thrower',9,-6],['Duelist',-3,-6,[[-3,-6],[-8,6]]]],
  'South Post':[['Hatamoto',0,2],['Hatamoto Spear',7,5,[[7,5],[-7,6]]],['Hatamoto',-7,-4,[[-7,-4],[7,-6]]],['Knife Thrower',9,-7]],
  'Ash Post':[['Hatamoto',0,2],['Hatamoto Spear',7,4],['Hatamoto',-8,5,[[-8,5],[8,-6]]],['Heavy',3,-7]],
  'West Post':[['Hatamoto',0,2],['Hatamoto Spear',-7,4],['Duelist',8,5,[[8,5],[-8,-6]]],['Knife Thrower',-4,-8]],
  'Banner Post':[['Hatamoto',-2,2],['Hatamoto',3,2],['Hatamoto Spear',8,-4,[[8,-4],[-8,-5]]],['Hatamoto Spear',-8,6]]
 }
 for(const w of wilds.filter(w=>w.kind==='camp')){camp(w.name,'camp '+w.name,6);site(w.name,c=>{
  const id=w.land,war=id==='war',high=id==='shogun'
  // The camp's sheds open toward a turn of its own, so two camps never look stamped from one mould.
  const sd=rand(w.x,w.y,5),q=(sd-.5)*2.4,rot=(x,z)=>[x*Math.cos(q)-z*Math.sin(q),x*Math.sin(q)+z*Math.cos(q)]
  paved(c,4+sd*2.5,28+Math.floor(sd*14));for(const [x,z,a] of war?[[-5,-4,.2],[0,-6,0],[5,-4,-.2],[-10,-1,.5],[10,-1,-.5]]:[[-5,-4,.2],[5,-4,-.2]])c.at(...rot(x,z),a-q).shed(3.6,2.8,2.1,war?'#7d7055':high?'#26282c':'#6d6450')
  c.at(...rot(7,1),-1-q).rack();c.at(...rot(-7,3),-q).crates(3+Math.floor(sd*3));c.at(...rot(sd*4-2,6)).poleLamp();if(war||high){c.at(...rot(-11,8)).tower(4.5)}
  for(let i=0;i<(war?7:high?6:3);i++){const a=.6+i*6.283/(war?7:high?6:3);pennant(c,Math.cos(a)*12.5,Math.sin(a)*12.5,id,high?5:4)}
  if(id==='blossom')c.at(9,6).jars(6);if(id==='snow')tall(c,-9,-7,3.6);if(id==='shore')c.at(9,7,.7).boat()
  const coins=high?90:45;c.group('camp '+w.name,men[w.name].map(([k,x,z,r])=>post(k,x,z,r)),{again:6,reward:()=>{state.coins+=coins;land.hud.float('+'+coins+' coins');land.point(w.name+' has fallen.',high?2:1)}})
  // The man the dead point to.
  const l=id;if(w.name!=='North War Camp'&&clues[l]&&[0,1,2].every(i=>f()['clue:'+l+i])&&!f()['avenged:'+l])c.group('killer '+l,[['Captain',3,-1,{title_:1}]],{again:1e9,reward:()=>{f()['avenged:'+l]=true;land.point('He will not do it again.',2);save()}})?.members.forEach(e=>{e.name='the man with the '+({plains:'missing nail',war:'cut banner',cedar:'straw hat',blossom:'ledger',shore:'wet boots',snow:'bow hand'})[l];e.hp=e.max=e.max+2})
 })}
 // ---------------- the Shogun's drill yard ----------------
 site('First Yard',c=>{
  for(let k=0;k<7;k++){c.at(-7.5+k*2.5,-6).post(0,0,2.4,.13,'#5a4636');c.b.round(0,0,.2);c.b.box(0,1.2,.16,.62,.95,.04,lands.find(l=>l.sin===['Greed','Wrath','Envy','Gluttony','Sloth','Lust','Pride'][k]).color,[0,0,k%2?.16:-.2])}
  c.at(-9.5,0,PI/2).rack();c.at(-9.5,4,PI/2).rack();c.at(9.5,2,-PI/2).rack();for(const x of [-9.5,9.5])for(const z of [-5,8])c.at(x,z).stoneLamp(true)
  c.at(0,0);c.b.fence(-12,-8,-5,-8);c.b.fence(1.5,-8,12,-8);c.b.fence(12,-8,12,6);c.b.fence(-12,-3,-12,10);c.at(5,12).fence(-5,0,7,0)
  c.group('first yard',[post('Hatamoto',-3,0),post('Hatamoto',3,0),post('Hatamoto Spear',-6,4,[[-6,4],[6,5]]),post('Hatamoto Spear',7,-3),post('Hatamoto',0,7)],{again:8,reward:()=>land.point('The first yard is empty.',3)})
 })
 // ---------------- along the roads ----------------
 function tall(c,dx,dz,h=4.2){c.at(dx,dz).post(0,0,h,.07,'#3a3230');c.b.box(.28,h-.12,0,.66,.07,.07,'#3a3230');c.b.lamp(.55,h-.45,0,'#bfe0ff');c.b.round(0,0,.12)}
 // The side of the road with the flatter, drier ground for a house.
 const side=(c,o,s)=>{const bad=(k,d=0)=>{const [x,z]=o(d,k*8.5);let lo=1e9,hi=-1e9,way=0;for(const u of [-4,0,4])for(const v of [-4,0,4]){const h=map.height(c.X+x+u,c.Z+z+v);lo=Math.min(lo,h);hi=Math.max(hi,h);way=Math.max(way,map.road(c.X+x+u*.8,c.Z+z+v*.8))}return hi-lo+(lo<.5?50:0)+(way>.5?20:0)+Math.abs(d)*.04};let best=[s,0],b=bad(s)-.2;for(const k of [s,-s])for(const d of [0,-4,4,-8,8]){const v=bad(k,d);if(v<b){b=v;best=[k,d]}}return best}
 const sights={
  // A gate on every road.
  plains:(c,a,n)=>{c.at(0,0,a);const b=c.b;for(const x of [-3,3]){b.post(x,0,3.6,.17,'#4a3a2f');b.round(x,0,.22)}b.box(0,3.3,0,7.4,.22,.3,'#4a3a2f');b.box(0,3.65,0,8,.14,.7,'#332a24');b.box(0,2.35,.02,1.5,.75,.06,'#b08a30')
   const on=!dead(landOf('plains')),g=on&&c.group('toll '+n,[post('Recruit',Math.cos(a)*1.4+Math.sin(a)*2.4,-Math.sin(a)*1.4+Math.cos(a)*2.4),post(n%2?'Spearman':'Recruit',-Math.cos(a)*1.9+Math.sin(a)*2.6,Math.sin(a)*1.9+Math.cos(a)*2.6)],{again:3})
   if(g){b.box(.4,.95,.3,5.4,.12,.12,'#b5322e')}else{b.frame(...(p=>[p.x,p.z])(b.to(4,.3)),a);b.settle(.1,2.7);b.box(0,0,0,.12,.12,5.4,'#b5322e');b.frame(c.X,c.Z,a)}
   const p=(b.frame(c.X,c.Z,a),b.box(4.4,0,.6,.9,.7,.6,'#6b4e22'),b.round(4.4,.6,.5),b.to(4.4,.6));c.use({x:p.x,z:p.z,r:2,label:()=>'Empty the toll box',when:()=>!f()['tollbox '+n],act:async t=>{f()['tollbox '+n]=true;const k=8+Math.floor(Math.random()*10);state.coins+=k;t.float('+'+k+' coins');changed()}})},
  // Tents, flags and what was left when the line moved on.
  war:(c,a,n)=>{const o=(d,s)=>[Math.cos(a)*s+Math.sin(a)*d,-Math.sin(a)*s+Math.cos(a)*d];for(let i=0;i<4;i++)pennant(c,...o(-6+i*4,i%2?5.2:-5.2),'war',3.2+.6*(i%3));const s=n%2?1:-1;c.at(...o(0,s*8),a).shed(3.6,2.8,2,'#7d7055');for(let i=0;i<6;i++){const q=o([-7,-5.5,-4,4,5.5,7][i],s*(5+2*rand(i,n)));{const H=2+.5*(i%2),R=[.18*Math.sin(i*3),0,.22*Math.cos(i*2)];c.at(...q);c.b.add(new THREE.CylinderGeometry(.025,.032,H,5).translate(0,H/2,0),'#6b5a45',0,-.4,0,R);c.b.add(new THREE.ConeGeometry(.05,.32,4).translate(0,H+.14,0),'#9aa4a8',0,-.4,0,R)}}if(n%3===0){const [bx,bz]=level(c,...o(3,-s*5));body(c,bx,bz,'man',n);stain(c,bx,bz)}},
  // Burned by somebody in your hat.
  cedar:(c,a,n)=>{const o=(d,s)=>[Math.cos(a)*s+Math.sin(a)*d,-Math.sin(a)*s+Math.cos(a)*d],[s,along]=side(c,o,n%2?1:-1);c.at(...o(along,s*8.5),a-s*PI/2).house({w:5,d:4.2,wall:CHAR,ruin:1,lit:false});for(let i=0;i<7;i++)c.at(...o(-6+i*2,s*(6+4*rand(i,n)))).post(0,0,.6+1.7*rand(n,i),.09,CHAR)
   if(dead(landOf('cedar')))return;const p=c.free(c.X+level(c,...o(6,-s*9))[0],c.Z+level(c,...o(6,-s*9))[1]),q=c.person({name:'',look:{...mine,lite:true},x:p.x,z:p.z,brave:true});let gone=false
   c.tick(()=>{if(gone||q.pos.distanceTo(P.pos)>7.5)return;gone=true;fx.burst(q.pos.clone().setY(q.pos.y+1.1),{count:70,color:color('cedar'),speed:2.4,fall:-1.2,life:1,spread:.7});q.root.visible=false;q.pos.set(c.X+500,-50,c.Z);q.home.copy(q.pos);q.work='Idle_Loop'})},
  // Stores full to the roof, and the people who filled them.
  blossom:(c,a,n)=>{const o=(d,s)=>[Math.cos(a)*s+Math.sin(a)*d,-Math.sin(a)*s+Math.cos(a)*d],[s,along]=side(c,o,n%2?1:-1);c.at(...o(along,s*8.5),a-s*PI/2).house({w:7,d:4.8,h:3,wall:'#8f8a7c',lit:false});{const q=c.b.to(-4.15,.2);c.b.frame(q.x,q.z,a-s*PI/2);if(c.b.low(0,0,.5,2.3,0,true)-c.b.low(0,0,.5,2.3)<.5){for(let i=0;i<7&&c.b.settle(.5,2.3,.5);i++)c.b.add(new THREE.CylinderGeometry(.42,.42,.95,9).rotateZ(PI/2),STRAW,0,i>3?1.15:.42,-1.8+(i%4)*1.2+(i>3?.6:0));c.b.wall(0,0,.45,2.3)}}
   const p=c.person({name:'a thin man',look:dress('old',n,{size:.9}),dx:o(along+2.6,s*4.2)[0],dz:o(along+2.6,s*4.2)[1],yaw:a,work:'Sitting_Idle_Loop',talk:async(t,q)=>{let s=pick(free.blossom);for(let i=0;i<6&&s===q?.said;i++)s=pick(free.blossom);if(q)q.said=s;return t.say('a thin man',s)}});p.held=true
   if(!dead(landOf('blossom')))c.group('store '+n,[post(n%2?'Heavy':'Spearman',...o(0,s*3.6)),post('Recruit',...o(3,s*3.6))],{again:3})},
  // Lanterns on every peak and every bend.
  snow:(c,a,n)=>{const s=n%2?1:-1;tall(c,Math.cos(a)*s*4.4,-Math.sin(a)*s*4.4)},
  // Swept. Nobody.
  west:(c,a,n)=>{const s=n%2?1:-1;c.at(Math.cos(a)*s*4.6,-Math.sin(a)*s*4.6,a).stoneLamp(false);c.b.box(.5,0,.1,.05,1.7,.05,'#8a7a5c',[.2,0,.16]);c.b.add(new THREE.ConeGeometry(.17,.5,7),STRAW,.62,.22,.1)},
  shogun:(c,a,n)=>{for(const s of [-1,1]){c.at(Math.cos(a)*s*4.6,-Math.sin(a)*s*4.6,a);c.b.post(0,0,5.4,.07,'#1c1b1c');c.b.box(.5,2.2,0,1,3,.03,n%2?'#e8e6df':'#17181b');c.b.box(.5,3.7,.02,.46,.46,.04,n%2?'#17181b':'#e8e6df',[0,0,.78]);c.b.round(0,0,.12)}}
 }
 const gap={plains:112,war:92,cedar:98,blossom:104,snow:46,west:140,shogun:42},placed=[],clear=(x,z,r)=>map.sites.every(s=>Math.hypot(s.x-x,s.y-z)>(s.icon==='rock'?44:s.r)+r)&&land.defs.every(d=>Math.hypot(d.x-x,d.z-z)>d.r+r*.7)&&spared(x,z,r)
 for(const r of map.roads)if(!r.climb)r.points.forEach((q,i)=>{
  if(!i||i===r.points.length-1)return;const [x,z]=q,l=landAt(x,z),big=gap[l.id];if(!big||!clear(x,z,big>100?11:8)||map.height(x,z)<.9||map.kind(x,z)===2||placed.some(p=>p.l===l&&Math.hypot(p.x-x,p.z-z)<big))return
  const A=r.points[i-1],B=r.points[i+1],a=Math.atan2(B[0]-A[0],B[1]-A[1]);placed.push({l,x,z,a})
 })
 // Peaks of the snow, and the black shore where the boats come back.
 const scan=(id,step,ok,rank,apart)=>{const out=[];for(let x=20;x<map.width-20;x+=step)for(let z=20;z<map.depth-20;z+=step){const h=map.height(x,z);if(ok(h,x,z)&&landAt(x,z).id===id&&map.open(x,z)&&map.road(x,z)<.1&&land.way.reach(x,z))out.push({l:landOf(id),x,z,h,a:rand(x,z)*6})}out.sort(rank);for(const q of out)if(clear(q.x,q.z,8)&&!placed.some(p=>Math.hypot(p.x-q.x,p.z-q.z)<apart))placed.push(q)}
 scan('snow',14,h=>h>12,(a,b)=>b.h-a.h,48)
 scan('shore',8,(h,x,z)=>h>.5&&h<1.3&&map.slope(x,z)<.3&&[[12,0],[-12,0],[0,12],[0,-12]].some(([a,b])=>map.height(x+a,z+b)<-.2),(a,b)=>rand(a.x,a.z)-rand(b.x,b.z),54)
 const boats=(c,a,n)=>{c.at(0,0,a).boat(4.4,'#2e2926');if(n%3===0)c.b.lamp(-.6,.6,0,'#b9a6d8');if(n%2)c.at(3.2,1.6,a+.7).boat(3.8,'#39302b');c.use({dx:0,dz:0,r:2.4,label:()=>'Look into the boat',when:()=>!f()['boat '+n],act:async t=>{f()['boat '+n]=true;const k=n%4;if(k===1&&give('Binding Cord')){await t.say('','A rope, cut from the inside.');t.float('Binding Cord')}else if(k===3){state.coins+=12;await t.say('','Six coins for the crossing. Six for the way back.');t.float('+12 coins')}else await t.say('',k?'Fingernails in the wood.':'Dry. Nobody sat in it.');changed()}})}
 // Clear the grass round each sight like a village clearing, so its banners and racks stand on open ground.
 for(const p of placed)if(p.l.id!=='shore')land.world.clearings.push({x:p.x,y:p.z,r:14})
 placed.forEach((p,n)=>land.add('sight '+p.l.id+' '+Math.round(p.x)+','+Math.round(p.z),p.x,p.z,7,c=>(p.l.id==='shore'?boats:sights[p.l.id])(c,p.a,n)))
 land.sights=placed
 // Camps, roadside events, strangers and the first magic's clue (encounters.js).
 graves(land)
 encounters(land)
 shades(land)
 lamps(land);lore(land)
 kin(land)
 isles(land);uprisings(land);gibbets(land);wayside(land);stares(land);glares(land);bounties(land);armorer(land);stands(land);life(land)
}
