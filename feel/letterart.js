// The printed head of a letter: one brushed character and a small picture, both cut out of letters like the wanted poster.
const rnd=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)}
const T=Math.PI*2
// Each picture is drawn in greys on a 300 x 150 field. Dark is dense ink.
const ink=(g,k)=>{const v=Math.round(255*(1-k));g.fillStyle=g.strokeStyle=`rgb(${v},${v},${v})`}
const poly=(g,p,k)=>{ink(g,k);g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()}
const line=(g,p,w,k)=>{ink(g,k);g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}
const dot=(g,x,y,r,k)=>{ink(g,k);g.beginPath();g.arc(x,y,r,0,T);g.fill()}
const water=(g,y,n=5)=>{for(let i=0;i<n;i++)line(g,Array.from({length:16},(_,k)=>[k*20,y+i*9+3*Math.sin(k*.9+i*2)]),2.4,.55-.07*i)}
const roof=(g,x,y,w,h,k=.95)=>poly(g,[[x-w/2-16,y+h],[x-w*.32,y+h*.35],[x-w*.2,y],[x+w*.2,y],[x+w*.32,y+h*.35],[x+w/2+16,y+h],[x+w/2,y+h+5],[x-w/2,y+h+5]],k)
const man=(g,x,y,s,k=.95,hat=true)=>{poly(g,[[x-13*s,y],[x-8*s,y-34*s],[x-4*s,y-40*s],[x+4*s,y-40*s],[x+8*s,y-34*s],[x+13*s,y]],k);dot(g,x,y-45*s,5.4*s,k);if(hat)poly(g,[[x-15*s,y-45*s],[x,y-57*s],[x+15*s,y-45*s]],k)}
const PIC={
 duel:g=>{for(let i=0;i<4;i++){roof(g,150,2+i*24,54+i*30,18);poly(g,[[128-i*15,22+i*24],[172+i*15,22+i*24],[175+i*15,28+i*24],[125-i*15,28+i*24]],.45)}for(let i=0;i<5;i++)line(g,[[118-i*16,112+i*9],[182+i*16,112+i*9]],4,.7);man(g,150,110,.62);man(g,150,154,1.05)},
 castle:g=>{for(let i=0;i<4;i++){roof(g,150,12+i*28,60+i*26,20);poly(g,[[125-i*13,34+i*28],[175+i*13,34+i*28],[178+i*13,42+i*28],[122-i*13,42+i*28]],.45)}poly(g,[[70,150],[92,122],[208,122],[230,150]],.7);line(g,[[205,10],[192,60],[214,80]],5,0)},
 reef:g=>{poly(g,[[20,112],[46,70],[62,84],[84,40],[108,92],[132,64],[150,112]],.85);poly(g,[[180,98],[280,92],[262,114],[196,114]],.95);man(g,226,98,.8);line(g,[[236,72],[204,124]],3,.9);water(g,116,4)},
 basin:g=>{for(let i=0;i<9;i++){const a=i/9*T;dot(g,150+118*Math.cos(a),86+44*Math.sin(a),17+5*Math.sin(i*3),.75)}ink(g,.95);g.beginPath();g.ellipse(150,86,92,30,0,0,T);g.fill();for(let i=0;i<4;i++){ink(g,.35);g.lineWidth=2;g.beginPath();g.ellipse(150,86,76-i*18,24-i*6,0,0,T);g.stroke()}},
 bell:g=>{roof(g,150,8,120,24);line(g,[[100,38],[96,150]],8,.9);line(g,[[200,38],[204,150]],8,.9);poly(g,[[131,54],[169,54],[178,112],[186,124],[114,124],[122,112]],.95);line(g,[[121,102],[179,102]],3,.2);line(g,[[127,72],[173,72]],2,.2);dot(g,150,48,7,.95);for(const x of [28,54,246,272])man(g,x,148,.95,.6)},
 lantern:g=>{poly(g,[[118,40],[182,40],[190,98],[110,98]],.35);for(let i=0;i<6;i++)line(g,[[114+i*14.5,42],[110+i*16,96]],2.5,.9);roof(g,150,14,70,22);poly(g,[[104,98],[196,98],[188,108],[112,108]],.95);line(g,[[150,108],[150,150]],12,.9);line(g,[[156,34],[142,66],[160,82],[146,108]],6,0);man(g,58,146,1.2,.95);man(g,82,146,1.2,.4)},
 briar:g=>{for(let i=0;i<9;i++){const x=16+i*34,b=Math.sin(i*2)*20;line(g,[[x,150],[x+b,100],[x-b,56],[x+b*1.4,14]],5,.85);for(let k=0;k<6;k++)line(g,[[x+b*(k%2?1:-.6),130-k*20],[x+b*(k%2?1:-.6)+(k%2?14:-14),122-k*20]],3.4,.9)}man(g,150,136,1.5,.98,false);line(g,[[128,96],[172,96]],4,.1);line(g,[[126,108],[174,108]],4,.1)},
 puppet:g=>{ink(g,.95);g.beginPath();g.ellipse(150,84,40,52,0,0,T);g.fill();ink(g,.04);for(const x of [134,166]){g.beginPath();g.ellipse(x,76,10,5,x<150?.2:-.2,0,T);g.fill()}g.beginPath();g.ellipse(150,108,13,5,0,0,T);g.fill();for(const x of [90,120,180,210])line(g,[[x,0],[150+(x-150)*.55,62]],2.4,.7);line(g,[[76,4],[224,4]],8,.95)},
 rock:g=>{poly(g,[[96,140],[110,64],[138,24],[172,34],[196,82],[206,140]],1);line(g,[[138,28],[150,80],[136,138]],3,.3);for(let i=0;i<8;i++)dot(g,62+i*25,144,4,.7);water(g,142,1)},
 isle_master:g=>{for(let i=0;i<11;i++){const x=24+i*25.2;line(g,[[x,126],[x+3*Math.sin(i*2),54+6*Math.sin(i*3)]],4,.6);line(g,[[x-7,70],[x+8,68]],4,.7)}ink(g,0);g.fillRect(122,58,56,92);man(g,150,140,1.15,1,false);line(g,[[172,82],[178,142]],4,1);water(g,144,1)},
 isle_witch:g=>{for(let i=0;i<7;i++){const a=Math.PI+.2+i*.457,x=150+122*Math.cos(a),y=132+104*Math.sin(a);poly(g,[[x-8,y+12],[x-5,y-2],[x,y-18],[x+6,y-1],[x+8,y+12]],.9);poly(g,[[x-11,y+12],[x+11,y+12],[x+9,y+20],[x-9,y+20]],.55)}man(g,150,146,1.7,1,false);poly(g,[[136,66],[164,66],[172,118],[128,118]],.6)},
 isle_ring:g=>{for(let i=0;i<9;i++){const a=i/9*T+.2,x=150+120*Math.cos(a),y=96+34*Math.sin(a),h=34+12*Math.sin(i*2.3);poly(g,[[x-9,y+12],[x-7,y-h],[x+6,y-h-4],[x+10,y+12]],.6+.3*(y>96))}man(g,122,112,1);man(g,182,112,1);line(g,[[134,84],[170,70]],3,1);line(g,[[170,86],[136,70]],3,1)},
 isle_bells:g=>{[[60,2],[150,3],[240,1]].forEach(([x,n])=>{roof(g,x,10,54,16);line(g,[[x-26,30],[x-28,150]],6,.9);line(g,[[x+26,30],[x+28,150]],6,.9);poly(g,[[x-11,40],[x+11,40],[x+16,82],[x-16,82]],.95);for(let k=0;k<n;k++)line(g,[[x-36,108+k*11],[x-20,106+k*11]],4,1)})},
 isle_spring:g=>{ink(g,1);g.beginPath();g.ellipse(150,112,112,28,0,0,T);g.fill();for(let i=0;i<5;i++)line(g,Array.from({length:9},(_,k)=>[78+i*36+7*Math.sin(k*.9+i),86-k*9]),3.4,.55);man(g,150,120,1,.35,false)},
 note:g=>{line(g,[[20,122],[92,96],[170,112],[280,84]],3,.55);line(g,[[20,140],[92,112],[170,128],[280,98]],3,.55);man(g,204,104,1.2);for(let i=0;i<7;i++){const x=30+i*19;line(g,[[x,96],[x+4*Math.sin(i),40+10*Math.sin(i*2)]],3,.75);poly(g,[[x-10,78],[x,32+10*Math.sin(i*2)],[x+10,78]],.6)}},
 order:g=>{poly(g,[[112,126],[100,82],[118,44],[150,32],[182,44],[200,82],[188,126]],.9);poly(g,[[92,86],[108,40],[150,22],[192,40],[208,86],[150,72]],1);line(g,[[132,30],[104,4],[98,-6]],8,1);line(g,[[168,30],[196,4],[202,-6]],8,1);ink(g,0);for(const x of [132,168]){g.beginPath();g.ellipse(x,88,10,4,x<150?.3:-.3,0,T);g.fill()}for(let i=0;i<6;i++)line(g,[[126+i*9.6,108],[126+i*9.6,122]],3,.1)}
}
const MARK={duel:'将',castle:'城',reef:'礁',basin:'血',bell:'鐘',lantern:'灯',briar:'茨',puppet:'面',rock:'岩',isle_master:'師',isle_witch:'巫',isle_ring:'石',isle_bells:'三',isle_spring:'湯',order:'令',rite:'儀',note:'文'}
// w: how wide the sheet's text is, in CSS pixels.
export function letterArt(id,w,color='#8e1d12'){
 const key=PIC[id]?id:/^order/.test(id)?'order':/^rite/.test(id)?'rock':'note',mark=MARK[id]||(/^order/.test(id)?MARK.order:/^rite/.test(id)?MARK.rite:MARK.note)
 const k=Math.min(2,globalThis.devicePixelRatio||1),h=Math.round(w*.235),c=document.createElement('canvas');c.width=w*k;c.height=h*k;c.style.cssText=`display:block;width:${w}px;height:${h}px;margin:0 0 10px`;const g=c.getContext('2d');g.scale(k,k)
 const src=(W,H,f)=>{const s=document.createElement('canvas');s.width=W;s.height=H;const q=s.getContext('2d',{willReadFrequently:true});q.fillStyle='#fff';q.fillRect(0,0,W,H);f(q);return q.getImageData(0,0,W,H).data}
 const set='.:-=+*xo%8#@',cw=5.2,ch=8,stamp=(d,W,H,x0,y0,ww,hh,col)=>{g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';g.font='bold 8.4px "Game Mono",Menlo,monospace'
  for(let y=ch/2;y<hh;y+=ch)for(let x=cw/2;x<ww;x+=cw){let s=0;for(const [a,b] of [[0,0],[-.3,-.3],[.3,.3],[.3,-.3],[-.3,.3]]){const u=Math.min(W-1,Math.max(0,Math.round((x+a*cw)/ww*W))),v=Math.min(H-1,Math.max(0,Math.round((y+b*ch)/hh*H)));s+=1-d[(v*W+u)*4]/255}s/=5;s*=.88+.24*rnd(x,y);if(s<.1)continue;g.globalAlpha=Math.min(1,.35+s*.75);g.fillText(set[Math.min(11,Math.floor(s*12))],x0+x,y0+y)}g.globalAlpha=1}
 const a=src(170,170,q=>{q.fillStyle='#000';q.textAlign='center';q.textBaseline='middle';q.font='156px "Yuji Syuku","Hiragino Mincho ProN","Yu Mincho",serif';q.fillText(mark,85,92)})
 const b=src(300,150,q=>PIC[key](q))
 stamp(a,170,170,0,0,h,h,color);stamp(b,300,150,h+18,0,w-h-18,h,'#23170e');return c
}
