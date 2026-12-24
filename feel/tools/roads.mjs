// Four pieces for the road (Jonathan, 2026-12-24: "I also want some more music playing when going around"). All original, written note by note below and
// played by modelled instruments: koto, shamisen, shakuhachi, a bowed lute, low strings, drums, bells. No samples, so nothing in here belongs to anybody else.
//   node tools/roads.mjs fields|snow|coast|march <out.wav>
import fs from 'node:fs'
const SR=44100,TAU=Math.PI*2,[,,NAME,OUT]=process.argv
let seed={fields:41,snow:97,coast:263,march:577}[NAME]||1
const R=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},U=(a,b)=>a+(b-a)*R(),noise=()=>R()*2-1
const biquad=(type,f,q=.707)=>{const w=TAU*Math.min(f,19000)/SR,c=Math.cos(w),a=Math.sin(w)/2/q,k=1+a,b=type==='low'?[(1-c)/2,1-c,(1-c)/2]:type==='band'?[a,0,-a]:[(1+c)/2,-1-c,(1+c)/2];let x1=0,x2=0,y1=0,y2=0;return x=>{const y=(b[0]*x+b[1]*x1+b[2]*x2+2*c*y1-(1-a)*y2)/k;x2=x1;x1=x;y2=y1;y1=y;return y}}
// ------------------------------------------------------------------ instruments. Each gives mono samples.
// A plucked string: two ways of swinging, a hair out of tune with each other, the pick, and the box it is strung on.
const BOX={koto:[[190,2.2,.5],[430,2.6,.42],[980,2,.3]],sham:[[310,2.4,.5],[640,2.2,.9],[1350,1.6,.55]],biwa:[[150,2,.7],[330,2.2,.6],[760,1.8,.5]]}
function string(f,sec,vel,{box='koto',ring=1,pos=.13,bright=1,pick=.1,bend=null,buzz=0}={}){
 const n=Math.floor(sec*SR),y=new Float64Array(n)
 for(const [cents,amp,loss] of [[0,1,0],[U(1.2,2.6),.5,.0014]]){
  const per=SR/(f*2**(cents/1200))-.5,N=Math.floor(per),fr=per-N,lo=biquad('low',(1500+4300*vel)*bright),b=Array.from({length:N},()=>lo(noise())),k=Math.max(2,Math.floor(N*pos)),s=b.map((v,i)=>v-b[(i-k+N)%N]);let m=0;for(const v of s)m=Math.max(m,Math.abs(v))
  const g=Math.min(.9992,(f<140?.9984:f<260?.9976:f<520?.9962:.9935)-loss+(ring-1)*.004),d=new Float64Array(n);for(let i=0;i<n;i++){let v=i<N?s[i]/m:0;if(i>N+1){const a=d[i-N],c=d[i-N-1],e=d[i-N-2];v+=g*(.5*(a*(1-fr)+c*fr)+.5*(c*(1-fr)+e*fr))}d[i]=v}
  let at=0;for(let i=0;i<n;i++){const t=i/SR,j=Math.floor(at);if(j>=n-1)break;y[i]+=(d[j]+(d[j+1]-d[j])*(at-j))*amp;at+=2**((.09*Math.exp(-t/.07)*vel+(bend?bend(t):0))/12)}}
 const bs=BOX[box].map(([q,w,a])=>[biquad('band',q,w),a]),ck=biquad('band',box==='koto'?3300:1500,1.1),th=biquad('band',box==='sham'?780:420,1.3),hi=biquad('high',1500),o=new Float64Array(n)
 for(let i=0;i<n;i++){const t=i/SR,z=noise();let v=y[i]*.62;for(const [q,a] of bs)v+=q(y[i])*a;if(buzz)v+=hi(Math.tanh(4*y[i]))*buzz*Math.min(1,t/.02);v+=ck(z)*pick*Math.exp(-t/.004)*vel*3+(box==='koto'?0:th(z)*.9*vel*Math.exp(-t/.02));o[i]=v*vel*.55*Math.min(1,(n-i)/3500)}
 o.tag=box;return o}
const press=(up=1,at=.5,w=.26)=>t=>up*Math.exp(-(((t-at)/w)**2))            // the left hand leans on the string behind the bridge
// One breath, or one bow, over a whole phrase: notes [seconds, length, hz, strength]. The pitch slides from note to note, it never starts again from nothing.
function breath(notes,{kind='flute',scoop=-.7,glide=.045}={}){
 const t0=notes[0][0],end=notes.at(-1)[0]+notes.at(-1)[1]-t0+.7,n=Math.floor(end*SR),o=new Float64Array(n),f0=notes[0][2],a1=biquad('band',f0*1.9,.6),a2=biquad('band',f0*3.7,.8),bw=biquad('band',2600,.7),form=[[310,1.6],[760,1.8],[1500,2]].map(([q,w])=>biquad('band',q,w))
 let ph=0,p=Math.log2(notes[0][2])+scoop/12,amp=0,k=0,vibPh=U(0,6);const flute=kind==='flute'
 for(let i=0;i<n;i++){const t=i/SR+t0;while(k<notes.length-1&&t>=notes[k+1][0])k++;const [s,len,f,v]=notes[k],u=t-s,left=s+len-t,last=k===notes.length-1
  p+=(Math.log2(f)-p)*(1-Math.exp(-1/SR/(k?glide:.09)))
  const sing=Math.min(1,Math.max(0,(u-.45)/1.1)),rate=(flute?4.5:5.1)+.45*Math.sin(t*.7);vibPh+=TAU*rate/SR;const vib=Math.sin(vibPh)
  // Louder in the middle of a long note, softer where two meet, gone at the end of the breath.
  const swell=.8+.2*Math.sin(Math.PI*Math.min(1,u/Math.max(.3,len))),want=v*swell*(last?Math.max(0,Math.min(1,left/.55+.02)):Math.min(1,Math.max(.62,left/.05)))
  amp+=((left<-.05&&last?0:want)-amp)*(1-Math.exp(-1/SR/(k===0&&u<.5?.13:.04)));const pitch=p+(sing*(flute?.16:.24)*vib+.035*Math.sin(t*2.1+3))/12;ph+=TAU*2**pitch/SR
  const z=noise();if(flute){const air=(a1(z)*1.25+a2(z)*.8)*(.16+.75*Math.exp(-u/.09)*(k===0?1:.45)),e=amp;o[i]=((Math.sin(ph)+(.3+.25*e)*Math.sin(2*ph+.4)+.24*e*Math.sin(3*ph+1)+.09*e*Math.sin(4*ph+.2)+.04*e*Math.sin(5*ph))*(1+.11*sing*vib)+air)*e*.42}
  else{let w=0;for(let h=1;h<12&&h*f<7000;h++)w+=Math.sin(h*ph+h*h*.13)/h*(h>5?.7:1);let y=w*.42;for(const q of form)y+=q(w)*.5;o[i]=(y+bw(z)*.07)*amp*.34*(1+.06*sing*vib)}}
 o.tag=kind;return {at:t0,y:o}}
// Low strings: six players who never quite agree.
function bows(f,sec,vel,{rise=1.3,fall=1.9,top=900}={}){
 const n=Math.floor((sec+fall)*SR),L=new Float64Array(n),Q=new Float64Array(n)
 for(let v=0;v<6;v++){const de=U(-7,7),r=U(4.4,5.5),q=U(0,6),lp=biquad('low',top*(.75+.5*vel)),l2=biquad('low',top*1.6),pan=.5+.42*Math.sin(v*2.4),late=U(0,.12);let ph=R()
  for(let i=0;i<n;i++){const t=i/SR-late,env=t<0?0:Math.min(1,t/rise)**1.5*Math.min(1,Math.max(0,(sec+fall-late-t)/fall))**1.4,df=f*2**((de+4.5*Math.sin(TAU*r*t+q)*Math.min(1,Math.max(0,t-1)))/1200)/SR
   ph+=df;if(ph>=1)ph-=1;let s=2*ph-1;if(ph<df){const x=ph/df;s-=x+x-x*x-1}else if(ph>1-df){const x=(ph-1)/df;s-=x*x+x+x+1}
   const y=l2(lp(s+noise()*.02))*env*vel*.17;L[i]+=y*(1-pan);Q[i]+=y*pan}}
 return [L,Q]}
function drum(f,vel,ring=.6){const n=Math.floor((ring*3.4+.2)*SR),o=new Float64Array(n),l=biquad('low',700+900*vel),M=[[1,1],[1.594,.42],[2.136,.24],[2.296,.2],[2.917,.1]],ph=M.map(()=>0);for(let i=0;i<n;i++){const t=i/SR,d=1+.32*vel*Math.exp(-t/.028);let v=0;M.forEach(([r,a],k)=>{ph[k]+=TAU*f*r*d/SR;v+=Math.sin(ph[k])*a*Math.exp(-t/(ring/(1+.75*k)))});o[i]=(v*.6+l(noise())*.8*Math.exp(-t/.013))*vel*Math.min(1,(n-i)/2000)}o.tag=f<70?'big drum':'small drum';return o}
function rim(vel){const n=Math.floor(.16*SR),o=new Float64Array(n),b=biquad('band',1900,1.1);for(let i=0;i<n;i++){const t=i/SR;o[i]=((Math.sin(TAU*830*t)*.5+Math.sin(TAU*1370*t)*.35+Math.sin(TAU*2150*t)*.2)*Math.exp(-t/.022)+b(noise())*1.1*Math.exp(-t/.009))*vel*.5}return o}
function bell(f,vel,sec,P=[[1,1,1],[2.01,.55,.66],[2.42,.5,.5],[3.02,.36,.36],[4.17,.26,.25],[5.43,.16,.17],[6.8,.09,.11]]){const n=Math.floor(sec*SR),o=new Float64Array(n);for(const [r,a,d] of P){const be=U(.35,1.1),q=U(0,6);for(let i=0;i<n;i++){const t=i/SR;o[i]+=(Math.sin(TAU*f*r*t)+.7*Math.sin(TAU*(f*r+be)*t+q))*a*Math.exp(-t/(sec*.3*d))*Math.min(1,t/.0025)}}for(let i=0;i<n;i++)o[i]*=vel*.24*Math.min(1,(n-i)/4000);return o}
const RIN=[[1,1,1],[2.74,.42,.5],[5.2,.2,.22]]
// ------------------------------------------------------------------ the room, and the desk
let N=0,dry,wet;const stage=sec=>{N=Math.floor(sec*SR);dry=[new Float64Array(N),new Float64Array(N)];wet=[new Float64Array(N),new Float64Array(N)]}
const meter={},note=(y,k)=>{if(!process.env.METER||!y.tag)return;const m=meter[y.tag]||={sq:0,n:0,pk:0};let pk=0,sq=0;for(const v of y){pk=Math.max(pk,Math.abs(v*k));sq+=v*v*k*k}m.sq+=sq;m.n+=y.length;m.pk=Math.max(m.pk,pk)}
// How loud each of them sits in the room. A pluck is gone at once, so its first moment has to stand above a breath that lasts.
const SEAT={koto:3.3,sham:2.8,biwa:2.9,flute:.55,bow:.62,'big drum':.8,'small drum':1.15,'low strings':.62}
const put=(y,t,pan,d,w)=>{const seat=SEAT[y.tag]||1;d*=seat;w*=seat;note(y,d);const s=Math.max(0,Math.floor(t*SR)),g=[Math.cos((pan+1)*Math.PI/4),Math.sin((pan+1)*Math.PI/4)];for(let c=0;c<2;c++)for(let i=0;i<y.length&&s+i<N;i++){dry[c][s+i]+=y[i]*g[c]*d;wet[c][s+i]+=y[i]*g[c]*w}}
const put2=(y,t,d,w)=>{for(const c of y){c.tag='low strings';note(c,d*1.4*SEAT[c.tag])}d*=SEAT['low strings'];w*=SEAT['low strings'];const s=Math.max(0,Math.floor(t*SR));for(let c=0;c<2;c++)for(let i=0;i<y[c].length&&s+i<N;i++){dry[c][s+i]+=y[c][i]*d;wet[c][s+i]+=y[c][i]*w}}
function room(t60,dark){
 const D=[1557,1933,2281,2617,3089,3571,4127,4793].map(d=>new Float64Array(d)),ptr=D.map(()=>0),lp=D.map(()=>0),pre=[new Float64Array(1500),new Float64Array(1500)],fb=D.map(d=>10**(-3*d.length/SR/t60)),out=[new Float64Array(N),new Float64Array(N)]
 for(let i=0;i<N;i++){const v=D.map((d,k)=>{lp[k]+=dark*(d[ptr[k]]-lp[k]);return lp[k]*fb[k]});let h=v;for(let s=1;s<8;s*=2){const q=h.slice();for(let k=0;k<8;k++)q[k]=(k&s)?h[k^s]-h[k]:h[k]+h[k^s];h=q}
  const j=i%1500,x=[pre[0][j],pre[1][j]];pre[0][j]=wet[0][i];pre[1][j]=wet[1][i];for(let k=0;k<8;k++){D[k][ptr[k]]=h[k]*.353553+x[k&1]*.42;ptr[k]=(ptr[k]+1)%D[k].length}
  for(let c=0;c<2;c++)out[c][i]=(v[c]+v[c+2]-v[c+4]+v[c+6])*.55}
 return out}
function finish({t60=3.6,dark=.36,fadeOut=5,loud=-20.5}={}){
 const r=room(t60,dark),y=[0,1].map(c=>{const h=biquad('high',30),o=new Float64Array(N);for(let i=0;i<N;i++)o[i]=h(dry[c][i]+r[c][i])*Math.min(1,i/(SR*.6))*Math.min(1,(N-i)/(SR*fadeOut));return o})
 // Evened out softly, then the loudest places are rounded off: never a clipped sample.
 let sq=0;for(const c of y)for(const v of c)sq+=v*v;const rms=Math.sqrt(sq/N/2),k=10**(loud/20)/rms,lim=.89;let pk=0,s2=0;for(const c of y)for(let i=0;i<N;i++){let v=c[i]*k;const a=Math.abs(v);if(a>.6)v=Math.sign(v)*(.6+(lim-.6)*Math.tanh((a-.6)/(lim-.6)));c[i]=v;pk=Math.max(pk,Math.abs(v));s2+=v*v}
 const b=Buffer.alloc(44+N*4);b.write('RIFF',0);b.writeUInt32LE(36+N*4,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(2,22);b.writeUInt32LE(SR,24);b.writeUInt32LE(SR*4,28);b.writeUInt16LE(4,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(N*4,40)
 for(let i=0;i<N;i++)for(let c=0;c<2;c++)b.writeInt16LE(Math.round(y[c][i]*32767),44+i*4+c*2);fs.writeFileSync(OUT,b);console.log(NAME,'seconds',(N/SR).toFixed(1),'peak',pk.toFixed(3),'mean dB',(20*Math.log10(Math.sqrt(s2/N/2))).toFixed(1));for(const [t,m] of Object.entries(meter))console.log('   ',t.padEnd(12),'while it sounds',(20*Math.log10(Math.sqrt(m.sq/m.n)*k)).toFixed(1),'dB, loudest',(20*Math.log10(m.pk*k)).toFixed(1))}
// ------------------------------------------------------------------ writing it down
// clock(bpm,[[from beat,factor],…]): where a beat falls, with the pulse giving a little at the end of a phrase.
const clock=(bpm,slow=[])=>{const at=[0];return b=>{const n=Math.floor(b);for(let i=at.length;i<=n+1;i++){let k=1;for(const [a,z,f] of slow)if(i-1>=a&&i-1<z)k=f;at[i]=at[i-1]+60/bpm*k*(1+.012*Math.sin(i*.9))}return at[n]+(at[n+1]-at[n])*(b-n)}}
const scale=(base,steps)=>d=>base*2**(Math.floor(d/5)+steps[((d%5)+5)%5]/12)
// A tune is a list of [degree or null, length in beats]. Gives [beat, length, degree].
const tune=(from,l)=>{let b=from;return l.map(([d,n])=>{const q=[b,n,d];b+=n;return q}).filter(q=>q[2]!==null)}
const hum=(k=.011)=>U(-k,k)
// The tune under one breath per phrase: a rest in the list is where he breathes.
function sing(T,l,hz,{vel=.8,pan=.1,d=.8,w=.75,kind='flute',up=0}={}){let ph=[],last=null;const go=()=>{if(!ph.length)return;const {at,y}=breath(ph,{kind});put(y,at,pan,d,w);ph=[]}
 for(const [b,n,deg] of l){if(last!==null&&b>last+.02)go();const s=T(b)+hum(.018);ph.push([s,T(b+n)-T(b),hz(deg+up),vel*U(.88,1.06)]);last=b+n;if(ph.reduce((a,q)=>a+q[1],0)>7.5)go()}go()}
function plucks(T,l,hz,{vel=.7,sec=6,pan=-.2,d=.75,w=.45,up=0,grace=.2,lean=.3,o={}}={}){for(const [b,n,deg] of l){const t=T(b)+hum(),v=vel*U(.86,1.1);if(R()<grace)put(string(hz(deg+up+1),1.2,v*.45,o),t-.085,pan,d,w);put(string(hz(deg+up),sec,v,{...o,bend:n>=1.4&&R()<lean?press(U(.5,1),U(.4,.62)):null}),t,pan+.02*(deg%7),d,w)}}
function sweep(T,b,hz,from,n,{vel=.34,step=.055,dir=-1,pan=-.3}={}){for(let k=0;k<n;k++)put(string(hz(from+dir*k),4.5,vel*(1-.03*k)*U(.85,1.1)),T(b)+k*step*(1+.03*k),pan+.06*k,.55,.55)}
const PIECES={
 // ---------------------------------------------------------------- the long grass: a walking pulse, a tune you could whistle
 fields(){
  const hz=scale(146.83,[0,2,3,7,8]),T=clock(79,[[45,48,1.05],[111,112,1.06],[178,192,1.05],[186,192,1.12]]);stage(156)   // D E F A B♭
  const CH={D:[0,3,5,7,8,7,5,3],B:[-1,2,5,7,9,7,5,2],A:[-2,3,6,8,6,3,1,3],F:[-3,2,3,7,8,7,3,2]},LOW={D:[73.42,110,146.83,174.61],B:[58.27,87.31,116.54,146.83],A:[55,82.41,110,164.81],F:[87.31,130.81,174.61]}
  const run=(bar,ch,mask,vel)=>{ch.split('').forEach((c,i)=>{for(let e=0;e<8;e++){if(!mask.includes(e))continue;const b=(bar+i)*4+e*.5;put(string(hz(CH[c][e]),4.6,vel*(e===0?1.2:e===4?1.05:.86)*U(.82,1.12)),T(b)+hum(),-.42+.07*e,.62,.36)}})}
  const pad=(bar,ch,vel)=>ch.split('').forEach((c,i)=>{const t=T((bar+i)*4),L=T((bar+i+1)*4)-t;LOW[c].forEach((f,k)=>put2(bows(f,L*.94,vel*(k?.8:1.1)),t-.35,.8,.55))})
  const A=[[8,1.5],[9,.5],[8,2],[7,1],[6,1],[5,2],[5,1],[7,1],[8,2],[6,3],[null,1],[8,1.5],[9,.5],[10,2],[9,1],[8,1],[7,2],[6,1],[7,.5],[6,.5],[5,2],[5,3],[null,1]]
  const B=[[10,2],[11,1],[12,1],[11,1.5],[10,.5],[9,2],[8,1],[9,1],[10,2],[8,3],[null,1],[10,1],[11,1],[12,2],[13,2],[12,1],[11,1],[10,1.5],[11,.5],[10,1],[9,1],[8,3],[null,1]]
  const ha='DDBADBAD',hb='BBDABFBA',few=[0,2,3,5,6],all=[0,1,2,3,4,5,6,7],thin=[0,3,5]
  run(0,'DDDD',thin,.36);run(4,ha,few,.36);run(12,'DA',thin,.34);run(14,ha,few,.4);run(22,hb,all,.42);run(30,'DDBA',thin,.34);run(34,ha,all,.44);run(42,'DDBDDD',[0,3],.3)
  plucks(T,tune(16,A),hz,{vel:.72,pan:.12});sweep(T,47,hz,14,10,{step:.06});sing(T,tune(56,A),hz,{vel:.62,pan:.2});pad(14,ha,.42);pad(22,hb,.55)
  sing(T,tune(88,B),hz,{vel:.78,pan:.2});plucks(T,tune(88,B).filter((q,i)=>i%2===0),hz,{vel:.42,pan:-.05,up:-5,grace:0});sweep(T,119,hz,3,12,{dir:1,step:.05,vel:.3})
  pad(34,ha,.62);sing(T,tune(136,A),hz,{vel:.76,pan:.24});plucks(T,tune(136,A),hz,{vel:.6,pan:-.1,up:-5});plucks(T,tune(170,[[8,1.5],[9,.5],[8,2],[null,2],[6,1],[7,1],[5,4]]),hz,{vel:.5,pan:.1});pad(42,'DDBD',.34)
  const beat=(bar,n,l)=>{for(let i=0;i<n;i++)for(const [b,f,v] of l)put(f?drum(f,v*U(.85,1.1),f<70?.75:.42):rim(v),T((bar+i)*4+b)+hum(.008),f?(f<70?0:.25):-.35,.75,.55)}
  beat(0,4,[[0,58,.34]]);beat(4,8,[[0,58,.4],[2.5,84,.17]]);beat(14,8,[[0,58,.5],[2.5,84,.24],[3,84,.2]]);beat(22,8,[[0,58,.66],[1.5,84,.24],[2,62,.46],[3,84,.3],[3.5,84,.24],[1,0,.12],[2.5,0,.1]]);beat(34,8,[[0,58,.68],[1.5,84,.26],[2,62,.5],[3,84,.3],[3.5,84,.26],[1,0,.12],[3,0,.1]]);beat(42,3,[[0,58,.36]])
  for(let i=0;i<8;i++)for(const b of [1,3])for(const [k,f] of [146.83,220].entries())put(string([f,f*.7937][hb[i]==='B'?1:0],1.8,.34,{box:'sham',ring:.1,buzz:.05,pick:.2}),T((22+i)*4+b)+k*.018+hum(),.45,.42,.3)
  finish({t60:3.1,dark:.4,fadeOut:6,loud:-20.5})},
 // ---------------------------------------------------------------- white breath: hardly anything moves
 snow(){
  const hz=scale(220,[0,1,5,7,8]),T=clock(56,[[60,64,1.06],[140,160,1.05]]);stage(178)   // A B♭ D E F
  const LOW={A:[55,82.41,110,164.81],B:[58.27,87.31,116.54,174.61],D:[73.42,110,146.83],E:[82.41,123.47,164.81],F:[87.31,130.81,174.61]}
  const pad=(bar,ch,vel)=>ch.split('').forEach((c,i)=>{if(c==='.')return;const t=T((bar+i)*4),L=T((bar+i+1)*4)-t;LOW[c].forEach((f,k)=>put2(bows(f,L*.96,vel*(k?.72:1.05),{rise:2,fall:2.6,top:620}),t-.6,.75,.75))})
  // Flakes: a high string here and there, always out of the same four places, never on the beat you expect.
  const flakes=(bar,n,vel,dense)=>{const F=[[0,14],[1.5,13],[2,11],[3.25,10],[4.5,13],[5.5,14],[6.75,13],[8,12],[9.5,11],[10,10],[12.25,13],[13,11],[14.5,10],[15.25,8]];for(let i=0;i<n;i+=4)for(const [b,d] of F){if(R()>dense)continue;put(string(hz(d),7,vel*U(.6,1.15),{ring:1.6,bright:.8,pos:.28,pick:.05}),T((bar+i)*4+b)+hum(.03),U(-.6,.6),.4,.85)}}
  const A=[[3,2],[4,2],[3,4],[2,2],[1,2],[0,3],[null,1],[2,2],[3,2],[4,3],[3,1],[6,2],[5,2],[3,3.5],[null,.5]],B=[[5,3],[6,1],[5,2],[3,2],[4,2],[3,2],[2,3.5],[null,.5],[3,1],[4,1],[5,2],[8,3],[7,1],[6,2],[5,2],[5,3.5],[null,.5]]
  flakes(0,40,.4,.62);pad(4,'A.BA',.3);pad(8,'AABADDBA',.42);sing(T,tune(32,A),hz,{vel:.6,pan:.15,w:1});plucks(T,tune(68,[[5,1],[6,1],[5,2],[3,1],[2,1],[1,2],[0,4]]),hz,{vel:.5,pan:-.25,sec:8,w:.7,o:{ring:1.5}})
  pad(20,'DDBABDEA',.52);sing(T,tune(80,B),hz,{vel:.7,pan:.15,w:1});pad(28,'BA',.32);plucks(T,tune(112,[[8,1.5],[9,.5],[8,2],[6,1],[5,1],[3,2]]),hz,{vel:.46,pan:.2,sec:8,w:.7,o:{ring:1.5}})
  pad(30,'ABDA',.4);sing(T,tune(122,[[3,2],[4,2],[3,3],[1,1],[0,5]]),hz,{vel:.5,pan:.1,w:1});pad(34,'A',.28)
  for(const [b,v] of [[0,.5],[16,.4],[33,.42],[63,.5],[79,.36],[96,.46],[111,.5],[128,.4],[143,.5]])put(bell(1046.5,v,7,RIN),T(b),.3,.32,.6);for(const [b,v] of [[31,.3],[79,.36],[119,.3]])put(bell(92.5,v,13),T(b),-.1,.6,.9)
  for(const b of [32,48,64,80,88,96,104,112,120])put(drum(52,U(.26,.38),.9),T(b),0,.6,.8)
  finish({t60:5.2,dark:.32,fadeOut:9,loud:-22.5})},
 // ---------------------------------------------------------------- salt on the oar: six to the bar, up the wave and down it
 coast(){
  const hz=scale(164.81,[0,1,5,7,8]),T=clock(150,[[186,192,1.05],[282,288,1.05],[366,390,1.07]]);stage(160)   // E F A B C, a beat is an eighth
  const W={E:[0,3,5,8,5,3],F:[1,4,6,7,6,4],A:[2,5,7,10,7,5],C:[-1,4,6,9,6,4],B:[-2,3,5,8,5,3]},LOW={E:[82.41,123.47,164.81],F:[87.31,130.81,174.61],A:[55,110,164.81],C:[65.41,130.81,164.81],B:[61.74,123.47,164.81]}
  const wave=(bar,ch,vel,skip=0)=>ch.split('').forEach((c,i)=>W[c].forEach((d,e)=>{if(R()<skip&&e)return;put(string(hz(d),5,vel*(e===0?1.2:.7+.12*e*(e<4?1:0))*U(.85,1.1)),T((bar+i)*6+e)+hum(.012)+.012*Math.sin((bar+i)*.7),-.5+.2*e,.6,.42)}))
  const pad=(bar,ch,vel)=>{let i=0;while(i<ch.length){let n=1;while(ch[i+n]===ch[i])n++;const t=T((bar+i)*6),L=T((bar+i+n)*6)-t;LOW[ch[i]].forEach((f,k)=>put2(bows(f,L*.96,vel*(k?.75:1.1),{rise:1,fall:1.8,top:800}),t-.3,.8,.55));i+=n}}
  const A=[[8,3],[9,1],[8,2],[7,4],[6,2],[5,5],[null,1],[null,3],[5,1],[6,2],[7,3],[8,3],[9,4],[8,2],[7,2],[6,2],[5,2],[5,5],[null,1]],B=[[10,4],[11,2],[10,3],[9,3],[8,5],[null,1],[7,2],[8,2],[9,2],[10,3],[9,3],[8,4],[7,2],[6,3],[7,3],[5,5],[null,1]]
  const ha='EEAEAFFE',hb='CCEAAEFE'
  wave(0,'EEFE',.34,.3);wave(4,ha,.36,.12);sing(T,tune(24,A),hz,{vel:.62,pan:.18,kind:'bow',d:.75,w:.6});wave(12,'EE',.32,.3);wave(14,ha,.42);pad(14,ha,.42);sing(T,tune(84,A),hz,{vel:.6,pan:-.12,up:0});plucks(T,tune(108,[[10,1],[9,1],[8,4]]),hz,{vel:.4,pan:.3})
  wave(22,hb,.44);pad(22,hb,.56);sing(T,tune(132,B),hz,{vel:.8,pan:.18,kind:'bow',d:.8,w:.6});wave(30,'EFEE',.34,.25);sweep(T,186,hz,13,10,{step:.06,vel:.3});sing(T,tune(180,[[5,3],[6,3],[5,5]]),hz,{vel:.44,pan:-.1})
  wave(34,hb,.46);pad(34,hb,.6);sing(T,tune(204,B),hz,{vel:.72,pan:-.15});sing(T,tune(204,B),hz,{vel:.44,pan:.25,kind:'bow',up:-5,d:.7,w:.6});wave(42,ha,.4,.1);pad(42,ha,.46);sing(T,tune(252,A),hz,{vel:.62,pan:.18,kind:'bow',d:.75,w:.6});wave(50,'EEFEEAFE',.3,.35);pad(50,'EEFE',.28);plucks(T,tune(312,[[8,3],[9,1],[8,2],[6,3],[5,9]]),hz,{vel:.46,pan:.1})
  wave(58,'EE',.24,.6);const oar=(bar,n,v,more)=>{for(let i=0;i<n;i++){put(drum(56,v*U(.85,1.1),.8),T((bar+i)*6)+hum(.01),0,.7,.6);if(more){put(drum(88,v*.42*U(.8,1.1),.4),T((bar+i)*6+3)+hum(.01),.25,.6,.5);if(i%2)put(drum(88,v*.3,.35),T((bar+i)*6+5)+hum(.01),.25,.6,.5)}}};oar(4,8,.32);oar(14,8,.42,1);oar(22,8,.56,1);oar(30,4,.32);oar(34,8,.58,1);oar(42,8,.42,1);oar(50,6,.28)
  for(const [b,v] of [[0,.3],[72,.26],[180,.32],[300,.3]])put(bell(1318.5,v,5,RIN),T(b),-.4,.26,.5)
  finish({t60:3.4,dark:.38,fadeOut:7,loud:-20.5})},
 // ---------------------------------------------------------------- the road to the castle: slow, heavy, and it does not hurry for you
 march(){
  const hz=scale(146.83,[0,1,5,7,8]),T=clock(64,[[60,64,1.04],[124,128,1.05],[150,164,1.07]]);stage(162)   // D E♭ G A B♭
  const LOW={D:[36.71,73.42,110,146.83],E:[38.89,77.78,116.54,155.56],G:[49,98,146.83],A:[55,110,164.81],B:[58.27,116.54,174.61]}
  const pad=(bar,ch,vel,top=760)=>ch.split('').forEach((c,i)=>{const t=T((bar+i)*4),L=T((bar+i+1)*4)-t;LOW[c].forEach((f,k)=>put2(bows(f,L*.96,vel*(k===0?1.25:.85),{rise:1.1,fall:1.7,top}),t-.3,.85,.5))})
  const war=(bar,n,l)=>{for(let i=0;i<n;i++)for(const [b,f,v] of l)put(f?drum(f,v*U(.88,1.08),f<60?1:f<90?.6:.34):rim(v),T((bar+i)*4+b)+hum(.007),f?(f<60?0:f<90?-.2:.3):.4,.8,.6)}
  const strike=(b,d,v,up=0)=>put(string(hz(d),5,v*U(.9,1.1),{box:'biwa',ring:.8,buzz:.09,pick:.2,bend:R()<.4?press(U(.6,1.1),.32,.2):null}),T(b)+hum(),-.35,.75,.45)
  const A=[[5,2],[6,1],[5,1],[3,3.5],[null,.5],[4,2],[3,1],[2,1],[3,3.5],[null,.5],[5,2],[7,2],[8,3],[9,1],[8,1],[7,1],[6,2],[5,3.5],[null,.5]],B=[[10,3],[11,1],[10,2],[8,2],[9,3],[8,1],[7,3.5],[null,.5],[8,1],[9,1],[10,2],[12,2],[11,1],[10,1],[9,1],[8,1],[6,2],[5,3.5],[null,.5]]
  const ha='DDEDGADD',hb='DBEGBGED'
  war(0,4,[[0,48,.5],[2.5,78,.2]]);pad(2,'DD',.42);for(const [b,d,v] of [[4,0,.6],[7,1,.4],[8,0,.62],[11,-2,.42],[12,0,.6],[14.5,1,.42],[15,0,.46]])strike(b,d,v)
  war(4,8,[[0,48,.58],[1.5,78,.24],[2,52,.42],[3.5,78,.26]]);pad(4,ha,.5);sing(T,tune(16,A),hz,{vel:.66,pan:.12});for(let i=0;i<8;i++){strike(16+i*4,ha[i]==='E'?1:ha[i]==='G'?2:ha[i]==='A'?-2:0,.5);if(i%2)strike(19+i*4,ha[i]==='E'?1:0,.34)}
  war(12,4,[[0,48,.5],[2,52,.36],[3,110,.16],[3.25,110,.13],[3.5,110,.2]]);pad(12,'DEDD',.38);plucks(T,tune(50,[[8,1],[9,1],[8,2],[6,1],[5,1],[3,4]]),hz,{vel:.54,pan:.2})
  war(16,8,[[0,48,.74],[1,110,.2],[1.5,78,.32],[2,52,.56],[2.75,110,.16],[3,78,.34],[3.5,78,.28],[1,0,.14],[3,0,.14]]);pad(16,hb,.66,900);sing(T,tune(64,B),hz,{vel:.82,pan:.12});sing(T,tune(64,B),hz,{vel:.42,pan:-.2,kind:'bow',up:-5,d:.8,w:.5});for(let i=0;i<8;i++)strike(64+i*4,{D:0,B:-1,E:1,G:2}[hb[i]],.6)
  war(24,4,[[0,48,.44]]);pad(24,'DEDA',.36);for(const [b,d,v] of [[97,0,.5],[99,1,.36],[101,0,.5],[104,-2,.44],[107,1,.4],[108,0,.52]])strike(b,d,v)
  war(28,8,[[0,48,.76],[1,110,.2],[1.5,78,.34],[2,52,.58],[2.75,110,.18],[3,78,.36],[3.5,78,.3],[1,0,.15],[3,0,.14]]);pad(28,ha,.68,900);sing(T,tune(112,A),hz,{vel:.8,pan:.12});sing(T,tune(112,A),hz,{vel:.5,pan:-.2,kind:'bow',up:-5,d:.8,w:.5});for(let i=0;i<8;i++)strike(112+i*4,{D:0,E:1,G:2,A:-2}[ha[i]],.56)
  war(36,3,[[0,48,.5],[2.5,78,.18]]);pad(36,'DED',.34);strike(144,0,.5);strike(148,1,.4);strike(152,0,.5);for(const [b,v] of [[0,.4],[48,.34],[96,.44],[144,.4]])put(bell(77.78,v,14),T(b),.1,.7,.9)
  finish({t60:3.8,dark:.34,fadeOut:8,loud:-20})}
}
PIECES[NAME]()
