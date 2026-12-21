// The wanted poster. Your own figure, printed in letters on old paper.
import * as THREE from 'three'
import {Fighter} from './fighter.js'
import {look} from './player.js'
export const bounty=n=>(Math.max(5,Math.round(n*n*.6))*10).toLocaleString('en-US')
let ink=null,made={}
// Light and shade of the hat, the shoulders and the scarf, read once from the real character.
export function pressPoster(renderer,kit,W=136,H=97){
 const scene=new THREE.Scene(),q=new Fighter(scene,kit,{...look,lite:true}),mat=new THREE.MeshStandardMaterial({color:'#cfcac0',side:THREE.DoubleSide,roughness:1}),red=new THREE.MeshStandardMaterial({color:'#5a5148',side:THREE.DoubleSide}),straw=new THREE.MeshStandardMaterial({color:'#8d8676',side:THREE.DoubleSide})
 q.away=true;q.at(0,0,.55);q.draw(false);q.trail.mesh.visible=false;const hue=(o,m)=>o.traverse(k=>{if(k.isMesh)k.material=m})
 hue(q.root,mat);for(const p of q.props)hue(p,mat);hue(q.hat,straw);for(const c of q.cloths)hue(c.mesh,c===q.scarf?red:mat);for(const c of q.coats)c.visible=true
 for(let i=0;i<80;i++)q.animate(1/60,new THREE.Vector3(2.6,0,-.6),i/60);q.finish()
 scene.add(new THREE.AmbientLight('#fff',.35));const s=new THREE.DirectionalLight('#fff',3);s.position.set(-3,3.4,3);scene.add(s)
 const cam=new THREE.OrthographicCamera(-.56,.56,.4,-.4,.1,20);cam.position.set(0,1.5,6);cam.lookAt(0,1.5,0)
 const t=new THREE.WebGLRenderTarget(W,H),px=new Uint8Array(W*H*4),clear=renderer.getClearAlpha(),c=renderer.getClearColor(new THREE.Color())
 renderer.setClearColor(0,0);renderer.setRenderTarget(t);renderer.clear();renderer.render(scene,cam);renderer.readRenderTargetPixels(t,0,0,W,H,px);renderer.setRenderTarget(null);renderer.setClearColor(c,clear)
 q.remove();t.dispose();ink={W,H,px};made={}
}
const rand=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)}
export function poster(scale=1){
 if(made[scale])return made[scale]
 const w=740,h=1000,c=document.createElement('canvas');c.width=w*scale;c.height=h*scale;const g=c.getContext('2d');g.scale(scale,scale)
 g.fillStyle='#efc88d';g.fillRect(0,0,w,h);g.textAlign='center';g.textBaseline='middle'
 const set='.:-=+xoe%8B#',put=(x,y,k,size=9)=>{if(k<=.06)return;g.globalAlpha=Math.min(1,.35+k);g.font='bold '+size+'px "Game Mono",Menlo,monospace';g.fillText(set[Math.min(11,Math.floor(k*12))],x,y)}
 // Worn paper and a printed border.
 g.fillStyle='#b5813f';for(let i=0;i<900;i++){const x=rand(i,1)*w,y=rand(i,2)*h,e=Math.min(x,w-x,y,h-y);if(rand(i,3)>e/190)put(x,y,.12+.2*rand(i,4))}
 g.fillStyle='#20140d';for(let x=16;x<w-14;x+=7){const q=3*Math.sin(x*.02);put(x,14+q,.8,8);put(x,h-14+q,.8,8)}for(let y=16;y<h-14;y+=9){const q=2*Math.sin(y*.03);put(14+q,y,.8,8);put(w-14+q,y,.8,8)}
 for(const y of [152,712,846])for(let x=70;x<w-66;x+=8)put(x,y,.7,8)
 // Words are cut out of the same letters.
 const word=(text,cx,cy,size,gap)=>{const k=document.createElement('canvas');k.width=w;k.height=170;const q=k.getContext('2d');q.font='800 '+size+'px "Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic","Meiryo","Noto Sans CJK JP",sans-serif';q.textAlign='center';q.textBaseline='middle';[...text].forEach((t,i)=>q.fillText(t,cx+(i-(text.length-1)/2)*gap,85));const d=q.getImageData(0,0,w,170).data;for(let y=0;y<170;y+=4)for(let x=0;x<w;x+=3.5)if(d[((y|0)*w+(x|0))*4+3]>120)put(x,cy-85+y,.72+.28*rand(x,y),5.8)}
 word('御尋者',w/2,82,112,170);word('真田幸村',w/2,780,96,132);word('死',w/2,922,112,0)
 if(ink){const {W,H,px}=ink,sx=(w-60)/W,sy=546/H;for(let j=0;j<H;j++)for(let i=0;i<W;i++){const o=((H-1-j)*W+i)*4;if(px[o+3]<90)continue;const l=(px[o]*.4+px[o+1]*.4+px[o+2]*.2)/255;put(30+i*sx,162+j*sy,Math.max(.1,Math.min(1,1.08-Math.pow(l,.75)*1.02+.1*(rand(i,j)-.5))),6.8)}}
 g.globalAlpha=1;return made[scale]=c
}
