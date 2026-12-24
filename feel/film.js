// The gold screens. Black figures on gold leaf, the way old paintings tell a war, written in letters.
// The figures are the real fighters from the game, so armor and poses always match.
import * as THREE from 'three'
import {atlas,hash,ROWS} from './ascii.js'
import {Fighter,move} from './fighter.js'
import {puppet} from './puppet.js'
import {onPad,padName} from './keys.js'
const V=THREE.Vector3,$=s=>document.querySelector(s)
// Only the shape and its folds matter here. Red parts carry no blue, so the painter can tell them apart.
// A pale figure is marked the same way. Far hills are half see-through, so whoever stands in front stays readable.
const mark={black:'',red:'gl_FragColor.b=0.;',pale:'gl_FragColor.b=.35;',far:'gl_FragColor.a=.45;'}
const ink=kind=>{const m=new THREE.MeshNormalMaterial({side:THREE.DoubleSide});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace(/}\s*$/,mark[kind]+'}')};m.customProgramCacheKey=()=>kind;return m}
// The jacket: the trunk pushed out a little and cut at the waist and the upper arms, as in the game.
const coat=kind=>{const m=ink(kind),was=m.onBeforeCompile;m.onBeforeCompile=s=>{was(s);s.vertexShader=s.vertexShader.replace('void main() {','varying vec3 vRest;void main() {vRest=position;').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=normal*.04;')
 s.fragmentShader=s.fragmentShader.replace('void main() {','varying vec3 vRest;void main() {if(vRest.y<.88||vRest.y>1.5||abs(vRest.x)>.3)discard;')};m.customProgramCacheKey=()=>kind+'coat';return m}
const still=(clip,t)=>move([[9,clip,t,t]],{stay:true,grip:0,fade:0})
export const dead=still('Death01',2.35)
// Every body on the ground has its lowest point exactly on the floor it was placed on.
const SINK=.035
const CONTACT=[['toeL',.03],['toeR',.03],['footL',.075],['footR',.075],['shinL',.07],['shinR',.07],['handL',.035],['handR',.035]],T_=new V()
function ground(f){f.root.updateMatrixWorld(true);let m=1e9;for(const [k,pad] of CONTACT){const b=f.bone[k];if(!b)continue;b.getWorldPosition(T_);m=Math.min(m,T_.y-pad*(f.size||1))}
 if(m>1e8)return;const d=(f.floor_||0)-SINK*(f.size||1)-m;if(Math.abs(d)<1e-4)return;f.lift=(f.lift||0)+d;f.root.position.y+=d;f.root.updateMatrixWorld(true)}
// A marching spearman carries his spear straight up, leaning a little forward, whatever his arm does.
const Z_=new V(0,0,1),U_=new V(),Q_=new THREE.Quaternion(),P_=new THREE.Quaternion()
function upright(f){const s=f.sword;if(!s?.parent)return;s.parent.updateMatrixWorld(true);s.parent.getWorldQuaternion(P_)
 U_.set(Math.sin(f.yaw??0)*.05,1,Math.cos(f.yaw??0)*.05).normalize();Q_.setFromUnitVectors(Z_,U_);s.quaternion.copy(P_.invert().multiply(Q_));s.updateMatrixWorld(true)}
const CALM=new V(),STEP_=new V()
// Cloth on the gold screens hangs on the body: it is carried along by whoever wears it, so walking never throws it about.
// It bends round a knee and falls back. No swing, no flare, no flutter.
const HANG={drag:.5,shape:.16}
const hang=(f,going)=>{for(const c of f.cloths){c.drag=going?HANG.drag:.7;c.shape=going?HANG.shape:.004;const fall=c.step;c.step=function(h,w,caps,t){fall.call(this,h,CALM,caps,t,CALM)}}}
// Someone who stays where he is: his cloth is left to settle once in each of his poses, before anyone sees him.
// In the picture it only glides from one of those shapes to the next, on the bone it hangs from. No physics, so nothing can snap or flutter.
const QI_=new THREE.Quaternion(),AT_=new V()
function* drape(f){
 const list=f.keys_,shapes=new Map(f.cloths.map(c=>[c,[]])),where=new Map(),run=function*(n){for(let i=0;i<n;i++){f.animate(1/60,CALM,0);yield}}
 for(const c of f.cloths){const place=c.place;c.place=function(p,q){where.set(c,[p.clone(),q.clone()]);place.call(this,p,q)}}
 for(const [i,[t,pose]] of list.entries()){
  const same=i&&JSON.stringify(pose)===JSON.stringify(list[i-1][1])
  if(!i){f.clock_=t;yield* run(110)}else if(!same){const t0=list[i-1][0];for(let j=1;j<=30;j++){f.clock_=t0+(t-t0)*j/30;yield* run(1)}f.clock_=t;yield* run(70)}
  for(const [c,s] of shapes){if(same){s.push(s.at(-1));continue}
   const [p,q]=where.get(c),o=new Float32Array(c.n*3);QI_.copy(q).invert();for(let k=0;k<c.n;k++)AT_.fromArray(c.p,k*3).sub(p).applyQuaternion(QI_).toArray(o,k*3);s.push(o)}
 }
 for(const [c,s] of shapes){c.step=()=>{};c.place=function(p,q){
  const [i,k]=f.at_(),a=s[i],b=s[i+1]||a;for(let n=0;n<this.n*3;n+=3){AT_.set(a[n]+(b[n]-a[n])*k,a[n+1]+(b[n+1]-a[n+1])*k,a[n+2]+(b[n+2]-a[n+2])*k).applyQuaternion(q).add(p);AT_.y=Math.max(AT_.y,this.floor);AT_.toArray(this.p,n)}
  this.moved=true}}
 f.clock_=0;yield* run(1);f.sunk_=true;f.finish()
}
const carry=(f,d)=>{STEP_.copy(f.dir).multiplyScalar(f.goes*d);f.pos.add(STEP_);for(const c of f.cloths){if(c.was)c.was.add(STEP_);if(!c.first)c.shift(STEP_,CALM)}}
// Pages: a black hold (hold), a fade in (rise), the picture, a fade out (set). A page with a cut goes black at once and stays black.
const RISE=.45,SET=.35,VIA={smoke:1.9,ink:1.15}
// The voice starts this long after the picture does.
export const START=.4,startOf=p=>p.start??(p.via==='smoke'?1.05:p.via==='ink'?.65:START)
export class Film{
 constructor(renderer,kit){
  Object.assign(this,{renderer,kit,time:0,age:0,open:0,black:ink('black'),red:ink('red'),pale:ink('pale'),far:ink('far'),blackcoat:coat('black'),palecoat:coat('pale')})
  this.target=new THREE.WebGLRenderTarget(2,2,{samples:4,depthTexture:new THREE.DepthTexture(2,2)})
  this.camera=new THREE.OrthographicCamera(-1,1,1,-1,.1,60);this.flat=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.size=new THREE.Vector2()
  const v=x=>({value:x})
  this.paint=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{map:v(this.target.texture),deep:v(this.target.depthTexture),atlas:v(atlas),res:v(this.size),cell:v(12),open:v(0),time:v(0),fire:v(0),glow:v(1),ground:v(.2),sun:v(new V()),pan:v(0),pale:v(0),dusk:v(0),burn:v(0),burnAt:v(new V())},
   vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`varying vec2 v;uniform sampler2D map,deep,atlas;uniform vec2 res;uniform float cell,open,glow,time,fire,ground,pan,pale,dusk,burn;uniform vec3 sun,burnAt;${hash}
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
     // Flame: tall narrow tongues with a bright heart, leaning a little, each at its own pace.
     if(fire>0.){float y=(mid.y-ground)/fire,h=0.,c2=0.;
      for(int i=0;i<3;i++){float k=float(i),lean=.5*y*y*sin(time*.9+q.x*3.+k*2.),c=q.x*(5.+k*3.3)+k*3.7+lean,n=floor(c),e=abs(fract(c)-.5)*2.,r=hash(vec2(n,k+3.));
       float t=(.3+.7*r)*(.9+.1*sin(time*(1.6+2.*r)+r*20.))*(1.-.2*k),w=1.-e;h=max(h,t*w*w*(3.-2.*w));c2=max(c2,t*.55*w*w);}
      h=max(h,.1+.05*n2(vec2(q.x*9.,time*.8)));
      float burn=step(0.,y)*step(y,h),core=step(0.,y)*step(y,max(c2,.05));col=mix(col,vec3(.60,.11,.05),burn);col=mix(col,vec3(.93,.55,.18),core);}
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
     // The page burns: from one place (burnAt) outward, letter by letter. A glowing edge, behind it nothing but sparks.
     if(burn>0.){
      float n=fbm(s*vec2(3.3,3.9)+burnAt.xy*7.+17.)*.66+n2(s*14.+5.)*.13+hash(id+31.)*.05,e=length((s-burnAt.xy)*vec2(.6,.82))+n*.6+.12-burn*burnAt.z,k=letter(id,f,6.,9.);
      col=mix(col,col*vec3(.36,.20,.11),1.-smoothstep(.03,.19,e));
      col=mix(col,mix(vec3(1.,.74,.30),vec3(.78,.13,.04),smoothstep(.004,.04,e))*(.42+.75*k),step(0.,e)*(1.-smoothstep(.036,.046,e)));
      float left=exp(min(e,0.)*13.)*step(.8,hash(id+floor(time*4.+hash(id)*4.)))*.8,w=hash(vec2(id.x,3.)),up=fract(hash(vec2(id.x,7.))+time*(.10+.17*w)),spark=step(.8,hash(vec2(id.x,11.)))*step(abs(mid.y-up),size.y/res.y*.55)*smoothstep(.12,.3,burn)*(1.-smoothstep(.8,1.,burn))*(1.-up);
      col=mix(col,vec3(.95,.30,.07)*k*max(left,spark*1.2),step(e,0.));}
     // Letters arrive and leave one at a time.
     float seen=step(hash(id+77.)*.8+.2*abs(mid.x-.5)*2.,open);gl_FragColor=vec4(col*seen*glow,1.);}`})
  this.quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),this.paint);this.quad.frustumCulled=false
  // From one page to the next (p.via). smoke: it rolls across, takes the old page and leaves the new one behind it.
  // ink: the new page soaks through the old one in blots. The smoke is letters too, a little lighter where it curls.
  this.was_=new THREE.WebGLRenderTarget(2,2,{depthBuffer:false});this.now_=new THREE.WebGLRenderTarget(2,2,{depthBuffer:false})
  this.pass=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{old:v(this.was_.texture),next:v(this.now_.texture),atlas:v(atlas),res:v(this.size),cell:v(12),k:v(0),time:v(0),ink:v(0),seed:v(0)},
   vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`varying vec2 v;uniform sampler2D old,next,atlas;uniform vec2 res;uniform float cell,k,time,ink,seed;${hash}
    float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
    float fbm(vec2 p){return n2(p)*.5+n2(p*2.03+7.)*.27+n2(p*4.1+3.)*.15+n2(p*8.3+11.)*.08;}
    void main(){
     vec2 size=vec2(cell,cell*1.6),g=v*res/size,id=floor(g),f=fract(g),m=(id+.5)*size/res,s=vec2(m.x*res.x/res.y,m.y),q=vec2(v.x*res.x/res.y,v.y);
     vec3 a=texture2D(old,v).rgb,b=texture2D(next,v).rgb;
     if(ink>.5){
      vec2 w=vec2(fbm(q*2.2+1.+seed),fbm(q*2.2+9.+seed));float n=fbm(q*1.7+w*1.3)*1.5-.25,t=k*1.36-.18,d=t-n;
      float seen=smoothstep(0.,.05,d),edge=smoothstep(-.16,0.,d)*(1.-smoothstep(0.,.2,d));
      gl_FragColor=vec4(mix(a,b,seen)*(1.-.42*edge),1.);return;}
     // The bank of smoke drifts right and up, and folds into itself.
     vec2 u=s*vec2(1.5,2.1)-vec2(time*.42,time*.16)+seed,w=vec2(fbm(u+3.),fbm(u+vec2(8.,1.)));float n=fbm(u+w*1.7),curl=fbm(u*1.9-w*2.2+5.);
     float x=m.x+(n-.5)*.75+.10*(m.y-.5),front=mix(-.62,1.62,k);
     float thick=smoothstep(-.30,-.06,front-x)*(1.-smoothstep(.10,.44,front-x+.0));thick=max(thick,0.);
     float under=smoothstep(-.02,.06,front-x-.02);
     float lum=clamp(.10+.75*smoothstep(.34,.72,curl),0.,1.),ch=texture2D(atlas,vec2((floor(hash(id+3.)*16.)+f.x)/16.,(${(ROWS-1).toFixed(1)}-(3.+floor(3.6*clamp(lum,0.,.99)))+f.y)/${ROWS.toFixed(1)})).r;
     vec3 grey=mix(vec3(.055,.045,.04),vec3(.42,.36,.29),lum)*(.55+.62*ch);
     gl_FragColor=vec4(mix(mix(a,b,under),grey,smoothstep(0.,.8,thick)),1.);}`})
  this.wipe=new THREE.Mesh(this.quad.geometry,this.pass);this.wipe.frustumCulled=false
 }
 // Build one picture. put(look,{x,z,yaw,pose,size,red}) adds a figure, shape() adds scenery.
 // All at once here; in play() the next page is made a few milliseconds a frame while this one is on (PERF: no stop at a page change).
 stage(picture){
  const n=this.next_?.picture===picture?this.next_:this.make(picture);if(n!==this.next_)this.drop();this.next_=null;while(!n.work.next().done);
  this.strike();this.scene=n.scene;this.cast=n.cast;this.picture=picture;this.cut=n.cut;this.lead=n.lead
 }
 make(picture){const n={picture,scene:new THREE.Scene(),cast:[],cut:1e9,lead:0};n.work=this.build_(n);return n}
 ahead(ms){const n=this.next_;if(!n||n.done)return;const t=performance.now();do{if(n.work.next().done){n.done=true;break}}while(performance.now()-t<ms)}
 drop(){const n=this.next_;this.next_=null;if(n){for(const f of n.cast)f.remove();n.scene.traverse(o=>{if(o.geometry)o.geometry.dispose()})}}
 *build_(set){
  const {picture,scene}=set,jobs=[]
  const hue=(o,kind='black')=>{for(const m of [].concat(o))m.traverse(q=>{if(q.isMesh)q.material=this[kind]})}
  const T=picture.seconds||8;if(picture.hit)picture.black=T-(picture.voice?startOf(picture)+picture.voice+.06:T-.7);const H=T-(picture.black||0);set.cut=picture.black?H:1e9 // fixed here: a late voice may make the page longer, but never lets the blade land
  // Behind smoke nobody has begun yet: what they do starts when they can be seen.
  const lead=set.lead=picture.via?startOf(picture)-START:0
  picture.build({T:T-lead,H:H-lead,
   // put(look, where, what he does). keys: his poses and when. walk, run: how fast he goes. lying: a body on the ground.
   put:(look,{x=0,y=0,z=0,yaw=0,keys,pose,walk=0,run=0,step=0,drawn=false,lying=false,pale,red=pale}={})=>{jobs.push(()=>{
    const f=new Fighter(scene,this.kit,{lite:true,...look});f.away=true;f.at(x,z,yaw);f.pos.y=y;const pike=look.weapon==='spear';f.draw(drawn||pike);f.pike=pike;f.trail.mesh.visible=false
    const body=pale?'pale':'black';hue(f.root,body);hue(f.props,body);hue(f.cloths.map(c=>c.mesh),body);if(f.cape)hue(f.cape.mesh,'red');for(const c of f.coats)c.material=this[body+'coat'];for(const c of f.cloths)c.floor=y+.02
    // The long loose scarf end is left out: here it only swung about. The wrap round the neck stays.
    f.scarf.mesh.visible=false;f.cloths=f.cloths.filter(c=>c!==f.scarf);const place=f.scarf;place.place=place.step=()=>{};if(red)hue(f.props[1],'red')
    f.floor_=y;if(lying){f.lying=true;f.play(dead)}else puppet(f,{keys:keys||[[0,pose||(run?'flee':walk?look.weapon==='spear'?'spear':'march':'stand')]],walk,run,step})
    if(!lying)hang(f,!!(walk||run));set.cast.push(f)
   })},
   shape:(g,{x=0,y=0,z=0,r=[0,0,0],s=[1,1,1],red,far,pale}={})=>{const m=new THREE.Mesh(g,red?this.red:pale?this.pale:far?this.far:this.black);m.position.set(x,y,z);m.rotation.set(...r);m.scale.set(...s);scene.add(m);return m}
  })
  // Let the cloth fall into place before anyone sees it. A walker takes a full stride on the spot meanwhile.
  for(const j of jobs){j();yield}
  for(const f of set.cast){if(!f.lying&&!f.goes){yield* drape(f);continue}const n=f.lying?60:90;if(f.goes){f.pos.addScaledVector(f.dir,-f.goes*n/60);for(const c of f.cloths)c.first=true}for(let i=0;i<n;i++){if(f.goes)carry(f,1/60);f.animate(1/60,CALM,0);if(f.lying&&i<3)ground(f);yield}f.sunk_=true;f.finish()}
 }
 strike(){if(!this.scene)return;for(const f of this.cast)f.remove();this.scene.traverse(o=>{if(o.geometry)o.geometry.dispose()});this.scene=null}
 // quiet: nobody is told how to skip it, and the first second cannot be skipped by accident.
 async play(list,{quiet}={}){
  this.on=true;const box=$('#film');box.hidden=false;document.body.classList.add('scene','gold')
  const hint=$('#skip'),say=()=>{hint.textContent=onPad()?padName('ok')+' next picture · Hold '+padName('back')+' skip all':'Any key: next picture · Esc: skip all'};say();addEventListener('padfamily',say);hint.hidden=!!quiet;this.ended=false
  // Any key turns to the next picture. Esc leaves all of them.
  const skip=e=>{if(e.repeat||quiet&&this.age<1.3)return;e.preventDefault();if(e.key==='Escape')this.ended=true;this.hurried=true};addEventListener('keydown',skip);addEventListener('pointerdown',skip)
  // Hard cuts: each picture and its words are there at once and gone at once.
  box.style.transition='none'
  this.kept=false;for(const [i,p] of list.entries()){if(this.ended)break;this.kept=false;if(p.via&&this.scene&&this.lit>.5)this.keep();this.into=!!list[i+1]?.via;this.stage(p);if(list[i+1])this.next_=this.make(list[i+1]);this.age=0;this.was=0;this.t0=performance.now()+(p.hold||0)*1000;this.heard=0;this.lit=0;this.hurried=false;box.innerHTML=p.text?'<b class="'+(p.who==='You'?'you':'them')+'">'+(p.who||'Narrator')+'</b>: '+p.text.replace(/[<&]/g,c=>c==='<'?'&lt;':'&amp;'):'';box.classList.remove('on');await new Promise(r=>this.done=r)}
  removeEventListener('keydown',skip);removeEventListener('pointerdown',skip);removeEventListener('padfamily',say);this.strike();this.drop();box.hidden=hint.hidden=true;box.textContent='';box.style.transition='';document.body.classList.remove('scene','gold');this.on=false
 }
 step(dt){
  if(!this.scene)return;const p=this.picture,long=p.seconds||8;if(this.hurried&&this.age>.25)this.t0=performance.now()-long*1000;this.hurried=false
  // The wall clock, not the game step: the narrator's voice plays in real time, and so does the picture.
  this.age=(performance.now()-(this.t0??performance.now()))/1000;this.time+=dt;this.open=this.age>this.cut?0:1;$('#film').classList.toggle('on',this.age>=startOf(p)-.2&&this.age<Math.min(long-SET*.6,this.cut))
  // Slow in, slow out. The blade never waits for a fade: there it is black at once.
  const k=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};this.lit=(this.kept?1:k(this.age/(p.rise??RISE)))*(this.cut<1e8||this.into||p.burn?1:k((long-this.age)/(p.set??SET)));this.burnt=p.burn?Math.pow(Math.max(0,Math.min(1,(this.age-p.burn.at)/p.burn.s)),1.2):0
  // Steel and footsteps, each at its own second. t is counted from the black when the page has one.
  const S=p.sounds||[];while(this.heard<S.length&&this.age>=S[this.heard][0]+(this.cut<1e8?this.cut:this.lead||0)){const [,n,o]=S[this.heard++];this.sound?.(n,{force:true,layer:true,jitter:.02,...o})}
  // Only the people move. Nothing blows about: cloth follows the body it hangs on, and rests when he does.
  const d=Math.min(.05,Math.max(0,this.age-Math.max(0,this.was??this.age)));this.was=this.age
  for(const f of this.cast){if(f.lying||!f.busy_())continue;f.clock_=Math.max(0,this.age-(this.lead||0));if(f.goes)carry(f,d);if(d>0){f.animate(d,CALM,0);f.finish()}}
  this.ahead(4)
  p.each?.(this.age,dt,this.cast);if(this.age>=long){const d=this.done;this.done=null;d?.()}
 }
 // The last frame of a page, kept for the smoke that takes it.
 keep(){this.draw(this.was_);this.kept=true}
 draw(to){
  const r=this.renderer,p=this.picture,u=this.paint.uniforms;if(!this.scene)return
  if(this.size.x!==r.domElement.width||this.size.y!==r.domElement.height){this.size.set(r.domElement.width,r.domElement.height);this.target.setSize(this.size.x,this.size.y)}
  if(to&&(to.width!==this.size.x||to.height!==this.size.y))to.setSize(this.size.x,this.size.y)
  const wide=this.size.x/this.size.y,tall=Math.max(p.tall||6,(p.span||0)/wide),low=.2,at=p.at||0
  Object.assign(this.camera,{left:-tall*wide/2,right:tall*wide/2,bottom:-tall*low,top:tall*(1-low)});this.camera.position.set(at,0,30);this.camera.updateProjectionMatrix()
  for(const f of this.cast)if(f.pike)upright(f)
  const keep=r.shadowMap.autoUpdate,clear=r.getClearAlpha(),color=r.getClearColor(new THREE.Color());r.shadowMap.autoUpdate=false;r.setClearColor(0x000000,0)
  r.setRenderTarget(this.target);r.clear();r.render(this.scene,this.camera);r.setClearColor(color,clear)
  u.open.value=this.open;u.glow.value=this.lit??1;u.time.value=this.time;u.fire.value=p.fire||0;u.ground.value=low;u.cell.value=Math.round(this.size.y/112);u.pan.value=0;u.pale.value=p.pale?1:0;u.dusk.value=p.dusk||0;u.burn.value=this.burnt||0;if(p.burn)u.burnAt.value.set(p.burn.x,p.burn.y,1.24)
  const s=p.sun||[0,-9,0];u.sun.value.set(s[0],s[1],s[2])
  const k=p.via&&this.kept&&!to?this.age/VIA[p.via]:1
  if(k<1){const w=this.pass.uniforms;w.k.value=Math.max(0,k);w.time.value=this.age;w.cell.value=u.cell.value;w.ink.value=p.via==='ink'?1:0;w.seed.value=(p.text.length*7.3)%31
   if(this.now_.width!==this.size.x||this.now_.height!==this.size.y)this.now_.setSize(this.size.x,this.size.y)
   r.setRenderTarget(this.now_);r.render(this.quad,this.flat);r.setRenderTarget(null);r.render(this.wipe,this.flat)}
  else{r.setRenderTarget(to||null);r.render(this.quad,this.flat);r.setRenderTarget(null)}
  r.shadowMap.autoUpdate=keep
 }
}
