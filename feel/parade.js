// One of everything, drawn once behind the title (Jonathan, 2026-12-24: "check for frame drops ingame too. i felt some").
//
// The chip makes its last preparations for a surface at the very first drawing of it, and on the first evening after an update that takes 20 to 270
// ms, wherever you are. So every kind of surface there is in the game stands in a book (book.json: written by tools/book, one line a kind: the
// settings of the letters, the shape of the data, how it is lit). While the title shows, each is put on a triangle without a size and drawn into the
// real pictures (the view, the water mirror, the moon's shadow). Nothing of it can be seen. On the second evening all of it takes a second.
// A kind that is missing in the book, or was changed since, is no fault: ahead.js takes care of it when it comes.
// add: what waits in a scene of its own, with other lights (the menu's stage), comes after the first part of the book, each thing alone where it stands.
import * as THREE from 'three'
import {glyphs} from './ascii.js'
import {ahead} from './ahead.js'
const ARRAYS={f:Float32Array,b:Uint8Array,c:Int8Array,h:Uint16Array,s:Int16Array,i:Uint32Array},HOW=['mesh','many','manyc','bones','points','sprite','line']
export const parade={left:0,shown:0,all:0,need:0}
const ALONE=9 // the layer a camera looks at when it should see one thing only
const speck=()=>{const t=new THREE.DataTexture(new Uint8Array(4),1,1);t.needsUpdate=true;return t}
// The pictures a surface reads from in code of its own: without one the chip refuses to draw it at all.
const reads=(...l)=>Object.fromEntries([...l.join('\n').matchAll(/uniform\s+sampler2D\s+([^;]+);/g)].flatMap(m=>m[1].split(',')).map(n=>[n.trim(),{value:speck()}]))
function surface(e){
 const p={...e.p};if(p.map){p.map=speck();p.map.colorSpace=e.p.map===2?THREE.SRGBColorSpace:THREE.NoColorSpace}
 if(e.t==='ShaderMaterial')return new THREE.ShaderMaterial({...p,vertexShader:e.v,fragmentShader:e.f,defines:e.d||{},uniforms:{...(p.fog?THREE.UniformsUtils.clone(THREE.UniformsLib.fog):{}),...reads(e.v,e.f)}})
 const m=new THREE[e.t](p);if(!e.g)return m
 const {alive,...g}=e.g;return glyphs(m,{...g,uniforms:{...(alive?{gone:{value:0}}:{}),...reads(g.vertexHead,g.fragmentHead)}})
}
function thing(e){
 const how=HOW[e.o],g=new THREE.BufferGeometry(),m=surface(e);let o
 for(const [n,[size,kind,norm,each]] of Object.entries(e.a||{})){const a=new ARRAYS[kind](size*3);g.setAttribute(n,each?new THREE.InstancedBufferAttribute(a,size,!!norm,each):new THREE.BufferAttribute(a,size,!!norm))}
 if(e.i)g.setIndex(new THREE.BufferAttribute(new (e.i===32?Uint32Array:Uint16Array)(3),1))
 g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1)
 if(how==='many'||how==='manyc'){o=new THREE.InstancedMesh(g,m,1);if(how==='manyc')o.setColorAt(0,new THREE.Color());o.boundingSphere=g.boundingSphere}
 else if(how==='bones'){o=new THREE.SkinnedMesh(g,m);const b=new THREE.Bone();o.add(b);o.bind(new THREE.Skeleton([b]));o.boundingSphere=g.boundingSphere}
 else o=how==='points'?new THREE.Points(g,m):how==='sprite'?new THREE.Sprite(m):how==='line'?new THREE.LineSegments(g,m):new THREE.Mesh(g,m)
 o.frustumCulled=false;o.castShadow=!!e.s;o.receiveShadow=true;return o
}
// full, mirror: the two pictures the game draws the land into.
export function getParade(renderer,scene,{full,mirror}){
 const gl=renderer.getContext(),stage=new THREE.Scene(),eye=new THREE.PerspectiveCamera(50,1,.5,160),px=new Uint8Array(4);let list=null,at=0,made=[],first=0
 const gone=()=>{parade.left--;parade.need--}
 stage.fog=new THREE.Fog('#000',24,50)
 // As many lights of each kind as in the land: a program is made for a number of lights.
 const light=()=>{scene.traverse(l=>{if(!l.isLight||!l.visible)return;const q=new l.constructor();q.intensity=l.intensity;if(l.castShadow){q.castShadow=true;q.shadow.mapSize.set(16,16)}stage.add(q)})}
 const load=fetch('./book.json').then(r=>r.json()).then(b=>{list=b.kinds.map(k=>{const e={...k};for(const w of ['v','f'])if(typeof e[w]==='number')e[w]=b.words[e[w]];if(e.g){e.g={...e.g};for(const w of ['vertex','fragment','vertexHead','fragmentHead'])if(typeof e.g[w]==='number')e.g[w]=b.words[e.g[w]]}return e});parade.left=parade.all=list.length;parade.need=first=b.first||0;light()}).catch(e=>console.warn('no book',e.message))
 const show=({o,s,c})=>{
  const was=renderer.getRenderTarget(),clear=renderer.autoClear,S=renderer.shadowMap,auto=S.autoUpdate,hid=[],cull=o.frustumCulled,sees=c?.layers.mask;renderer.autoClear=false
  if(s){for(let q=o;q;q=q.parent)if(!q.visible){hid.push(q);q.visible=true}o.frustumCulled=false;o.layers.enable(ALONE);c.layers.set(ALONE)}else stage.add(o)
  try{for(const [i,t] of (s?[full]:[full,mirror]).entries()){S.autoUpdate=false;S.needsUpdate=!i;t.scissorTest=true;t.scissor.set(0,0,1,1);renderer.setRenderTarget(t);renderer.render(s||stage,c||eye)}}
  catch(e){console.warn('parade',e.message)}
  finally{for(const t of [full,mirror]){t.scissorTest=false;t.scissor.set(0,0,t.width,t.height)}S.autoUpdate=auto;S.needsUpdate=false;renderer.setRenderTarget(was);renderer.autoClear=clear
   if(s){for(const q of hid)q.visible=false;o.frustumCulled=cull;o.layers.disable(ALONE);c.layers.mask=sees}else{stage.remove(o);o.geometry.dispose()}}}
 // One picture's worth of it: at most so many ms, and at most so many programs asked for before the first of them is there (they are made beside
 // the game, but the chip takes one after the other: whoever asks for a hundred at once waits for a hundred).
 return {load,
  add(s,c){const l=[];s.traverse(o=>{if(o.isLight)o.layers.enable(ALONE);else if((o.isMesh||o.isPoints||o.isSprite||o.isLine)&&o.count!==0)l.push({o,s,c})});load.then(()=>{list?.splice(Math.max(at,first),0,...l);if(!list)return;for(const k of ['left','all','need'])parade[k]+=l.length;first+=l.length})},
  step(ms=6,many=3){
  if(!list||!parade.left)return false
  const t=performance.now(),props=renderer.properties,was=renderer.getRenderTarget(),fake={traverse(f){for(const o of fake.l)f(o)},traverseVisible(){},l:[]}
  renderer.setRenderTarget(full);while(at<list.length&&made.length<many&&performance.now()-t<ms){const e=list[at++];try{const q=e.o?.isObject3D?e:{o:thing(e)};fake.l=[q.o];renderer.compile(fake,q.c||eye,q.s||stage);made.push(q)}catch(x){gone();console.warn('book',e.t,x.message)}}renderer.setRenderTarget(was)
  for(let i=0;i<made.length&&performance.now()-t<ms;i++){const o=made[i],p=props.get([o.o.material].flat()[0]).currentProgram;if(p&&!p.isReady())continue
   show(parade.last=o);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);made.splice(i--,1);gone();parade.shown++}
  return parade.left>0},
  // How much of what everybody meets in the first hours is still missing: 1 all of it, 0 nothing (the book has it first).
  get need(){return Math.max(0,parade.need/(first||1))}}
}
