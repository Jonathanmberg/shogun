// Small drawings for the menu. Every one is drawn with a few strokes and then written again in letters.
import {sets} from './sins.js'
import {swords} from './data.js'
const rnd=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)}
const marks='.:-=+xo%#',bone='#d8cdb6'
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c}
const L=(g,...p)=>{g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()}
const Z=(g,fill,...p)=>{g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();if(fill){const a=g.globalAlpha;g.globalAlpha=a*fill;g.fill();g.globalAlpha=a}g.stroke()}
const O=(g,x,y,rx,ry=rx,fill=0,a=0,b=7,turn=0)=>{g.beginPath();g.ellipse(x,y,rx,ry,turn,a,Math.min(b,6.2832));if(fill){const k=g.globalAlpha;g.globalAlpha=k*fill;g.fill();g.globalAlpha=k}g.stroke()}
const tone=(g,c)=>{g.strokeStyle=g.fillStyle=c}
// A whole suit: shoulders, plates over the chest, skirts.
function suit(name){return g=>{
 const s=sets[name]||{},trim=name==='First Shogun'?'#e8c66a':name==='Akatsuki'?'#b9452f':s.accent||bone,main=name==='Akatsuki'?'#cfcabb':name==='First Shogun'?'#ffffff':{Shinku:'#c9424a',Tsukikage:'#7f9fd6',Shisha:'#a985cf',Onikiri:'#a9a7ad'}[name]
 g.lineWidth=1.8;tone(g,main)
 // Chest, pulled in at the waist.
 Z(g,.16,39,13,43,19,50,21,57,19,61,13,65,20,63,34,60,49,40,49,37,34,35,20)
 for(const [y,w] of [[26,13],[31,12.6],[36,12],[41,11],[45,10.4]])L(g,50-w,y,50+w,y)
 for(const k of [-1,1]){const x=v=>50+k*v
  // Shoulder plates, each one over the next, then the forearm.
  for(let i=0;i<4;i++)Z(g,.18,x(15+i*1.5),14+i*7,x(26+i*2.4),17+i*7.4,x(28+i*2.4),23.5+i*7.4,x(16+i*1.5),20.5+i*7)
  Z(g,.08,x(22),43,x(32),46,x(31),58,x(25),57);L(g,x(24),50,x(31),52)
  // Skirt plates that open outward.
  Z(g,.16,x(1),55,x(10),55,x(13),84,x(2),86);Z(g,.16,x(11),55,x(15),54,x(26),80,x(15),84);for(let i=1;i<5;i++){L(g,x(1.4),55+i*6,x(10.4+i*.5),55+i*5.8);L(g,x(11.6+i*.7),55+i*5.8,x(15+i*2.2),54+i*5.2)}
 }
 tone(g,trim);g.lineWidth=2.6;L(g,38,50,62,50);L(g,36,53,64,53);g.lineWidth=2
 if(name==='Shinku'){for(const x of [44,50,56])L(g,x,57,x+(x-50)*.6,88);L(g,50,24,50,48)}
 if(name==='Tsukikage'){g.lineWidth=3;O(g,50,11,11,9,0,.35,2.8)}
 if(name==='Shisha'){Z(g,.25,38,22,42,7,50,3,58,7,62,22,56,14,50,12,44,14)}
 if(name==='Onikiri'){g.lineWidth=3;L(g,42,16,36,9,37,1);L(g,58,16,64,9,63,1);L(g,44,36,56,36)}
 if(name==='First Shogun'){g.lineWidth=2.4;for(let i=-2;i<3;i++)L(g,50+i*2.5,15,50+i*7,2+Math.abs(i)*2.5);O(g,50,36,6,6,.3)}
}}
const guards={Akatsuki:0,Shinku:4,Tsukikage:0,Kurogane:4,Shisha:6,Utsushi:3,Raimei:5,Onikiri:6,'First Shogun':8}
function blade(name){return g=>{
 const c=swords[name].color;g.lineCap='round';tone(g,c);g.lineWidth=name==='Kurogane'?5:3.4;g.beginPath();g.moveTo(37,64);g.quadraticCurveTo(66,42,88,9);g.stroke();g.globalAlpha=.45;g.lineWidth=2;g.beginPath();g.moveTo(40,67);g.quadraticCurveTo(70,44,89,10);g.stroke();g.globalAlpha=1
 if(name==='Raimei'){g.lineWidth=1.6;L(g,58,38,68,45,66,34,80,36)}if(name==='Shinku'){tone(g,'#c22b35');g.lineWidth=2;L(g,16,86,26,93,34,90)}if(name==='First Shogun'){tone(g,'#e8c66a');g.lineWidth=2;L(g,18,84,14,94);L(g,20,85,20,96)}
 tone(g,'#c7a15a');g.lineWidth=2.6;const n=guards[name];if(n){const p=[];for(let i=0;i<n;i++)p.push(35+9*Math.cos(i/n*6.283+.6),66+9*Math.sin(i/n*6.283+.6));Z(g,.3,...p)}else O(g,35,66,4,10,.3,0,7,.75)
 tone(g,bone);g.lineWidth=5.5;g.globalAlpha=.55;L(g,31,69,13,85);g.globalAlpha=1;g.lineWidth=1.8;for(let i=0;i<5;i++)L(g,28-i*3.6,67+i*3.3,30-i*3.6,74+i*3.3)
}}
const things={
 'Linen Bandage':g=>{O(g,42,40,22,14,.16);O(g,42,40,7,4.5);L(g,20,40,20,62);L(g,64,40,64,62);O(g,42,62,22,14,0,0,3.15);L(g,64,60,84,70,80,80,62,72);L(g,28,58,56,60);L(g,26,66,58,68)},
 'Bitter Root':g=>{tone(g,'#8fa86a');L(g,50,44,36,14);L(g,50,44,50,8);L(g,50,44,66,16);O(g,33,14,6,9,.3);O(g,50,8,5,7,.3);O(g,69,15,6,9,.3);tone(g,'#b59a70');Z(g,.25,41,44,59,44,56,66,50,92,45,66);L(g,44,58,28,74);L(g,56,60,74,80);L(g,44,54,55,54)},
 'Ash Powder':g=>{Z(g,.2,28,48,40,36,60,36,72,48,76,74,64,88,36,88,24,74);tone(g,'#a9a39a');L(g,40,36,32,24);L(g,60,36,68,24);L(g,38,37,62,37);for(let i=0;i<9;i++)O(g,30+i*5,18-8*rnd(i,3),1.2)},
 'Prayer Tag':g=>{Z(g,.16,34,8,66,8,66,92,34,92);tone(g,'#c2443c');g.lineWidth=3;L(g,50,18,50,80);L(g,41,28,59,28);L(g,42,42,58,42);L(g,42,56,50,50,58,56);L(g,42,70,58,70)},
 'Rice Ball':g=>{Z(g,.2,50,18,80,72,72,82,28,82,20,72);tone(g,'#5f6d60');Z(g,.8,38,58,62,58,62,82,38,82)},
 Whetstone:g=>{Z(g,.25,16,56,62,38,86,50,40,70);Z(g,.12,16,56,40,70,40,84,16,70);Z(g,.18,40,70,86,50,86,64,40,84);L(g,34,58,60,48)},
 Sake:g=>{Z(g,.18,44,12,56,12,56,32,70,46,70,86,30,86,30,46,44,32);tone(g,'#a9845a');L(g,44,28,56,28);L(g,43,33,57,33);tone(g,bone);O(g,50,64,11,11)},
 'Straw Hat':g=>{Z(g,.16,50,24,92,68,50,78,8,68);O(g,50,68,42,10);for(const x of [26,38,50,62,74])L(g,50,24,x,72);},
 'Old Name Tag':g=>{Z(g,.2,34,28,66,28,66,90,34,90);L(g,50,28,42,8);L(g,50,28,60,8);O(g,50,36,3);L(g,44,50,56,50);L(g,50,46,50,64);L(g,43,74,57,80);L(g,57,72,43,82)},
 'Binding Cord':g=>{tone(g,'#c2443c');g.lineWidth=4;O(g,38,40,16,12);O(g,62,40,16,12);O(g,50,54,14,11);L(g,46,62,34,92);L(g,54,62,66,92)},
 'Star Iron':g=>{tone(g,'#a9c6d6');Z(g,.24,28,50,40,24,66,22,80,46,70,76,42,82);L(g,40,24,52,48,80,46);L(g,52,48,42,82);L(g,28,50,52,48);tone(g,'#fff');L(g,84,12,84,26);L(g,77,19,91,19)},
 'Lacquer Plate':g=>{tone(g,'#b5544a');Z(g,.28,24,24,76,24,72,80,28,80);for(const y of [36,48,60])L(g,26,y,74,y);tone(g,bone);for(const y of [30,42,54,68])for(const x of [36,50,64])O(g,x,y,1.4)},
 'Village Token':g=>{Z(g,.2,50,10,78,32,78,86,22,86,22,32);O(g,50,24,3.4);L(g,36,48,64,48);L(g,50,40,50,74);L(g,38,60,62,60);L(g,36,74,64,74)},
 'Horse Bell':g=>{tone(g,'#d1aa5c');O(g,50,52,27,27,.2);L(g,23,52,77,52);L(g,30,64,70,64);O(g,50,64,4);L(g,50,68,50,78);O(g,50,18,8,7)},
 'Warm Heart':g=>{tone(g,'#c23b3b');Z(g,.3,50,84,24,58,18,40,26,26,40,26,50,36,58,24,74,26,82,40,76,58);L(g,50,36,46,52,54,62,48,78);L(g,36,28,30,12);L(g,44,28,44,8);L(g,62,24,68,10)},
 'Loose Jaw':g=>{tone(g,'#b7c4c9');Z(g,.2,12,30,22,28,28,54,50,68,72,54,78,28,88,30,82,64,62,86,38,86,18,64);for(const x of [32,40,50,60,68])L(g,x,58-Math.abs(x-50)*.25,x,46-Math.abs(x-50)*.4)},
 'Black Wick':g=>{tone(g,'#5b6b8c');Z(g,.3,40,44,60,44,62,88,38,88);L(g,50,44,48,30);O(g,49,20,8,13);O(g,49,20,20,22);Z(g,.1,60,48,66,60,62,66)},
 'Cut Tongue':g=>{tone(g,'#b5605c');Z(g,.28,30,12,66,16,74,44,66,72,50,88,36,74,28,44);L(g,48,20,50,74);L(g,38,16,42,8);L(g,56,16,60,8)},
 'Nailed Doll':g=>{tone(g,'#8a5bb0');O(g,50,22,13,14,.2);Z(g,.2,40,36,60,36,66,74,34,74);L(g,40,42,16,52);L(g,60,42,84,52);L(g,42,74,38,92);L(g,58,74,62,92);tone(g,'#d8d2c0');for(const [x,y] of [[50,50],[28,44],[72,44],[44,62],[60,24]])L(g,x,y,x+9,y-10)},
 'Wet Rope':g=>{tone(g,'#8f9a4a');g.lineWidth=4;O(g,50,40,28,20);O(g,50,48,28,20);O(g,50,56,28,20);g.lineWidth=2;L(g,76,60,88,78);L(g,88,78,84,90);L(g,88,78,92,90);L(g,88,78,88,93)},
 'Cut Face':g=>{tone(g,'#59a89a');Z(g,.22,50,10,74,22,78,46,66,76,50,90,34,76,22,46,26,22);O(g,39,42,7,4,.0);O(g,61,42,7,4,.0);L(g,50,46,47,60,53,60);L(g,40,72,60,72);L(g,26,22,16,14);L(g,74,22,86,16)},
 'Box of Bones':g=>{Z(g,.18,20,40,62,32,82,42,40,52);Z(g,.1,20,40,40,52,40,86,20,72);Z(g,.2,40,52,82,42,82,74,40,86);tone(g,'#c2443c');L(g,30,46,30,79);L(g,30,46,72,37);L(g,61,47,61,80)},
 Nothing:g=>{}
}
const made=new Map()
// kind: armor, sword or thing.
export function icon(kind,name,px=176){
 const key=kind+name+px;if(made.has(key))return made.get(key)
 const s=canvas(200,200),g=s.getContext('2d',{willReadFrequently:true});g.scale(2,2);g.lineWidth=2.6;g.lineJoin='round';tone(g,bone);(kind==='armor'?suit(name):kind==='sword'?blade(name):things[name]||things.Nothing)(g)
 const d=g.getImageData(0,0,200,200).data,c=canvas(px,px),o=c.getContext('2d'),cw=3.2,ch=4.3;o.font='bold 6px "Game Mono",Menlo,Consolas,monospace';o.textAlign='center';o.textBaseline='middle'
 for(let y=ch/2;y<px;y+=ch)for(let x=cw/2;x<px;x+=cw){
  let a=0,r=0,gg=0,b=0,n=0;const X=x/px*200|0,Y=y/px*200|0;for(let j=-2;j<3;j++)for(let i=-2;i<3;i++){const k=((Y+j)*200+X+i)*4,v=d[k+3]||0;a+=v;r+=d[k]*v;gg+=d[k+1]*v;b+=d[k+2]*v;n++}
  a/=n*255;if(a<.07||rnd(x,y)<.07)continue;const t=n*255*a;o.globalAlpha=Math.min(1,.42+a);o.fillStyle=`rgb(${r/t|0},${gg/t|0},${b/t|0})`;o.fillText(marks[Math.min(8,Math.floor(a*7+2.2*rnd(y,x)))],x,y)
 }
 made.set(key,c);return c
}
export function picture(kind,name){const i=icon(kind,name),c=canvas(i.width,i.height);c.getContext('2d').drawImage(i,0,0);return c}
// A thin frame written by hand: small strokes that miss a beat now and then.
const frames=new Map()
export function frame(el,alpha=.75){
 const w=el.offsetWidth,h=el.offsetHeight;if(!w||!h)return;const key=w+'x'+h+alpha
 if(!frames.has(key)){
  const c=canvas(w*2,h*2),g=c.getContext('2d');g.scale(2,2);g.fillStyle='#d8cdb6';const dot=(x,y,a,b,i)=>{const r=rnd(i,w+h);if(r<.05)return;g.globalAlpha=alpha*(.45+.55*rnd(i,7));g.fillRect(x,y,a,b)}
  let i=0;for(let x=1;x<w-2;x+=3.4){i++;const k=1.6+1.2*rnd(i,1);dot(x,1+.4*rnd(i,2),k,1,i);dot(x,h-2-.4*rnd(i,3),k,1,i+.5)}
  for(let y=1;y<h-2;y+=3.4){i++;const k=1.6+1.2*rnd(i,1);dot(1+.4*rnd(i,2),y,1,k,i);dot(w-2-.4*rnd(i,3),y,1,k,i+.5)}
  if(frames.size>60)frames.clear();frames.set(key,`url(${c.toDataURL()})`)
 }
 el.style.backgroundImage=frames.get(key);el.style.backgroundSize='100% 100%'
}
// One large character written in letters, for the dark behind a page.
export function sign(text){
 const W=512,s=canvas(W,W),g=s.getContext('2d',{willReadFrequently:true});g.font='900 430px "Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP",serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText(text,W/2,W/2+10)
 const d=g.getImageData(0,0,W,W).data,c=canvas(W*2,W*2),o=c.getContext('2d');o.font='bold 17px "Game Mono",Menlo,Consolas,monospace';o.textAlign='center';o.textBaseline='middle';o.fillStyle='#fff'
 for(let y=0;y<W;y+=6.5)for(let x=0;x<W;x+=5)if(d[((y|0)*W+(x|0))*4+3]>110){o.globalAlpha=.35+.65*rnd(x,y);o.fillText('=+xo%#8B'[rnd(y,x)*8|0],x*2,y*2)}
 return c
}
