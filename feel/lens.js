// What happens after the letters are drawn: thin outlines around people and things, and a soft glow around bright letters.
import * as THREE from 'three'
import {bare,hash,atlas,ROWS} from './ascii.js'
import {eye} from './sharingan.js'
import {choose,order} from './thrift.js'
// How far the strip of the other side reaches: wide and low, like a view through a slit.
const SLIT=[3072,240],V=THREE.Vector3
const vert='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}'
export class Lens{
 constructor(renderer){
  this.renderer=renderer;renderer.setOpaqueSort(order);this.full=new THREE.WebGLRenderTarget(2,2,{type:THREE.HalfFloatType,samples:4,depthTexture:new THREE.DepthTexture(2,2)})
  this.tears=[];this.torn=[0,1].map(()=>new THREE.WebGLRenderTarget(2,2,{type:THREE.HalfFloatType,depthBuffer:false}))
  this.beyond=new THREE.WebGLRenderTarget(...SLIT,{type:THREE.HalfFloatType,samples:4});this.eye=new THREE.PerspectiveCamera(13,SLIT[0]/SLIT[1],.3,220)
  const t=()=>new THREE.WebGLRenderTarget(2,2,{type:THREE.HalfFloatType,depthBuffer:false});this.a=t();this.b=t()
  this.camera=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2));this.quad.frustumCulled=false
  const m=(fragmentShader,u)=>new THREE.ShaderMaterial({vertexShader:vert,fragmentShader,uniforms:u,depthTest:false,depthWrite:false})
  const v=x=>({value:x})
  this.bright=m(`varying vec2 v;uniform sampler2D map;uniform vec2 px;void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++)for(int j=0;j<4;j++){vec3 c=min(texture2D(map,v+(vec2(i,j)-1.5)*px).rgb,vec3(3.));s+=c*smoothstep(.6,1.25,max(c.r,max(c.g,c.b)));}gl_FragColor=vec4(s/16.,1.);}`,{map:v(null),px:v(new THREE.Vector2())})
  this.blur=m(`varying vec2 v;uniform sampler2D map;uniform vec2 px;void main(){vec3 s=texture2D(map,v).rgb*.2;for(int i=1;i<6;i++){float w=exp(-float(i*i)/9.)*.2;s+=(texture2D(map,v+px*float(i)).rgb+texture2D(map,v-px*float(i)).rgb)*w;}gl_FragColor=vec4(s,1.);}`,{map:v(null),px:v(new THREE.Vector2())})
  // The tear. A hair line first, then two stepped burning edges with the solid world between them, then splinters.
  this.rip=m(`varying vec2 v;uniform sampler2D map,deep,beyond;uniform vec2 size,range,mid,along;uniform vec4 man;uniform float stand,unit,reach,grown,high,hair,bits,age,time,depth,slope,seed,drawn,near;uniform vec3 color;${hash}
   float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
   float z(vec2 p){float d=texture2D(deep,p).r;return range.x*range.y/(range.y-d*(range.y-range.x));}
   // One step of the edge: how far it sits from the middle, and where along the step we are.
   vec2 edge(float x,float side){float w=unit*(16.+26.*hash(vec2(floor(x/(unit*64.)),side+seed))),i=floor(x/w),beat=floor(time*(7.+6.*hash(vec2(i,side+3.))));
    float n=hash(vec2(i,side+seed)),jump=step(.86,hash(vec2(i+beat*.37,side+9.)));return vec2((n-.5)*.34+jump*(hash(vec2(i,beat))-.5)*.3,fract(x/w));}
   void main(){
    vec4 c=texture2D(map,v);vec2 p=v*size-mid;float x=dot(p,along),y=dot(p,vec2(-along.y,along.x));
    // The great cut goes across the whole picture, over walls and ground and all; only the man who made it stands before it.
    float dz=z(v),at=depth+slope*x,hid=near<0.?step(abs(dz-stand),.8)*step(length((v*size-man.xy)/man.zw),1.):step(dz,at-near),ends=smoothstep(reach,reach*.8,abs(x));vec3 k=c.rgb;
    // Its light falls on everything close to it.
    float lit=high/(unit*36.+.001),fall=exp(-max(0.,abs(y)-high)/(unit*105.))*ends*smoothstep(grown,grown*.55,abs(x));
    k+=(k*2.2+vec3(.010))*mix(color,vec3(1.,.42,.3),.55)*fall*min(lit,1.);
    // The line that hangs there before anything happens.
    float th=unit*(.75+hair*hair*2.2);k+=mix(color,vec3(1.),.5)*smoothstep(th+unit,th-.2,abs(y))*min(hair,1.6)*ends*smoothstep(drawn,drawn*.97-1.,abs(x))*(1.-hid);
    float u=abs(x)/max(grown,1.);
    if(high>.5&&u<1.){
     float side=sign(y+.0001),lens_=near<0.?1.-.35*u*u:pow(max(0.,1.-pow(u,5.)),.7);vec2 e=edge(x,side);if(near<0.)e.x*=.62;float top=high*lens_*(1.+e.x),d=abs(y)-top,rim=unit*1.9;
     if(d<0.&&hid<.5){
      vec2 q=vec2(near<0.?x/(size.x*1.24)+.5:x/max(reach,size.x*.5)*.5+.5,.5+.5*y/max(high*1.35,1.));vec3 o=texture2D(beyond,q).rgb;
      // The other side is the world he sees with the eye open (sharingan.js): one red sky, everything under it black, and only
      // what catches the light cut out in red. Nothing between the two.
      float g=dot(o,vec3(.3,.59,.11)),far=smoothstep(.5,.72,g),wx=x/unit,wy=y/unit,
       cloud=noise(vec2(wx*.006+time*.12+seed,wy*.03))*.5+noise(vec2(wx*.015-time*.1,wy*.07+3.))*.3+noise(vec2(wx*.04,wy*.16+time*.1))*.2,
       run=noise(vec2(wx*.09+seed,wy*.02-time*.4))*.6+noise(vec2(wx*.3,wy*.05-time*.7))*.4;
      vec3 sky=mix(vec3(.05,0.,0.),vec3(1.05,0.,.003),smoothstep(.26,.56,cloud)),land=mix(vec3(.004,0.,0.),vec3(.95,0.,.003),smoothstep(.16,.26,g*(.5+.9*run)));
      vec3 heat=mix(land,sky,far);
      // Two or three places where the light over there is too strong to look at.
      float hot=0.;for(int j=0;j<4;j++){float f=float(j),at=(hash(vec2(f,seed))-.5)*size.x*1.05/unit,w=26.+60.*hash(vec2(f,seed+4.));vec2 b=vec2((wx-at+wy*(2.+4.*hash(vec2(f,seed+8.))))/w,(wy-5.*sin(f*4.))/(9.+8.*hash(vec2(f,seed+6.))));hot+=exp(-dot(b,b)*1.6)*(.86+.14*sin(time*(9.+f*5.)+f));}
      heat+=vec3(2.6,.5,.34)*hot*hot+vec3(1.5,1.35,1.2)*pow(min(hot,1.),4.);
      k=heat;
     }
     float on=smoothstep(rim,rim*.35,abs(d))*step(.03,e.y)*step(e.y,.97)*(1.-hid*.85);k=mix(k,vec3(1.75,1.62,1.6)*mix(vec3(1.),color,.5)*(near<0.?1.75:1.),on);c.a=mix(c.a,0.,step(d,rim));
    }
    // What is left when it has shut.
    if(bits>0.){
     for(int j=0;j<3;j++){float g=unit*(7.+5.*float(j)),i=floor(x/g),r=hash(vec2(i,seed+float(j)*7.)),keep=step(.28+.6*age*age,r)*step(.3,hash(vec2(floor(i/9.),seed+float(j))));
      float off=(hash(vec2(i,seed+20.+float(j)))-.5)*unit*(10.+46.*age),s=unit*(1.8+3.4*hash(vec2(i,seed+31.)))*(1.-.5*age);vec2 w=abs(vec2((fract(x/g)-.5)*g,y-off));
      k+=vec3(2.6,2.3,2.2)*mix(vec3(1.),color,.4)*keep*step(w.x,s*1.5)*step(w.y,s*.7)*bits*ends*(1.-hid);}
    }
    gl_FragColor=vec4(k,c.a);}`,Object.fromEntries(['map','deep','beyond','unit','reach','grown','high','hair','bits','age','time','depth','slope','seed','drawn','near'].map(n=>[n,v(0)]).concat([['stand',v(0)],['man',v(new THREE.Vector4(0,0,1,1))],['size',v(new THREE.Vector2())],['range',v(new THREE.Vector2())],['mid',v(new THREE.Vector2())],['along',v(new THREE.Vector2(1,0))],['color',v(new THREE.Color())]])))
  this.last=m(`varying vec2 v;uniform sampler2D map,glow,deep;uniform vec2 px,range;uniform float fogNear,fogFar,dim,drain,ember,night,red,redT,turn,level,frost;
   uniform sampler2D letters;uniform vec4 kill,sun,stand;uniform mat4 back;uniform float neg;uniform vec4 band;uniform vec3 bandc,bandt;
   float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
   float z(vec2 p){float d=texture2D(deep,p).r;return range.x*range.y/(range.y-d*(range.y-range.x));}
   // How light the mist is at one point of the picture: a light stands in it, and it drifts.
   float air(vec2 p){float wide=px.y/px.x,T=kill.w;vec2 q=(p-sun.xy)*vec2(wide*.78,1.);float glow=exp(-dot(q,q)/(sun.z*sun.z)),
     n=noise(vec2(p.x*wide*2.3+T*.05,p.y*3.4-T*.02))*.55+noise(vec2(p.x*wide*6.-T*.07,p.y*9.+3.))*.3+noise(vec2(p.x*wide*15.+T*.1,p.y*21.))*.15;
    return clamp(mix(.62,.33,kill.y)+mix(.36,.62,kill.y)*glow*sun.w+mix(.3,.24,kill.y)*(n-.5)-.3*smoothstep(.36,.95,length((p-.5)*vec2(1.3,1.1))),0.,1.);}
   // One lightness, two inks: grey on paper, or everything from black over red to white.
   vec3 ink_(float L,float heat){vec3 r=mix(vec3(.055,.0,.008),vec3(.27,.008,.012),smoothstep(0.,.17,L));r=mix(r,vec3(.66,.035,.02),smoothstep(.15,.40,L));r=mix(r,vec3(.84,.17,.07),smoothstep(.40,.60,L));r=mix(r,vec3(.95,.57,.36),smoothstep(.60,.80,L));r=mix(r,vec3(1.,.96,.91),smoothstep(.80,1.,L));
    return mix(vec3(L)*vec3(1.,.985,.965),r,heat);}
   void main(){
    // Only a slanted band of this picture is wanted (glare.js). band: its middle, how high, how slanted, how far it has opened (its sign: from which side).
    float bd=0.;if(band.w!=0.){bd=abs(v.y-band.x-(v.x-.5)*band.z)/max(band.y,1e-4);if(bd>1.||(band.w>0.?v.x:1.-v.x)>abs(band.w))discard;}
    vec4 c=texture2D(map,v);float me=z(v),line=0.;
    // Drawn on the near side of an edge, only around things that ask for it.
    if(c.a>.2&&me<fogFar){vec4 n_=vec4(z(v+vec2(px.x,0.)),z(v-vec2(px.x,0.)),z(v+vec2(0.,px.y)),z(v-vec2(0.,px.y)));float far=max(max(n_.x,n_.y),max(n_.z,n_.w));
     // level: wide flat water in clear air (ship.js). What only slopes away is no edge there.
     if(level>.5){vec2 a_=max(n_.xz,n_.yw)-me,b_=me-min(n_.xz,n_.yw),q_=a_-max(vec2(0.),b_);far=me+max(q_.x,q_.y);}line=smoothstep(.18,.45,far-me)*min(c.a,1.)*(1.-smoothstep(fogNear,fogFar,me));}
    vec3 k=c.rgb+vec3(.30,.31,.33)*line+texture2D(glow,v).rgb*(band.w!=0.?.5:.95);
    vec2 e=v-.5;k*=1.-.55*smoothstep(.35,.95,length(e)*1.25);
    float red_=ember*smoothstep(.45,.72,(k.r-max(k.g,k.b))/max(k.r,.01))*smoothstep(.07,.24,k.r);k=mix(k,vec3(dot(k,vec3(.3,.59,.11))),drain*(1.-red_));k*=1.-dim*(.35+.6*smoothstep(.06,.34,length(e*vec2(1.5,1.))));
    // The cold (storm.js): ice grows in from the edges of the glass, letter by letter, in feathers.
    if(frost>0.){
     vec2 sz=vec2(11.,18.),cu=v/px/sz,id=floor(cu),f=fract(cu),mid=(id+.5)*sz*px;float wide=px.y/px.x,ed=min(min(mid.x,1.-mid.x)*wide,min(mid.y,1.-mid.y));vec2 q=vec2(mid.x*wide,mid.y);
     float n=noise(q*6.)*.6+noise(q*15.+3.)*.4,vein=1.-abs(noise(q*9.+vec2(noise(q*4.)*3.,0.))-.5)*2.,far_=frost*(.13+.3*n*n+.24*pow(vein,5.)),d_=smoothstep(0.,.07+.1*frost,far_-ed);
     if(d_>0.){float st=clamp(floor(d_*6.4+(hash(id)-.5)*2.2),0.,6.),ink=textureLod(letters,vec2((floor(hash(id+5.1)*16.)+.03+f.x*.94)/16.,(${(ROWS-1).toFixed(1)}-st+f.y)/${ROWS.toFixed(1)}),1.).r;
      k=mix(k,k*.62+vec3(.075,.095,.11),d_*.8);k+=vec3(.50,.62,.70)*ink*d_*(.45+.55*vein);}}
    // Lights out: only what shines by itself is left (signature.js).
    if(night>0.)k*=mix(1.,.05+.95*smoothstep(.2,.8,max(k.r,max(k.g,k.b))),night);
    // The open eye: another world. One pure red and black, nothing between them. The sky burns, everything under it is a black
    // shape, and only what catches the light is cut out in red.
    if(red>0.){
     vec2 w=v+.0016*vec2(sin(v.y*31.+redT*1.7),cos(v.x*23.-redT*1.3));vec3 p=texture2D(map,w).rgb;float g=dot(p,vec3(.36,.46,.18)),d=texture2D(deep,w).r;
     float wide=px.y/px.x,run=noise(vec2(v.x*150.*wide*.02+redT*.05,v.y*5.-redT*.12))*.6+noise(vec2(v.x*46.*wide,v.y*9.-redT*.3))*.4;
     // The light breaks up as if it ran down a wall.
     float lit=smoothstep(.17,.3,g*(.62+.75*run)+line*.5);vec3 r=mix(vec3(.004,0.,0.),vec3(.86,0.,.002),lit);r+=vec3(.14,.02,.01)*smoothstep(.75,1.4,g);
     if(d>.99999){vec2 c=vec2(v.x*3.2*wide+redT*.03,v.y*8.);float cloud=noise(c)*.5+noise(c*2.3+7.)*.3+noise(c*5.1-redT*.05)*.2;r=mix(vec3(.03,0.,0.),vec3(.9,0.,.002),smoothstep(.3,.62,cloud));}
     k=r*(1.-.75*smoothstep(.42,.86,length(e*vec2(1.1,1.))));}
    // The last cut (lastcut.js). Everything is mist with a light behind it, and the two of you are the only dark thing in it.
    if(kill.x>0.){
     float d=texture2D(deep,v).r,sky=step(.99999,d),g=dot(c.rgb,vec3(.36,.46,.18)),H=kill.y;vec4 q=back*vec4(v*2.-1.,d*2.-1.,1.);vec3 w=q.xyz/q.w;
     // The mist is written too: one letter for every little field of it, thicker where it is dark.
     vec2 sz=vec2(9.,15.),cu=v/px/sz,id=floor(cu),f=fract(cu),mid=(id+.5)*sz*px;float A=air(mid),st=clamp(floor((1.-A)*9.5-1.2+(hash(id)-.5)*1.4),0.,6.),
      ink=textureLod(letters,vec2((floor(hash(id+3.7)*16.)+.03+f.x*.94)/16.,(${(ROWS-1).toFixed(1)}-st+f.y)/${ROWS.toFixed(1)}),1.6).r;
     A=mix(air(v),A,.5);float mist=A-ink*mix(.15,.13,H)*(1.15-A);
     // Blood, and everything else that is really red.
     float redness=smoothstep(.34,.16,max(c.g,c.b)/max(c.r,.001))*smoothstep(.012,.05,c.r);
     float near=length(w.xz-stand.xz),up=w.y-stand.y,man=(1.-sky)*smoothstep(.74,.9,c.a)*step(near,stand.w)*smoothstep(.03,.07,up),drop=(1.-sky)*step(abs(c.a-.22),.03)*step(.06,c.r)*step(c.g,c.r*.4);
     // The ground catches the light in its letters; what stands on it is a shape. Both go into the mist with every step away from you.
     float lit=smoothstep(.015,.26,g),low=1.-smoothstep(.12,.55,up),shine=exp(-dot((v-sun.xy)*vec2(px.y/px.x*.62,1.7),(v-sun.xy)*vec2(px.y/px.x*.62,1.7))/(sun.z*sun.z*.55));
     float L=mix(mix(.12,.07,H)+mix(.2,.13,H)*lit,mix(.33,.13,H)+mix(.3,.24,H)*lit+shine*sun.w*(.12+.75*lit),low);
     // Where you stand it lies on the ground as if it were wet, and every letter of the ground throws it back.
     {float x=(v.x-sun.x)*px.y/px.x,n2=max(0.,near-.15),wet=smoothstep(.40,.60,noise(w.xz*vec2(1.5,1.5))*.55+noise(w.xz*5.3+kill.w*.05)*.3+noise(w.xz*17.)*.15);L+=low*exp(-x*x/.05)*exp(-n2*n2/6.)*sun.w*(wet*mix(.22,.62,H)+mix(.2,.6,H)*lit*(.35+wet));}
     float away=sky>.5?1.:1.-exp(-max(0.,near-1.4)*mix(.13,.1,H));away=max(away,(1.-sky)*.5*exp(-max(up,0.)*2.6)*smoothstep(.35,.75,noise(vec2(w.x*.55+kill.w*.12,w.z*.55-kill.w*.05)))*smoothstep(.6,2.,near));
     // What burns up there or is thrown through the air is a stroke of ink.
     mist=mix(mist,mix(.08,.9,H),sky*smoothstep(.3,.8,g));
     L=mix(L,mist,clamp(away,0.,1.));
     float glow_=exp(-dot((v-sun.xy)*vec2(px.y/px.x,1.),(v-sun.xy)*vec2(px.y/px.x,1.))/(sun.z*sun.z*1.6));
     float body=mix(.075+.42*pow(max(g,0.),.75),.012+.13*smoothstep(.06,.7,g),H)+line*mix(.06,.30,H)*(.25+.75*glow_);
     // It stands round your legs as well.
     body=mix(body,mist,.62*exp(-max(up,0.)*4.2)*smoothstep(.38,.8,noise(vec2(v.x*px.y/px.x*3.1+kill.w*.09,v.y*5.-kill.w*.03))));
     L=mix(L,body,man);L=mix(L,mix(.2,.02,H),drop);
     // Too much light, and it comes back.
     float over=kill.z;L=mix(L,1.,clamp(over*(1.+.6*L)-man*.55*(1.-over)*over*3.,0.,1.));
     vec3 col=ink_(L,H);float r_=redness*(1.-H)*(1.-over)*(1.-clamp(away,0.,1.)*.8)*(1.-sky);col=mix(col,vec3(.70,.035,.025)*(.45+.75*smoothstep(.02,.35,c.r)),r_*max(drop,.85));
     // And when it is you who falls (lastcut.js fall), the same thing turned inside out: black, written in white. The two of you are the paper, your legs go down into the dark, and only blood has a colour.
     if(neg>0.){
      float M=.010+.05*A*A+ink*(.03+.30*A*A),G=mix(.010,.12,lit)+shine*sun.w*(.015+.40*lit),N=mix(mix(.022+.05*lit,G,low),M,clamp(away,0.,1.)),
       // (Steel says so itself, by its alpha. neg above 1: you lie on the ground, and down there it must be light enough to see you.)
       W=mix(.95-.66*smoothstep(.04,.42,max(g,.55*max(c.r,max(c.g,c.b))))-.30*line,.97,smoothstep(1.02,1.09,c.a))*mix(mix(.30,1.,smoothstep(-.05,.95,up)),1.,clamp(neg-1.,0.,1.));
      N=mix(N,mix(W,M,.7*exp(-max(up,0.)*4.2)*smoothstep(.38,.8,noise(vec2(v.x*px.y/px.x*3.1+kill.w*.09,v.y*5.-kill.w*.03)))),man);
      float rr=max(drop,redness*(1.-man)*(1.-sky)*low*(1.-smoothstep(2.5,5.,near)));
      vec3 nc=mix(vec3(N)*vec3(1.,.985,.955),vec3(.82,.02,.03)*(.35+.9*smoothstep(.02,.35,c.r)),rr)*(1.-over);col=mix(col,nc,min(neg,1.));}
     k=mix(k,pow(max(col,0.),vec3(2.2)),kill.x);}
    // The moment it shuts, everything is turned inside out: what was dark is red, what was light is black.
    if(turn>0.){float g=dot(k,vec3(.3,.5,.2));k=mix(k,vec3(1.,0.,.003)*(1.-smoothstep(.02,.3,g)),turn);}
    if(band.w!=0.){
     // bandt: from which distance on it is background, a clock, and how much his eyes flare up at first.
     // (A white mask is paper, not a lamp: only colored light flares, and paper stays below the light of the eyes.)
     float hi_=max(k.r,max(k.g,k.b)),pale=(1.-smoothstep(.12,.4,1.-min(k.r,min(k.g,k.b))/max(hi_,1e-3)))*smoothstep(1.02,1.09,c.a);k*=mix(1.,min(1.,.5/max(hi_,1e-3)),pale);k+=k*bandt.z*(1.-pale)*smoothstep(.55,1.2,hi_);
     float far_=smoothstep(bandt.x,bandt.x+.15,me),u_=px.x/px.y,sz=px.y*17.,y_=(v.y-(v.x-.5)*band.z)/sz,row=floor(y_),q_=hash(vec2(row,3.)),
      run_=v.x/(sz*u_*.62)+bandt.y*(26.+46.*q_)*(band.w>0.?-1.:1.),i_=floor(run_),seg=noise(vec2(i_*.085+q_*40.,row*7.3));
     vec2 f_=vec2(fract(run_),fract(y_));float st_=floor(mix(3.,14.,hash(vec2(i_,row)))),ch_=textureLod(letters,vec2((floor(hash(vec2(i_,row+9.))*16.)+.03+f_.x*.94)/16.,(${(ROWS-1).toFixed(1)}-st_+f_.y)/${ROWS.toFixed(1)}),1.).r;
     k=mix(k,(bandc*.9+.10)*ch_*smoothstep(.52,.86,seg)*(.35+.9*q_)*(.25+.75*smoothstep(.10,.34,abs(v.x-.5))),far_);
     float ed=(1.-bd)*band.y/px.y;k*=smoothstep(2.,22.,ed);k=mix(k,bandc*1.5+.25,(1.-smoothstep(1.4,2.6,ed)));}
    gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}`,{turn:v(0),band:v(new THREE.Vector4(0,0,0,0)),bandc:v(new THREE.Color()),bandt:v(new THREE.Vector3()),red:eye.red,redT:eye.time,map:v(this.full.texture),glow:v(this.a.texture),deep:v(this.full.depthTexture),px:v(new THREE.Vector2()),range:v(new THREE.Vector2()),fogNear:v(24),fogFar:v(50),dim:v(0),drain:v(0),ember:v(0),level:v(0),frost:v(0),night:v(0),
    // lastcut.js. kill: how much of it, how red, how white, its clock. sun: where the light is on the screen, how wide, how strong. stand: the middle of the two of you and how far it reaches.
    letters:v(atlas),kill:v(new THREE.Vector4()),sun:v(new THREE.Vector4(.5,.55,.5,1)),stand:v(new THREE.Vector4(0,0,0,4)),back:v(new THREE.Matrix4()),neg:v(0)})
 }
 // Four-sample antialiasing only on a screen (or in a mode) that never gets 1.5 pixels per point: above that it costs a third of the frame and shows nothing.
 // It goes by the mode and not by the size of the moment: changed in the middle of play, everything there is to draw would have to be prepared again at once.
 size(w,h,soft=w<innerWidth*1.5-2){const smp=soft?4:0;for(const t of [this.full,this.beyond])if(t.samples!==smp){t.dispose();t.samples=smp}this.full.setSize(w,h);this.W=w;this.H=h;for(const t of this.torn)t.setSize(w,h);const a=Math.max(1,w>>2),b=Math.max(1,h>>2);this.a.setSize(a,b);this.b.setSize(a,b);this.bright.uniforms.px.value.set(1/w,1/h);this.w=a;this.h=b;const t=Math.max(1,Math.round(h/900));this.last.uniforms.px.value.set(t/w,t/h)}
 pass(m,to){this.quad.material=m;this.renderer.setRenderTarget(to);this.renderer.render(this.quad,this.camera)}
 // The same land from low on the ground, under a sun that is not ours.
 other(scene,camera,t){
  const r=this.renderer,e=this.eye,f=scene.fog,keep=[f.color.getHex(),f.near,f.far,scene.background],look=new V(0,0,-1).applyQuaternion(camera.quaternion).setY(0).normalize()
  e.position.copy(t.at).addScaledVector(look,-1.2);e.position.y+=.75;e.lookAt(e.position.clone().add(look).setY(e.position.y+.05));e.updateMatrixWorld()
  f.color.setRGB(1,1,1);f.near=14;f.far=85;scene.background=f.color.clone();bare.value=1
  const a=r.shadowMap.autoUpdate;r.shadowMap.autoUpdate=false;choose(scene,e,r,this.full);r.setRenderTarget(this.beyond);r.render(scene,e);r.shadowMap.autoUpdate=a
  bare.value=0;f.color.setHex(keep[0]);f.near=keep[1];f.far=keep[2];scene.background=keep[3]
 }
 // Every open tear is cut into the finished picture, so it crosses the whole screen no matter how far it reaches.
 cut(scene,camera){
  const u=this.rip.uniforms,list=this.tears.filter(t=>t.scene===scene);let from=this.full.texture;if(!list.length)return from
  const px=p=>{const q=p.clone().project(camera);return new THREE.Vector2((q.x+1)/2*this.W,(q.y+1)/2*this.H)},far=p=>-p.clone().applyMatrix4(camera.matrixWorldInverse).z
  camera.updateMatrixWorld();let seen=false
  for(const t of list){
   if(far(t.at)<1)continue
   const a=px(t.at.clone().addScaledVector(t.side,-.6)),b=px(t.at.clone().addScaledVector(t.side,.6)),mid=px(t.at),d=b.clone().sub(a),n=d.length()/1.2;if(n<.01)continue
   d.normalize();if(d.x<0)d.negate()
   // Yours always lies nearly level on the screen, however the camera turns while it is open.
   if(t.full&&t.slant!==undefined)d.set(Math.cos(t.slant),Math.sin(t.slant))
   if(t.high>0&&!seen){this.other(scene,camera,t);seen=true}
   const unit=this.H/900,reach=t.full?this.W*1.2:t.wide*.5*this.H/(2*far(t.at)*Math.tan(camera.fov*Math.PI/360))
   u.size.value.set(this.W,this.H);u.range.value.set(camera.near,camera.far);u.mid.value.copy(mid);u.along.value.copy(d);u.unit.value=unit;u.reach.value=reach;u.grown.value=reach*t.grown;u.high.value=t.high*unit*(t.full?33:24);u.drawn.value=reach*t.drawn+1;u.near.value=t.full?-.3:.3
   // The one who made it: he alone stands in front of it.
   if(t.full){const h=t.man||t.at,o=px(h),s=far(h),r=this.H/(2*Math.max(1,s)*Math.tan(camera.fov*Math.PI/360));u.stand.value=s;u.man.value.set(o.x,o.y+r*.1,r*.85,r*1.15)}
   const s=t.side.clone().multiplyScalar(px(t.at.clone().add(t.side)).sub(mid).dot(d)<0?-1:1);u.depth.value=far(t.at);u.slope.value=(far(t.at.clone().add(s))-far(t.at.clone().sub(s)))/(2*n)
   for(const k of ['hair','bits','age','time','seed'])u[k].value=t[k];u.color.value.set(t.color);u.map.value=from;u.deep.value=this.full.depthTexture;u.beyond.value=this.beyond.texture
   const to=this.torn[from===this.torn[0].texture?1:0];this.pass(this.rip,to);from=to.texture
  }
  return from
 }
 // A second, small picture over the finished one: only the rows it needs are drawn.
 band(scene,camera,o){
  const r=this.renderer,u=this.last.uniforms,f=this.full,keep=[r.autoClear,r.shadowMap.autoUpdate,u.night.value,u.dim.value,u.fogNear.value,u.fogFar.value],reach=o.half+Math.abs(o.slant)*.5+.01,y0=Math.max(0,Math.floor((o.mid-reach)*this.H)),y1=Math.min(this.H,Math.ceil((o.mid+reach)*this.H))
  r.shadowMap.autoUpdate=false;f.scissorTest=true;f.scissor.set(0,y0,this.W,y1-y0);const g0=Math.max(0,(y0>>2)-14),g1=Math.min(this.h,(y1>>2)+14);for(const t of [this.a,this.b]){t.scissorTest=true;t.scissor.set(0,g0,this.w,g1-g0)}
  try{camera.updateMatrixWorld();choose(scene,camera,r,f);r.setRenderTarget(f);r.render(scene,camera);u.map.value=f.texture;this.halo(f.texture)
   u.range.value.set(camera.near,camera.far);u.night.value=u.dim.value=0;u.band.value.set(o.mid,o.half,o.slant,Math.max(1e-3,o.wipe)*(o.side<0?-1:1));u.bandc.value.copy(o.color);u.bandt.value.set(o.behind,o.t,o.flare);r.autoClear=false;this.pass(this.last,null)
  }finally{f.scissorTest=false;f.scissor.set(0,0,this.W,this.H);for(const t of [this.a,this.b]){t.scissorTest=false;t.scissor.set(0,0,this.w,this.h)}u.band.value.set(0,0,0,0);[r.autoClear,r.shadowMap.autoUpdate,u.night.value,u.dim.value,u.fogNear.value,u.fogFar.value]=keep}
 }
 halo(seen){
  this.bright.uniforms.map.value=seen;this.pass(this.bright,this.a)
  this.blur.uniforms.map.value=this.a.texture;this.blur.uniforms.px.value.set(1/this.w,0);this.pass(this.blur,this.b)
  this.blur.uniforms.map.value=this.b.texture;this.blur.uniforms.px.value.set(0,1/this.h);this.pass(this.blur,this.a)
 }
 render(scene,camera){
  const r=this.renderer,u=this.last.uniforms;camera.updateMatrixWorld();choose(scene,camera,r,this.full);r.setRenderTarget(this.full);r.render(scene,camera);const seen=this.cut(scene,camera);u.map.value=seen
  // The shadow map is already drawn. The passes below must not draw it again.
  const keep=r.shadowMap.autoUpdate;r.shadowMap.autoUpdate=false
  this.halo(seen)
  if(u.kill.value.x>0)u.back.value.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse)
  u.range.value.set(camera.near,camera.far);if(scene.fog){u.fogNear.value=scene.fog.near;u.fogFar.value=scene.fog.far}
  this.pass(this.last,null);r.shadowMap.autoUpdate=keep
 }
}
