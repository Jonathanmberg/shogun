// Everything in the world is written. Surfaces are black paper, and only the letters carry light.
// Letters live on the surfaces themselves, so rows wrap around cloth and lie flat on stone.
import * as THREE from 'three'
// From hardly any light to full light. Each row is one step of brightness, with sixteen letters to pick from.
const ramp=['.  .  ` .   .  ,',".,':.`,.:.,'`.:.",'-:;~=-:;,~-=:;-~','=+rci;<>=+vrc=i+','ncuonrucivnocuzx','oeansuczxaoenske','SZ25X3HZN5S2KE3A','8B#MW0H&8R#B5W@8','*#*^)(+*#x*)#^*(']
export const ROWS=ramp.length,SPARKS=ROWS-1
const W=64,H=96,canvas=document.createElement('canvas')
canvas.width=W*16;canvas.height=H*ROWS
// The letters come from the bundled free font, so every computer draws the same ones. Wait for it before drawing the sheet.
await Promise.all(['400 96px "Game Mono"','700 96px "Game Mono"'].map(f=>document.fonts.load(f))).catch(()=>{})
const c=canvas.getContext('2d')
c.fillStyle='#000';c.fillRect(0,0,canvas.width,canvas.height)
c.fillStyle='#fff';c.textAlign='center';c.textBaseline='alphabetic'
ramp.forEach((row,r)=>{c.font='bold '+(r===SPARKS?84:r>5?90:96)+'px "Game Mono",Menlo,Consolas,monospace';for(let i=0;i<16;i++){c.save();c.beginPath();c.rect(i*W+2,r*H+2,W-4,H-4);c.clip();c.fillText(row[i],i*W+W/2,r*H+(r===SPARKS?76:r>5?80:74));c.restore()}})
export const atlas=new THREE.CanvasTexture(canvas)
atlas.anisotropy=8
export const hash=`float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}`
// Where the player stands. The land is brightest around him and falls away into the dark.
export const hero={value:new THREE.Vector3(0,-99,0)}
// Seen through a tear, nothing is written: the same surfaces, solid and lit. 1 while that view is drawn.
export const bare={value:0}
export const pool=`float lamp(vec2 p,vec2 h){return .34+.86*smoothstep(13.,1.5,distance(p,h));}`
// cell: letter width and height in meters. space: 'uv' (meters) or 'rest' (undeformed position).
// land: ground, plants and buildings. They stay gray and quiet so that people stand out.
// line: how strongly the outline is drawn. gap: above .5 the surface itself glows behind its letters.
export function glyphs(material,{cell,space='uv',gap=.22,clear=false,land=false,line=land?.5:1,exact=false,vertexHead='',vertex='',fragmentHead='',fragment='',uniforms={}}){
 // A letter has to be large enough to read from the game camera.
 const wide=exact?cell[0]:land?cell[0]*1.12:Math.max(cell[0]*1.25,.037),size=exact||gap>=1?cell:[wide,wide*(land?1.5:1.72)],paper=gap>=.5?gap*.7:.025
 material.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{atlas:{value:atlas},cell:{value:new THREE.Vector2(...size)},gone:{value:0},veil:{value:0},flash:{value:0},hero,bare,cut:{value:new THREE.Vector4(0,0,0,-1)},wcut:{value:new THREE.Vector4(0,0,0,-1)}},uniforms)
  s.vertexShader=s.vertexShader
   .replace('#include <common>','#include <common>\nuniform vec4 cut,wcut;varying float vCut;varying vec3 vRest,vRestN,vWorld;varying vec2 vSheet;\n'+vertexHead)
   .replace('#include <begin_vertex>','#include <begin_vertex>\nvRest=position;vRestN=normal;vSheet='+(space==='uv'?'uv':'vec2(0.)')+';\n'+vertex+'\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvWorld=(modelMatrix*q).xyz;}\n#ifdef USE_SKINNING\nvCut=dot(position,cut.xyz)-cut.w;\n#else\nvCut=dot(vWorld,wcut.xyz)-wcut.w;\n#endif')
  s.fragmentShader=s.fragmentShader
   .replace('#include <common>','#include <common>\nuniform sampler2D atlas;uniform vec2 cell;uniform float gone,veil,flash,bare;uniform vec3 hero;varying float vCut;varying vec3 vRest,vRestN,vWorld;varying vec2 vSheet;\n'+hash+pool+fragmentHead)
   .replace('#include <opaque_fragment>',`
    vec2 sheet=${space==='uv'?'vSheet':'abs(vRestN.y)>.75?vRest.xz:abs(vRestN.x)>abs(vRestN.z)?vec2(-vRest.z*sign(vRestN.x),vRest.y):vec2(vRest.x*sign(vRestN.z+.0001),vRest.y)'};
    vec2 g=sheet/cell,id=floor(g),f=fract(g),gx=dFdx(g),gy=dFdy(g);
    float pick=hash(id);
    if(hash(id+19.)<gone||vCut<0.)discard;
    ${clear?`{vec3 a=cameraPosition,ab=hero+vec3(0.,1.,0.)-a;float t=dot(vWorld-a,ab)/dot(ab,ab);
     float near=length(vWorld-a-ab*t);if(t<.965&&t>0.&&near<2.1&&hash(id+31.)>smoothstep(.9,2.1,near)*.9+.06)discard;}`:''}
    ${fragment}
    ${land?'outgoingLight=mix(vec3(dot(outgoingLight,vec3(.3,.59,.11))),outgoingLight,.62)*lamp(vWorld.xz,hero.xz);':''}
    vec3 solid=outgoingLight;
    float top=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b)),seen=pow(max(top,0.),.45);
    // Judge the light at the middle of the letter, so one letter is never cut in two.
    {float det=gx.x*gy.y-gx.y*gy.x;if(abs(det)>1e-9){vec2 o=.5-f,px=vec2(o.x*gy.y-o.y*gy.x,o.y*gx.x-o.x*gx.y)/det;seen+=clamp(dFdx(seen)*px.x+dFdy(seen)*px.y,-.16,.16);}}
    float step_=clamp(floor(${land?'seen*9.4-.7':'1.5+seen*6.3'}+(hash(id+7.)-.5)*1.1),${land?'0.':'2.'},${material.transparent?'5.':'7.'});
    vec2 at=vec2((floor(pick*16.)+f.x)/16.,(${(ROWS-1).toFixed(1)}-step_+f.y)/${ROWS.toFixed(1)});
    float ink=textureGrad(atlas,at,gx/vec2(16.,${ROWS.toFixed(1)}),gy/vec2(16.,${ROWS.toFixed(1)})).r;
    // veil: the dim fill between letter strokes thins out (hidden in grass); the strokes stay.
    if(veil>0.&&ink<.4&&fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453)<veil)discard;
    vec3 hue=outgoingLight/max(top,.0001);
    ${land||gap>=.5?'':'if(hash(id+53.)<.09+.16*smoothstep(.75,.3,seen))ink*=.06;'}
    float light=${land?'min(.85,.05+top*.95)':`min(${material.transparent?'1.':'1.3'},.24+1.4*pow(max(top,0.),.62))`}*(.8+.4*hash(id+3.));
    outgoingLight=hue*light*${gap>=1?'1.':`mix(${paper.toFixed(3)},1.,ink)`};
    outgoingLight=mix(outgoingLight,vec3(1.)*(.2+ink),flash);
    outgoingLight=mix(outgoingLight,pow(max(solid,0.),vec3(.8))*3.2,bare);
    #include <opaque_fragment>
    ${material.transparent?'':`gl_FragColor.a=${line.toFixed(2)};`}`)
 }
 material.customProgramCacheKey=()=>[space,gap,clear,land,line,vertex,fragment,material.transparent].join('|')
 return material
}
