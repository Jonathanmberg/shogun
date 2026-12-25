// The title screen. A katana stands in a field of white pampas grass under a storm, and the menu sits on the left.
// It is its own small 3D scene with its own renderer, drawn first as a picture and then lightly written over with
// letters (the same letters as the game, finer and at a third of their strength). While it shows, game.js draws
// nothing; once a choice is made it fades out, frees its renderer and the game takes over.
// The menu calls the old #continue and #new buttons, so game.js keeps its handlers.
import * as THREE from 'three'
import {atlas,ROWS,hash} from './ascii.js'
import * as music from './music.js'
import * as sfx from './sfx.js'
import {state} from './state.js'
import {Options} from './options.js'
const $=s=>document.querySelector(s),V=THREE.Vector3
const el=$('#title')
// Frame-by-frame recordings (?manual) skip the title, as before.
if(location.search.includes('manual'))el.hidden=true
// covered: nothing of the title is to be seen yet, or any more (the opening card, the dark before the journey).
export const title={get on(){return !el.hidden},get covered(){return !started||!!leaving},menu:null}
window.titleScreen=title

// ---------- shaders shared by the sky and the blade's reflection ----------
const noise=`${hash}
float h3(vec3 p){return hash(p.xy+p.z*17.13);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
  mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n3(p);p=p*2.03+vec3(1.7,9.2,.31);a*=.5;}return s;}
float fbm3(vec3 p){float s=0.,a=.5;for(int i=0;i<3;i++){s+=a*n3(p);p=p*2.07+vec3(4.1,1.3,.7);a*=.5;}return s;}`
// p: x 0..aspect left to right, y 0..1 bottom to top. The storm: heavy rolls above, a pale band at the horizon,
// a misty light behind the sword and long streaks of wind.
const skyFn=`
vec3 sky(vec2 p,float t,float aspect){
 float y=p.y,x=p.x/aspect;
 vec3 top=vec3(.21,.28,.29),mid=vec3(.25,.33,.33),low=vec3(.50,.59,.61);
 vec3 c=mix(low,mid,smoothstep(.1,.42,y));c=mix(c,top,smoothstep(.5,1.,y));
 // Rolling cloud masses in stacked bands, churning slowly and drifting right.
 vec2 q=vec2(p.x*1.15+t*.02,p.y*4.2);
 vec2 w=vec2(fbm3(vec3(q*1.1,t*.035)),fbm3(vec3(q*1.1+5.2,t*.035+3.)));
 vec2 qq=q+w*vec2(2.1,.7);
 float d=fbm(vec3(qq*1.7,t*.03));
 float up=fbm(vec3((qq+vec2(.02,.07))*1.7,t*.03));
 float cover=mix(.47,.42,smoothstep(.3,.95,y));
 float mass=smoothstep(cover-.05,cover+.09,d);
 // Lit where the cloud thins toward the light below it, dark in the thick of it.
 float rim=clamp((d-up)*7.+.25,0.,1.);
 vec3 dark=mix(vec3(.12,.16,.18),vec3(.20,.25,.27),smoothstep(.75,.25,y));
 vec3 lit=mix(vec3(.34,.42,.44),vec3(.56,.65,.67),smoothstep(.55,.15,y));
 float thick=smoothstep(.5,.82,d)*smoothstep(.3,.7,y);
 vec3 cl=mix(lit,dark,clamp(thick*1.25-rim*.35+.1,0.,1.));
 c=mix(c,cl,mass*mix(.6,.95,smoothstep(.12,.55,y)));
 // A shelf of lighter cloud rolling across the middle, its lower edge torn by the wind.
 float edge=.47+.07*fbm3(vec3(p.x*2.2+t*.02,0.,t*.04))-.05*x;
 float shelf=smoothstep(edge-.02,edge+.05,y)*smoothstep(edge+.26,edge+.08,y);
 c=mix(c,mix(c,lit*.95,.55+.45*rim),shelf*.55*(1.-thick*.6));
 c*=1.-.25*smoothstep(edge-.02,edge-.13,y)*smoothstep(.2,.36,y);
 // Fine billows on the edges.
 c+=vec3(.05,.06,.065)*smoothstep(.5,.75,fbm3(vec3(qq*4.2,t*.05)))*smoothstep(.1,.5,y)*(1.-thick);
 // The light behind the sword: a pale mist low on the horizon.
 vec2 g=vec2((x-.62)*1.5,y-.17);
 float haze=exp(-dot(g,g)*8.)*(.65+.5*fbm3(vec3(p*vec2(1.4,4.)+vec2(0.,-t*.05),t*.05)));
 c+=vec3(.34,.41,.42)*haze;
 // Long streaks of wind, rising to the right.
 vec2 r=vec2(p.x*.96+p.y*.28,p.y*.96-p.x*.28);
 float s=fbm3(vec3(r.x*1.3-t*.07,r.y*24.,t*.05));
 float band=smoothstep(.08,.28,y)*smoothstep(.6,.3,y)*smoothstep(.0,.3,x)*smoothstep(1.,.6,x);
 c+=vec3(.30,.35,.36)*smoothstep(.52,.8,s)*band*(.45+.55*n3(vec3(r*2.5,t*.1)));
 // A darker top.
 c*=1.-.08*smoothstep(.65,1.,y);
 // Darker heavy masses across the top middle, like the picture.
 c*=1.-.3*smoothstep(.45,.9,y)*exp(-pow((x-.45)*2.2,2.))*smoothstep(.45,.7,d);
 return c*vec3(.9,1.,.97)*.84;
}`

// ---------- textures drawn once ----------
function plumeTexture(){
 const W=64,H=256,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d')
 g.fillStyle='#000';g.fillRect(0,0,W,H);g.globalCompositeOperation='lighter'
 // Rachis from the base (bottom) to the tip (top), with fine fibres combed toward the tip.
 for(let i=0;i<1500;i++){
  const s=Math.random(),y=H-6-s*(H-14),shape=Math.sin(Math.min(1,s*1.15)*Math.PI)**.7*(1-s*.35),len=(6+Math.random()*24)*shape,side=Math.random()<.5?-1:1
  const ang=(.3+Math.random()*.55),x2=W/2+side*Math.sin(ang)*len*.95,y2=y-Math.cos(ang)*len*1.25
  const a=.07+Math.random()*.16;g.strokeStyle=`rgba(255,255,255,${a})`;g.lineWidth=.4+Math.random()*.8;g.filter=Math.random()<.5?'blur(.8px)':'none'
  g.beginPath();g.moveTo(W/2+(Math.random()-.5)*2,y);g.quadraticCurveTo(W/2+side*len*(.2+Math.random()*.5),y-len*(.3+Math.random()*.6),x2+(Math.random()-.5)*6,y2);g.stroke()
 }
 g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=1.4;g.beginPath();g.moveTo(W/2,H);g.lineTo(W/2,8);g.stroke()
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.NoColorSpace;return t
}
function handleTexture(){
 // Around the grip (u) and along it (v): white cord wrapped over black diamonds.
 const W=256,H=512,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d')
 g.fillStyle='#e9ebe7';g.fillRect(0,0,W,H)
 const n=9,ch=H/n
 for(let i=0;i<n;i++)for(const u of [W*.25,W*.75]){
  const y=i*ch+ch/2;g.fillStyle='#121414';g.beginPath();g.moveTo(u,y-ch*.42);g.lineTo(u+W*.11,y);g.lineTo(u,y+ch*.42);g.lineTo(u-W*.11,y);g.closePath();g.fill()
 }
 // The crossing cords, shaded at their edges.
 for(let i=0;i<=n;i++){const y=i*ch;g.strokeStyle='rgba(170,176,174,.25)';g.lineWidth=1.5
  for(const d of [1,-1]){g.beginPath();g.moveTo(0,y);for(let k=0;k<=8;k++){const u=k/8*W;g.lineTo(u,y+d*Math.abs(Math.sin(k/8*Math.PI*2))*ch*.5)}g.stroke()}}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.NoColorSpace;t.anisotropy=4;return t
}
// A dry brush stroke for the selected row: dense and blunt on the left, breaking into bristle streaks on the right.
function brushStroke(seed){
 let s=seed*9301+49297;const r=()=>((s=(s*9301+49297)%233280)/233280)
 const W=1024,H=140,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d')
 const top=22,bot=H-26
 for(let i=0;i<260;i++){
  const y=top+(bot-top)*r()+(r()-.5)*4,mid=1-Math.abs((y-top)/(bot-top)-.5)*2
  const x0=4+r()*10+(1-mid)*r()*18,len=W*(.28+.5*Math.pow(r(),1.4)*(.45+.55*mid))+(r()<.12?W*.3*r():0)
  let x=x0;const w=.8+r()*2.6,a=.25+.6*r()
  g.lineWidth=w
  while(x<x0+len){const seg=10+r()*90,k=(x-x0)/len,gap=r()<k*k*.55
   if(!gap){g.strokeStyle=`rgba(244,245,243,${a*(1-k*k*.7)})`;g.beginPath();g.moveTo(x,y+(x/W)*-6);g.lineTo(Math.min(x+seg,x0+len),y+((x+seg)/W)*-6);g.stroke()}
   x+=seg+(gap?r()*30:0)}
 }
 // Fill the body so the text sits on solid white.
 const grd=g.createLinearGradient(0,0,W*.62,0);grd.addColorStop(0,'rgba(244,245,243,.95)');grd.addColorStop(.55,'rgba(244,245,243,.8)');grd.addColorStop(1,'rgba(244,245,243,0)')
 g.fillStyle=grd;g.beginPath();g.moveTo(6,top+6);g.lineTo(W*.62,top+10);g.lineTo(W*.6,bot-6);g.lineTo(8,bot-2);g.closePath();g.fill()
 return c.toDataURL()
}

// ---------- the scene ----------
// The field: falls away from the camera, rises toward the right of the picture, a slight dip left of the middle.
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
const ground=(x,z)=>{const d=Math.max(.5,-z),k=x/(d*.578);return -.07-.1*Math.max(0,d-3.4)+.24*smooth(-.35,1.1,k)*Math.min(1,d/2.5)+.16*smooth(-.4,-1.1,k)-.12*Math.exp(-(((k-.1)/.38)**2))*Math.min(1,d/1.5)+.04*Math.sin(x*1.3+d*.7)}
function build(){
 const renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'})
 renderer.setPixelRatio(Math.min(1.5,devicePixelRatio))
 renderer.domElement.className='tscene';el.prepend(renderer.domElement)
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(36,16/9,.05,120)
 camera.position.set(0,1,0);camera.lookAt(0,1.35,-5)
 const u={time:{value:0},aspect:{value:16/9}}
 // Sky: a screen-filling quad drawn behind everything.
 const sky=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:u,depthWrite:false,depthTest:false,
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,.9999,1.);}',
  fragmentShader:`varying vec2 v;uniform float time,aspect;${noise}${skyFn}void main(){gl_FragColor=vec4(sky(vec2(v.x*aspect,v.y),time,aspect),1.);}`}))
 sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky)
 const fog=`vec3 fogc(float d,vec3 c){return mix(c,vec3(.46,.53,.54),smoothstep(2.5,12.,d)*.75);}`
 const wind=`float gust(vec2 p,float t){return .5+.32*sin(p.x*.55+p.y*.18+t*1.5)+.18*sin(p.x*1.7-p.y*.4+t*2.6);}`
 // Plumes and blades share one ribbon: a curve that starts at a point, leans left and bends further with the wind.
 const ribbon=(plume)=>`uniform float time;attribute vec4 a,b;varying vec2 vUv;varying float vShade,vDist,vS;${wind}
  void main(){
   float s=uv.y,side=uv.x-.5;vUv=uv;vS=s;
   vec3 base=vec3(a.x,a.y,a.z);float L=a.w;
   float g=gust(base.xz,time);
   float ang=b.x+g*${plume?'.35':'.25'}+sin(time*3.1+b.z)*.05*(.4+g);
   float c=${plume?'.25+g*.45':'.35+g*.4'};
   float th=ang+c*s;
   vec3 D=normalize(vec3(-1.,0.,b.y)),up=vec3(0.,1.,0.);
   vec3 p=base+L*(D*(cos(ang)-cos(th))/c+up*(sin(th)-sin(ang))/c);
   vec3 T=normalize(D*sin(th)+up*cos(th));
   vec3 S=normalize(cross(T,normalize(cameraPosition-p)));
   float w=${plume?'b.w':'b.w*(1.-s*.85)'};
   p+=S*side*w;
   vShade=fract(b.z*7.31);vDist=distance(p,cameraPosition);
   gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  }`
 const plumeMat=new THREE.ShaderMaterial({uniforms:{time:u.time,map:{value:plumeTexture()}},alphaToCoverage:true,side:THREE.DoubleSide,
  vertexShader:ribbon(true),
  fragmentShader:`uniform sampler2D map;varying vec2 vUv;varying float vShade,vDist,vS;${fog}
   void main(){vec4 t=texture2D(map,vUv);float a=t.r;if(a<.08)discard;
    vec3 lo=vec3(.32,.37,.33),hi=vec3(1.04,1.06,1.);
    vec3 c=mix(lo,hi,clamp(a*1.25,0.,1.)*(.55+.45*vS)*(.72+.38*vShade));
    gl_FragColor=vec4(fogc(vDist,c),smoothstep(.08,.45,a));}`})
 const bladeMat=new THREE.ShaderMaterial({uniforms:{time:u.time},side:THREE.DoubleSide,
  vertexShader:ribbon(false),
  fragmentShader:`varying vec2 vUv;varying float vShade,vDist,vS;${fog}
   void main(){vec3 c=mix(vec3(.07,.09,.085),vec3(.36,.42,.39),vS*(.6+.6*vShade));gl_FragColor=vec4(fogc(vDist,c),1.);}`})
 // Where things grow. Near the camera the plumes are large and few; further away they thin into a pale band.
 const plumes=[],blades=[]
 let seed=7;const rnd=()=>((seed=(seed*16807)%2147483647)/2147483647)
 const place=(n,list,kind)=>{for(let i=0;i<n;i++){
  const d=1.25+Math.pow(rnd(),1.5)*11,half=d*Math.tan(36/2*Math.PI/180)*16/9*1.25,x=(rnd()*2-1)*half,z=-d
  // Keep a little room around the sword so it stands clear.
  const nx=x/(.578*d),clear=d<3.3?Math.max(0,1-Math.abs(nx-.47)/.24)*Math.min(1,(3.3-d)/.6):0
  const h=ground(x,z)
  if(kind==='plume'){const H=(.26+rnd()*.24)*(1-.75*clear),L=.22+rnd()*.22;list.push([x,h+H,z,L,.35+rnd()*.6,(rnd()-.5)*.8,rnd()*50,.11+rnd()*.07,h])}
  else list.push([x,h,z,.35+rnd()*.4,.1+rnd()*.45,(rnd()-.5)*.9,rnd()*50,.01+rnd()*.008,h])
 }}
 place(1900,plumes,'plume');place(5000,blades,'blade')
 // A few large plumes right in front of the camera, mostly at the sides, for depth.
 for(let i=0;i<46;i++){const d=.8+rnd()*1.1,half=d*.578,nx=rnd()<.6?-1+rnd()*.9:.15+rnd()*.85,x=nx*half,z=-d,h=ground(x,z)
  if(nx>.1&&nx<.8)continue
  const L=.42+rnd()*.3,top=1+.07*d+(-.98+rnd()*.5+.2*Math.max(0,nx))*.325*d;plumes.push([x,top-L*.55,z,L,.45+rnd()*.5,(rnd()-.5)*.6,rnd()*50,.22+rnd()*.1,h])}
 // Stems for the plumes: the plume's own base, grown down to the ground.
 for(const p of plumes)blades.push([p[0]+.02,p[8],p[2],p[1]-p[8]+.02,.08+p[4]*.12,p[5],p[6],.006,p[8]])
 const inst=(list,mat,segs)=>{const geo=new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1,1,1,segs));geo.instanceCount=list.length
  geo.setAttribute('a',new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(p=>[p[0],p[1],p[2],p[3]])),4))
  geo.setAttribute('b',new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(p=>[p[4],p[5],p[6],p[7]])),4))
  const m=new THREE.Mesh(geo,mat);m.frustumCulled=false;scene.add(m);return m}
 inst(blades,bladeMat,5);inst(plumes,plumeMat,6)
 // The ground under it all.
 const gg=new THREE.PlaneGeometry(40,30,60,40);gg.rotateX(-Math.PI/2);gg.translate(0,0,-15);const pa=gg.attributes.position;for(let i=0;i<pa.count;i++)pa.setY(i,ground(pa.getX(i),pa.getZ(i))-.02)
 scene.add(new THREE.Mesh(gg,new THREE.ShaderMaterial({vertexShader:'varying float vD;void main(){vec4 w=modelMatrix*vec4(position,1.);vD=distance(w.xyz,cameraPosition);gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:`varying float vD;${fog}void main(){gl_FragColor=vec4(fogc(vD,vec3(.09,.12,.11)),1.);}`})))

 // ---------- the sword ----------
 const sword=new THREE.Group()
 const light=`vec3 L=normalize(vec3(.55,.5,-.65));`
 // Blade: swept along a gentle curve. Local: tsuba at 0, the blade runs down -y, the edge on +x.
 {const N=110,len=2.6,bend=.25,prof=[[-1,.5],[-.55,1],[.05,.95],[1,0],[.05,-.95],[-.55,-1],[-1,-.5]],pos=[],uv=[],idx=[]
  let cx=0,cy=0
  for(let i=0;i<=N;i++){const t=i/N,ang=bend*t*len,dir=[-Math.sin(ang),-Math.cos(ang)],nrm=[-dir[1],dir[0]]
   if(i){cx+=dir[0]*len/N;cy+=dir[1]*len/N}
   const w=.025*(1-.2*t),th=.0055*(1-.3*t)
   prof.forEach(([a,b],k)=>{pos.push(cx+nrm[0]*a*w,cy+nrm[1]*a*w,b*th);uv.push((a+1)/2,t)})}
  const P=prof.length;for(let i=0;i<N;i++)for(let k=0;k<P;k++){const a=i*P+k,b2=i*P+(k+1)%P,c=a+P,d=b2+P;idx.push(a,c,b2,b2,c,d)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
  const m=new THREE.ShaderMaterial({uniforms:{time:u.time},
   vertexShader:'varying vec3 vN,vP;varying vec2 vUv;void main(){vUv=uv;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
   fragmentShader:`varying vec3 vN,vP;varying vec2 vUv;uniform float time;${hash}
    vec3 env(vec3 r){float y=r.y;vec3 c=y<0.?mix(vec3(.30,.35,.33),vec3(.12,.15,.14),clamp(-y*3.,0.,1.)):mix(vec3(.66,.74,.75),vec3(.20,.26,.28),clamp(y*1.6,0.,1.));
     return c+vec3(.35,.4,.4)*exp(-pow((y-.06)*9.,2.));}
    void main(){vec3 V=normalize(cameraPosition-vP),N=normalize(vN);if(dot(N,V)<0.)N=-N;vec3 R=reflect(-V,N);
     vec3 c=env(R)*.92+.04;
     // The temper line: a frosted wave along the edge.
     float wave=.66+.05*sin(vUv.y*60.)+.03*sin(vUv.y*143.);float hamon=smoothstep(wave,wave+.05,vUv.x);
     c=mix(c,c*.8+vec3(.2,.23,.23),hamon*.45);
     float fr=pow(1.-max(dot(N,V),0.),3.);c+=vec3(.25,.3,.3)*fr;
     // Now and then light runs down the blade.
     float gl=fract(time/7.5)*2.2-.4;c+=vec3(.9,.95,.95)*exp(-pow((vUv.y-gl)*9.,2.))*.55;
     gl_FragColor=vec4(c,1.);}`})
  sword.add(new THREE.Mesh(g,m))}
 const plain=(col,spec=0)=>new THREE.ShaderMaterial({vertexShader:'varying vec3 vN,vP;void main(){vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`varying vec3 vN,vP;void main(){${light}vec3 N=normalize(vN),V=normalize(cameraPosition-vP);float d=max(dot(N,L),0.);vec3 c=vec3(${col.join(',')})*(.38+.75*d);c+=${spec.toFixed(2)}*pow(max(dot(reflect(-L,N),V),0.),18.);c+=vec3(.08,.1,.1)*pow(1.-max(dot(N,V),0.),2.);gl_FragColor=vec4(c,1.);}`})
 // Habaki, tsuba and the collars.
 const habaki=new THREE.Mesh(new THREE.BoxGeometry(.04,.03,.0125),plain([.42,.36,.24],.5));habaki.position.y=-.017;sword.add(habaki)
 const tsuba=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.011,40),plain([.07,.075,.075],.35));tsuba.position.y=.0045;tsuba.scale.z=.82;sword.add(tsuba)
 const seppa=new THREE.Mesh(new THREE.CylinderGeometry(.024,.024,.004,24),plain([.55,.48,.32],.4));seppa.position.y=.011;seppa.scale.z=.7;sword.add(seppa)
 const fuchi=new THREE.Mesh(new THREE.CylinderGeometry(.022,.0235,.022,24),plain([.09,.09,.09],.3));fuchi.position.y=.024;fuchi.scale.z=.72;sword.add(fuchi)
 // Grip: white cord and black diamonds.
 const grip=new THREE.Mesh(new THREE.CylinderGeometry(.021,.022,.24,32,1,true),new THREE.ShaderMaterial({uniforms:{map:{value:handleTexture()}},
  vertexShader:'varying vec3 vN,vP;varying vec2 vUv;void main(){vUv=uv;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`uniform sampler2D map;varying vec3 vN,vP;varying vec2 vUv;void main(){${light}vec3 N=normalize(vN),V=normalize(cameraPosition-vP);vec3 t=texture2D(map,vec2(vUv.x+.0,vUv.y)).rgb;
   float d=max(dot(N,L),0.)*.6+.4*max(dot(N,normalize(cameraPosition-vP)),0.);vec3 c=t*(.42+.75*d);c+=vec3(.1,.12,.12)*pow(1.-max(dot(N,V),0.),2.);gl_FragColor=vec4(c,1.);}`}))
 grip.position.y=.035+.12;grip.scale.z=.74;sword.add(grip)
 const kashira=new THREE.Mesh(new THREE.CylinderGeometry(.022,.021,.016,24),plain([.08,.08,.08],.4));kashira.position.y=.283;kashira.scale.z=.74;sword.add(kashira)
 // Standing in the ground, leaning left, its flat turned a little toward the light.
 sword.position.set(.27,1.36,-2.05);sword.scale.setScalar(1.12);sword.rotation.set(-.06,-.55,.56,'YXZ')
 scene.add(sword)

 // ---------- drifting motes ----------
 const M=420,mp=new Float32Array(M*3),ms=new Float32Array(M),mph=new Float32Array(M)
 for(let i=0;i<M;i++){mp[i*3]=(rnd()*2-1)*3.5;mp[i*3+1]=.1+rnd()*2.2;mp[i*3+2]=-(.6+Math.pow(rnd(),.8)*7);ms[i]=rnd()<.025?2.4+rnd()*2:1.+rnd()*1.6;mph[i]=rnd()*100}
 const mg=new THREE.BufferGeometry();mg.setAttribute('position',new THREE.BufferAttribute(mp,3));mg.setAttribute('size',new THREE.BufferAttribute(ms,1));mg.setAttribute('phase',new THREE.BufferAttribute(mph,1))
 const motes=new THREE.Points(mg,new THREE.ShaderMaterial({uniforms:{time:u.time,scale:{value:900}},transparent:true,depthWrite:false,
  vertexShader:`uniform float time,scale;attribute float size,phase;varying float vA,vB;
   void main(){vec3 p=position;float t=time+phase;
    p.x=mod(p.x-time*(.35+.15*fract(phase*.37))+3.5,7.)-3.5;p.y=mod(p.y-time*.05+sin(t*.7)*.12,2.2)+.1;p.z+=sin(t*.4)*.2;
    vec4 mv=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
    float big=step(2.,size);gl_PointSize=size*scale*.016/-mv.z*(1.+big*2.);vB=big;vA=(.65+.35*sin(t*1.3))*(big>.5?.16:1.);}`,
  fragmentShader:`varying float vA,vB;void main(){float r=length(gl_PointCoord-.5)*2.;float a=vB>.5?smoothstep(1.,.2,r):smoothstep(1.,.6,r);if(a<.01)discard;gl_FragColor=vec4(vec3(.92,.95,.95),a*vA);}`}))
 motes.frustumCulled=false;scene.add(motes)

 // ---------- the picture, then the letters ----------
 const target=new THREE.WebGLRenderTarget(2,2,{samples:4,type:THREE.HalfFloatType})
 const post=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({
  uniforms:{map:{value:target.texture},atlas:{value:atlas},res:{value:new THREE.Vector2(1,1)},fade:{value:0},time:u.time,amount:{value:.3}},
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 v;uniform sampler2D map,atlas;uniform vec2 res;uniform float fade,time,amount;${hash}
   void main(){
    vec3 s=texture2D(map,v).rgb;
    float ch=res.y/104.,cw=ch*.6;vec2 cell=vec2(cw,ch);
    vec2 g=v*res/cell,id=floor(g),f=fract(g);
    vec3 cc=texture2D(map,(id+.5)*cell/res).rgb;
    float lum=dot(cc,vec3(.3,.59,.11));
    float st=clamp(floor(1.+lum*7.2+(hash(id)-.5)*1.1),0.,7.);
    vec2 at=vec2((floor(hash(id+3.)*16.)+f.x)/16.,(${(ROWS-1).toFixed(1)}-st+f.y)/${ROWS.toFixed(1)});
    float ink=textureGrad(atlas,at,dFdx(g)/vec2(16.,${ROWS.toFixed(1)}),dFdy(g)/vec2(16.,${ROWS.toFixed(1)})).r;
    vec3 letter=cc*(.42+.95*ink);
    // Fine detail (the sword's outline, the plume tips) keeps more of the picture.
    float edge=smoothstep(.04,.22,length(s-cc));
    vec3 c=mix(s,letter,amount*(1.-.55*edge));
    // Grade: a cool, quiet storm; darker corners; a little grain.
    c*=vec3(.96,1.,1.);
    vec2 q=v-.5;c*=1.-.45*dot(q*vec2(.9,1.2),q*vec2(.9,1.2));
    c+=(hash(v*res+fract(time*13.)*91.)-.5)*.025;
    gl_FragColor=vec4(c*fade,1.);}`,depthTest:false,depthWrite:false}))
 post.frustumCulled=false;const postScene=new THREE.Scene();postScene.add(post);const postCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1)

 const size=()=>{const w=innerWidth,h=innerHeight;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();u.aspect.value=w/h
  const W=renderer.domElement.width,H=renderer.domElement.height;target.setSize(W,H);post.material.uniforms.res.value.set(W,H);motes.material.uniforms.scale.value=H}
 addEventListener('resize',size);size()
 const look=new V(0,1.35,-5)
 return {
  render(t,fade){u.time.value=t;post.material.uniforms.fade.value=fade
   // The camera breathes a little.
   camera.position.set(Math.sin(t*.13)*.015,1+Math.sin(t*.21)*.008,0);look.set(Math.sin(t*.09)*.03,1.35,-5);camera.lookAt(look)
   renderer.setRenderTarget(target);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(postScene,postCam)},
  // The canvas goes at once and its buffers are freed under the fade. No forced context loss: it took ~240 ms in one frame (Continue hitch, QA r2b); the context goes with the canvas.
  dispose(){removeEventListener('resize',size);renderer.domElement.remove();setTimeout(()=>{scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose?.()});target.dispose();renderer.dispose()},1500)},
  renderer,scene,camera,sword,post
 }
}

// ---------- the menu ----------
const strokes=[1,2,3,4,5,6].map(brushStroke)
const shell=document.createElement('div');shell.className='tmenu';shell.innerHTML='<h3></h3><nav></nav>';el.append(shell)
const head=shell.querySelector('h3'),nav=shell.querySelector('nav')
let page='main',rows=[],at=0,opts=null,busy=false
const tick=(n='ui_open',v=.45)=>{try{sfx.play(n,{volume:v})}catch{}}
const ready=()=>!!window.feel
// The active slot holds a journey that can be continued (game.js shows #continue for it).
const saved=()=>ready()&&!$('#continue').hidden
const swap=()=>{shell.classList.remove('swap');void shell.offsetWidth;shell.classList.add('swap')}
function list(name,items,header='',start){
 page=name;head.textContent=header;opts=null;nav.className='';nav.innerHTML=''
 rows=items.map((it,i)=>{const b=document.createElement('button');b.className='ti'+(it.dim?' dim':'');b.innerHTML=`<i class="brush" style="background-image:url(${strokes[i%strokes.length]})"></i><span>${it.label}</span>`+(it.note?`<small>${it.note}</small>`:'')
  b.onmouseenter=()=>focus(i);b.onclick=()=>{focus(i,true);act()};nav.append(b);return {...it,el:b}})
 at=-1;focus(start??0,true);swap()
}
function focus(i,quiet){if(!rows.length)return;i=(i+rows.length)%rows.length;if(i===at)return;at=i;rows.forEach((r,k)=>r.el.classList.toggle('on',k===i));if(!quiet)tick()}
const order=()=>saved()?['Continue','Load game','New game','Options','Quit']:['Load game','New game','Options','Quit']
function main(label){
 const s=saved(),items=[]
 if(s)items.push({label:'Continue',go:()=>begin('continue')})
 items.push({label:'Load game',go:()=>panel('slots','Load game')},{label:'New game',go:()=>s?confirm():begin('new')},{label:'Options',go:()=>panel('root','Options')},{label:'Quit',go:()=>{tick('ui_close');window.close()}})
 const k=order().indexOf(label);list('main',items,'',k>=0?k:s?0:1)
}
function confirm(){tick();list('confirm',[{label:'No',go:()=>{tick('ui_close');main('New game')}},{label:'Yes',go:()=>begin('new')}],'Start again? Your journey will be lost.')}
// Options and the save slots: the same panel as the pause screen, drawn on brush strokes.
function panel(start,from){
 tick();page='options';rows=[];nav.className='withopts';nav.innerHTML=''
 opts=new Options(nav,{where:'title',start,header:false,go:kind=>begin(kind),toast:t=>note(t),back:()=>{tick('ui_close');main(from)}})
 opts.onRender=o=>{head.textContent=o.page.title;nav.querySelectorAll('.brush').forEach((b,i)=>{b.style.backgroundImage=`url(${strokes[i%strokes.length]})`
  // The dark letters must end where the stroke is still dense, however long the row is.
  const w=(b.parentNode.querySelector('.l')?.scrollWidth||0)*2.05;b.style.width=w>innerHeight*.6?w+'px':''})}
 opts.render();swap()
}
let noteT=0
function note(t){let n=el.querySelector('.tnote');if(!n){n=document.createElement('div');n.className='tnote';el.append(n)}n.textContent=t;n.classList.add('on');clearTimeout(noteT);noteT=setTimeout(()=>n.classList.remove('on'),2200)}
function act(){rows[at]?.go?.()}
// Leave the title: fade to black, then let game.js start the journey.
function begin(kind){if(busy||!ready())return;busy=true;tick('ui_close',.6);leaving=performance.now()
 setTimeout(()=>hold(()=>{const f=window.feel;if(kind==='continue'){f?.hud?.dark?.(1);$('#continue').click();setTimeout(()=>f?.hud?.slow?.(0,1.4),60)}else $('#new').click()}),kind==='continue'?620:40)}
// The very first start of a new version: what the chip has never drawn before is drawn once now, in the dark, so that nothing stops later in play
// (parade.js; Jonathan, 2026-12-24: "check for frame drops ingame too"). On every start after that it is long done when you press the button.
function hold(go){
 const show=window.feel?.show,t0=performance.now(),each=()=>{
  const t=performance.now()-t0,left=show?.need||0;if(!left||t>25000){clearTimeout(noteT);el.querySelector('.tnote')?.classList.remove('on');return go()}
  if(t>450){el.classList.remove('ready');note('Preparing the land  '+Math.round(100*(1-left))+' %')}
  try{show.step(60,12)}catch(e){console.warn(e);return go()}setTimeout(each,0)}
 each()
}
addEventListener('keydown',e=>{
 if(!title.on||!shown||busy)return
 if(opts&&page==='options'){if(opts.key(e))e.preventDefault();return}
 const c=e.code
 if(c==='ArrowUp'||c==='KeyW')focus(at-1)
 else if(c==='ArrowDown'||c==='KeyS')focus(at+1)
 else if(c==='Enter'||c==='Space'||c==='KeyE'){e.preventDefault();act()}
 else if(c==='Escape'&&page!=='main'){tick('ui_close');main('New game')}
})
// After a slot was chosen the page reloads; start that journey at once.
const pending=sessionStorage.getItem('titleGo');sessionStorage.removeItem('titleGo')

// ---------- running it ----------
let view=null,shown=false,started=0,leaving=0,last=performance.now(),clock=0,frames=0,since=0,drawn=0
title.fps=0
const splash=$('#splash')
function revealed(){if(!splash||splash.classList.contains('gone'))return true;return parseFloat(getComputedStyle(splash).opacity)<.98}
function frame(t){
 if(!title.on){view?.dispose();view=null;shell.remove();return}
 const dt=Math.min(.1,(t-last)/1000);last=t;clock+=dt
 if(!started&&revealed())started=t
 const fade=leaving?0:started?Math.min(1,(t-started)/1900):0
 if(started)music.update(dt,{})
 // Sixty pictures a second, also on a screen that could show more; twenty when another window is in front.
 if(t-drawn>(!fade?160:document.hasFocus()?12:45)){drawn=t;view.render(clock,fade*fade*(3-2*fade));frames++}
 if(!shown&&started&&ready()&&t-started>(pending?200:900)){shown=true;if(pending)begin(pending==='new'?'new':'continue');else{main();el.classList.add('ready')}}
 if(t-since>1000){title.fps=Math.round(frames*1000/(t-since));frames=0;since=t}
 requestAnimationFrame(frame)
}
if(title.on){view=build();title.view=view;requestAnimationFrame(frame)}

// Time played, kept in the save. Counts only while the game itself runs.
setInterval(()=>{if(ready()&&!title.on&&!document.hidden&&!document.body.classList.contains('paused')&&!document.body.classList.contains('menu'))state.played=(state.played||0)+1},1000)
title.debug=()=>({page,at,rows:opts?opts.rows.map(r=>r.label):rows.map(r=>r.label),head:head.textContent,shown,fps:title.fps,busy})
