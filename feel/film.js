// The gold screens. Black figures on gold leaf, the way old paintings tell a war, written in letters.
// The figures are the real fighters from the game, so armor and poses always match.
import * as THREE from 'three'
import {atlas,hash,ROWS} from './ascii.js'
import {Fighter,move} from './fighter.js'
const V=THREE.Vector3,$=s=>document.querySelector(s)
// Only the shape and its folds matter here. Red parts carry no blue, so the painter can tell them apart.
// A pale figure is marked the same way. Far hills are half see-through, so whoever stands in front stays readable.
const mark={black:'',red:'gl_FragColor.b=0.;',pale:'gl_FragColor.b=.35;',far:'gl_FragColor.a=.45;'}
const ink=kind=>{const m=new THREE.MeshNormalMaterial({side:THREE.DoubleSide});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace(/}\s*$/,mark[kind]+'}')};m.customProgramCacheKey=()=>kind;return m}
const still=(clip,t)=>move([[9,clip,t,t]],{stay:true,grip:0,fade:0})
const gait=(clip,from=0)=>move([[900,clip,from,900+from]],{loop:true,stay:true,grip:0,fade:0})
export const poses={kneel:still('Crouch_Idle_Loop',.4),bow:{...still('Fixing_Kneeling',.5)},cut:{...still('Sword_Regular_C',.5),grip:1},thrust:{...still('Sword_Dash_RM',.42),grip:.6},run:gait('Jog_Fwd_Loop'),stroll:gait('Walk_Loop'),march:[gait('Walk_Loop'),gait('Walk_Loop',.33),gait('Walk_Loop',.66)],dead:still('Death01',2.35),strike:{...move([[.3,'Sword_Attack',.27,.31],[.12,'Sword_Attack',.31,.43],[9,'Sword_Attack',.43,.43]],{stay:true,fade:.2}),grip:1}}
// Every figure stands on the ground line: its lowest knee, toe, heel or hand is put exactly on the floor it was placed on.
// Feet go a hair into the floor: the floor is painted over them, so a sole always meets the line, never hovers.
const SINK=.035
const CONTACT=[['toeL',.03],['toeR',.03],['footL',.075],['footR',.075],['shinL',.07],['shinR',.07],['handL',.035],['handR',.035]],T_=new V()
function ground(f){f.root.updateMatrixWorld(true);let m=1e9;for(const [k,pad] of CONTACT){const b=f.bone[k];if(!b)continue;b.getWorldPosition(T_);m=Math.min(m,T_.y-pad*(f.size||1))}
 if(m>1e8)return;const d=(f.floor_||0)-SINK*(f.size||1)-m;if(Math.abs(d)<1e-4)return;f.lift=(f.lift||0)+d;f.root.position.y+=d;f.root.updateMatrixWorld(true)}
// A marching spearman carries his spear straight up, leaning a little forward, whatever his arm does.
const Z_=new V(0,0,1),U_=new V(),Q_=new THREE.Quaternion(),P_=new THREE.Quaternion()
function upright(f){const s=f.sword;if(!s?.parent)return;s.parent.updateMatrixWorld(true);s.parent.getWorldQuaternion(P_)
 U_.set(Math.sin(f.yaw??0)*.1,1,Math.cos(f.yaw??0)*.1).normalize();Q_.setFromUnitVectors(Z_,U_);s.quaternion.copy(P_.invert().multiply(Q_));s.updateMatrixWorld(true)}
// A painting does not walk: a gait becomes one held stride, and the camera's slow pan carries the picture.
const stride=(pose,k)=>pose?.loop?move([[9,pose.segments[0][1],pose.segments[0][2]+.17+k,pose.segments[0][2]+.17+k]],{stay:true,grip:0,fade:0}):pose
export class Film{
 constructor(renderer,kit){
  Object.assign(this,{renderer,kit,time:0,age:0,open:0,black:ink('black'),red:ink('red'),pale:ink('pale'),far:ink('far')})
  this.target=new THREE.WebGLRenderTarget(2,2,{samples:4,depthTexture:new THREE.DepthTexture(2,2)})
  this.camera=new THREE.OrthographicCamera(-1,1,1,-1,.1,60);this.flat=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.size=new THREE.Vector2()
  const v=x=>({value:x})
  this.paint=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{map:v(this.target.texture),deep:v(this.target.depthTexture),atlas:v(atlas),res:v(this.size),cell:v(12),open:v(0),time:v(0),fire:v(0),ground:v(.2),sun:v(new V()),pan:v(0),pale:v(0),dusk:v(0)},
   vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`varying vec2 v;uniform sampler2D map,deep,atlas;uniform vec2 res;uniform float cell,open,time,fire,ground,pan,pale,dusk;uniform vec3 sun;${hash}
    float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
    float fbm(vec2 p){return n2(p)*.5+n2(p*2.1+7.)*.3+n2(p*4.3+3.)*.2;}
    float letter(vec2 id,vec2 f,float row,float seed){return texture2D(atlas,vec2((floor(hash(id+seed)*16.)+f.x)/16.,(${(ROWS-1).toFixed(1)}-row+f.y)/${ROWS.toFixed(1)})).r;}
    void main(){
     vec2 p=v*res,size=vec2(cell,cell*1.6),g=p/size,id=floor(g),f=fract(g),mid=(id+.5)*size/res;float wide=res.x/res.y;
     vec2 s=vec2((mid.x-.5)*wide,mid.y),q=s+vec2(pan,0.);
     // Leaf: overlapping squares of gold, worn through in clouds.
     vec2 leaf=q*7.;float sq=hash(floor(leaf+.03*sin(q.yx*40.))),seam=step(.965,max(fract(leaf.x),fract(leaf.y)));
     float cloud=smoothstep(.46,.56,fbm(q*vec2(3.,4.6)+4.));
     float lum=.50+.13*(sq-.5)+.24*cloud-.12*seam;
     // Six folded panels, each catching the light a little differently.
     float panel=(v.x*6.),fold=abs(fract(panel)-.5);lum*=.86+.2*fract(panel);
     vec3 gold=mix(vec3(.60,.34,.12),vec3(.98,.72,.33),lum);
     float sunny=step(distance(s,sun.xy),sun.z);
     gold=mix(gold,gold*vec3(.50,.36,.30),dusk*(.75+.5*smoothstep(.1,.75,length((mid-.5)*vec2(1.2,1.)))));vec3 col=mix(gold,vec3(.62,.13,.07),sunny);
     // Flame, drawn as tongues that lean and break.
     if(fire>0.){float y=(mid.y-ground)/fire;float tongue=fbm(vec2(q.x*9.+.6*sin(time*1.3+y*4.),mid.y*5.-time*1.5))+.22*n2(vec2(q.x*26.,mid.y*14.-time*3.));
      float burn=step(y*.95+.16,tongue)*step(0.,y);float core=step(y*1.5+.34,tongue)*step(0.,y);col=mix(col,vec3(.60,.11,.05),burn);col=mix(col,vec3(.93,.55,.18),core);}
     float row=3.+floor(3.6*clamp(lum+.2*(hash(id+9.)-.5),0.,.99));
     float a=letter(id,f,row,1.);col*=.60+.58*a;
     // The painted border.
     {float n=floor(res.y/size.y)-id.y;if(n>5.&&n<13.){float key=0.,x=mod(id.x,10.),r=n-7.;
       if(r<0.||r>4.)key=0.;else if(r<1.)key=step(x,8.5);else if(r<2.)key=step(x,.5)+step(7.5,x)*step(x,8.5);else if(r<3.)key=step(x,.5)+step(2.5,x)*step(x,5.5)+step(7.5,x)*step(x,8.5);else if(r<4.)key=step(x,.5)+step(2.5,x)*step(x,3.5)+step(7.5,x)*step(x,8.5);else key=step(x,.5)+step(2.5,x)*step(x,8.5);
       col=mix(vec3(.075,.05,.035)*(.6+.8*a),col,clamp(key,0.,1.));}}
     // Figures stay black. Folds and armor edges are scratched through to the gold.
     vec4 c=texture2D(map,v);vec2 px=max(1.,res.y/900.)/res;
     vec4 l=texture2D(map,v-vec2(px.x,0.)),r=texture2D(map,v+vec2(px.x,0.)),d=texture2D(map,v-vec2(0.,px.y)),u=texture2D(map,v+vec2(0.,px.y));
     float zl=texture2D(deep,v-vec2(px.x,0.)).r,zr=texture2D(deep,v+vec2(px.x,0.)).r,zd=texture2D(deep,v-vec2(0.,px.y)).r,zu=texture2D(deep,v+vec2(0.,px.y)).r,z=texture2D(deep,v).r;
     float bend=length(l.rg-r.rg)+length(u.rg-d.rg),step_=max(max(zl-z,zr-z),max(zu-z,zd-z))*60.,inside=min(min(l.a,r.a),min(u.a,d.a));
     float cut=max(smoothstep(.42,.75,bend),smoothstep(.07,.14,step_))*step(.95,inside);
     float red=step(c.b,.22)*step(.5,c.a);
     float b=letter(id,f,5.,5.);vec3 body=mix(vec3(.028,.022,.02)+vec3(.065,.05,.035)*b,vec3(.40,.075,.045)*(.65+.6*b),red);
     float light=pale*step(.22,c.b)*step(c.b,.45)*step(.9,c.a);body=mix(body,vec3(.93,.88,.74)*(.72+.45*b),light);
     body=mix(body,mix(vec3(.93,.80,.55),vec3(.1,.07,.05),light),cut*.92);col=mix(col,body,c.a);
     col*=1.-.5*smoothstep(.488,.5,fold);
     // Paper under the feet.
     if(v.y<ground){col=vec3(.05,.035,.028)*(.7+.7*a);}
     col*=1.-.45*smoothstep(.45,1.,length((v-.5)*vec2(1.,1.1))*1.35);
     // Letters arrive and leave one at a time.
     float seen=step(hash(id+77.)*.8+.2*abs(mid.x-.5)*2.,open);gl_FragColor=vec4(col*seen,1.);}`})
  this.quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),this.paint);this.quad.frustumCulled=false
 }
 // Build one picture. put(look,{x,z,yaw,pose,size,red}) adds a figure, shape() adds scenery.
 stage(picture){
  this.strike();const scene=this.scene=new THREE.Scene();this.cast=[];this.picture=picture
  const hue=(o,kind='black')=>{for(const m of [].concat(o))m.traverse(q=>{if(q.isMesh)q.material=this[kind]})}
  picture.build({
   put:(look,{x=0,y=0,z=0,yaw=0,pose,raised=0,walk=0,drawn=false,pale}={})=>{
    const f=new Fighter(scene,this.kit,{lite:true,...look});f.away=true;f.at(x,z,yaw);f.pos.y=y;const pike=look.weapon==='spear'&&!drawn;f.draw(drawn||pike);f.pike=pike;f.trail.mesh.visible=false
    const body=pale?'pale':'black';hue(f.root,body);hue(f.props,body);hue(f.cloths.map(c=>c.mesh),body);hue(f.scarf.mesh,'red');if(f.cape)hue(f.cape.mesh,'red');for(const c of f.coats)c.visible=false;for(const c of f.cloths)c.floor=y+.02
    const still_=stride(pose,0);if(still_)f.play(still_);f.raised=raised;f.guard=drawn?1:0;f.walk_=0;f.floor_=y;this.cast.push(f);return f
   },
   shape:(g,{x=0,y=0,z=0,r=[0,0,0],s=[1,1,1],red,far}={})=>{const m=new THREE.Mesh(g,red?this.red:far?this.far:this.black);m.position.set(x,y,z);m.rotation.set(...r);m.scale.set(...s);scene.add(m);return m}
  })
  // Let the cloth fall into place before anyone sees it.
  for(const f of this.cast){for(let i=0;i<40;i++)f.animate(1/60,new V(.5,0,0),i/60);ground(f)}
 }
 strike(){if(!this.scene)return;for(const f of this.cast)f.remove();this.scene.traverse(o=>{if(o.geometry)o.geometry.dispose()});this.scene=null}
 async play(list){
  this.on=true;const box=$('#film');box.hidden=false;document.body.classList.add('scene','gold')
  const hint=$('#skip');hint.hidden=false;this.ended=false
  // Any key turns to the next picture. Esc leaves all of them.
  const skip=e=>{if(e.repeat)return;e.preventDefault();if(e.key==='Escape')this.ended=true;this.hurried=true};addEventListener('keydown',skip);addEventListener('pointerdown',skip)
  // Hard cuts: each picture and its words are there at once and gone at once.
  box.style.transition='none'
  for(const p of list){if(this.ended)break;this.stage(p);this.age=0;this.t0=performance.now();this.hurried=false;box.innerHTML=p.text?'<b class="them">'+(p.who||'Narrator')+'</b>: '+p.text.replace(/[<&]/g,c=>c==='<'?'&lt;':'&amp;'):'';box.classList.remove('on');await new Promise(r=>this.done=r)}
  removeEventListener('keydown',skip);removeEventListener('pointerdown',skip);this.strike();box.hidden=hint.hidden=true;box.textContent='';box.style.transition='';document.body.classList.remove('scene','gold');this.on=false
 }
 step(dt){
  if(!this.scene)return;const p=this.picture,long=p.seconds||8;if(this.hurried&&this.age>.25)this.t0=performance.now()-long*1000;this.hurried=false
  // The wall clock, not the game step: the narrator's voice plays in real time, and so does the picture.
  this.age=(performance.now()-(this.t0??performance.now()))/1000;this.time+=dt;this.open=p.black&&this.age>long-p.black?0:1;$('#film').classList.toggle('on',this.age<long-(p.black||0))
  for(const f of this.cast){if(f.move?.loop)f.tick(dt);f.animate(dt,new V(1.6,0,0).multiplyScalar(.6+.4*Math.sin(this.time)),this.time);ground(f)}
  p.each?.(this.age,dt,this.cast);if(this.age>=long){const d=this.done;this.done=null;d?.()}
 }
 draw(){
  const r=this.renderer,p=this.picture,u=this.paint.uniforms;if(!this.scene)return
  if(this.size.x!==r.domElement.width||this.size.y!==r.domElement.height){this.size.set(r.domElement.width,r.domElement.height);this.target.setSize(this.size.x,this.size.y)}
  const wide=this.size.x/this.size.y,k=this.age/(p.seconds||8),tall=Math.max(p.tall||6,(p.span||0)/wide)*(1-.06*k),low=.2,at=(p.from||0)+((p.to??p.from??0)-(p.from||0))*k
  Object.assign(this.camera,{left:-tall*wide/2,right:tall*wide/2,bottom:-tall*low,top:tall*(1-low)});this.camera.position.set(at,0,30);this.camera.updateProjectionMatrix()
  for(const f of this.cast){f.finish();if(f.pike)upright(f)}
  const keep=r.shadowMap.autoUpdate,clear=r.getClearAlpha(),color=r.getClearColor(new THREE.Color());r.shadowMap.autoUpdate=false;r.setClearColor(0x000000,0)
  r.setRenderTarget(this.target);r.clear();r.render(this.scene,this.camera);r.setClearColor(color,clear)
  u.open.value=this.open;u.time.value=this.time;u.fire.value=p.fire||0;u.ground.value=low;u.cell.value=Math.round(this.size.y/112);u.pan.value=at/tall*.4;u.pale.value=p.pale?1:0;u.dusk.value=p.dusk||0
  const s=p.sun||[0,-9,0];u.sun.value.set(s[0]-(at/tall),s[1],s[2])
  r.setRenderTarget(null);r.render(this.quad,this.flat);r.shadowMap.autoUpdate=keep
 }
}
