// The light of a ritual (Jonathan, 2026-12-22: "that it looks cool and you know what to do"). Each magic has its own color. A seal of written
// signs turns on the ground round the rock, the seven stones fill one after the other as you pay, and when it is paid a column of light goes up.
import * as THREE from 'three'
const V=THREE.Vector3,SIGN={Death:'死',Darkness:'闇',Blood:'血',Fear:'恐',Curse:'呪',Torment:'苦',Possession:'憑'}
let haze_=null;const haze=()=>haze_||=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);for(const [k,v] of [[0,'#ffffffcc'],[.35,'#ffffff55'],[1,'#ffffff00']])r.addColorStop(k,v);g.fillStyle=r;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})()
const glow=o=>({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0,...o})
// The seal: two rings of signs with the magic's own sign seven times between them.
function seal(m){
 const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d'),T=Math.PI*2;g.translate(512,512);g.textAlign='center';g.textBaseline='middle';g.fillStyle=g.strokeStyle='#fff'
 const ring=(r,n,size,pick)=>{g.font='600 '+size+'px "Game Mono",Menlo,monospace';for(let i=0;i<n;i++){g.save();g.rotate(i/n*T);g.translate(0,-r);g.fillText(pick(i),0,0);g.restore()}}
 const S='#%&@$*+=<>/|?{}[]^~:;01';ring(480,96,30,i=>S[i*7%S.length]);ring(352,70,26,i=>S[i*5%S.length]);ring(416,7,92,()=>SIGN[m])
 for(const r of [505,378]){g.lineWidth=3;g.setLineDash([14,9]);g.beginPath();g.arc(0,0,r,0,T);g.stroke()}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t
}
// Light that is written: columns of signs, thick in the middle, gone at the sides and at the top.
function pillar(m){
 const c=document.createElement('canvas');c.width=256;c.height=1024;const g=c.getContext('2d'),S='#%&@$*+=<>/|?{}[]^~:;01'+SIGN[m]+SIGN[m]+SIGN[m]
 const r=g.createLinearGradient(0,0,256,0);for(const [k,a] of [[0,0],[.3,.1],[.5,.42],[.7,.1],[1,0]])r.addColorStop(k,'rgba(255,255,255,'+a+')');g.fillStyle=r;g.fillRect(0,0,256,1024)
 g.font='600 20px "Game Mono",Menlo,monospace';g.textAlign='center';for(let x=0;x<15;x++)for(let y=0;y<48;y++){const k=Math.abs(x-7)/7,n=Math.sin(x*91.7+y*37.3)*43758.5,f=n-Math.floor(n);g.fillStyle='rgba(255,255,255,'+Math.max(0,(1-k*k)*(.35+.65*f)).toFixed(2)+')';if(f>.2+.5*k)g.fillText(S[Math.floor(f*997)%S.length],16+x*16,y*21.4+16)}
 g.globalCompositeOperation='destination-in';const v=g.createLinearGradient(0,0,0,1024);for(const [k,a] of [[0,0],[.45,.5],[.9,1],[1,.8]])v.addColorStop(k,'rgba(0,0,0,'+a+')');g.fillStyle=v;g.fillRect(0,0,256,1024)
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t
}
// c: the rock's place. slots: where the seven stones carry their mark, as [x,z,angle] round it. top: the height of the slab.
export function riteLight(land,c,{color,magic,slots,top}){
 const H=(x,z)=>land.world.height(x,z),G=new THREE.Group(),R=4.9;let shown=0,t=0,up=0,over=false
 const g=new THREE.PlaneGeometry(R*2,R*2,28,28).rotateX(-Math.PI/2),p=g.attributes.position,tex=seal(magic),mat=new THREE.MeshBasicMaterial(glow({map:tex,color,side:THREE.DoubleSide})),ring=new THREE.Mesh(g,mat)
 // It lies on the ground as the ground is, so the signs turn (the picture), not the sheet.
 for(let i=0;i<p.count;i++)p.setY(i,H(c.X+p.getX(i),c.Z+p.getZ(i))+.09);tex.center.set(.5,.5);ring.position.set(c.X,0,c.Z);G.add(ring)
 const marks=slots.map(([x,z,a])=>{const X=c.X+x+.2*Math.sin(a),Z=c.Z+z+.2*Math.cos(a),y=H(c.X+x,c.Z+z)+1.06,bar=new THREE.Mesh(new THREE.BoxGeometry(.2,.66,.05),new THREE.MeshBasicMaterial(glow({color}))),s=new THREE.Sprite(new THREE.SpriteMaterial(glow({map:haze(),color})));bar.position.set(X,y,Z);bar.rotation.y=a;s.position.set(X,y,Z);s.scale.set(2,2.6,1);G.add(bar,s);return {bar,s,k:0}})
 const heart=new THREE.Sprite(new THREE.SpriteMaterial(glow({map:haze(),color})));heart.position.set(c.X,top+.25,c.Z);heart.scale.set(4.6,2.6,1);G.add(heart)
 const rain=pillar(magic),beam=new THREE.Sprite(new THREE.SpriteMaterial(glow({map:rain,color})));beam.center.set(.5,0);beam.scale.set(3.4,13,1);beam.position.set(c.X,top-.1,c.Z);beam.visible=false;G.add(beam)
 const lamp={p:new V(c.X,top+1.1,c.Z+.6),color,place:c.def.id};c.b.lamps.push(lamp);land.scene.add(G)
 return {
  tick(dt,paid,won){t+=dt;shown+=(1-shown)*Math.min(1,dt*1.4);if(won)up=Math.min(1,up+dt*1.3)
   tex.rotation+=dt*(.06+.3*paid+1.6*up);mat.opacity=shown*(.4+.3*paid+.08*Math.sin(t*2)+.3*up)
   marks.forEach((m,i)=>{const w=paid*7>=i+.95||won?1:0;m.k+=(w-m.k)*Math.min(1,dt*5);m.bar.material.opacity=m.k;m.s.material.opacity=m.k*(.42+.08*Math.sin(t*3+i))})
   heart.material.opacity=shown*(.3+.3*paid+.1*Math.sin(t*2.6)+.4*up);beam.visible=up>0;beam.material.opacity=Math.min(1,up*1.6);beam.scale.set(2.2+1.4*up,13*Math.min(1,.25+up),1)},
  end(){land.scene.remove(G);const i=c.b.lamps.indexOf(lamp);if(i>=0)c.b.lamps.splice(i,1);tex.dispose();rain.dispose();G.traverse(o=>{o.geometry?.dispose?.();o.material?.dispose?.()})}
 }
}
// A soft light on a thing you are meant to touch. on(): whether it is now.
export function beckon(land,c,x,y,z,color,on,w=2.6,h=3){
 const s=new THREE.Sprite(new THREE.SpriteMaterial(glow({map:haze(),color})));let t=0;s.scale.set(w,h,1);s.position.set(x,y,z);s.visible=false;land.scene.add(s)
 c.tick(dt=>{t+=dt;const k=on();if(k&&k!==true)s.material.color.set(k);s.material.opacity+=((k?.4+.15*Math.sin(t*2.3):0)-s.material.opacity)*Math.min(1,dt*3);s.visible=s.material.opacity>.01})
 const was=c.onLeave;c.onLeave=()=>{was?.();land.scene.remove(s);s.material.dispose()}
 return s
}
