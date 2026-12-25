// Everything in the world is written. Surfaces are black paper, and only the letters carry light.
// Letters live on the surfaces themselves, so rows wrap around cloth and lie flat on stone.
import * as THREE from 'three'
// A lamp that is out or too far away is not worked out for every point of the picture, and neither is the moon (or its shadow) on a side
// that faces away from it. Both add nothing, so the picture stays exactly the same; it only costs less (the Mac's fan, 2026-12-23).
{const C=THREE.ShaderChunk,k='lights_fragment_begin',call='RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );'
 const part=(from,to,swaps)=>{let s=C[k];const a=s.indexOf(from),b=s.indexOf(to,a);let q=s.slice(a,b);if(a<0||b<0||swaps.some(([x])=>!q.includes(x))){console.warn('three.js changed: '+from);return}for(const [x,y] of swaps)q=q.replace(x,y);C[k]=s.slice(0,a)+q+s.slice(b)}
 part('#if ( NUM_POINT_LIGHTS > 0 )','#if ( NUM_SPOT_LIGHTS > 0 )',[['getPointLightInfo( pointLight, geometryPosition, directLight );','directLight.color = vec3( 0.0 );directLight.visible = false;\n\t\tif ( pointLight.color != vec3( 0.0 ) ) getPointLightInfo( pointLight, geometryPosition, directLight );'],[call,'if ( directLight.visible ) '+call]])
 part('#if ( NUM_DIR_LIGHTS > 0 )','#if ( NUM_RECT_AREA_LIGHTS > 0 )',[['getDirectionalLightInfo( directionalLight, directLight );','getDirectionalLightInfo( directionalLight, directLight );\n\t\tif ( dot( geometryNormal, directLight.direction ) > 0.0 ) {'],[call,call+'\n\t\t}']])}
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
// Where the patches of light are now: x and y drift with the wind, z turns slowly (world.js moves it).
export const clouds={value:new THREE.Vector4()}
export const hero={value:new THREE.Vector3(0,-99,0)}
// Seen through a tear, nothing is written: the same surfaces, solid and lit. 1 while that view is drawn.
export const bare={value:0}
// Indoors the roof and the tops of the walls around the player are cut away (x, y: cut height, z, w: radius; w 0 off). cam.js sets it.
// glade: while a red picture stands (lastcut.js), no leaf hangs between the lens and the two in it. x, y, z: the middle of them, w: on.
export const cutaway={value:new THREE.Vector4(0,0,0,0)},glade={value:new THREE.Vector4(0,0,0,0)}
// The house the lens stands in while the player is outside it (cam.js): x, z, half width, half depth (eaves included), and its turn. Its walls and roof are not drawn.
export const lensRoom={value:new THREE.Vector4(0,0,0,0)},lensTurn={value:0}
// lensSide: x, z the flat direction from the player to the lens; w 1 = the player is inside lensRoom: only its camera side goes (the far walls stay, it still reads as a room).
export const lensSide={value:new THREE.Vector3(0,0,0)}
// How much daylight there is, 0 at night to 1 at noon (cam.js sets it from the clock). By night the light pool around the
// player is the mood: the land drops to a third beyond 13 m. By day it stays readable to the horizon, with a gentle falloff.
export const day={value:0}
// How white the land is in a snowstorm (storm.js): snow on the ground, on the trees and on the stones.
export const pale={value:0}
// The land itself (ground, walls, trees) carries further into the dark than the grass does: eerie, not black (Jonathan, 2026-12-21).
export const poolLand=`float lamp(vec2 p,vec2 h){float r=mix(21.,46.,day);return mix(.62,.72,day)+mix(.72,.5,day)*smoothstep(r,1.5,distance(p,h));}`
// Shade on the land is dark grey, never black paper: by day a shadowed wall still carries faint letters (the max() after lamp()).
export const pool=`float lamp(vec2 p,vec2 h){float r=mix(13.,46.,day);return mix(.34,.66,day)+mix(.86,.5,day)*smoothstep(r,1.5,distance(p,h));}`
// leafy: foliage. Its cone around the camera-to-player line is wider and it thins out up to 9 m from the lens,
// so a canopy or bush beside the camera never fills the screen with leaf letters.
// cell: letter width and height in meters. space: 'uv' (meters) or 'rest' (undeformed position).
// land: ground, plants and buildings. They stay gray and quiet so that people stand out.
// line: how strongly the outline is drawn. gap: above .5 the surface itself glows behind its letters.
// page: a sheet with dark writing on it, this bright (page_ in the fragment, which may change it. 0: letters are what carries the light, as everywhere else).
// whole: the same surface without the holes near the lens (clear, hill). A surface that can have holes hides nothing from the graphics chip, so every
// wall behind a wall is worked out too. thrift.js gives everything that is not near the lens the whole one: the same picture for less.
export function glyphs(material,options){
 const {cell,space='uv',gap=.22,clear=false,leafy=false,hill=false,land=false,grey=0,page=0,line=land?.5:1,exact=false,vertexHead='',vertex='',fragmentHead='',fragment='',uniforms={},whole=false}=options
 const alive='gone' in uniforms||'cut' in uniforms||'wcut' in uniforms||'veil' in uniforms,near=(clear||hill)&&!whole
 material.ink=options // (kept for the book: parade.js)
 material.holes=alive||near||/\bdiscard\b/.test(fragment)
 if(near&&!alive&&material.isMeshStandardMaterial&&!material.transparent&&!/\bdiscard\b/.test(fragment)){material.reach=leafy?[9,5]:clear?[8.5,1.8]:[0,2.8];material.twin=()=>material.whole||(material.whole=glyphs(Object.assign(material.clone(),{userData:material.userData,holed:material}),{...options,whole:true}))}
 // A letter has to be large enough to read from the game camera.
 const wide=exact?cell[0]:land?cell[0]*1.12:Math.max(cell[0]*1.25,.037),size=exact||gap>=1?cell:[wide,wide*(land?1.5:1.72)],paper=grey?.3:gap>=.5?gap*.7:.025
 // The camera's lens-room check skips foliage: it thins out in front of the lens anyway.
 if(clear)material.userData.leafy=leafy
 // The plain numbers go in as numbers (page, grey, paper, line): written into the program, every gap between letters needed a program of its own (parade.js).
 const nums=new THREE.Vector4(+page.toFixed(3),+grey.toFixed(2),+paper.toFixed(3),+line.toFixed(2))
 material.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{atlas:{value:atlas},cell:{value:new THREE.Vector2(...size)},gone:{value:0},veil:{value:0},flash:{value:0},hunt:{value:0},hero,bare,cutaway,glade,lensRoom,lensTurn,lensSide,day,clouds,cut:{value:new THREE.Vector4(0,0,0,-1)},wcut:{value:new THREE.Vector4(0,0,0,-1)},nums:{value:nums}},uniforms)
  s.vertexShader=s.vertexShader
   .replace('#include <common>','#include <common>\nuniform vec4 cut,wcut;varying float vCut;varying vec3 vRest,vRestN,vWorld;varying vec2 vSheet;\n'+vertexHead)
   .replace('#include <begin_vertex>','#include <begin_vertex>\nvRest=position;vRestN=normal;vSheet='+(space==='uv'?'uv':'vec2(0.)')+';\n'+vertex+'\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvWorld=(modelMatrix*q).xyz;}\n#ifdef USE_SKINNING\nvCut=dot(position,cut.xyz)-cut.w;\n#else\nvCut=dot(vWorld,wcut.xyz)-wcut.w;\n#endif')
  s.fragmentShader=s.fragmentShader
   .replace('#include <common>','#include <common>\nuniform sampler2D atlas;uniform vec2 cell;uniform float gone,veil,flash,hunt,bare;uniform vec3 hero;uniform vec4 cutaway,glade,lensRoom,nums;uniform vec3 lensSide;uniform float day,lensTurn;uniform vec4 clouds;varying float vCut;varying vec3 vRest,vRestN,vWorld;varying vec2 vSheet;\n'+hash+poolLand+fragmentHead)
   .replace('#include <opaque_fragment>',`
    vec2 sheet=${space==='uv'?'vSheet':'abs(vRestN.y)>.75?vRest.xz:abs(vRestN.x)>abs(vRestN.z)?vec2(-vRest.z*sign(vRestN.x),vRest.y):vec2(vRest.x*sign(vRestN.z+.0001),vRest.y)'};
    vec2 g=sheet/cell,id=floor(g),f=fract(g),gx=dFdx(g),gy=dFdy(g);
    float pick=hash(id);
    ${alive?'if(hash(id+19.)<gone||vCut<0.)discard;':''}
    ${clear&&!whole?`// Nothing stands between the camera and the player, and nothing is drawn right in front of the lens:
     // a fine screen dither thins it out (never whole letters, which grow huge up close).
     {vec3 a=cameraPosition,ab=hero+vec3(0.,1.,0.)-a;float t=dot(vWorld-a,ab)/dot(ab,ab);
      float near=length(vWorld-a-ab*t),r=mix(${leafy?'5.':'3.'},${leafy?'2.7':'1.5'},clamp(t,0.,1.))*smoothstep(${leafy?'1.06,.99':'1.,.9'},t),d=length(vWorld-a);
      float dith=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
      float gone_=max(t>0.?1.-smoothstep(r*.5,r,near):0.,smoothstep(${leafy?'9.,3.':'5.5,2.5'},d));
      // Leaves thin out (dither). Walls, posts and roofs are either there or gone: no half-see-through slab in front of the lens (detail QA).
     // Posts and walls at the frame edges, in the first stretch from the lens and not between lens and player, are simply not drawn (the ground stays).
     // At the side edges (more than ~30° off the line to the player) that holds up to the player's own depth: a house wall 6-7 m out at the left edge (Red Orchard) is cut too.
      // A floor below the feet, seen from above, never hides anybody. From a low lens it had a round hole in it, close to the player (the red pictures).
      if(${leafy?'dith<gone_':'!(vRestN.y>.7&&vWorld.y<hero.y+.15&&a.y>vWorld.y)&&((t>0.&&near<r*.6)||d<2.5||((t<.6||near>t*length(ab)*.6)&&d<8.5&&vWorld.y>hero.y+.15))'})discard;
      ${leafy?'if(glade.w>0.&&dot(vWorld.xz-glade.xz,normalize(cameraPosition.xz-glade.xz))>-.35)discard;':''}
      if(cutaway.w>0.&&vWorld.y>cutaway.y&&distance(vWorld.xz,cutaway.xz)<cutaway.w)discard;
      if(lensRoom.z>0.&&vWorld.y>hero.y+.15){vec2 q=vWorld.xz-lensRoom.xy;float c_=cos(lensTurn),s_=sin(lensTurn);if(abs(q.x*c_-q.y*s_)<lensRoom.z&&abs(q.x*s_+q.y*c_)<lensRoom.w&&(lensSide.z<.5||dot(vWorld.xz-hero.xz,lensSide.xy)>-.5))discard;}}`:''}
    ${hill&&!whole?`{vec3 a=cameraPosition,ab=hero+vec3(0.,1.,0.)-a;float t=dot(vWorld-a,ab)/dot(ab,ab),near=length(vWorld-a-ab*t);
     float dith=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
     // A hillside between the lens and the player: thinned out around the line, above the feet, so the player always shows.
     if(t>0.&&t<.92&&vWorld.y>hero.y+.3&&near<mix(2.4,1.2,t)*(.75+.4*dith))discard;}`:''}
    ${page?`float page_=nums.x;`:''}
    ${fragment}
    ${land?'outgoingLight=mix(vec3(dot(outgoingLight,vec3(.3,.59,.11))),outgoingLight,.62)*lamp(vWorld.xz,hero.xz);outgoingLight=max(outgoingLight,vec3('+(leafy?'.062,.07,.068':'.05,.055,.06')+')+.05*day);':''}
    ${grey?`// Walls and stones are grey, not holes in the dark: their own colour, washed out, lit from one side.
     {float g_=dot(diffuseColor.rgb,vec3(.3,.59,.11)),face=.5+.5*dot(normalize(vRestN),vec3(.41,.77,.49));outgoingLight=max(outgoingLight,(mix(vec3(g_),diffuseColor.rgb,.35)*.5+vec3(.030,.032,.035))*(.45+.75*face)*nums.y);}`:''}
    ${land?`// Light comes and goes with the clouds: slow patches, some cold, some warmer.
     {vec2 q=vWorld.xz*.045+clouds.xy;float a=sin(q.x+1.7*sin(q.y*.7))+sin(q.y*1.3+1.4*sin(q.x*.6+clouds.z)),k=smoothstep(-1.2,1.6,a);outgoingLight*=mix(.72,1.42,k)*mix(vec3(1.),mix(vec3(.9,1.,1.14),vec3(1.12,1.02,.86),.5+.5*sin(q.x*.4+clouds.z*.8)),k*.8);}`:''}
    vec3 solid=outgoingLight;
    float top=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b)),seen=pow(max(top,0.),.45);
    // Judge the light at the middle of the letter, so one letter is never cut in two.
    {float det=gx.x*gy.y-gx.y*gy.x;if(abs(det)>1e-9){vec2 o=.5-f,px=vec2(o.x*gy.y-o.y*gy.x,o.y*gx.x-o.x*gx.y)/det;seen+=clamp(dFdx(seen)*px.x+dFdy(seen)*px.y,-.16,.16);}}
    float step_=clamp(floor(${land?'seen*9.4-.7':'1.5+seen*6.3'}+(hash(id+7.)-.5)*1.1),${land?'0.':'2.'},${material.transparent?'5.':'7.'});
    vec2 at=vec2((floor(pick*16.)+f.x)/16.,(${(ROWS-1).toFixed(1)}-step_+f.y)/${ROWS.toFixed(1)});
    float ink=textureGrad(atlas,at,gx/vec2(16.,${ROWS.toFixed(1)}),gy/vec2(16.,${ROWS.toFixed(1)})).r;
    // veil: the dim fill between letter strokes thins out (hidden in grass); the strokes stay.
    ${alive?'if(veil>0.&&ink<.4&&fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453)<veil)discard;':''}
    vec3 hue=outgoingLight/max(top,.0001);
    ${land||gap>=.5?'':'if(hash(id+53.)<.09+.16*smoothstep(.75,.3,seen))ink*=.06;'}
    float light=${land?'min(.85,.05+top*.95)':`min(${material.transparent?'1.':'1.3'},.24+1.4*pow(max(top,0.),.62))`}*(.8+.4*hash(id+3.));
    outgoingLight=hue*light*${page?`mix(page_,page_*.12,ink)`:gap>=1?'1.':`mix(nums.z,1.,ink)`};
    outgoingLight=mix(outgoingLight,vec3(1.,.07,.04)*(.9+2.2*ink),hunt);
    outgoingLight=mix(outgoingLight,vec3(1.)*(.2+ink),flash);
    outgoingLight=mix(outgoingLight,pow(max(solid,0.),vec3(.8))*3.2,bare);
    #include <opaque_fragment>
    ${material.transparent?'':`gl_FragColor.a=nums.w;`}`)
 }
 material.customProgramCacheKey=()=>[space,gap>=1?2:gap>=.5?1:0,page?1:0,clear,hill,land,grey?1:0,vertex,fragment,material.transparent,leafy,whole,alive].join('|')
 return material
}
